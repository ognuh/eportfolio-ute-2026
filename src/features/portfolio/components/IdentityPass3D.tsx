"use client";

import React, { useEffect, useRef, useState } from "react";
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
  const isEn = locale === "en";
  const [isFlipped, setIsFlipped] = useState(false);
  const [activeNode, setActiveNode] = useState<TrustNodeId>("did");
  const [copiedDidLocal, setCopiedDidLocal] = useState(false);

  const tiltRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const targetTiltRef = useRef({ rx: 0, ry: 0 });
  const currentTiltRef = useRef({ rx: 0, ry: 0 });

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const stepTiltAnimation = () => {
    const el = tiltRef.current;
    if (!el) {
      rafRef.current = null;
      return;
    }
    const target = targetTiltRef.current;
    const cur = currentTiltRef.current;

    cur.rx += (target.rx - cur.rx) * 0.14;
    cur.ry += (target.ry - cur.ry) * 0.14;
    el.style.transform = `rotateX(${cur.rx.toFixed(2)}deg) rotateY(${cur.ry.toFixed(2)}deg)`;

    if (Math.abs(target.rx - cur.rx) > 0.03 || Math.abs(target.ry - cur.ry) > 0.03) {
      rafRef.current = window.requestAnimationFrame(stepTiltAnimation);
    } else {
      rafRef.current = null;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = tiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    targetTiltRef.current = {
      rx: (0.5 - py) * 15,
      ry: (px - 0.5) * 17,
    };

    el.classList.add("is-hovering");
    el.style.setProperty("--pass-gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--pass-gy", `${(py * 100).toFixed(1)}%`);

    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(stepTiltAnimation);
    }
  };

  const handlePointerLeave = () => {
    const el = tiltRef.current;
    if (!el) return;
    targetTiltRef.current = { rx: 0, ry: 0 };
    el.classList.remove("is-hovering");
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(stepTiltAnimation);
    }
  };

  const handleFrontClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("a, button")) return;
    setIsFlipped(true);
  };

  const handleFrontKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setIsFlipped(true);
    }
  };

  const handleCopyDidClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onCopyDid();
    setCopiedDidLocal(true);
    window.setTimeout(() => setCopiedDidLocal(false), 1600);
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
        ? `National domain ${profile.domainName} verified via VNNIC eKYC & linked to VNNIC Digital CV.`
        : `Tên miền quốc gia ${profile.domainName} đã xác thực eKYC qua Tino/VNNIC và gắn CV Số.`,
      href: "/blueprint",
      cta: isEn ? "Blueprint (K3)" : "Phác thảo (K3)",
    },
    {
      id: "tls",
      step: "02",
      short: "TLS 1.3",
      detail: isEn
        ? `Strict CSP, HSTS (2y), COOP/CORP, __Host- cookie, and ${storageEngine} telemetry.`
        : `Bảo vệ bằng Strict CSP, HSTS (2 năm), COOP/CORP và kiểm tra sức khỏe ${storageEngine}.`,
      href: "/api/health",
      cta: "/api/health",
      external: true,
    },
    {
      id: "did",
      step: "03",
      short: "did:web",
      detail: isEn
        ? `Public Ed25519 key (${didWeb}#${keyFragment}) published at /.well-known/did.json.`
        : `Khóa công khai Ed25519 (${didWeb}#${keyFragment}) công bố chuẩn W3C tại /.well-known/did.json.`,
      href: "/.well-known/did.json",
      cta: "did.json",
      external: true,
    },
    {
      id: "ed25519",
      step: "04",
      short: "Ed25519",
      detail: isEn
        ? `${verifiedCount}/${totalVerifications} verified records signed with SHA-256 + Ed25519. Test live tamper detection.`
        : `${verifiedCount}/${totalVerifications} minh chứng đã ký SHA-256 + Ed25519. Thử ngay Tamper Sandbox trực tiếp.`,
      href: "/verify/UTE-PRJ-2026-01",
      cta: isEn ? "Tamper Sandbox" : "Thử giả mạo",
    },
  ];

  const currentTrust = trustNodes.find((n) => n.id === activeNode) || trustNodes[2];

  return (
    <div className="pass-3d-stage">
      <div
        ref={tiltRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="pass-3d-tilt"
      >
        <div
          className={`pass-3d-flipper select-none ${isFlipped ? "is-flipped" : ""}`}
        >
          {/* ================= FRONT FACE ================= */}
          <div
            aria-hidden={isFlipped}
            onClick={handleFrontClick}
            onKeyDown={handleFrontKeyDown}
            tabIndex={isFlipped ? -1 : 0}
            className="pass-3d-face pass-3d-front cursor-pointer"
          >
            <div aria-hidden="true" className="pass-3d-glare" />
            <svg
              aria-hidden="true"
              viewBox="0 0 200 200"
              fill="none"
              className="pointer-events-none absolute -right-14 -top-14 w-56 h-56 opacity-[0.14] z-0"
              style={{ color: "var(--accent-seal)" }}
            >
              <circle cx="100" cy="100" r="92" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 4" />
              <circle cx="100" cy="100" r="72" stroke="currentColor" strokeWidth="0.8" />
              <circle cx="100" cy="100" r="52" stroke="currentColor" strokeWidth="0.8" strokeDasharray="6 3" />
              <circle cx="100" cy="100" r="32" stroke="currentColor" strokeWidth="0.8" />
            </svg>

            {/* Top Bar: National .id.vn Seal + Metallic Chip */}
            <div className="relative z-10 flex items-start justify-between gap-3">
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

            {/* Center: Real Candidate Avatar + Name + Domain */}
            <div className="relative z-10 my-3 space-y-4">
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
                className="grid grid-cols-2 gap-3 pt-3.5 border-t"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
                    {isEn ? "Student ID / Class" : "MSSV / Lớp"}
                  </p>
                  <p
                    className="font-mono-tech text-xs font-semibold mt-0.5 truncate"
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

            {/* Bottom Cue: Flip 180° */}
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
                <span>{isEn ? "Flip 180°" : "Lật mặt sau 180°"}</span>
                <span aria-hidden="true">↻</span>
              </button>
            </div>
          </div>

          {/* ================= BACK FACE (CRYPTOGRAPHIC VAULT) ================= */}
          <div aria-hidden={!isFlipped} className="pass-3d-face pass-3d-back">
            <div aria-hidden="true" className="pass-3d-glare" />

            <div className="relative z-10 space-y-3">
              {/* Header */}
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-semibold text-blue-300">
                  <ShieldSealIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>W3C DID / TRUST CHAIN</span>
                </span>
                <span
                  className="font-mono-tech text-[11px] font-semibold px-2 py-0.5 rounded-md"
                  style={{ backgroundColor: "rgba(16, 185, 129, 0.2)", color: "#6ee7b7" }}
                >
                  Ed25519 ({keyFragment})
                </span>
              </div>

              {/* DID Controller Copy Row */}
              <div
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.05)",
                  borderColor: "rgba(255, 255, 255, 0.11)",
                }}
              >
                <div className="min-w-0">
                  <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                    DID Controller
                  </p>
                  <p className="font-mono-tech text-xs text-slate-100 truncate" title={didWeb}>
                    {didWeb}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyDidClick}
                  className="min-h-[32px] px-2.5 rounded-lg inline-flex items-center gap-1 text-[11px] font-semibold shrink-0 transition-colors"
                  style={{
                    backgroundColor: "rgba(96, 165, 250, 0.18)",
                    color: "#bfdbfe",
                  }}
                >
                  {copiedDidLocal ? (
                    <CheckIcon className="w-3.5 h-3.5" />
                  ) : (
                    <CopyIcon className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedDidLocal ? (isEn ? "Copied" : "Đã chép") : "DID"}</span>
                </button>
              </div>

              {/* 4-Node Interactive Trust Chain */}
              <div className="grid grid-cols-4 gap-1.5" role="tablist" aria-label="Trust chain nodes">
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
                      className="min-h-[36px] px-1.5 py-1.5 rounded-lg text-center font-mono-tech text-[11px] font-semibold border transition-colors"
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

              {/* Active Trust Node Proof Detail */}
              <div
                className="px-3 py-2.5 rounded-xl border text-xs leading-relaxed text-slate-200 min-h-[70px] flex flex-col justify-between gap-2"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.04)",
                  borderColor: "rgba(255, 255, 255, 0.09)",
                }}
              >
                <p className="text-[11.5px] leading-relaxed text-slate-200">{currentTrust.detail}</p>
              </div>
            </div>

            {/* Footer Actions on Card Back */}
            <div
              className="relative z-10 flex items-center justify-between gap-2 pt-3 border-t"
              style={{ borderColor: "rgba(255, 255, 255, 0.12)" }}
            >
              {currentTrust.external ? (
                <a
                  href={currentTrust.href}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-300 hover:underline underline-offset-4"
                >
                  <span>{currentTrust.cta}</span>
                  <ExternalLinkIcon className="w-3 h-3" />
                </a>
              ) : (
                <Link
                  href={currentTrust.href}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-300 hover:underline underline-offset-4"
                >
                  <span>{currentTrust.cta}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsFlipped(false);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-200 hover:text-white transition-colors"
                style={{ backgroundColor: "rgba(255, 255, 255, 0.09)" }}
              >
                <span aria-hidden="true">↺</span>
                <span>{isEn ? "Front" : "Mặt trước"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Interactive Hint + Direct Verify Links */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px]">
        <span style={{ color: "var(--ink-muted)" }}>
          {isEn
            ? "Tilt with cursor / Click card to inspect crypto proof"
            : "Di chuột nghiêng 3D / Nhấn thẻ lật xem did:web / Ed25519"}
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
