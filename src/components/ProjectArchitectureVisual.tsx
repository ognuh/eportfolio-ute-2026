"use client";

import React, { useState } from "react";
import type { Locale } from "@/types/portfolio";
import { playTactileFeedback } from "@/lib/tactile-audio";
import { useAppContext } from "@/components/AppProviders";

interface ProjectArchitectureVisualProps {
  slug: string;
  locale: Locale;
  domainName?: string;
  keyFragment?: string;
  verifyCode?: string | null;
  payloadHash?: string;
  featured?: boolean;
}

function FlowArrowSvg() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 12"
      className="w-3.5 h-2.5 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
      fill="none"
      style={{ color: "var(--accent-seal)" }}
    >
      <path
        d="M1 6h12.5M10 2l4.5 4-4.5 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ProjectArchitectureVisual({
  slug,
  locale,
  domainName = "phamhung08.id.vn",
  keyFragment = "key-1",
  verifyCode,
  payloadHash,
  featured = false,
}: ProjectArchitectureVisualProps) {
  const { recordIntent } = useAppContext();
  const [exploded, setExploded] = useState(false);
  const isVi = locale === "vi";

  if (featured || slug === "eportfolio-verifiable-identity") {
    return (
      <div
        aria-label={
          isVi
            ? "Sơ đồ chuỗi xác thực chữ ký số 3 bước"
            : "Three-step cryptographic verification pipeline"
        }
        className="rounded-xl border overflow-hidden"
        style={{
          backgroundColor: "var(--bg-canvas)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div
          className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-hairline)",
          }}
        >
          <span className="text-xs font-semibold" style={{ color: "var(--ink-primary)" }}>
            {isVi ? "Luồng xác thực chữ ký số 3 bước" : "3-Step Cryptographic Verification Flow"}
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono-tech text-[10px] shrink-0 hidden sm:inline" style={{ color: "var(--ink-muted)" }}>
              W3C DID / Ed25519 / SHA-256
            </span>
            <button
              type="button"
              onClick={() => {
                setExploded((prev) => !prev);
                recordIntent("open_architecture");
                playTactileFeedback("detent", 6);
              }}
              aria-pressed={exploded}
              className="no-print h-6 px-2 rounded-md border font-mono-tech text-[10px] font-semibold transition-colors"
              style={{
                backgroundColor: exploded ? "var(--bg-seal)" : "var(--bg-canvas)",
                borderColor: exploded ? "var(--accent-seal)" : "var(--border-hairline)",
                color: exploded ? "var(--accent-seal)" : "var(--ink-secondary)",
              }}
            >
              {exploded
                ? isVi
                  ? "Thu phẳng 2D"
                  : "Flatten 2D"
                : isVi
                  ? "Tách lớp 2.5D"
                  : "Explode 2.5D"}
            </button>
          </div>
        </div>

        <div
          className={`arch-exploded-stage p-3 sm:p-4 ${exploded ? "is-exploded py-8" : ""}`}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            <div
              className="arch-exploded-layer arch-exploded-layer-0 rounded-xl border p-4 space-y-1.5 flex items-start justify-between gap-2"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: exploded ? "var(--accent-seal)" : "var(--border-hairline)",
              }}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-5 h-5 rounded-full inline-flex items-center justify-center font-mono-tech text-[10px] font-bold shrink-0"
                    style={{ backgroundColor: "var(--bg-seal)", color: "var(--accent-seal)" }}
                  >
                    1
                  </span>
                  <p className="text-[11px] font-semibold" style={{ color: "var(--accent-seal)" }}>
                    {isVi ? "Định danh .id.vn" : "Domain Anchor"}
                  </p>
                </div>
                <p
                  className="font-mono-tech text-xs font-semibold truncate"
                  style={{ color: "var(--ink-primary)" }}
                >
                  https://{domainName}
                </p>
                <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                  {isVi ? "Chủ thể xác thực eKYC" : "eKYC verified holder"}
                </p>
              </div>
              <span className="hidden md:inline-flex pt-1">
                <FlowArrowSvg />
              </span>
            </div>

            <div
              className="arch-exploded-layer arch-exploded-layer-1 rounded-xl border p-4 space-y-1.5 flex items-start justify-between gap-2"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: exploded ? "var(--accent-seal)" : "var(--border-hairline)",
              }}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-5 h-5 rounded-full inline-flex items-center justify-center font-mono-tech text-[10px] font-bold shrink-0"
                    style={{ backgroundColor: "var(--bg-seal)", color: "var(--accent-seal)" }}
                  >
                    2
                  </span>
                  <p className="text-[11px] font-semibold" style={{ color: "var(--accent-seal)" }}>
                    {isVi ? "Khóa công khai" : "Public Key Doc"}
                  </p>
                </div>
                <p
                  className="font-mono-tech text-xs font-semibold truncate"
                  style={{ color: "var(--ink-primary)" }}
                >
                  /.well-known/did.json
                </p>
                <p
                  className="font-mono-tech text-[11px] truncate"
                  style={{ color: "var(--ink-muted)" }}
                >
                  Ed25519 ({keyFragment})
                </p>
              </div>
              <span className="hidden md:inline-flex pt-1">
                <FlowArrowSvg />
              </span>
            </div>

            <div
              className="arch-exploded-layer arch-exploded-layer-2 rounded-xl border p-4 space-y-1.5"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: exploded ? "var(--accent-seal)" : "var(--border-hairline)",
              }}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className="w-5 h-5 rounded-full inline-flex items-center justify-center font-mono-tech text-[10px] font-bold shrink-0"
                  style={{ backgroundColor: "var(--bg-seal)", color: "var(--accent-seal)" }}
                >
                  3
                </span>
                <p className="text-[11px] font-semibold" style={{ color: "var(--accent-seal)" }}>
                  {isVi ? "Đối chiếu toàn vẹn" : "Integrity Check"}
                </p>
              </div>
              <p
                className="font-mono-tech text-xs font-semibold truncate"
                style={{ color: "var(--ink-primary)" }}
              >
                {verifyCode || "SHA-256"}
              </p>
              <p
                className="font-mono-tech text-[11px] truncate"
                style={{ color: "var(--ink-muted)" }}
              >
                {payloadHash
                  ? `SHA-256: ${payloadHash.slice(0, 14)}...`
                  : "SHA-256 + Ed25519"}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const nodes =
    slug === "tu-van-tam-ly-hoc-duong"
      ? [
          {
            tag: "01",
            title: isVi ? "Cổng ẩn danh" : "Anon Client",
            sub: isVi ? "Mã phiên HS-*" : "HS-* room",
          },
          {
            tag: "02",
            title: "AI Gemini + RAG",
            sub: isVi ? "Sàng lọc & SHA-256" : "Triage & SHA-256",
          },
          {
            tag: "03",
            title: isVi ? "Điều phối & SOP" : "Ops & SOP",
            sub: isVi ? "Chuyển giám sát" : "Staff escalation",
          },
        ]
      : slug === "vision-arcade"
        ? [
            {
              tag: "01",
              title: isVi ? "Webcam cục bộ" : "Local Camera",
              sub: isVi ? "Trên thiết bị" : "On-device",
            },
            {
              tag: "02",
              title: isVi ? "21 khớp tay" : "21 Landmarks",
              sub: "MediaPipe",
            },
            {
              tag: "03",
              title: "WebGL2 Three.js",
              sub: isVi ? "Đồ họa 60fps" : "Realtime 3D",
            },
          ]
        : [
            {
              tag: "01",
              title: isVi ? "Bài toán" : "Problem",
              sub: isVi ? "Phân tích" : "Analysis",
            },
            {
              tag: "02",
              title: isVi ? "Triển khai" : "Build",
              sub: isVi ? "Mã nguồn" : "Codebase",
            },
            {
              tag: "03",
              title: isVi ? "Kiểm chứng" : "Verify",
              sub: "SHA-256",
            },
          ];

  return (
    <div
      aria-label={
        isVi ? "Sơ đồ luồng kiến trúc dự án" : "Project architecture flow"
      }
      className="rounded-xl border px-4 py-3.5 md:min-h-[84px] flex items-center"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-hairline)",
      }}
    >
      <div className="w-full grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-1.5">
        {nodes.map((node, i) => (
          <React.Fragment key={node.tag}>
            <div className="min-w-0 space-y-0.5">
              <p
                className="font-mono-tech text-[10px] font-bold leading-none"
                style={{ color: "var(--accent-seal)" }}
              >
                {node.tag}
              </p>
              <p
                className="text-xs font-semibold leading-tight"
                style={{ color: "var(--ink-primary)" }}
              >
                {node.title}
              </p>
              <p
                className="text-[11px] font-medium tabular-nums leading-tight"
                style={{ color: "var(--ink-muted)" }}
              >
                {node.sub}
              </p>
            </div>
            {i < nodes.length - 1 && (
              <span className="hidden sm:inline-flex">
                <FlowArrowSvg />
              </span>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
