export interface SpringConfig {
  mass: number;
  stiffness: number;
  damping: number;
}

export interface Spring1DState {
  position: number;
  velocity: number;
}

export interface Spring2DState {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export type Quat = [number, number, number, number]; // [x, y, z, w]

export const SPRING_PRESETS: Record<
  "passTilt" | "magneticSlot" | "xrayDetent" | "sealPress" | "cameraQuat",
  SpringConfig
> = {
  passTilt: { mass: 1.2, stiffness: 190, damping: 20 },
  magneticSlot: { mass: 0.8, stiffness: 280, damping: 22 },
  xrayDetent: { mass: 0.9, stiffness: 320, damping: 26 },
  sealPress: { mass: 0.7, stiffness: 360, damping: 24 },
  cameraQuat: { mass: 1.5, stiffness: 110, damping: 21 },
};

export function clampDt(dtSeconds: number, maxDt = 0.032): number {
  if (!Number.isFinite(dtSeconds) || dtSeconds <= 0) return 0.016;
  return Math.min(dtSeconds, maxDt);
}

/**
 * Semi-implicit Euler spring-damper integrator for 1D physical motion.
 * Preserves momentum on release and resists jitter on variable frame rates.
 */
export function stepSpring1D(
  state: Spring1DState,
  target: number,
  config: SpringConfig,
  dtSeconds: number
): Spring1DState {
  const dt = clampDt(dtSeconds);
  const displacement = state.position - target;
  const force = -config.stiffness * displacement - config.damping * state.velocity;
  const accel = force / config.mass;
  const velocity = state.velocity + accel * dt;
  const position = state.position + velocity * dt;
  return { position, velocity };
}

export function stepSpring2D(
  state: Spring2DState,
  targetX: number,
  targetY: number,
  config: SpringConfig,
  dtSeconds: number
): Spring2DState {
  const sx = stepSpring1D({ position: state.x, velocity: state.vx }, targetX, config, dtSeconds);
  const sy = stepSpring1D({ position: state.y, velocity: state.vy }, targetY, config, dtSeconds);
  return {
    x: sx.position,
    y: sy.position,
    vx: sx.velocity,
    vy: sy.velocity,
  };
}

export function isSpringSettled(
  state: Spring1DState,
  target: number,
  posEps = 0.01,
  velEps = 0.01
): boolean {
  return Math.abs(state.position - target) <= posEps && Math.abs(state.velocity) <= velEps;
}

/**
 * Smooth Gaussian proximity curve used by FloatingGlassDock magnification.
 */
export function gaussianFalloff(distance: number, sigma = 54): number {
  if (sigma <= 0) return 0;
  const ratio = distance / sigma;
  return Math.exp(-(ratio * ratio) * 0.5);
}

/**
 * Soft magnetic detent for X-Ray split slider near midpoint (50%).
 */
export function applyMagneticDetent(
  value: number,
  detent = 50,
  radius = 3.2,
  pullStrength = 0.65
): { value: number; snapped: boolean } {
  const delta = value - detent;
  const absDelta = Math.abs(delta);
  if (absDelta > radius) {
    return { value, snapped: false };
  }
  if (absDelta < 0.9) {
    return { value: detent, snapped: true };
  }
  const t = 1 - absDelta / radius;
  return {
    value: value - delta * t * pullStrength,
    snapped: absDelta < 1.5,
  };
}

export function normalizeQuat(q: Quat): Quat {
  const len = Math.hypot(q[0], q[1], q[2], q[3]);
  if (len < 1e-6) return [0, 0, 0, 1];
  return [q[0] / len, q[1] / len, q[2] / len, q[3] / len];
}

export function quatFromAxisAngle(axis: [number, number, number], radians: number): Quat {
  const len = Math.hypot(axis[0], axis[1], axis[2]) || 1;
  const half = radians * 0.5;
  const s = Math.sin(half) / len;
  return normalizeQuat([axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(half)]);
}

export function multiplyQuat(a: Quat, b: Quat): Quat {
  const [ax, ay, az, aw] = a;
  const [bx, by, bz, bw] = b;
  return normalizeQuat([
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz,
  ]);
}

export function slerpQuat(a: Quat, b: Quat, tRaw: number): Quat {
  const t = Math.max(0, Math.min(1, tRaw));
  let dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  let bAdj: Quat = b;
  if (dot < 0) {
    dot = -dot;
    bAdj = [-b[0], -b[1], -b[2], -b[3]];
  }
  if (dot > 0.9995) {
    return normalizeQuat([
      a[0] + t * (bAdj[0] - a[0]),
      a[1] + t * (bAdj[1] - a[1]),
      a[2] + t * (bAdj[2] - a[2]),
      a[3] + t * (bAdj[3] - a[3]),
    ]);
  }
  const theta0 = Math.acos(Math.max(-1, Math.min(1, dot)));
  const sinTheta0 = Math.sin(theta0);
  const wA = Math.sin((1 - t) * theta0) / sinTheta0;
  const wB = Math.sin(t * theta0) / sinTheta0;
  return normalizeQuat([
    wA * a[0] + wB * bAdj[0],
    wA * a[1] + wB * bAdj[1],
    wA * a[2] + wB * bAdj[2],
    wA * a[3] + wB * bAdj[3],
  ]);
}

export const QUAT_PRESETS: Record<"+Z" | "-Z" | "+X" | "-X" | "+Y" | "-Y", Quat> = {
  "+Z": [0, 0, 0, 1],
  "-Z": quatFromAxisAngle([0, 1, 0], Math.PI),
  "+X": quatFromAxisAngle([0, 1, 0], -Math.PI / 2),
  "-X": quatFromAxisAngle([0, 1, 0], Math.PI / 2),
  "+Y": quatFromAxisAngle([1, 0, 0], Math.PI / 2),
  "-Y": quatFromAxisAngle([1, 0, 0], -Math.PI / 2),
};

export function quatToLabel(q: Quat): string {
  return `${q[0].toFixed(2)}, ${q[1].toFixed(2)}, ${q[2].toFixed(2)}, ${q[3].toFixed(2)}`;
}
