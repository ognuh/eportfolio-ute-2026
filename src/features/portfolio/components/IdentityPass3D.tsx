"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Locale, ProfileRecord } from "@/types/portfolio";
import { CandidateAvatar } from "@/components/CandidateAvatar";
import {
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  KeyFingerprintIcon,
  ShieldSealIcon,
} from "@/components/Icons";
import {
  computeHashAvalanche,
  sha256HexBrowser,
  type HashAvalancheDiff,
} from "@/features/verification/utils/client-crypto";
import { useAppContext } from "@/components/AppProviders";
import {
  SPRING_PRESETS,
  isSpringSettled,
  stepSpring2D,
} from "@/lib/physics";
import { emitSpatialEntropy } from "@/lib/spatial-events";
import { playTactileFeedback } from "@/lib/tactile-audio";

interface IdentityPass3DProps {
  profile: ProfileRecord;
  monogram: string;
  didWeb: string;
  keyFragment: string;
  verifiedCount: number;
  totalVerifications: number;
  storageEngine: "postgresql" | "local-dev-json";
  locale: Locale;
  onCopyDid: () => void;
}

type TrustNodeId = "ekyc" | "tls" | "did" | "ed25519";

export function IdentityPass3D({
  profile,
  monogram,
  didWeb,
  keyFragment,
  verifiedCount,
  totalVerifications,
  storageEngine,
  locale,
  onCopyDid,
}: IdentityPass3DProps) {
  const { recordIntent } = useAppContext();
  const isEn = locale === "en";
  const [isFlipped, setIsFlipped] = useState(false);
  const [activeNode, setActiveNode] = useState<TrustNodeId>("ed25519");
  const [copiedDidLocal, setCopiedDidLocal] = useState(false);

  // Live WebCrypto SHA-256 Avalanche state
  const [isTampered, setIsTampered] = useState(false);
  const [baseHash, setBaseHash] = useState<string>("");
  const [liveHash, setLiveHash] = useState<string>("");
  const [avalanche, setAvalanche] = useState<HashAvalancheDiff | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);
  const targetTiltRef = useRef({ rx: 0, ry: 0 });
  const springTiltRef = useRef({ x: 0, y: 0, vx: 0, vy: 0 });
  const touchDragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    vx: number;
  }>({ active: false, startX: 0, startY: 0, lastX: 0, lastTime: 0, vx: 0 });

  const canonicalBase = useMemo(
    () =>
      `did:${didWeb}|code:UTE-PRJ-2026-01|mssv:${profile.studentId}|class:${profile.className}|status:VERIFIED`,
    [didWeb, profile.studentId, profile.className]
  );

  const canonicalMutated = useMemo(
    () =>
      `did:${didWeb}|code:UTE-PRJ-2026-01|mssv:${profile.studentId}|class:${profile.className}|status:VERIFIE0`,
    [didWeb, profile.studentId, profile.className]
  );

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (typeof globalThis.crypto?.subtle === "undefined") return;
      const orig = baseHash || (await sha256HexBrowser(canonicalBase));
      if (!active) return;
      if (!baseHash) setBaseHash(orig);

      const nextPayload = isTampered ? canonicalMutated : canonicalBase;
      const computed = isTampered ? await sha256HexBrowser(nextPayload) : orig;
      if (!active) return;
      const diff = computeHashAvalanche(orig, computed);
      setLiveHash(computed);
      setAvalanche(diff);
      emitSpatialEntropy({
        entropy: isTampered ? diff.changedBits / Math.max(1, diff.totalBits) : 0,
        tampered: isTampered,
        source: "identity-pass-3d",
      });
    };
    void run();
    return () => {
      active = false;
    };
  }, [isTampered, baseHash, canonicalBase, canonicalMutated]);

  // Listen to Command Palette actions (ep:pass-action)
  useEffect(() => {
    const onPassAction = (e: Event) => {
      const detail = (e as CustomEvent<{ action?: string }>).detail;
      if (!detail?.action) return;
      if (detail.action === "flip") {
        setIsFlipped((prev) => !prev);
        recordIntent("flip_pass");
        stageRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (detail.action === "tamper") {
        setIsFlipped(true);
        setActiveNode("ed25519");
        setIsTampered((prev) => !prev);
        recordIntent("tamper_test");
        stageRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (detail.action === "reset") {
        setIsTampered(false);
        setIsFlipped(false);
        emitSpatialEntropy({ entropy: 0, tampered: false, source: "identity-pass-reset" });
      }
    };
    window.addEventListener("ep:pass-action", onPassAction);
    return () => window.removeEventListener("ep:pass-action", onPassAction);
  }, [recordIntent]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      emitSpatialEntropy({ entropy: 0, tampered: false, source: "identity-pass-unmount" });
    };
  }, []);

  const stepTiltAnimation = (now: number) => {
    const el = tiltRef.current;
    if (!el) {
      rafRef.current = null;
      return;
    }
    const dt = (now - lastFrameRef.current) / 1000;
    lastFrameRef.current = now;

    springTiltRef.current = stepSpring2D(
      springTiltRef.current,
      targetTiltRef.current.rx,
      targetTiltRef.current.ry,
      SPRING_PRESETS.passTilt,
      dt
    );

    const s = springTiltRef.current;
    el.style.transform = `rotateX(${s.x.toFixed(2)}deg) rotateY(${s.y.toFixed(2)}deg)`;

    const settledX = isSpringSettled({ position: s.x, velocity: s.vx }, targetTiltRef.current.rx, 0.04, 0.2);
    const settledY = isSpringSettled({ position: s.y, velocity: s.vy }, targetTiltRef.current.ry, 0.04, 0.2);

    if (!settledX || !settledY) {
      rafRef.current = window.requestAnimationFrame(stepTiltAnimation);
    } else {
      s.x = targetTiltRef.current.rx;
      s.y = targetTiltRef.current.ry;
      s.vx = 0;
      s.vy = 0;
      el.style.transform = `rotateX(${s.x.toFixed(2)}deg) rotateY(${s.y.toFixed(2)}deg)`;
      rafRef.current = null;
    }
  };

  const kickTiltLoop = () => {
    if (rafRef.current === null) {
      lastFrameRef.current = performance.now();
      rafRef.current = window.requestAnimationFrame(stepTiltAnimation);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    touchDragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      vx: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = tiltRef.current;
    if (!el) return;

    if (e.pointerType !== "mouse" && touchDragRef.current.active) {
      const now = performance.now();
      const dt = Math.max(0.008, (now - touchDragRef.current.lastTime) / 1000);
      touchDragRef.current.vx = (e.clientX - touchDragRef.current.lastX) / dt;
      touchDragRef.current.lastX = e.clientX;
      touchDragRef.current.lastTime = now;

      const dx = Math.max(-140, Math.min(140, e.clientX - touchDragRef.current.startX));
      const dy = Math.max(-90, Math.min(90, e.clientY - touchDragRef.current.startY));
      targetTiltRef.current = {
        rx: -dy * 0.14,
        ry: dx * 0.18,
      };
      kickTiltLoop();
      return;
    }

    if (e.pointerType !== "mouse") return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    targetTiltRef.current = {
      rx: (0.5 - py) * 16,
      ry: (px - 0.5) * 19,
    };

    el.classList.add("is-hovering");
    el.style.setProperty("--pass-gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--pass-gy", `${(py * 100).toFixed(1)}%`);
    kickTiltLoop();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" || !touchDragRef.current.active) return;
    const vx = touchDragRef.current.vx;
    const totalDx = e.clientX - touchDragRef.current.startX;
    touchDragRef.current.active = false;
    targetTiltRef.current = { rx: 0, ry: 0 };
    kickTiltLoop();

    if (Math.abs(vx) > 650 || Math.abs(totalDx) > 85) {
      setIsFlipped((prev) => !prev);
      playTactileFeedback("flip", 10);
      recordIntent("flip_pass");
    }
  };

  const handlePointerLeave = () => {
    const el = tiltRef.current;
    if (!el) return;
    touchDragRef.current.active = false;
    targetTiltRef.current = { rx: 0, ry: 0 };
    el.classList.remove("is-hovering");
    kickTiltLoop();
  };

  const handleFrontClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("a, button")) return;
    setIsFlipped(true);
    playTactileFeedback("flip", 8);
    recordIntent("flip_pass");
  };

  const handleFrontKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setIsFlipped(true);
      playTactileFeedback("flip", 8);
      recordIntent("flip_pass");
    }
  };

  const handleCopyDidClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onCopyDid();
    playTactileFeedback("detent", 6);
    setCopiedDidLocal(true);
    window.setTimeout(() => setCopiedDidLocal(false), 1600);
  };

  const handleTamperToggle = (e: React.PointerEvent<HTMLButtonElement> | React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setActiveNode("ed25519");
    recordIntent("tamper_test");
    setIsTampered((prev) => {
      const next = !prev;
      playTactileFeedback(next ? "fracture" : "sealLock", next ? 16 : 8);
      return next;
    });
  };

  const trustNodes: {
    id: TrustNodeId;
    step: string;
    short: string;
    detail: string;
    href: string;
    cta: string;
    external?: boolean;
  }[] = [
    {
      id: "ekyc",
      step: "01",
      short: "eKYC",
      detail: isEn
        ? `${profile.domainName} verified via VNNIC eKYC and linked to VNNIC Digital CV.`
        : `${profile.domainName} đã xác thực eKYC qua Tino/VNNIC và gắn CV Số.`,
      href: "/blueprint",
      cta: isEn ? "Blueprint (K3)" : "Phác thảo (K3)",
    },
    {
      id: "tls",
      step: "02",
      short: "TLS 1.3",
      detail: isEn
        ? `Strict CSP, HSTS (2y), COOP/CORP, and live ${storageEngine} check.`
        : `Strict CSP, HSTS (2 năm), COOP/CORP và kiểm tra ${storageEngine}.`,
      href: "/api/health",
      cta: "/api/health",
      external: true,
    },
    {
      id: "did",
      step: "03",
      short: "did:web",
      detail: isEn
        ? `Public Ed25519 key (${didWeb}#${keyFragment}) at /.well-known/did.json.`
        : `Khóa công khai (${didWeb}#${keyFragment}) tại /.well-known/did.json.`,
      href: "/.well-known/did.json",
      cta: "did.json",
      external: true,
    },
    {
      id: "ed25519",
      step: "04",
      short: "Ed25519",
      detail: isEn
        ? `${verifiedCount}/${totalVerifications} records signed with SHA-256 + Ed25519.`
        : `${verifiedCount}/${totalVerifications} minh chứng đã ký SHA-256 + Ed25519.`,
      href: "/verify/UTE-PRJ-2026-01",
      cta: isEn ? "Full Sandbox" : "Mở Sandbox",
    },
  ];

  const currentTrust = trustNodes.find((n) => n.id === activeNode) || trustNodes[3];
  const visibleSegments = avalanche
    ? avalanche.segments.slice(0, 32)
    : Array.from({ length: 32 }, (_, idx) => ({
        char: liveHash[idx] || "-",
        changed: false,
      }));

  return (
    <div ref={stageRef} className="pass-3d-stage">
      <div
        ref={tiltRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        className="pass-3d-tilt"
      >
        <div className={`pass-3d-flipper select-none ${isFlipped ? "is-flipped" : ""}`}>
          {/* ================= FRONT FACE ================= */}
          <div
            aria-hidden={isFlipped}
            onClick={handleFrontClick}
            onKeyDown={handleFrontKeyDown}
            tabIndex={isFlipped ? -1 : 0}
            className="pass-3d-face pass-3d-front pass-z-plane cursor-pointer"
          >
            <div aria-hidden="true" className="pass-3d-glare" />
            <svg
              aria-hidden="true"
              viewBox="0 0 200 200"
              fill="none"
              className="pass-z-1 pointer-events-none absolute -right-14 -top-14 w-56 h-56 opacity-[0.14] z-0"
              style={{ color: "var(--accent-seal)" }}
            >
              <circle cx="100" cy="100" r="92" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 4" />
              <circle cx="100" cy="100" r="72" stroke="currentColor" strokeWidth="0.8" />
              <circle cx="100" cy="100" r="52" stroke="currentColor" strokeWidth="0.8" strokeDasharray="6 3" />
              <circle cx="100" cy="100" r="32" stroke="currentColor" strokeWidth="0.8" />
            </svg>

            {/* Top Bar */}
            <div className="pass-z-2 relative z-10 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p
                  className="font-mono-tech text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: "var(--accent-seal)" }}
                >
                  Digital Identity Pass
                </p>
                <p
                  className="font-mono-tech text-[11px] mt-0.5 truncate"
                  style={{ color: "var(--ink-muted)" }}
                >
                  VNNIC eKYC / UTE Danang
                </p>
              </div>
              <div className="pass-smart-chip" aria-hidden="true">
                <svg width="40" height="28" viewBox="0 0 40 28" fill="none">
                  <path
                    d="M13 0V28M27 0V28M0 9H13M27 9H40M0 19H13M27 19H40"
                    stroke="rgba(15,76,129,0.34)"
                    strokeWidth="1"
                  />
                </svg>
              </div>
            </div>

            {/* Center */}
            <div className="pass-z-3 relative z-10 my-3 space-y-4">
              <div className="flex items-center gap-3.5">
                <CandidateAvatar
                  avatarUrl={profile.avatarUrl}
                  monogram={monogram}
                  fullName={profile.fullName}
                  locale={locale}
                  sizeClass="w-16 h-16"
                  textSizeClass="text-base"
                />
                <div className="min-w-0 flex-1">
                  <p
                    className="text-base sm:text-lg font-bold tracking-tight truncate"
                    style={{ color: "var(--ink-primary)" }}
                  >
                    {profile.fullName}
                  </p>
                  <p
                    className="font-mono-tech text-xs font-semibold mt-0.5 flex items-center gap-1.5 truncate"
                    style={{ color: "var(--accent-seal)" }}
                  >
                    <KeyFingerprintIcon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{profile.domainName}</span>
                  </p>
                </div>
              </div>

              <div
                className="grid grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] gap-3 pt-3.5 border-t"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
                    {isEn ? "Student ID / Class" : "MSSV / Lớp"}
                  </p>
                  <p
                    className="font-mono-tech text-[11px] sm:text-xs font-semibold mt-0.5 whitespace-nowrap"
                    style={{ color: "var(--ink-primary)" }}
                  >
                    {profile.studentId} / {profile.className}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
                    {isEn ? "Signed Proofs" : "Minh chứng ký số"}
                  </p>
                  <p
                    className="font-mono-tech text-xs font-semibold mt-0.5 truncate"
                    style={{ color: "var(--accent-seal)" }}
                  >
                    {verifiedCount}/{totalVerifications} Ed25519
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Flip Cue */}
            <div
              className="relative z-10 flex items-center justify-between gap-2 pt-3 border-t"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <span className="font-mono-tech text-[11px]" style={{ color: "var(--ink-muted)" }}>
                W3C did:web / SHA-256
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsFlipped(true);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: "var(--bg-seal)",
                  color: "var(--accent-seal)",
                }}
              >
                <span>{isEn ? "Flip 180 deg" : "Lật mặt sau 180°"}</span>
                <span aria-hidden="true">↻</span>
              </button>
            </div>
          </div>

          {/* ================= BACK FACE (LIVE AVALANCHE MATRIX) ================= */}
          <div aria-hidden={!isFlipped} className="pass-3d-face pass-3d-back">
            <div aria-hidden="true" className="pass-3d-glare" />

            <div className="relative z-10 space-y-2.5">
              {/* Top Status Row */}
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-semibold text-blue-300">
                  <ShieldSealIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>W3C DID / TRUST</span>
                </span>
                <span
                  aria-live="polite"
                  className="font-mono-tech text-[10.5px] font-bold px-2 py-0.5 rounded-md transition-colors"
                  style={{
                    backgroundColor: isTampered
                      ? "rgba(239, 68, 68, 0.28)"
                      : "rgba(16, 185, 129, 0.2)",
                    color: isTampered ? "#fecaca" : "#6ee7b7",
                  }}
                >
                  {isTampered ? "TAMPER DETECTED" : `VALID (${keyFragment.slice(0, 6)})`}
                </span>
              </div>

              {/* DID Controller Copy Row */}
              <div
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.05)",
                  borderColor: "rgba(255, 255, 255, 0.11)",
                }}
              >
                <p className="font-mono-tech text-[11px] text-slate-100 truncate" title={didWeb}>
                  {didWeb}
                </p>
                <button
                  type="button"
                  onClick={handleCopyDidClick}
                  className="min-h-[26px] px-2 rounded-md inline-flex items-center gap-1 text-[10.5px] font-semibold shrink-0 transition-colors"
                  style={{
                    backgroundColor: "rgba(96, 165, 250, 0.18)",
                    color: "#bfdbfe",
                  }}
                >
                  {copiedDidLocal ? (
                    <CheckIcon className="w-3 h-3" />
                  ) : (
                    <CopyIcon className="w-3 h-3" />
                  )}
                  <span>{copiedDidLocal ? (isEn ? "Copied" : "Đã chép") : "DID"}</span>
                </button>
              </div>

              {/* Live WebCrypto SHA-256 Avalanche Matrix (32 hex nibbles) */}
              <div
                className="rounded-xl border p-2.5 space-y-2"
                style={{
                  backgroundColor: isTampered
                    ? "rgba(127, 29, 29, 0.22)"
                    : "rgba(255, 255, 255, 0.04)",
                  borderColor: isTampered
                    ? "rgba(248, 113, 113, 0.45)"
                    : "rgba(255, 255, 255, 0.09)",
                }}
              >
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech">
                  <span className={isTampered ? "text-red-200 font-semibold" : "text-slate-300"}>
                    {isTampered
                      ? isEn
                        ? "Payload: VERIFIE0 (1 char edited)"
                        : "Payload: VERIFIE0 (sửa 1 ký tự)"
                      : "SHA-256 WebCrypto (live)"}
                  </span>
                  <span className={isTampered ? "text-red-300 font-bold" : "text-emerald-300 font-semibold"}>
                    {isTampered && avalanche
                      ? `${avalanche.changedBits}/${avalanche.totalBits}b (${avalanche.avalanchePercent}%)`
                      : "0/256b"}
                  </span>
                </div>

                <div
                  className="grid gap-1 font-mono-tech"
                  style={{ gridTemplateColumns: "repeat(16, minmax(0, 1fr))" }}
                  aria-label="Live SHA-256 avalanche digest matrix"
                >
                  {visibleSegments.map((seg, i) => (
                    <span
                      key={`${i}-${isTampered ? "t" : "v"}`}
                      className={`avalanche-cell ${seg.changed ? "is-changed" : ""}`}
                      style={{
                        animationDelay: seg.changed ? `${i * 14}ms` : undefined,
                      }}
                    >
                      {seg.char}
                    </span>
                  ))}
                </div>
              </div>

              {/* Compact 4-Node Interactive Trust Chain */}
              <div className="grid grid-cols-4 gap-1" role="tablist" aria-label="Trust chain nodes">
                {trustNodes.map((node) => {
                  const selected = node.id === activeNode;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveNode(node.id);
                      }}
                      className="min-h-[30px] px-1 py-1 rounded-lg text-center font-mono-tech text-[10px] font-semibold border transition-colors"
                      style={{
                        backgroundColor: selected
                          ? "rgba(96, 165, 250, 0.24)"
                          : "rgba(255, 255, 255, 0.04)",
                        borderColor: selected
                          ? "rgba(147, 197, 253, 0.55)"
                          : "rgba(255, 255, 255, 0.1)",
                        color: selected ? "#ffffff" : "#cbd5e1",
                      }}
                    >
                      {node.step} {node.short}
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] leading-snug text-slate-300 px-0.5 truncate" title={currentTrust.detail}>
                {currentTrust.detail}
              </p>
            </div>

            {/* Bottom Actions: Tamper Toggle + External Link + Flip Back */}
            <div
              className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t"
              style={{ borderColor: "rgba(255, 255, 255, 0.12)" }}
            >
              <button
                type="button"
                onClick={handleTamperToggle}
                className="min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors"
                style={{
                  backgroundColor: isTampered
                    ? "rgba(16, 185, 129, 0.22)"
                    : "rgba(239, 68, 68, 0.22)",
                  color: isTampered ? "#6ee7b7" : "#fecaca",
                }}
              >
                {isTampered
                  ? isEn
                    ? "Restore valid"
                    : "Khôi phục gốc"
                  : isEn
                    ? "Tamper 1 char"
                    : "Thử sửa 1 ký tự"}
              </button>

              <div className="flex items-center gap-2">
                {currentTrust.external ? (
                  <a
                    href={currentTrust.href}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-300 hover:underline underline-offset-4"
                  >
                    <span>{currentTrust.cta}</span>
                    <ExternalLinkIcon className="w-3 h-3" />
                  </a>
                ) : (
                  <Link
                    href={currentTrust.href}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-300 hover:underline underline-offset-4"
                  >
                    <span>{currentTrust.cta}</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsFlipped(false);
                  }}
                  className="min-h-[30px] inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-slate-200 hover:text-white transition-colors"
                  style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}
                >
                  <span aria-hidden="true">↺</span>
                  <span>{isEn ? "Front" : "Mặt trước"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Interactive Hint */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px]">
        <span style={{ color: "var(--ink-muted)" }}>
          {isEn
            ? "Tilt with cursor / Click card for live SHA-256 tamper test"
            : "Di chuột nghiêng 3D / Nhấn thẻ lật thử giả mạo SHA-256"}
        </span>
        <a
          href="/.well-known/did.json"
          target="_blank"
          rel="noreferrer"
          className="font-mono-tech font-medium hover:underline underline-offset-4"
          style={{ color: "var(--accent-seal)" }}
        >
          did.json ↗
        </a>
      </div>
    </div>
  );
}
