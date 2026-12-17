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
      className="no-print border-t mt-20"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-sm font-semibold" style={{ color: "var(--ink-primary)" }}>
              {ownerName}
            </p>
            <span className="font-mono-tech text-xs" style={{ color: "var(--accent-seal)" }}>
              {domainName}
            </span>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
            {locale === "vi"
              ? "Hồ sơ năng lực số dự thi e-Portfolio 2026 (Bảng A, Trường Đại học Sư phạm Kỹ thuật, Đại học Đà Nẵng & VNNIC). Minh chứng đã duyệt được băm SHA-256 và ký số Ed25519."
              : "e-Portfolio 2026 Competition Entry (Track A, UTE Danang & VNNIC). Verified evidence records are SHA-256 hashed and Ed25519 signed."}
          </p>
          <p className="font-mono-tech text-[11px]" style={{ color: "var(--ink-muted)" }}>
            did:web:{domainName} |{" "}
            {storageEngine === "postgresql"
              ? "PostgreSQL (Prisma)"
              : locale === "vi"
                ? "Chế độ trình diễn Vòng 1"
                : "Round 1 Preview Store"}
          </p>
        </div>

        <nav
          aria-label={locale === "vi" ? "Liên kết chân trang" : "Footer links"}
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm shrink-0"
        >
          <Link
            href="/blueprint"
            className="min-h-[44px] inline-flex items-center whitespace-nowrap font-medium hover:underline underline-offset-4"
            style={{ color: "var(--brand-primary)" }}
          >
            {locale === "vi" ? "Phác thảo Vòng 1" : "Round 1 Blueprint"}
          </Link>
          <Link
            href="/verify"
            className="min-h-[44px] inline-flex items-center whitespace-nowrap font-medium hover:underline underline-offset-4"
            style={{ color: "var(--brand-primary)" }}
          >
            {locale === "vi" ? "Cổng xác thực" : "Verification Portal"}
          </Link>
          <a
            href="/.well-known/did.json"
            className="min-h-[44px] inline-flex items-center whitespace-nowrap font-mono-tech text-xs hover:underline underline-offset-4"
            style={{ color: "var(--accent-seal)" }}
          >
            /.well-known/did.json
          </a>
        </nav>
      </div>
    </footer>
  );
}
