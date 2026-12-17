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
      className="no-print border-t mt-14"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <p className="text-sm font-semibold" style={{ color: "var(--ink-primary)" }}>
            {ownerName} ({domainName})
          </p>
          <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
            {locale === "vi"
              ? "Hồ sơ năng lực số dự thi e-Portfolio 2026 (Bảng A, Trường Đại học Sư phạm Kỹ thuật, Đại học Đà Nẵng và VNNIC). Mọi minh chứng đã xác thực được băm SHA-256 và ký số Ed25519."
              : "e-Portfolio 2026 Competition Entry (Track A, University of Technology and Education, University of Danang and VNNIC). Verified evidence records are SHA-256 hashed and Ed25519 signed."}
          </p>
          <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
            DID: did:web:{domainName} | DB:{" "}
            {storageEngine === "postgresql" ? "PostgreSQL (Prisma)" : "Local Dev JSON Fallback"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Link
            href="/blueprint"
            className="min-h-[44px] inline-flex items-center underline underline-offset-4"
            style={{ color: "var(--brand-primary)" }}
          >
            {locale === "vi" ? "Phác thảo Vòng 1" : "Round 1 Blueprint"}
          </Link>
          <Link
            href="/verify"
            className="min-h-[44px] inline-flex items-center underline underline-offset-4"
            style={{ color: "var(--brand-primary)" }}
          >
            {locale === "vi" ? "Cổng xác thực" : "Verification Portal"}
          </Link>
          <a
            href="/.well-known/did.json"
            className="min-h-[44px] inline-flex items-center font-mono-tech text-xs underline underline-offset-4"
            style={{ color: "var(--accent-seal)" }}
          >
            /.well-known/did.json
          </a>
        </div>
      </div>
    </footer>
  );
}
