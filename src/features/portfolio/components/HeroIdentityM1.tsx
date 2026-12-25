"use client";

import React from "react";
import Link from "next/link";
import type { Locale, PortfolioSnapshot } from "@/types/portfolio";
import {
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
} from "@/components/Icons";
import { SlotButton } from "@/components/SlotButton";
import { useAppContext } from "@/components/AppProviders";
import {
  getLensDisplayMeta,
  type AdaptiveLens,
} from "@/features/personalization/intent-engine";
import { playTactileFeedback } from "@/lib/tactile-audio";
import { IdentityPass3D } from "./IdentityPass3D";

interface HeroIdentityM1Props {
  snapshot: PortfolioSnapshot;
  didWeb: string;
  keyFragment: string;
  monogram: string;
  verifiedCount: number;
  locale: Locale;
  copiedEmail: boolean;
  onCopyEmail: (email: string) => void;
  onCopyDid: () => void;
}

const LENS_TABS: { id: AdaptiveLens; label: string }[] = [
  { id: "JUDGE", label: "JUDGE" },
  { id: "RECRUITER", label: "HR" },
  { id: "ENGINEER", label: "DEV" },
];

export function HeroIdentityM1({
  snapshot,
  didWeb,
  keyFragment,
  monogram,
  verifiedCount,
  locale,
  copiedEmail,
  onCopyEmail,
  onCopyDid,
}: HeroIdentityM1Props) {
  const { lens, lensMode, setLensOverride, recordIntent } = useAppContext();
  const { profile, verifications } = snapshot;
  const isEn = locale === "en";
  const lensMeta = getLensDisplayMeta(lens, locale);
  const nameWords = profile.fullName.trim().split(/\s+/);

  return (
    <section
      id="m1-dinh-danh"
      aria-labelledby="m1-heading"
      className="scroll-mt-20"
    >
      {/* ================= VIEWPORT 1: 100svh SPATIAL KEY VISUAL (KV) ================= */}
      <div className="min-h-[calc(100svh-4rem)] flex flex-col justify-between py-6 sm:py-10 lg:py-12">
        {/* Top whisper line */}
        <div className="stagger-1 flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono-tech uppercase tracking-[0.14em]">
          <div className="flex flex-wrap items-center gap-2">
            <span style={{ color: "var(--accent-seal)" }}>M1</span>
            <span aria-hidden="true" style={{ color: "var(--ink-muted)" }}>
              {"//"}
            </span>
            <span style={{ color: "var(--ink-muted)" }}>
              {isEn ? "National Digital Identity" : "Định danh số quốc gia"}
            </span>
            <span aria-hidden="true" className="hidden sm:inline" style={{ color: "var(--ink-muted)" }}>
              {"//"}
            </span>
            <span className="hidden sm:inline" style={{ color: "var(--ink-muted)" }}>
              UTE-26T3
            </span>
          </div>

          <a
            href="#m1-pass-stage"
            className="hidden sm:inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent-seal)]"
            style={{ color: "var(--ink-muted)" }}
          >
            <span>{profile.domainName}</span>
          </a>
        </div>

        {/* Center Spatial Typography floating directly over the WebGL2 liquid-chrome centerpiece */}
        <div className="my-auto py-12 sm:py-16 space-y-6 sm:space-y-8 max-w-4xl">
          <h1
            id="m1-heading"
            aria-label={profile.fullName}
            className="heading-hero"
            style={{ color: "var(--ink-primary)" }}
          >
            <span aria-hidden="true" className="flex flex-wrap gap-x-[0.26em] gap-y-0.5">
              {nameWords.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className="hero-reveal inline-block"
                  style={{ animationDelay: `${idx * 75}ms` }}
                >
                  {word}
                </span>
              ))}
            </span>
          </h1>

          <p
            className="stagger-2 font-light leading-snug max-w-[38ch]"
            style={{
              fontSize: "clamp(1.05rem, 2.15vw, 1.55rem)",
              color: "var(--ink-secondary)",
            }}
          >
            {isEn
              ? "National .id.vn digital identity fused with WebGL2 spatial architecture and Ed25519 cryptography."
              : "Định danh số quốc gia .id.vn kết hợp kiến trúc không gian WebGL2 và chữ ký mật mã Ed25519."}
          </p>

          {/* 2 Transparent Pill Outline SlotButtons */}
          <div className="stagger-3 flex flex-wrap items-center gap-3 pt-1">
            <SlotButton
              href={lensMeta.primaryCta.href}
              hoverLabel={lensMeta.primaryCta.hover}
              className="alche-pill-btn-accent"
              onClick={() => recordIntent(lens === "RECRUITER" ? "open_cv" : "open_verify")}
            >
              {lensMeta.primaryCta.label}
            </SlotButton>

            <SlotButton
              href={lensMeta.secondaryCta.href}
              hoverLabel={lensMeta.secondaryCta.hover}
              className="alche-pill-btn"
              onClick={() =>
                recordIntent(
                  lens === "ENGINEER"
                    ? "read_post"
                    : lens === "JUDGE"
                      ? "open_blueprint"
                      : "open_architecture"
                )
              }
            >
              {lensMeta.secondaryCta.label}
            </SlotButton>
          </div>
        </div>

        {/* Bottom KV HUD Line (borderless inline lens tabs + scroll cue + live status) */}
        <div
          className="stagger-4 pt-5 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[10.5px] font-mono-tech uppercase tracking-[0.12em] lg:pr-32"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href="#m1-pass-stage"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent-seal)]"
              style={{ color: "var(--ink-secondary)" }}
            >
              <span>{isEn ? "Scroll to explore" : "Cuộn để khám phá"}</span>
              <span aria-hidden="true">↓</span>
            </a>

            <div
              className="inline-flex items-center gap-2"
              role="group"
              aria-label={isEn ? "Adaptive lens selector" : "Chọn thấu kính thích ứng"}
            >
              <span style={{ color: "var(--ink-muted)" }}>LENS:</span>
              <button
                type="button"
                onClick={() => {
                  setLensOverride(null);
                  playTactileFeedback("tick", 4);
                }}
                aria-pressed={lensMode === "auto"}
                className="transition-colors hover:text-[var(--ink-primary)]"
                style={{
                  color: lensMode === "auto" ? "var(--accent-seal)" : "var(--ink-muted)",
                  fontWeight: lensMode === "auto" ? 600 : 400,
                }}
              >
                AUTO
              </button>
              {LENS_TABS.map((t) => {
                const active = lens === t.id && lensMode === "manual";
                const inferred = lens === t.id && lensMode === "auto";
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setLensOverride(t.id);
                      playTactileFeedback("detent", 6);
                    }}
                    aria-pressed={active}
                    className="transition-colors hover:text-[var(--ink-primary)]"
                    style={{
                      color: active
                        ? "var(--accent-seal)"
                        : inferred
                          ? "var(--ink-primary)"
                          : "var(--ink-muted)",
                      textDecoration: active ? "underline" : undefined,
                      textUnderlineOffset: "4px",
                      fontWeight: active || inferred ? 600 : 400,
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <Link
            href="/verify"
            className="flex flex-wrap items-center gap-x-3 gap-y-1 transition-colors hover:text-[var(--accent-seal)]"
            style={{ color: "var(--ink-muted)" }}
          >
            <span style={{ color: "var(--ink-secondary)" }}>DID:WEB READY</span>
            <span aria-hidden="true">/</span>
            <span style={{ color: "var(--accent-seal)" }}>
              {verifiedCount}/{verifications.length} ED25519
            </span>
            <span aria-hidden="true" className="hidden sm:inline">/</span>
            <span className="hidden sm:inline">{profile.studentId}</span>
          </Link>
        </div>
      </div>

      {/* ================= SUB-STAGE: IDENTITY DOSSIER & 3D PASS ================= */}
      <div
        id="m1-pass-stage"
        className="scroll-mt-24 pt-16 lg:pt-24 border-t grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-3">
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.12em]" style={{ color: "var(--accent-seal)" }}>
              {profile.specialization}
            </p>
            <p className="text-sm sm:text-base leading-relaxed max-w-[60ch]" style={{ color: "var(--ink-secondary)" }}>
              {isEn ? (
                <>
                  First-year student at {profile.faculty}, {profile.university} (Class{" "}
                  <span className="font-mono-tech" style={{ color: "var(--ink-primary)" }}>
                    {profile.className}
                  </span>
                  , ID{" "}
                  <span className="font-mono-tech" style={{ color: "var(--ink-primary)" }}>
                    {profile.studentId}
                  </span>
                  ).
                </>
              ) : (
                <>
                  Sinh viên {profile.faculty}, {profile.university} (Lớp{" "}
                  <span className="font-mono-tech" style={{ color: "var(--ink-primary)" }}>
                    {profile.className}
                  </span>
                  , MSSV{" "}
                  <span className="font-mono-tech" style={{ color: "var(--ink-primary)" }}>
                    {profile.studentId}
                  </span>
                  ).
                </>
              )}
            </p>
          </div>

          <div
            className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-6 border-t"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <div className="md:col-span-7 space-y-2.5">
              <h2 className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                {isEn ? "Profile Summary" : "Tóm tắt bản thân"}
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed" style={{ color: "var(--ink-primary)" }}>
                {isEn ? profile.summaryEn : profile.summaryVi}
              </p>
            </div>
            <div className="md:col-span-5 space-y-2.5">
              <h2 className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                {isEn ? "Career Objective" : "Định hướng nghề nghiệp"}
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                {isEn ? profile.careerGoalEn : profile.careerGoalVi}
              </p>
            </div>
          </div>

          <details className="text-xs pt-1">
            <summary
              className="cursor-pointer font-medium underline decoration-[var(--border-control)] underline-offset-4 select-none"
              style={{ color: "var(--accent-seal)" }}
            >
              {isEn
                ? "Track A Team (UTE-26T3): Pham Nguyen Hung & Pham Truong Kien"
                : "Nhóm dự thi Bảng A (UTE-26T3): Phạm Nguyễn Hưng & Phạm Trường Kiên"}
            </summary>
            <div
              className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border p-4"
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
                  {isEn
                    ? "Next.js/Prisma architecture, did:web + Ed25519 + WebCrypto Sandbox, OWASP hardening, and Vercel/Neon deployment."
                    : "Kiến trúc Next.js/Prisma, tầng mật mã did:web + Ed25519 + WebCrypto Sandbox, tối ưu bảo mật và triển khai Vercel/Neon."}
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
                  {isEn
                    ? "3-role RBAC verification (ADMIN/VERIFIER/Guest), cross-device UX QA, M1-M7 competency curation, and defense documentation."
                    : "Kiểm thử phân quyền 3 vai trò (ADMIN/VERIFIER/Khách), rà soát UX đa thiết bị, chuẩn hóa nội dung M1-M7 và hồ sơ phản biện."}
                </p>
              </div>
            </div>
          </details>

          <div
            className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-5 border-t text-xs font-medium"
            style={{ borderColor: "var(--border-hairline)", color: "var(--ink-secondary)" }}
          >
            <button
              type="button"
              onClick={() => {
                recordIntent("copy_email");
                onCopyEmail(profile.email);
              }}
              className="min-h-[36px] inline-flex items-center gap-1.5 whitespace-nowrap hover:underline underline-offset-4"
              style={{ color: copiedEmail ? "var(--accent-seal)" : "var(--ink-primary)" }}
            >
              {copiedEmail ? (
                <CheckIcon className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <CopyIcon className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="font-mono-tech">
                {copiedEmail
                  ? isEn
                    ? "Email copied"
                    : "Đã sao chép email"
                  : profile.email}
              </span>
            </button>

            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="min-h-[36px] inline-flex items-center gap-1 whitespace-nowrap hover:underline underline-offset-4"
            >
              <span>GitHub</span>
              <ExternalLinkIcon className="w-3 h-3 opacity-70 shrink-0" />
            </a>

            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="min-h-[36px] inline-flex items-center gap-1 whitespace-nowrap hover:underline underline-offset-4"
            >
              <span>{isEn ? "VNNIC Digital CV" : "CV Số VNNIC"}</span>
              <ExternalLinkIcon className="w-3 h-3 opacity-70 shrink-0" />
            </a>

            <Link
              href="/blueprint"
              className="min-h-[36px] inline-flex items-center whitespace-nowrap hover:underline underline-offset-4"
              style={{ color: "var(--accent-seal)" }}
            >
              {isEn ? "Blueprint (K3)" : "Phác thảo Vòng 1"}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <IdentityPass3D
            profile={profile}
            monogram={monogram}
            didWeb={didWeb}
            keyFragment={keyFragment}
            verifiedCount={verifiedCount}
            totalVerifications={verifications.length}
            storageEngine={snapshot.storageEngine}
            locale={locale}
            onCopyDid={onCopyDid}
          />
        </div>
      </div>
    </section>
  );
}
