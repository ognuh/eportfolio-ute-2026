"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { Locale } from "@/types/portfolio";
import { KeyFingerprintIcon, ShieldSealIcon } from "@/components/Icons";

interface TrustChainRibbonProps {
  domainName: string;
  didWeb: string;
  keyFragment: string;
  verifiedCount: number;
  totalVerifications: number;
  storageEngine: "postgresql" | "local-dev-json";
  locale: Locale;
}

type TrustStepId = "ekyc" | "tls" | "did" | "ed25519";

export function TrustChainRibbon({
  domainName,
  didWeb,
  keyFragment,
  verifiedCount,
  totalVerifications,
  storageEngine,
  locale,
}: TrustChainRibbonProps) {
  const [selected, setSelected] = useState<TrustStepId | null>(null);
  const isEn = locale === "en";

  const steps: {
    id: TrustStepId;
    step: string;
    label: string;
    detail: string;
    href: string;
    cta: string;
    external?: boolean;
  }[] = [
    {
      id: "ekyc",
      step: "01",
      label: isEn ? "eKYC .id.vn" : "eKYC .id.vn",
      detail: isEn
        ? `National domain ${domainName} verified via VNNIC eKYC and linked to the official VNNIC Digital CV.`
        : `Tên miền quốc gia ${domainName} đã xác thực eKYC qua Tino/VNNIC và liên kết trực tiếp với CV Số VNNIC.`,
      href: "/blueprint",
      cta: isEn ? "Inspect Blueprint (K3)" : "Xem Phác thảo định danh (K3)",
    },
    {
      id: "tls",
      step: "02",
      label: "TLS 1.3 HTTPS",
      detail: isEn
        ? `Strict CSP, HSTS (2y), COOP, CORP, __Host- cookie, and live ${storageEngine} health check.`
        : `Áp dụng chặt CSP, HSTS (2 năm), COOP/CORP, cookie __Host- và kiểm tra sức khỏe ${storageEngine} trực tiếp.`,
      href: "/api/health",
      cta: isEn ? "Open /api/health JSON" : "Mở /api/health trực tiếp",
      external: true,
    },
    {
      id: "did",
      step: "03",
      label: "W3C did:web",
      detail: isEn
        ? `Public Ed25519 key (${didWeb}#${keyFragment}) published at /.well-known/did.json for independent zero-trust verification.`
        : `Khóa công khai Ed25519 (${didWeb}#${keyFragment}) công bố chuẩn W3C tại /.well-known/did.json để tự kiểm chứng độc lập.`,
      href: "/.well-known/did.json",
      cta: isEn ? "Inspect did.json" : "Mở /.well-known/did.json",
      external: true,
    },
    {
      id: "ed25519",
      step: "04",
      label: isEn ? `Ed25519 (${verifiedCount}/${totalVerifications})` : `Ed25519 (${verifiedCount}/${totalVerifications})`,
      detail: isEn
        ? "Canonical SHA-256 + Ed25519 signatures plus hash-chained AuditLog. Try the live browser Tamper Sandbox without signing in."
        : "Chữ ký Ed25519 trên mã băm SHA-256 chuẩn hóa và chuỗi AuditLog nối băm. Thử ngay Sandbox giả mạo trên trình duyệt không cần đăng nhập.",
      href: "/verify/UTE-PRJ-2026-01",
      cta: isEn ? "Open Tamper Sandbox" : "Mở Tamper Sandbox (Thử giả mạo)",
    },
  ];

  const activeStep = steps.find((s) => s.id === selected) || null;

  return (
    <div
      aria-label={isEn ? "Cryptographic trust chain" : "Chuỗi tin cậy mật mã .id.vn"}
      className="stagger-1 rounded-lg border overflow-hidden"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-hairline)",
      }}
    >
      <div className="px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 border-b" style={{ borderColor: "var(--border-hairline)" }}>
        <div className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: "var(--ink-primary)" }}>
          <ShieldSealIcon className="w-3.5 h-3.5 shrink-0 text-[var(--accent-seal)]" />
          <span>{isEn ? "Live Trust Chain" : "Chuỗi tin cậy xác thực sống"}</span>
        </div>
        <span className="font-mono-tech text-[10px]" style={{ color: "var(--ink-muted)" }}>
          {isEn ? "Click any node to verify" : "Nhấn từng mắt xích để đối chiếu"}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x" style={{ borderColor: "var(--border-hairline)" }}>
        {steps.map((node) => {
          const isOpen = selected === node.id;
          return (
            <button
              key={node.id}
              type="button"
              aria-expanded={isOpen}
              onClick={() => setSelected(isOpen ? null : node.id)}
              className="min-h-[44px] px-3 py-2 text-left flex items-center justify-between gap-1.5 transition-colors hover:bg-[var(--bg-subtle)]"
              style={{
                backgroundColor: isOpen ? "var(--bg-seal)" : "transparent",
                borderColor: "var(--border-hairline)",
              }}
            >
              <span className="min-w-0 flex items-center gap-1.5">
                <span
                  className="font-mono-tech text-[10px] font-semibold shrink-0"
                  style={{ color: "var(--accent-seal)" }}
                >
                  {node.step}
                </span>
                <span
                  className="font-mono-tech text-[11px] font-semibold truncate"
                  style={{ color: "var(--ink-primary)" }}
                >
                  {node.label}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="font-mono-tech text-[10px] shrink-0"
                style={{ color: isOpen ? "var(--accent-seal)" : "var(--ink-muted)" }}
              >
                {isOpen ? "-" : "+"}
              </span>
            </button>
          );
        })}
      </div>

      {activeStep && (
        <div
          className="tab-panel-enter px-4 py-3 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
          style={{
            backgroundColor: "var(--bg-canvas)",
            borderColor: "var(--border-hairline)",
          }}
        >
          <p className="leading-relaxed max-w-2xl" style={{ color: "var(--ink-secondary)" }}>
            <KeyFingerprintIcon className="w-3.5 h-3.5 inline-block mr-1.5 -mt-0.5 text-[var(--accent-seal)]" />
            {activeStep.detail}
          </p>
          {activeStep.external ? (
            <a
              href={activeStep.href}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary text-xs min-h-[36px] py-1 px-3 shrink-0"
            >
              {activeStep.cta}
            </a>
          ) : (
            <Link
              href={activeStep.href}
              className="btn-seal text-xs min-h-[36px] py-1 px-3 shrink-0"
            >
              {activeStep.cta}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
