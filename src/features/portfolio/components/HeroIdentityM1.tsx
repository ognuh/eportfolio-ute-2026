"use client";

import React from "react";
import Link from "next/link";
import type { Locale, PortfolioSnapshot } from "@/types/portfolio";
import { CandidateAvatar } from "@/components/CandidateAvatar";
import {
  CheckIcon,
  CopyIcon,
  DocumentIcon,
  ExternalLinkIcon,
  KeyFingerprintIcon,
  ShieldSealIcon,
} from "@/components/Icons";
import { TrustChainRibbon } from "./TrustChainRibbon";

interface HeroIdentityM1Props {
  snapshot: PortfolioSnapshot;
  didWeb: string;
  keyFragment: string;
  monogram: string;
  verifiedCount: number;
  locale: Locale;
  copiedEmail: boolean;
  onCopyEmail: (email: string) => void;
}

export function HeroIdentityM1({
  snapshot,
  didWeb,
  keyFragment,
  monogram,
  verifiedCount,
  locale,
  copiedEmail,
  onCopyEmail,
}: HeroIdentityM1Props) {
  const { profile, verifications } = snapshot;

  return (
    <section id="m1-dinh-danh" aria-labelledby="m1-heading" className="scroll-mt-24 space-y-6">
      {/* Candidate Identity Leads Above the Fold */}
      <div className="stagger-1 flex items-start gap-4 max-w-3xl">
        <CandidateAvatar
          avatarUrl={profile.avatarUrl}
          monogram={monogram}
          fullName={profile.fullName}
          locale={locale}
          sizeClass="w-16 h-16 sm:w-20 sm:h-20"
          textSizeClass="text-base"
          className="lg:hidden mt-1"
        />
        <div className="space-y-2.5 min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold tracking-tight" style={{ color: "var(--accent-seal)" }}>
              <span className="font-mono-tech">M1</span> /{" "}
              {locale === "vi" ? "Định danh số & Hồ sơ mở đầu" : "Digital Identity & Overview"}
            </p>
            <span
              className="archival-chip font-mono-tech"
              style={{ color: "var(--ink-muted)" }}
            >
              <span className="archival-dot" aria-hidden="true" />
              <span>UTE-26T3 / REV 2026</span>
            </span>
          </div>
          <h1 id="m1-heading" className="stagger-2 heading-hero" style={{ color: "var(--ink-primary)" }}>
            {profile.fullName}
          </h1>
          <p className="stagger-2 text-base sm:text-lg font-semibold" style={{ color: "var(--accent-seal)" }}>
            {profile.specialization}
          </p>
          <p className="stagger-2 text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {profile.faculty}, {profile.university} (
            {locale === "vi" ? `Lớp ${profile.className}` : `Class ${profile.className}`}, MSSV{" "}
            {profile.studentId}, {profile.location})
          </p>
          <p className="stagger-2 text-xs font-medium tabular-nums" style={{ color: "var(--ink-muted)" }}>
            {locale === "vi" ? (
              <>
                Nhóm dự thi Bảng A (<span className="font-mono-tech">UTE-26T3</span>): Đại diện Phạm
                Nguyễn Hưng (<span className="font-mono-tech">26115053126321</span>) &amp; Đồng tác
                giả Phạm Trường Kiên (<span className="font-mono-tech">26115053126326</span>)
              </>
            ) : (
              <>
                Track A Team (<span className="font-mono-tech">UTE-26T3</span>): Lead Pham Nguyen
                Hung (<span className="font-mono-tech">26115053126321</span>) &amp; Co-author Pham
                Truong Kien (<span className="font-mono-tech">26115053126326</span>)
              </>
            )}
          </p>
          <details className="stagger-2 text-xs pt-0.5">
            <summary
              className="cursor-pointer font-semibold underline decoration-[var(--border-control)] underline-offset-4 select-none"
              style={{ color: "var(--accent-seal)" }}
            >
              {locale === "vi"
                ? "Xem phân công đóng góp 2 thành viên nhóm UTE-26T3"
                : "View UTE-26T3 2-member role split"}
            </summary>
            <div
              className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-lg border p-3"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <div className="space-y-0.5">
                <p className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                  Phạm Nguyễn Hưng <span className="font-mono-tech text-[11px]" style={{ color: "var(--ink-muted)" }}>(26115053126321)</span>
                </p>
                <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                  {locale === "vi"
                    ? "Kiến trúc Next.js/Prisma, tầng mật mã did:web + Ed25519 + WebCrypto Sandbox, tối ưu bảo mật và triển khai Vercel/Neon."
                    : "Next.js/Prisma architecture, did:web + Ed25519 + WebCrypto Sandbox, OWASP hardening, and Vercel/Neon deployment."}
                </p>
              </div>
              <div className="space-y-0.5">
                <p className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                  Phạm Trường Kiên <span className="font-mono-tech text-[11px]" style={{ color: "var(--ink-muted)" }}>(26115053126326)</span>
                </p>
                <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                  {locale === "vi"
                    ? "Kiểm thử phân quyền 3 vai trò (ADMIN/VERIFIER/Khách), rà soát UX đa thiết bị, chuẩn hóa nội dung M1-M7 và hồ sơ phản biện."
                    : "3-role RBAC verification (ADMIN/VERIFIER/Guest), cross-device UX QA, M1-M7 competency curation, and defense documentation."}
                </p>
              </div>
            </div>
          </details>
        </div>
      </div>

      {/* 2x2 Archival Blueprint Specification Matrix */}
      <div
        aria-label={
          locale === "vi" ? "Thông số định danh số .id.vn" : ".id.vn digital identity specifications"
        }
        className="stagger-3 archival-frame blueprint-canvas rounded-lg border overflow-hidden"
        style={{
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="archival-bar">
          <div className="flex items-center gap-2">
            <span className="archival-dot" aria-hidden="true" />
            <span className="label-eyebrow text-[10px]" style={{ color: "var(--ink-secondary)" }}>
              {locale === "vi" ? "Thông số định danh mật mã" : "Cryptographic Identity Specimen"}
            </span>
          </div>
          <span className="font-mono-tech text-[10px]" style={{ color: "var(--ink-muted)" }}>
            DID:WEB / ED25519 / SHA-256
          </span>
        </div>

        <div className="relative grid grid-cols-1 sm:grid-cols-2">
          <span
            aria-hidden="true"
            className="pointer-events-none select-none font-mono-tech font-bold text-6xl tracking-tighter absolute right-3 bottom-1 leading-none"
            style={{ color: "var(--blueprint-watermark)" }}
          >
            {profile.className}
          </span>

          <div
            className="relative p-4 space-y-1 border-b sm:border-r transition-colors duration-150 hover:bg-[var(--bg-canvas)]/70"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                {locale === "vi" ? "Tên miền quốc gia" : "National Domain"}
              </p>
              <span className="font-mono-tech text-[10px]" style={{ color: "var(--ink-muted)" }}>
                01
              </span>
            </div>
            <p
              className="font-mono-tech text-xs font-semibold flex items-center gap-1.5"
              style={{ color: "var(--accent-seal)" }}
            >
              <KeyFingerprintIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{profile.domainName}</span>
            </p>
          </div>

          <div
            className="relative p-4 space-y-1 border-b transition-colors duration-150 hover:bg-[var(--bg-canvas)]/70"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                {locale === "vi" ? "Định danh W3C" : "W3C Identifier"}
              </p>
              <span className="font-mono-tech text-[10px]" style={{ color: "var(--ink-muted)" }}>
                02
              </span>
            </div>
            <a
              href="/.well-known/did.json"
              className="block font-mono-tech text-xs font-medium break-all hover:underline underline-offset-4"
              style={{ color: "var(--ink-primary)" }}
              title={didWeb}
            >
              {didWeb}
            </a>
          </div>

          <div
            className="relative p-4 space-y-1 border-b sm:border-b-0 sm:border-r transition-colors duration-150 hover:bg-[var(--bg-canvas)]/70"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                {locale === "vi" ? "Chữ ký minh chứng" : "Cryptographic Proof"}
              </p>
              <span className="font-mono-tech text-[10px]" style={{ color: "var(--ink-muted)" }}>
                03
              </span>
            </div>
            <p className="font-mono-tech text-xs font-medium break-all" style={{ color: "var(--ink-primary)" }}>
              Ed25519 ({keyFragment})
            </p>
          </div>

          <div className="relative p-4 space-y-1 transition-colors duration-150 hover:bg-[var(--bg-canvas)]/70">
            <div className="flex items-center justify-between gap-2">
              <p className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                {locale === "vi" ? "Toàn vẹn dữ liệu" : "Signed Records"}
              </p>
              <span className="font-mono-tech text-[10px]" style={{ color: "var(--ink-muted)" }}>
                04
              </span>
            </div>
            <p className="tabular-nums text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
              <span className="font-mono-tech">
                {verifiedCount}/{verifications.length}
              </span>{" "}
              {locale === "vi" ? "minh chứng đã ký" : "verified items"}
            </p>
          </div>
        </div>
      </div>

      {/* Summary & Career Objective */}
      <div
        className="stagger-4 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 pt-6 border-t"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="md:col-span-7 space-y-2">
          <h2 className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
            {locale === "vi" ? "Tóm tắt bản thân" : "Profile Summary"}
          </h2>
          <p
            className="text-sm sm:text-[15px] leading-relaxed max-w-[66ch]"
            style={{ color: "var(--ink-primary)" }}
          >
            {locale === "vi" ? profile.summaryVi : profile.summaryEn}
          </p>
        </div>
        <div className="md:col-span-5 space-y-2">
          <h2 className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
            {locale === "vi" ? "Định hướng nghề nghiệp" : "Career Objective"}
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {locale === "vi" ? profile.careerGoalVi : profile.careerGoalEn}
          </p>
        </div>
      </div>

      {/* Mobile/Tablet Primary Actions */}
      <div className="flex flex-wrap items-center gap-2.5 lg:hidden">
        <Link href="/cv" className="btn-primary">
          <DocumentIcon />
          <span>{locale === "vi" ? "Tải & In CV (PDF)" : "Download & Print CV (PDF)"}</span>
        </Link>
        <Link href="/verify" className="btn-secondary">
          <ShieldSealIcon />
          <span>{locale === "vi" ? "Kiểm tra minh chứng" : "Verify Credentials"}</span>
        </Link>
      </div>

      {/* Interactive Cryptographic Trust Chain Ribbon (Below Identity Hero) */}
      <TrustChainRibbon
        domainName={profile.domainName}
        didWeb={didWeb}
        keyFragment={keyFragment}
        verifiedCount={verifiedCount}
        totalVerifications={verifications.length}
        storageEngine={snapshot.storageEngine}
        locale={locale}
      />

      {/* Single-Row Contact & Reference Strip */}
      <div
        className="stagger-5 flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 border-t text-xs font-medium"
        style={{ borderColor: "var(--border-hairline)", color: "var(--ink-secondary)" }}
      >
        <button
          type="button"
          onClick={() => onCopyEmail(profile.email)}
          className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 font-medium whitespace-nowrap underline decoration-[var(--border-control)] underline-offset-4 hover:decoration-[var(--accent-seal)]"
          style={{ color: copiedEmail ? "var(--accent-seal)" : "var(--ink-primary)" }}
        >
          {copiedEmail ? <CheckIcon className="w-3.5 h-3.5 shrink-0" /> : <CopyIcon className="w-3.5 h-3.5 shrink-0" />}
          <span>
            {copiedEmail
              ? locale === "vi"
                ? "Đã sao chép email"
                : "Email copied"
              : profile.email}
          </span>
        </button>
        <a
          href={profile.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="min-h-[36px] inline-flex items-center gap-1 whitespace-nowrap underline decoration-[var(--border-control)] underline-offset-4 hover:decoration-[var(--accent-seal)]"
        >
          <span>GitHub</span>
          <ExternalLinkIcon className="w-3 h-3 opacity-75 shrink-0" />
        </a>
        <a
          href={profile.linkedinUrl}
          target="_blank"
          rel="noreferrer"
          className="min-h-[36px] inline-flex items-center gap-1 whitespace-nowrap underline decoration-[var(--border-control)] underline-offset-4 hover:decoration-[var(--accent-seal)]"
        >
          <span>{locale === "vi" ? "CV Số VNNIC" : "VNNIC Digital CV"}</span>
          <ExternalLinkIcon className="w-3 h-3 opacity-75 shrink-0" />
        </a>
        <Link
          href="/verify/UTE-PRJ-2026-01"
          className="min-h-[36px] inline-flex items-center whitespace-nowrap underline decoration-[var(--border-control)] underline-offset-4 hover:decoration-[var(--accent-seal)]"
          style={{ color: "var(--accent-seal)" }}
        >
          {locale === "vi" ? "Tamper Sandbox (WebCrypto)" : "Tamper Sandbox (WebCrypto)"}
        </Link>
        <Link
          href="/blueprint"
          className="min-h-[36px] inline-flex items-center whitespace-nowrap underline decoration-[var(--border-control)] underline-offset-4 hover:decoration-[var(--accent-seal)]"
        >
          {locale === "vi" ? "Phác thảo Vòng 1" : "Round 1 Blueprint"}
        </Link>
      </div>
    </section>
  );
}
