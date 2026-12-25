"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAppContext } from "@/components/AppProviders";
import {
  multiplyQuat,
  normalizeQuat,
  quatFromAxisAngle,
  slerpQuat,
  type Quat,
} from "@/lib/physics";
import {
  emitSpatialTelemetry,
  type SpatialEntropyPayload,
  type SpatialLabPayload,
  type SpatialSectionPayload,
} from "@/lib/spatial-events";

const VERTEX_SHADER = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
uniform vec4 uQuat;
uniform float uRoughness;
uniform float uNoiseScale;
uniform float uEntropy;
uniform float uMorph;
uniform float uScrollVel;
uniform float uDark;
uniform float uFocusOffset;

mat3 quatToMat3(vec4 q) {
  float x = q.x, y = q.y, z = q.z, w = q.w;
  float x2 = x + x, y2 = y + y, z2 = z + z;
  float xx = x * x2, xy = x * y2, xz = x * z2;
  float yy = y * y2, yz = y * z2, zz = z * z2;
  float wx = w * x2, wy = w * y2, wz = w * z2;
  return mat3(
    1.0 - (yy + zz), xy + wz, xz - wy,
    xy - wz, 1.0 - (xx + zz), yz + wx,
    xz + wy, yz - wx, 1.0 - (xx + yy)
  );
}

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise3D(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}

float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise3D(p);
    p = p * 2.03 + vec3(1.7, 9.2, 4.3);
    a *= 0.5;
  }
  return v;
}

float sdOctahedron(vec3 p, float s) {
  p = abs(p);
  return (p.x + p.y + p.z - s) * 0.57735027;
}

float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

float sdHexPrism(vec3 p, vec2 h) {
  const vec3 k = vec3(-0.8660254, 0.5, 0.57735);
  p = abs(p);
  p.xy -= 2.0 * min(dot(k.xy, p.xy), 0.0) * k.xy;
  vec2 d = vec2(
    length(p.xy - vec2(clamp(p.x, -k.z * h.x, k.z * h.x), h.x)) * sign(p.y - h.x),
    p.z - h.y
  );
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
}

float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

float mapScene(vec3 p, mat3 rot) {
  vec3 rp = rot * p;
  float n = fbm(rp * (1.25 + uNoiseScale * 2.4) + uTime * 0.22);
  float entropyJitter = uEntropy * (sin(rp.y * 14.0 + uTime * 8.0) * cos(rp.x * 11.0 - uTime * 6.0)) * 0.085;

  // Smooth morph across Identity Slab -> Hexagonal 6-Domain Core -> Octahedral Shield
  float slab = sdRoundBox(rp, vec3(0.68, 0.92, 0.16), 0.11);
  float hex = sdHexPrism(rp, vec2(0.76, 0.34));
  float oct = sdOctahedron(rp, 1.18);
  float ring = sdTorus(rot * (p * 0.98), vec2(1.16, 0.035));

  float m1 = clamp(uMorph, 0.0, 1.0);
  float m2 = clamp(uMorph - 1.0, 0.0, 1.0);
  float core = mix(mix(oct, hex, m1), slab, m2 * 0.65);

  float disp = (n - 0.5) * (0.04 + uNoiseScale * 0.22 + abs(uScrollVel) * 0.06);
  float monolith = core + disp + entropyJitter;

  return min(monolith, ring + (n - 0.5) * 0.015);
}

vec3 calcNormal(vec3 p, mat3 rot) {
  const vec2 e = vec2(0.0025, -0.0025);
  return normalize(
    e.xyy * mapScene(p + e.xyy, rot) +
    e.yyx * mapScene(p + e.yyx, rot) +
    e.yxy * mapScene(p + e.yxy, rot) +
    e.xxx * mapScene(p + e.xxx, rot)
  );
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / min(uResolution.x, uResolution.y);
  // Offset focal sculpture slightly right on hero landing, centering cleanly on scroll/verify
  vec2 pUv = uv - vec2(uFocusOffset, 0.02);

  // Subtle ambient background stage gradient
  vec3 bgDark = vec3(0.031, 0.035, 0.047);   // #08090C obsidian stage
  vec3 bgLight = vec3(0.988, 0.988, 0.984);  // #FCFCFB editorial paper
  vec3 bg = mix(bgLight, bgDark, uDark);

  vec3 accentCobalt = mix(vec3(0.059, 0.298, 0.506), vec3(0.376, 0.647, 0.980), uDark);
  vec3 accentCrimson = mix(vec3(0.725, 0.110, 0.110), vec3(0.972, 0.443, 0.443), uDark);
  vec3 activeAccent = mix(accentCobalt, accentCrimson, smoothstep(0.02, 0.42, uEntropy));

  float radial = exp(-dot(pUv, pUv) * 2.1);
  bg += activeAccent * radial * mix(0.055, 0.145, uDark);

  // Ray setup
  vec3 ro = vec3(0.0, 0.0, 3.65);
  vec3 rd = normalize(vec3(pUv, -1.55));
  mat3 rot = quatToMat3(uQuat);

  float t = 0.0;
  float d = 0.0;
  bool hit = false;
  for (int i = 0; i < 42; i++) {
    vec3 pos = ro + rd * t;
    d = mapScene(pos, rot);
    if (d < 0.004) {
      hit = true;
      break;
    }
    if (t > 6.5) break;
    t += d * 0.85;
  }

  vec3 col = bg;
  if (hit) {
    vec3 pos = ro + rd * t;
    vec3 n = calcNormal(pos, rot);
    vec3 v = -rd;
    vec3 l1 = normalize(vec3(uPointer.x * 2.2 + 0.8, uPointer.y * 1.8 + 1.2, 2.2));
    vec3 l2 = normalize(vec3(-1.4, -0.8, 1.3));

    float diff1 = max(dot(n, l1), 0.0);
    float diff2 = max(dot(n, l2), 0.0);
    float shininess = mix(96.0, 10.0, clamp(uRoughness, 0.05, 1.0));
    vec3 h1 = normalize(l1 + v);
    float spec = pow(max(dot(n, h1), 0.0), shininess) * mix(1.0, 0.25, uRoughness);
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.2);

    vec3 baseDark = vec3(0.075, 0.092, 0.135);
    vec3 baseLight = vec3(0.89, 0.92, 0.96);
    vec3 baseMat = mix(baseLight, baseDark, uDark);

    // Subtle refraction iridescence tinted by entropy / cobalt
    vec3 irid = 0.5 + 0.5 * cos(6.28318 * (fresnel * 0.75 + uEntropy * 0.85 + vec3(0.55, 0.62, 0.72)));
    vec3 rimCol = mix(activeAccent, irid, 0.35 + uEntropy * 0.45);

    vec3 lit = baseMat * (0.28 + diff1 * 0.58 + diff2 * 0.22);
    lit += rimCol * fresnel * mix(0.65, 1.15, uDark);
    lit += mix(vec3(1.0), activeAccent, 0.22) * spec * mix(0.75, 1.1, uDark);

    // Subtle entropy crack lines when tampered
    if (uEntropy > 0.02) {
      float crack = smoothstep(0.68, 0.92, noise3D(pos * 9.0 + vec3(uTime * 1.4)));
      lit += accentCrimson * crack * uEntropy * 1.35;
    }

    float blendAlpha = mix(0.46, 0.76, uDark);
    col = mix(bg, lit, blendAlpha);
  }

  // Subtle architectural grid dust / film grain for tactile texture (prevents color banding)
  float grain = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.018;
  col += grain;

  // Gentle vignette
  float vig = smoothstep(1.38, 0.35, length(uv));
  col = mix(col * mix(0.97, 0.76, uDark), col, vig);

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function CryptographicStageWebGL() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useAppContext();
  const pathname = usePathname();
  const [fallbackActive, setFallbackActive] = useState(false);

  const themeTargetRef = useRef(theme === "dark" ? 1 : 0);
  const morphTargetRef = useRef(0);
  const sectionIdxRef = useRef(0);

  useEffect(() => {
    themeTargetRef.current = theme === "dark" ? 1 : 0;
  }, [theme]);

  useEffect(() => {
    if (pathname.startsWith("/verify") || pathname.startsWith("/verifier")) {
      morphTargetRef.current = 1.0;
      sectionIdxRef.current = 7;
    } else if (pathname.startsWith("/blueprint")) {
      morphTargetRef.current = 1.6;
      sectionIdxRef.current = 3;
    } else if (pathname.startsWith("/cv")) {
      morphTargetRef.current = 2.0;
      sectionIdxRef.current = 2;
    } else {
      morphTargetRef.current = 0;
      sectionIdxRef.current = 0;
    }
  }, [pathname]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
      preserveDrawingBuffer: false,
    });

    if (!gl) {
      setFallbackActive(true);
      emitSpatialTelemetry({
        fps: 0,
        scrollVelocity: 0,
        entropy: 0,
        tampered: false,
        morphIndex: 0,
        quat: [0, 0, 0, 1],
        webglActive: false,
      });
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      setFallbackActive(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallbackActive(true);
      return;
    }

    const quad = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const locs = {
      res: gl.getUniformLocation(program, "uResolution"),
      time: gl.getUniformLocation(program, "uTime"),
      pointer: gl.getUniformLocation(program, "uPointer"),
      quat: gl.getUniformLocation(program, "uQuat"),
      roughness: gl.getUniformLocation(program, "uRoughness"),
      noiseScale: gl.getUniformLocation(program, "uNoiseScale"),
      entropy: gl.getUniformLocation(program, "uEntropy"),
      morph: gl.getUniformLocation(program, "uMorph"),
      scrollVel: gl.getUniformLocation(program, "uScrollVel"),
      dark: gl.getUniformLocation(program, "uDark"),
      focusOffset: gl.getUniformLocation(program, "uFocusOffset"),
    };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let currentQuat: Quat = normalizeQuat([0.14, -0.22, 0.04, 0.96]);
    let targetQuat: Quat = currentQuat;
    let userOverrideQuat = false;
    let autoSpin = true;

    let roughness = 0.28;
    let targetRoughness = 0.28;
    let noiseScale = 0.26;
    let targetNoiseScale = 0.26;
    let entropy = 0;
    let targetEntropy = 0;
    let tampered = false;
    let morph = morphTargetRef.current;
    let darkMix = themeTargetRef.current;
    let focusOffset = 0.32;

    const pointer = { x: 0.1, y: 0.1, tx: 0.1, ty: 0.1 };
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let width = 1;
    let height = 1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
      // Slight downscale for smooth 60fps raymarching on mobile & ultrawide GPUs
      const scale = window.innerWidth < 640 ? 0.65 : 0.72;
      width = Math.max(1, Math.floor(window.innerWidth * dpr * scale));
      height = Math.max(1, Math.floor(window.innerHeight * dpr * scale));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    };

    resize();

    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = 1 - (e.clientY / window.innerHeight) * 2;
    };

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScrollY;
      lastScrollY = y;
      scrollVelocity = Math.max(-2.2, Math.min(2.2, scrollVelocity * 0.7 + dy * 0.015));
    };

    const onEntropy = (e: Event) => {
      const detail = (e as CustomEvent<SpatialEntropyPayload>).detail;
      if (!detail) return;
      targetEntropy = Math.max(0, Math.min(1, detail.entropy));
      tampered = Boolean(detail.tampered);
    };

    const onSection = (e: Event) => {
      const detail = (e as CustomEvent<SpatialSectionPayload>).detail;
      if (!detail) return;
      sectionIdxRef.current = detail.sectionIndex;
      morphTargetRef.current = (detail.sectionIndex % 3);
      if (!userOverrideQuat) {
        const angle = detail.sectionIndex * 0.55;
        targetQuat = multiplyQuat(
          quatFromAxisAngle([0, 1, 0], angle),
          quatFromAxisAngle([1, 0, 0], 0.18 + (detail.sectionIndex % 2) * 0.14)
        );
      }
    };

    const onLab = (e: Event) => {
      const detail = (e as CustomEvent<SpatialLabPayload>).detail;
      if (!detail) return;
      if (detail.reset) {
        targetRoughness = 0.28;
        targetNoiseScale = 0.26;
        targetQuat = normalizeQuat([0.14, -0.22, 0.04, 0.96]);
        userOverrideQuat = false;
        autoSpin = true;
        return;
      }
      if (typeof detail.roughness === "number") targetRoughness = detail.roughness;
      if (typeof detail.noiseScale === "number") targetNoiseScale = detail.noiseScale;
      if (typeof detail.autoSpin === "boolean") autoSpin = detail.autoSpin;
      if (detail.quat) {
        userOverrideQuat = true;
        targetQuat = normalizeQuat(detail.quat);
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("ep:spatial-entropy", onEntropy);
    window.addEventListener("ep:spatial-section", onSection);
    window.addEventListener("ep:spatial-lab", onLab);

    let rafId = 0;
    let lastTime = performance.now();
    let frameCount = 0;
    let fpsClock = lastTime;
    let currentFps = 60;
    let elapsed = 0;
    let disposed = false;

    const renderFrame = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      frameCount++;
      if (now - fpsClock >= 650) {
        currentFps = Math.round((frameCount * 1000) / (now - fpsClock));
        frameCount = 0;
        fpsClock = now;
        emitSpatialTelemetry({
          fps: currentFps,
          scrollVelocity: Number(scrollVelocity.toFixed(2)),
          entropy: Number(entropy.toFixed(3)),
          tampered,
          morphIndex: sectionIdxRef.current,
          quat: currentQuat,
          webglActive: true,
        });
      }

      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;
      scrollVelocity *= 0.91;

      if (autoSpin && !reducedMotion) {
        const spinStep = quatFromAxisAngle([0, 1, 0], dt * (0.16 + Math.abs(scrollVelocity) * 0.38));
        targetQuat = multiplyQuat(spinStep, targetQuat);
      }

      currentQuat = slerpQuat(currentQuat, targetQuat, Math.min(1, dt * 6.5));
      roughness += (targetRoughness - roughness) * Math.min(1, dt * 7);
      noiseScale += (targetNoiseScale - noiseScale) * Math.min(1, dt * 7);
      entropy += (targetEntropy - entropy) * Math.min(1, dt * 8);
      morph += (morphTargetRef.current - morph) * Math.min(1, dt * 3.5);
      darkMix += (themeTargetRef.current - darkMix) * Math.min(1, dt * 5.2);

      const targetOffset =
        window.innerWidth < 1024 ? 0.0 : sectionIdxRef.current === 0 ? 0.36 : 0.06;
      focusOffset += (targetOffset - focusOffset) * Math.min(1, dt * 3.2);

      gl.useProgram(program);
      gl.uniform2f(locs.res, width, height);
      gl.uniform1f(locs.time, elapsed);
      gl.uniform2f(locs.pointer, pointer.x, pointer.y);
      gl.uniform4f(locs.quat, currentQuat[0], currentQuat[1], currentQuat[2], currentQuat[3]);
      gl.uniform1f(locs.roughness, roughness);
      gl.uniform1f(locs.noiseScale, noiseScale);
      gl.uniform1f(locs.entropy, entropy);
      gl.uniform1f(locs.morph, morph);
      gl.uniform1f(locs.scrollVel, scrollVelocity);
      gl.uniform1f(locs.dark, darkMix);
      gl.uniform1f(locs.focusOffset, focusOffset);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame(lastTime);

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("ep:spatial-entropy", onEntropy);
      window.removeEventListener("ep:spatial-section", onSection);
      window.removeEventListener("ep:spatial-lab", onLab);
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, []);

  if (fallbackActive) {
    return (
      <div
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(65% 65% at 68% 22%, var(--bg-seal) 0%, var(--bg-canvas) 72%)",
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 h-full w-full -z-10"
      style={{
        opacity: theme === "dark" ? 0.96 : 0.85,
        transition: "opacity 280ms var(--ease-out-expo)",
      }}
    />
  );
}
