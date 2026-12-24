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
import { SpotlightCard } from "@/components/SpotlightCard";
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
    <section id="m1-dinh-danh" aria-labelledby="m1-heading" className="scroll-mt-24 space-y-7">
      {/* Modern Clean Opening Hero: Avatar + Big Name + Concise Intro + 2 Primary CTAs */}
      <div className="stagger-1 space-y-5 max-w-3xl">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
          <CandidateAvatar
            avatarUrl={profile.avatarUrl}
            monogram={monogram}
            fullName={profile.fullName}
            locale={locale}
            sizeClass="w-16 h-16 sm:w-20 sm:h-20"
            textSizeClass="text-base"
          />
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                style={{
                  backgroundColor: "var(--bg-seal)",
                  color: "var(--accent-seal)",
                }}
              >
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: "var(--accent-seal)" }}
                />
                <span className="font-mono-tech">{profile.domainName}</span>
              </span>
              <span className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                <span className="font-mono-tech">M1</span> /{" "}
                {locale === "vi" ? "Định danh số" : "Digital Identity"}
              </span>
            </div>
            <h1 id="m1-heading" className="stagger-2 heading-hero" style={{ color: "var(--ink-primary)" }}>
              {profile.fullName}
            </h1>
            <p className="stagger-2 text-base sm:text-lg font-semibold" style={{ color: "var(--accent-seal)" }}>
              {profile.specialization}
            </p>
          </div>
        </div>

        <p
          className="stagger-2 text-sm sm:text-[15px] leading-relaxed max-w-[62ch]"
          style={{ color: "var(--ink-secondary)" }}
        >
          {locale === "vi" ? (
            <>
              Sinh viên {profile.faculty}, {profile.university} (Lớp{" "}
              <span className="font-mono-tech">{profile.className}</span>, MSSV{" "}
              <span className="font-mono-tech">{profile.studentId}</span>, {profile.location}).
            </>
          ) : (
            <>
              Student at {profile.faculty}, {profile.university} (Class{" "}
              <span className="font-mono-tech">{profile.className}</span>, ID{" "}
              <span className="font-mono-tech">{profile.studentId}</span>, {profile.location}).
            </>
          )}
        </p>

        {/* 2 Clear Primary CTAs + Quick Verification Link (Desktop & Mobile) */}
        <div className="stagger-2 flex flex-wrap items-center gap-2.5 pt-1">
          <Link href="/cv" className="btn-primary">
            <DocumentIcon />
            <span>{locale === "vi" ? "Xem & tải CV (PDF)" : "View & Download CV"}</span>
          </Link>
          <a href="#m4-du-an" className="btn-secondary">
            <span>{locale === "vi" ? "Xem dự án" : "View Projects"}</span>
          </a>
          <Link
            href="/verify"
            className="btn-ghost text-xs sm:text-sm"
            style={{ color: "var(--accent-seal)" }}
          >
            <ShieldSealIcon />
            <span>{locale === "vi" ? "Kiểm tra minh chứng" : "Verify Credentials"}</span>
          </Link>
        </div>
      </div>

      {/* Summary & Career Objective + Team Attribution */}
      <div
        className="stagger-3 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 pt-6 border-t"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="md:col-span-7 space-y-2.5">
          <h2 className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
            {locale === "vi" ? "Tóm tắt bản thân" : "Profile Summary"}
          </h2>
          <p
            className="text-sm sm:text-[15px] leading-relaxed max-w-[66ch]"
            style={{ color: "var(--ink-primary)" }}
          >
            {locale === "vi" ? profile.summaryVi : profile.summaryEn}
          </p>
          <details className="text-xs pt-1">
            <summary
              className="cursor-pointer font-semibold underline decoration-[var(--border-control)] underline-offset-4 select-none"
              style={{ color: "var(--accent-seal)" }}
            >
              {locale === "vi"
                ? "Nhóm dự thi Bảng A (UTE-26T3): Phạm Nguyễn Hưng & Phạm Trường Kiên"
                : "Track A Team (UTE-26T3): Pham Nguyen Hung & Pham Truong Kien"}
            </summary>
            <div
              className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border p-3.5"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <div className="space-y-0.5">
                <p className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                  Phạm Nguyễn Hưng{" "}
                  <span className="font-mono-tech text-[11px]" style={{ color: "var(--ink-muted)" }}>
                    (26115053126321)
                  </span>
                </p>
                <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                  {locale === "vi"
                    ? "Kiến trúc Next.js/Prisma, tầng mật mã did:web + Ed25519 + WebCrypto Sandbox, tối ưu bảo mật và triển khai Vercel/Neon."
                    : "Next.js/Prisma architecture, did:web + Ed25519 + WebCrypto Sandbox, OWASP hardening, and Vercel/Neon deployment."}
                </p>
              </div>
              <div className="space-y-0.5">
                <p className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                  Phạm Trường Kiên{" "}
                  <span className="font-mono-tech text-[11px]" style={{ color: "var(--ink-muted)" }}>
                    (26115053126326)
                  </span>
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

        <div className="md:col-span-5 space-y-2.5">
          <h2 className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
            {locale === "vi" ? "Định hướng nghề nghiệp" : "Career Objective"}
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {locale === "vi" ? profile.careerGoalVi : profile.careerGoalEn}
          </p>
        </div>
      </div>

      {/* Compact Refined .id.vn Digital Identity Strip (Below Intro) */}
      <SpotlightCard
        aria-label={
          locale === "vi" ? "Thông số định danh số .id.vn" : ".id.vn digital identity specifications"
        }
        className="stagger-4 dossier-panel overflow-hidden"
      >
        <div
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div
            className="p-4 space-y-1 transition-colors duration-150 hover:bg-[var(--bg-canvas)]/65"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <p className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
              {locale === "vi" ? "Tên miền quốc gia" : "National Domain"}
            </p>
            <p
              className="font-mono-tech text-xs font-semibold flex items-center gap-1.5 truncate"
              style={{ color: "var(--accent-seal)" }}
            >
              <KeyFingerprintIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{profile.domainName}</span>
            </p>
          </div>

          <div
            className="p-4 space-y-1 transition-colors duration-150 hover:bg-[var(--bg-canvas)]/65"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <p className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
              {locale === "vi" ? "Định danh W3C" : "W3C Identifier"}
            </p>
            <a
              href="/.well-known/did.json"
              className="block font-mono-tech text-xs font-medium truncate hover:underline underline-offset-4"
              style={{ color: "var(--ink-primary)" }}
              title={didWeb}
            >
              {didWeb}
            </a>
          </div>

          <div
            className="p-4 space-y-1 sm:border-t xl:border-t-0 transition-colors duration-150 hover:bg-[var(--bg-canvas)]/65"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <p className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
              {locale === "vi" ? "Chữ ký minh chứng" : "Cryptographic Proof"}
            </p>
            <p
              className="font-mono-tech text-xs font-medium truncate"
              style={{ color: "var(--ink-primary)" }}
              title={`Ed25519 (${keyFragment})`}
            >
              Ed25519 ({keyFragment})
            </p>
          </div>

          <div
            className="p-4 space-y-1 sm:border-t xl:border-t-0 transition-colors duration-150 hover:bg-[var(--bg-canvas)]/65"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <p className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
              {locale === "vi" ? "Toàn vẹn dữ liệu" : "Signed Records"}
            </p>
            <p className="tabular-nums text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
              <span className="font-mono-tech">
                {verifiedCount}/{verifications.length}
              </span>{" "}
              {locale === "vi" ? "minh chứng đã ký" : "verified items"}
            </p>
          </div>
        </div>
      </SpotlightCard>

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
