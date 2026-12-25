"use client";

import React, { useEffect, useRef, useState } from "react";
import { useAppContext } from "@/components/AppProviders";
import type { Locale } from "@/types/portfolio";
import {
  SPRING_PRESETS,
  applyMagneticDetent,
  isSpringSettled,
  stepSpring1D,
} from "@/lib/physics";
import { playTactileFeedback } from "@/lib/tactile-audio";

interface DualModeSpecimenPreviewProps {
  domainName: string;
  keyFragment: string;
  verifyCode?: string | null;
  payloadHash?: string | null;
  locale: Locale;
}

/**
 * Interactive X-Ray Drag Split-Slider with spring-damper inertia and 50% magnetic detent:
 * Left side shows the Public Editorial Light Surface; right side reveals
 * the underlying Dark Cryptographic W3C JSON-LD Proof layer.
 */
export function DualModeSpecimenPreview({
  domainName,
  keyFragment,
  verifyCode,
  payloadHash,
  locale,
}: DualModeSpecimenPreviewProps) {
  const { theme, toggleTheme } = useAppContext();
  const isVi = locale === "vi";
  const [splitPercent, setSplitPercent] = useState(50);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const springRef = useRef({ position: 50, velocity: 0 });
  const targetRef = useRef(50);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);
  const wasSnappedRef = useRef(true);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const stepSlider = (now: number) => {
    const dt = (now - lastTimeRef.current) / 1000;
    lastTimeRef.current = now;
    springRef.current = stepSpring1D(
      springRef.current,
      targetRef.current,
      SPRING_PRESETS.xrayDetent,
      dt
    );
    const s = springRef.current;
    if (isSpringSettled(s, targetRef.current, 0.08, 0.4)) {
      s.position = targetRef.current;
      s.velocity = 0;
      setSplitPercent(Math.round(s.position * 10) / 10);
      rafRef.current = null;
      return;
    }
    setSplitPercent(Math.round(s.position * 10) / 10);
    rafRef.current = window.requestAnimationFrame(stepSlider);
  };

  const animateTo = (nextRaw: number) => {
    const clamped = Math.max(8, Math.min(92, nextRaw));
    const { value, snapped } = applyMagneticDetent(clamped, 50, 3.6, 0.72);
    if (snapped && !wasSnappedRef.current) {
      playTactileFeedback("detent", 6);
    }
    wasSnappedRef.current = snapped;
    targetRef.current = value;
    if (rafRef.current === null) {
      lastTimeRef.current = performance.now();
      rafRef.current = window.requestAnimationFrame(stepSlider);
    }
  };

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    animateTo(raw);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
    }
  };

  const shortHash = payloadHash ? `${payloadHash.slice(0, 18)}...${payloadHash.slice(-6)}` : "sha256:verified";

  return (
    <div
      aria-label={
        isVi
          ? "Thanh kéo X-Ray đối chiếu giao diện công khai và lớp bằng chứng mật mã"
          : "X-Ray drag slider comparing public UI and cryptographic proof layer"
      }
      className="media-fade-enter rounded-xl border overflow-hidden"
      style={{
        backgroundColor: "var(--bg-canvas)",
        borderColor: "var(--border-hairline)",
      }}
    >
      {/* Top Toolbar */}
      <div
        className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <span className="text-xs font-semibold truncate" style={{ color: "var(--ink-primary)" }}>
          {isVi
            ? "X-Ray: Kéo thanh trượt soi Giao diện / Mật mã JSON-LD"
            : "X-Ray: Drag slider to inspect UI / JSON-LD Proof"}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (theme !== "light") toggleTheme();
            }}
            aria-pressed={theme === "light"}
            className="min-h-[26px] px-2 rounded-md font-mono-tech text-[10px] font-semibold border transition-colors"
            style={{
              backgroundColor: theme === "light" ? "var(--bg-seal)" : "transparent",
              borderColor: theme === "light" ? "var(--accent-seal)" : "var(--border-hairline)",
              color: theme === "light" ? "var(--accent-seal)" : "var(--ink-muted)",
            }}
          >
            Light
          </button>
          <button
            type="button"
            onClick={() => {
              if (theme !== "dark") toggleTheme();
            }}
            aria-pressed={theme === "dark"}
            className="min-h-[26px] px-2 rounded-md font-mono-tech text-[10px] font-semibold border transition-colors"
            style={{
              backgroundColor: theme === "dark" ? "var(--bg-seal)" : "transparent",
              borderColor: theme === "dark" ? "var(--accent-seal)" : "var(--border-hairline)",
              color: theme === "dark" ? "var(--accent-seal)" : "var(--ink-muted)",
            }}
          >
            Dark
          </button>
        </div>
      </div>

      {/* Interactive Split Stage */}
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative h-[228px] sm:h-[214px] w-full select-none cursor-ew-resize overflow-hidden touch-none"
      >
        {/* UNDERLAYER: Dark Cryptographic JSON-LD X-Ray */}
        <div
          className="absolute inset-0 p-4 sm:p-5 flex flex-col justify-between"
          style={{
            background: "linear-gradient(145deg, #0b1120 0%, #0f172a 58%, #0d213d 100%)",
            color: "#e2e8f0",
          }}
        >
          <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono-tech">
            <span className="text-blue-300 font-semibold">X-RAY // W3C JSON-LD PROOF</span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
              ED25519 VALID
            </span>
          </div>

          <pre className="font-mono-tech text-[10.5px] sm:text-[11px] leading-relaxed text-slate-200 overflow-hidden m-0 whitespace-pre-wrap break-all">
{`{
  "issuer": "did:web:${domainName}",
  "keyId": "#${keyFragment}",
  "verifyCode": "${verifyCode || "UTE-PRJ-2026-01"}",
  "digestSha256": "${shortHash}",
  "proofType": "Ed25519Signature2020"
}`}
          </pre>

          <div className="flex items-center justify-between text-[10px] font-mono-tech text-slate-400">
            <span>DARK OBSIDIAN / AA 7.6:1</span>
            <span className="text-blue-300">/.well-known/did.json</span>
          </div>
        </div>

        {/* OVERLAYER: Light Public Editorial UI (clipped by splitPercent) */}
        <div
          className="absolute inset-0 p-4 sm:p-5 flex flex-col justify-between"
          style={{
            clipPath: `inset(0 ${100 - splitPercent}% 0 0)`,
            backgroundColor: "#fcfcfb",
            color: "#0e1116",
          }}
        >
          <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono-tech">
            <span className="font-bold" style={{ color: "#0f4c81" }}>
              PUBLIC UI // PAPER LIGHT
            </span>
            <span
              className="px-2 py-0.5 rounded font-semibold"
              style={{ backgroundColor: "#edf4fc", color: "#0f4c81" }}
            >
              {verifyCode || "VERIFIED"}
            </span>
          </div>

          <div className="space-y-2.5 max-w-[76%]">
            <p className="text-sm sm:text-base font-bold leading-snug" style={{ color: "#0e1116" }}>
              Phạm Nguyễn Hưng / {domainName}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div
                className="rounded-lg border px-2.5 py-2"
                style={{ backgroundColor: "#f4f5f7", borderColor: "#e4e7ec" }}
              >
                <span className="block font-mono-tech text-[9.5px]" style={{ color: "#555f6e" }}>
                  IDENTITY
                </span>
                <span className="block font-mono-tech text-[11px] font-semibold" style={{ color: "#0e1116" }}>
                  eKYC .id.vn
                </span>
              </div>
              <div
                className="rounded-lg border px-2.5 py-2"
                style={{ backgroundColor: "#edf4fc", borderColor: "#d6e4f5" }}
              >
                <span className="block font-mono-tech text-[9.5px]" style={{ color: "#0f4c81" }}>
                  CRYPTO
                </span>
                <span className="block font-mono-tech text-[11px] font-semibold" style={{ color: "#0f4c81" }}>
                  SHA-256 + Ed25519
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono-tech" style={{ color: "#555f6e" }}>
            <span>LIGHT PAPER / AA 8.6:1</span>
            <span style={{ color: "#0f4c81" }}>WCAG Verified</span>
          </div>
        </div>

        {/* Draggable Divider Line & Handle */}
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 w-[2px] pointer-events-none z-10"
          style={{
            left: `${splitPercent}%`,
            backgroundColor: "var(--accent-seal)",
            boxShadow: "0 0 12px rgba(15, 76, 129, 0.5)",
          }}
        >
          <div
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-2 flex items-center justify-center font-mono-tech text-[11px] font-bold shadow-md"
            style={{
              backgroundColor: "var(--bg-canvas)",
              borderColor: "var(--accent-seal)",
              color: "var(--accent-seal)",
            }}
          >
            ↔
          </div>
        </div>
      </div>

      {/* Accessible Keyboard Range Control */}
      <div
        className="px-4 py-2 border-t flex items-center justify-between gap-3 text-[10.5px] font-mono-tech"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-hairline)",
          color: "var(--ink-muted)",
        }}
      >
        <span>{isVi ? "Giao diện công khai" : "Public UI"}</span>
        <input
          type="range"
          min={8}
          max={92}
          value={Math.round(splitPercent)}
          onChange={(e) => setSplitPercent(Number(e.target.value))}
          aria-label={
            isVi
              ? "Tỷ lệ thanh kéo X-Ray giữa giao diện và mật mã JSON-LD"
              : "X-Ray split ratio between UI and JSON-LD proof"
          }
          className="w-36 sm:w-48 accent-[var(--accent-seal)] cursor-pointer"
        />
        <span>JSON-LD ({Math.round(100 - splitPercent)}%)</span>
      </div>
    </div>
  );
}
