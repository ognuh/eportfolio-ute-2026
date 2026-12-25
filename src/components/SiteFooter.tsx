"use client";

import React from "react";
import Link from "next/link";
import { useAppContext } from "@/components/AppProviders";

interface SiteFooterProps {
  domainName: string;
  ownerName: string;
  storageEngine: "postgresql" | "local-dev-json";
}

export function SiteFooter({
  domainName,
  ownerName,
  storageEngine,
}: SiteFooterProps) {
  const { locale } = useAppContext();

  return (
    <footer
      className="no-print relative z-10 border-t mt-24"
      style={{
        backgroundColor: "transparent",
        borderColor: "var(--border-hairline)",
      }}
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-14 space-y-10">
        <p
          aria-hidden="true"
          className="font-light uppercase select-none overflow-hidden whitespace-nowrap tracking-[-0.04em] leading-none"
          style={{
            fontSize: "clamp(2.2rem, 8.6vw, 7.6rem)",
            color: "var(--ink-primary)",
            opacity: 0.09,
          }}
        >
          {domainName}
        </p>

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
          <div className="space-y-2 max-w-lg">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-medium" style={{ color: "var(--ink-primary)" }}>
                {ownerName}
              </span>
              <span className="font-mono-tech text-xs" style={{ color: "var(--accent-seal)" }}>
                {domainName}
              </span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              {locale === "vi"
                ? "Hồ sơ năng lực số dự thi e-Portfolio 2026 (Bảng A, ĐH Sư phạm Kỹ thuật Đà Nẵng & VNNIC). Minh chứng đã duyệt được băm SHA-256 và ký số Ed25519."
                : "e-Portfolio 2026 Competition Entry (Track A, UTE Danang & VNNIC). Verified records are SHA-256 hashed and Ed25519 signed."}
            </p>
            <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
              <span className="font-mono-tech">did:web:{domainName}</span> |{" "}
              {storageEngine === "postgresql" ? (
                <span className="font-mono-tech">PostgreSQL (Prisma)</span>
              ) : locale === "vi" ? (
                "Phiên bản Vòng 1"
              ) : (
                "Round 1 Edition"
              )}
            </p>
          </div>

          <nav
            aria-label={locale === "vi" ? "Liên kết chân trang" : "Footer links"}
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium shrink-0"
          >
            <Link
              href="/blueprint"
              className="min-h-[44px] inline-flex items-center whitespace-nowrap hover:underline underline-offset-4"
              style={{ color: "var(--ink-secondary)" }}
            >
              {locale === "vi" ? "Phác thảo Vòng 1" : "Round 1 Blueprint"}
            </Link>
            <Link
              href="/verify"
              className="min-h-[44px] inline-flex items-center whitespace-nowrap hover:underline underline-offset-4"
              style={{ color: "var(--ink-secondary)" }}
            >
              {locale === "vi" ? "Cổng xác thực" : "Verification Portal"}
            </Link>
            <Link
              href="/cv"
              className="min-h-[44px] inline-flex items-center whitespace-nowrap hover:underline underline-offset-4"
              style={{ color: "var(--ink-secondary)" }}
            >
              {locale === "vi" ? "Bản in CV (PDF)" : "Resume (PDF)"}
            </Link>
            <a
              href="/.well-known/did.json"
              className="min-h-[44px] inline-flex items-center whitespace-nowrap font-mono-tech hover:underline underline-offset-4"
              style={{ color: "var(--accent-seal)" }}
            >
              did.json
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
