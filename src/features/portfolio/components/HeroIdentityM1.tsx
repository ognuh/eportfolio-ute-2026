"use client";

import React from "react";
import Link from "next/link";
import type { Locale, PortfolioSnapshot } from "@/types/portfolio";
import {
  CheckIcon,
  CopyIcon,
  DocumentIcon,
  ExternalLinkIcon,
  ShieldSealIcon,
} from "@/components/Icons";
import { SlotButton } from "@/components/SlotButton";
import { useAppContext } from "@/components/AppProviders";
import { AdaptiveLensBar } from "@/features/personalization/AdaptiveLensBar";
import { getLensDisplayMeta } from "@/features/personalization/intent-engine";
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
  const { lens, recordIntent } = useAppContext();
  const { profile, verifications } = snapshot;
  const isEn = locale === "en";
  const lensMeta = getLensDisplayMeta(lens, locale);

  return (
    <section
      id="m1-dinh-danh"
      aria-labelledby="m1-heading"
      className="scroll-mt-24 space-y-10 lg:space-y-14"
    >
      <AdaptiveLensBar />

      {/* Ultra-Clean 2-Column Opening Stage: Editorial Left + 3D Flip Identity Pass Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column: Sculptural Name + Concise Pitch + 2 Adaptive Spring SlotButtons */}
        <div className="lg:col-span-7 space-y-6">
          <div className="stagger-1 flex flex-wrap items-center gap-2.5 text-xs font-medium">
            <span className="font-mono-tech font-semibold" style={{ color: "var(--accent-seal)" }}>
              M1
            </span>
            <span aria-hidden="true" style={{ color: "var(--border-control)" }}>
              /
            </span>
            <span style={{ color: "var(--ink-muted)" }}>
              {isEn ? "National Digital Identity" : "Định danh số quốc gia"}
            </span>
            <span aria-hidden="true" style={{ color: "var(--border-control)" }}>
              /
            </span>
            <span className="font-mono-tech" style={{ color: "var(--ink-muted)" }}>
              {profile.className} / UTE
            </span>
          </div>

          <div className="stagger-2 space-y-3">
            <h1
              id="m1-heading"
              className="heading-hero"
              style={{ color: "var(--ink-primary)" }}
            >
              {profile.fullName}
            </h1>
            <p
              className="text-base sm:text-xl font-semibold tracking-tight"
              style={{ color: "var(--accent-seal)" }}
            >
              {profile.specialization}
            </p>
          </div>

          <p
            className="stagger-2 text-sm sm:text-[15.5px] leading-relaxed max-w-[54ch]"
            style={{ color: "var(--ink-secondary)" }}
          >
            {isEn ? (
              <>
                First-year student at {profile.faculty}, {profile.university} (Class{" "}
                <span className="font-mono-tech font-medium" style={{ color: "var(--ink-primary)" }}>
                  {profile.className}
                </span>
                , ID{" "}
                <span className="font-mono-tech font-medium" style={{ color: "var(--ink-primary)" }}>
                  {profile.studentId}
                </span>
                ) building verifiable full-stack web systems anchored to{" "}
                <span className="font-mono-tech font-medium" style={{ color: "var(--ink-primary)" }}>
                  {profile.domainName}
                </span>
                .
              </>
            ) : (
              <>
                Sinh viên {profile.faculty}, {profile.university} (Lớp{" "}
                <span className="font-mono-tech font-medium" style={{ color: "var(--ink-primary)" }}>
                  {profile.className}
                </span>
                , MSSV{" "}
                <span className="font-mono-tech font-medium" style={{ color: "var(--ink-primary)" }}>
                  {profile.studentId}
                </span>
                ), xây dựng ứng dụng web Full-stack gắn định danh số{" "}
                <span className="font-mono-tech font-medium" style={{ color: "var(--ink-primary)" }}>
                  {profile.domainName}
                </span>{" "}
                và chữ ký mật mã Ed25519.
              </>
            )}
          </p>

          {/* Exactly 2 Adaptive Spring SlotButtons */}
          <div className="stagger-3 flex flex-wrap items-center gap-3 pt-1">
            <SlotButton
              href={lensMeta.primaryCta.href}
              hoverLabel={lensMeta.primaryCta.hover}
              className="btn-primary px-5"
              icon={lens === "RECRUITER" ? <DocumentIcon /> : <ShieldSealIcon />}
              onClick={() => recordIntent(lens === "RECRUITER" ? "open_cv" : "open_verify")}
            >
              {lensMeta.primaryCta.label}
            </SlotButton>

            <SlotButton
              href={lensMeta.secondaryCta.href}
              hoverLabel={lensMeta.secondaryCta.hover}
              className="btn-seal px-5"
              icon={<DocumentIcon />}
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

          {/* Quiet Single-Line Contact & Reference Strip */}
          <div
            className="stagger-4 flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 border-t text-xs font-medium"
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

        {/* Right Column: Interactive 3D Flip Identity Pass */}
        <div className="lg:col-span-5 stagger-3">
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

      {/* Spacious Unboxed Editorial Band: Profile Summary & Career Objective */}
      <div
        className="stagger-4 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 pt-8 border-t"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="md:col-span-7 space-y-3">
          <h2 className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
            {isEn ? "Profile Summary" : "Tóm tắt bản thân"}
          </h2>
          <p
            className="text-sm sm:text-[15px] leading-relaxed max-w-[64ch]"
            style={{ color: "var(--ink-primary)" }}
          >
            {isEn ? profile.summaryEn : profile.summaryVi}
          </p>

          <details className="text-xs pt-1">
            <summary
              className="cursor-pointer font-semibold underline decoration-[var(--border-control)] underline-offset-4 select-none"
              style={{ color: "var(--accent-seal)" }}
            >
              {isEn
                ? "Track A Team (UTE-26T3): Pham Nguyen Hung & Pham Truong Kien"
                : "Nhóm dự thi Bảng A (UTE-26T3): Phạm Nguyễn Hưng & Phạm Trường Kiên"}
            </summary>
            <div
              className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border p-4"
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
        </div>

        <div className="md:col-span-5 space-y-3">
          <h2 className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
            {isEn ? "Career Objective" : "Định hướng nghề nghiệp"}
          </h2>
          <p className="text-sm sm:text-[15px] leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {isEn ? profile.careerGoalEn : profile.careerGoalVi}
          </p>
        </div>
      </div>
    </section>
  );
}
