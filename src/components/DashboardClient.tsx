"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type { PortfolioSnapshot } from "@/types/portfolio";
import { useAppContext } from "@/components/AppProviders";
import { DigitalCompetencySection } from "@/components/DigitalCompetencySection";
import { VerificationBadge } from "@/components/VerificationBadge";
import { QrModal } from "@/components/QrModal";
import {
  DocumentIcon,
  KeyFingerprintIcon,
  QrCodeIcon,
  ShieldSealIcon,
} from "@/components/Icons";

interface DashboardClientProps {
  snapshot: PortfolioSnapshot;
  didWeb: string;
  publicKeyId: string;
}

export function DashboardClient({
  snapshot,
  didWeb,
  publicKeyId,
}: DashboardClientProps) {
  const { locale } = useAppContext();
  const [qrState, setQrState] = useState<{
    open: boolean;
    title: string;
    verifyCode: string;
    payloadHash?: string;
  }>({ open: false, title: "", verifyCode: "" });

  const { verifications, activities, profile } = snapshot;

  const verificationMap = useMemo(() => {
    const map = new Map<string, (typeof verifications)[number]>();
    for (const v of verifications) {
      map.set(v.verifyCode, v);
    }
    return map;
  }, [verifications]);

  const verifiedCount = verifications.filter(
    (v) => v.status === "VERIFIED"
  ).length;
  const coveredDomains = new Set(snapshot.skills.map((s) => s.domainCode)).size;

  const groupedActivities = useMemo(() => {
    const map = new Map<number, typeof activities>();
    for (const act of activities) {
      const list = map.get(act.year) || [];
      list.push(act);
      map.set(act.year, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
  }, [activities]);

  const sectionIndex = [
    { id: "#m3-nang-luc", num: "01", code: "M3", label: locale === "vi" ? "Năng lực số" : "Competency" },
    { id: "#m4-du-an", num: "02", code: "M4", label: locale === "vi" ? "Dự án kỹ thuật" : "Selected work" },
    { id: "#m6-hoat-dong", num: "03", code: "M6", label: locale === "vi" ? "Kinh nghiệm & Hoạt động" : "Experience" },
    { id: "#m2-hoc-van", num: "04", code: "M2", label: locale === "vi" ? "Học vấn" : "Education" },
    { id: "#m5-chung-chi", num: "05", code: "M5", label: locale === "vi" ? "Chứng chỉ & Ký số" : "Credentials" },
    { id: "#m7-nhat-ky", num: "06", code: "M7", label: locale === "vi" ? "Ghi chép kỹ thuật" : "Writing" },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* LEFT STICKY IDENTITY SPINE (International Engineering CV Pattern) */}
        <aside
          id="m1-dinh-danh"
          aria-labelledby="m1-heading"
          className="lg:col-span-4 lg:sticky lg:top-24 space-y-6 hero-reveal"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <div
                aria-hidden="true"
                className="w-11 h-11 rounded-full flex items-center justify-center font-mono-tech text-xs font-semibold shrink-0 border"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  borderColor: "var(--border-hairline)",
                  color: "var(--ink-primary)",
                }}
              >
                {profile.avatarLabel}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium truncate" style={{ color: "var(--ink-muted)" }}>
                  {profile.faculty}, {profile.className}
                </p>
                <p className="text-xs truncate" style={{ color: "var(--ink-secondary)" }}>
                  {profile.university}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h1 id="m1-heading" className="heading-hero" style={{ color: "var(--ink-primary)" }}>
                {profile.fullName}
              </h1>
              <p className="text-sm sm:text-base font-semibold" style={{ color: "var(--accent-seal)" }}>
                {profile.specialization}
              </p>
              <p className="text-xs font-mono-tech" style={{ color: "var(--ink-muted)" }}>
                {profile.location}
              </p>
            </div>
          </div>

          {/* Primary CV & Verification Actions */}
          <div className="flex flex-wrap lg:flex-col gap-2.5">
            <Link href="/cv" className="btn-primary w-full sm:w-auto lg:w-full">
              <DocumentIcon />
              <span>{locale === "vi" ? "Xem & Tải CV Quốc tế" : "Open & Print Resume"}</span>
            </Link>
            <Link href="/verify" className="btn-secondary w-full sm:w-auto lg:w-full">
              <ShieldSealIcon />
              <span>{locale === "vi" ? "Kiểm tra minh chứng" : "Verify Credentials"}</span>
            </Link>
          </div>

          {/* Signature Focal Point: Compact Carbon Obsidian .id.vn Cryptographic Pass */}
          <div
            aria-label={locale === "vi" ? "Thẻ định danh số mật mã" : "Cryptographic digital identity pass"}
            className="credential-card p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-2 pb-3.5 border-b border-slate-800">
              <div className="space-y-1 min-w-0">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono-tech font-medium text-emerald-400">
                  <KeyFingerprintIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>VNNIC / .ID.VN VERIFIED</span>
                </span>
                <p className="font-mono-tech text-sm font-semibold text-slate-50 truncate">
                  {profile.domainName}
                </p>
              </div>
              <a
                href="/.well-known/did.json"
                className="font-mono-tech text-[11px] px-2.5 py-1 rounded border border-slate-700 text-emerald-300 hover:border-emerald-400 transition-colors shrink-0"
              >
                did.json
              </a>
            </div>

            <dl className="space-y-2 text-[11px]">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-400 shrink-0">W3C DID</dt>
                <dd className="font-mono-tech text-slate-200 text-right break-all">
                  {didWeb}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-400 shrink-0">
                  {locale === "vi" ? "Khóa công khai" : "Public key"}
                </dt>
                <dd className="font-mono-tech text-slate-300 text-right break-all">
                  {publicKeyId.split("#")[1] || "Ed25519"}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-400 shrink-0">
                  {locale === "vi" ? "Chứng thực" : "Proof"}
                </dt>
                <dd className="font-mono-tech text-emerald-400 text-right">
                  Ed25519 + SHA-256
                </dd>
              </div>
            </dl>

            <div className="grid grid-cols-3 gap-2 pt-3.5 border-t border-slate-800">
              <div>
                <div className="text-lg font-bold text-slate-50 font-mono-tech">
                  {snapshot.projects.length}
                </div>
                <div className="text-[10px] text-slate-400">
                  {locale === "vi" ? "Dự án M4" : "Projects"}
                </div>
              </div>
              <div>
                <div className="text-lg font-bold text-emerald-400 font-mono-tech">
                  {verifiedCount}
                </div>
                <div className="text-[10px] text-slate-400">
                  {locale === "vi" ? "Đã ký số" : "Signed"}
                </div>
              </div>
              <div>
                <div className="text-lg font-bold text-slate-50 font-mono-tech">
                  {coveredDomains}/6
                </div>
                <div className="text-[10px] text-slate-400">
                  {locale === "vi" ? "Miền NLS" : "Domains"}
                </div>
              </div>
            </div>
          </div>

          {/* Desktop Vertical CV Index Rail */}
          <nav
            aria-label={locale === "vi" ? "Mục lục hồ sơ M1 đến M7" : "Dossier section index"}
            className="hidden lg:block pt-2 border-t space-y-0.5"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            {sectionIndex.map((item) => (
              <a
                key={item.id}
                href={item.id}
                className="min-h-[38px] px-1.5 flex items-center justify-between text-xs transition-colors hover:underline underline-offset-4"
                style={{ color: "var(--ink-secondary)" }}
              >
                <span className="flex items-center gap-2.5">
                  <span className="font-mono-tech font-semibold" style={{ color: "var(--accent-seal)" }}>
                    {item.num}
                  </span>
                  <span className="font-medium">{item.label}</span>
                </span>
                <span className="font-mono-tech text-[11px]" style={{ color: "var(--ink-muted)" }}>
                  {item.code}
                </span>
              </a>
            ))}
          </nav>

          {/* Quiet External Links */}
          <div
            className="pt-3 border-t flex flex-wrap items-center gap-x-4 gap-y-2 text-xs"
            style={{ borderColor: "var(--border-hairline)", color: "var(--ink-muted)" }}
          >
            <a
              href={`mailto:${profile.email}`}
              className="font-medium hover:underline underline-offset-4 break-all"
              style={{ color: "var(--ink-primary)" }}
            >
              {profile.email}
            </a>
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="font-medium hover:underline underline-offset-4"
              style={{ color: "var(--ink-primary)" }}
            >
              GitHub
            </a>
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="font-medium hover:underline underline-offset-4"
              style={{ color: "var(--ink-primary)" }}
            >
              CV Số VNNIC
            </a>
          </div>
        </aside>

        {/* RIGHT CHRONOLOGICAL CV STREAM (Read.cv x Swiss Monograph) */}
        <div className="lg:col-span-8 space-y-16 sm:space-y-20 min-w-0">
          {/* 00 / M1 Profile Thesis & Mobile Quick Jump */}
          <section aria-label={locale === "vi" ? "Tóm tắt hồ sơ" : "Profile overview"} className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: "var(--border-hairline)" }}>
              <span className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                00 / M1 {locale === "vi" ? "Tóm tắt & Định hướng" : "Profile & Objective"}
              </span>
              {profile.isPlaceholder && (
                <Link
                  href="/blueprint"
                  className="text-xs font-medium hover:underline underline-offset-4"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {locale === "vi"
                    ? "Bản Vòng 1 (có mục khung mẫu) | Xem phác thảo"
                    : "Round 1 draft (sample items noted) | Blueprint"}
                </Link>
              )}
            </div>

            <div className="space-y-4">
              <p className="font-serif-editorial text-xl sm:text-2xl leading-relaxed" style={{ color: "var(--ink-primary)" }}>
                {locale === "vi" ? profile.summaryVi : profile.summaryEn}
              </p>
              <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                <strong className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                  {locale === "vi" ? "Mục tiêu nghề nghiệp: " : "Target role: "}
                </strong>
                {locale === "vi" ? profile.careerGoalVi : profile.careerGoalEn}
              </p>
            </div>

            {/* Mobile / Tablet Quick Jump Strip (hidden on desktop where sticky spine shows nav) */}
            <nav
              aria-label={locale === "vi" ? "Chuyển nhanh đến các mục M1 đến M7" : "Quick jump to sections"}
              className="lg:hidden flex flex-wrap items-center gap-2 pt-1"
            >
              {sectionIndex.map((item) => (
                <a
                  key={item.id}
                  href={item.id}
                  className="min-h-[38px] px-3 py-1.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-hairline)",
                    color: "var(--ink-secondary)",
                  }}
                >
                  <span className="font-mono-tech font-semibold" style={{ color: "var(--accent-seal)" }}>
                    {item.code}
                  </span>
                  <span>{item.label}</span>
                </a>
              ))}
            </nav>
          </section>

          {/* 01 / M3 Digital Competency Radar & Explorer */}
          <DigitalCompetencySection
            skills={snapshot.skills}
            projects={snapshot.projects}
            locale={locale}
          />

          {/* 02 / M4 Selected Engineering & Security Work (Read.cv 2-Column Rows) */}
          <section id="m4-du-an" aria-labelledby="m4-heading" className="scroll-mt-24 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b" style={{ borderColor: "var(--border-hairline)" }}>
              <div className="flex items-baseline gap-3">
                <span className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                  02 / M4
                </span>
                <h2 id="m4-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
                  {locale === "vi" ? "Dự án kỹ thuật & Minh chứng" : "Selected Engineering Work"}
                </h2>
              </div>
              <span className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                {snapshot.projects.length} {locale === "vi" ? "dự án" : "entries"}
              </span>
            </div>

            {snapshot.projects.length === 0 ? (
              <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
                {locale === "vi"
                  ? "Chưa có dự án nào. Đăng nhập trang Quản trị (/admin) để thêm ít nhất 02 dự án M4."
                  : "No projects recorded yet. Sign in to Admin (/admin) to add at least 2 projects."}
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: "var(--border-hairline)" }}>
                {snapshot.projects.map((project, idx) => {
                  const ver = project.verifyCode
                    ? verificationMap.get(project.verifyCode)
                    : undefined;
                  const ordinal = String(idx + 1).padStart(2, "0");
                  return (
                    <article
                      key={project.id}
                      id={`project-${project.slug}`}
                      className="py-8 first:pt-2 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-start"
                      style={{ borderColor: "var(--border-hairline)" }}
                    >
                      {/* Read.cv Left Rail: Period + Code */}
                      <div className="sm:col-span-3 space-y-1">
                        <p className="font-mono-tech text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                          {project.period}
                        </p>
                        <p className="font-mono-tech text-[11px]" style={{ color: "var(--accent-seal)" }}>
                          #{ordinal} {project.featured ? (locale === "vi" ? "| Trọng tâm" : "| Flagship") : ""}
                        </p>
                      </div>

                      {/* Read.cv Right Content Column */}
                      <div className="sm:col-span-9 space-y-4 min-w-0">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <h3 className="text-lg sm:text-xl font-bold leading-snug tracking-tight" style={{ color: "var(--ink-primary)" }}>
                            {locale === "vi" ? project.titleVi : project.titleEn}
                          </h3>
                          <VerificationBadge status={project.verifyStatus} locale={locale} />
                        </div>

                        <dl className="space-y-2.5 text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                          <div>
                            <dt className="inline font-semibold" style={{ color: "var(--ink-primary)" }}>
                              {locale === "vi" ? "Bài toán: " : "Problem: "}
                            </dt>
                            <dd className="inline">
                              {locale === "vi" ? project.problemVi : project.problemEn}
                            </dd>
                          </div>
                          <div>
                            <dt className="inline font-semibold" style={{ color: "var(--ink-primary)" }}>
                              {locale === "vi" ? "Vai trò: " : "Role: "}
                            </dt>
                            <dd className="inline">
                              {locale === "vi" ? project.roleVi : project.roleEn}
                            </dd>
                          </div>
                          <div>
                            <dt className="inline font-semibold" style={{ color: "var(--ink-primary)" }}>
                              {locale === "vi" ? "Kết quả: " : "Outcome: "}
                            </dt>
                            <dd className="inline">
                              {locale === "vi" ? project.resultVi : project.resultEn}
                            </dd>
                          </div>
                        </dl>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {project.tools.map((tool) => (
                            <span
                              key={tool}
                              className="px-2.5 py-0.5 rounded text-[11px] font-mono-tech font-medium"
                              style={{
                                backgroundColor: "var(--bg-subtle)",
                                color: "var(--ink-secondary)",
                              }}
                            >
                              {tool}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                            {project.repoUrl && (
                              <a
                                href={project.repoUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="font-semibold hover:underline underline-offset-4"
                                style={{ color: "var(--ink-primary)" }}
                              >
                                {locale === "vi" ? "Mã nguồn GitHub" : "Source"}
                              </a>
                            )}
                            {project.evidenceUrl && (
                              <a
                                href={project.evidenceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="font-semibold hover:underline underline-offset-4"
                                style={{ color: "var(--ink-primary)" }}
                              >
                                {locale === "vi" ? "Minh chứng trực tiếp" : "Live evidence"}
                              </a>
                            )}
                            {ver && (
                              <span className="font-mono-tech text-[11px]" style={{ color: "var(--ink-muted)" }}>
                                SHA-256: {ver.payloadHash.slice(0, 14)}...
                              </span>
                            )}
                          </div>

                          {project.verifyCode && (
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setQrState({
                                    open: true,
                                    title: project.titleVi,
                                    verifyCode: project.verifyCode!,
                                    payloadHash: ver?.payloadHash,
                                  })
                                }
                                className="btn-secondary text-xs min-h-[44px] sm:min-h-[40px] py-1.5 px-3"
                              >
                                <QrCodeIcon />
                                <span>QR</span>
                              </button>
                              <Link
                                href={`/verify/${encodeURIComponent(project.verifyCode)}`}
                                className={
                                  project.verifyStatus === "VERIFIED"
                                    ? "btn-seal text-xs min-h-[44px] sm:min-h-[40px] py-1.5 px-3.5"
                                    : "btn-secondary text-xs min-h-[44px] sm:min-h-[40px] py-1.5 px-3.5"
                                }
                              >
                                <ShieldSealIcon />
                                <span>{locale === "vi" ? "Xác thực" : "Verify"}</span>
                              </Link>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* 03 / M6 Activities & Experience (Read.cv Chronological Table) */}
          <section id="m6-hoat-dong" aria-labelledby="m6-heading" className="scroll-mt-24 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b" style={{ borderColor: "var(--border-hairline)" }}>
              <div className="flex items-baseline gap-3">
                <span className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                  03 / M6
                </span>
                <h2 id="m6-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
                  {locale === "vi" ? "Kinh nghiệm & Hoạt động" : "Experience & Activities"}
                </h2>
              </div>
              <span className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                {activities.length} {locale === "vi" ? "mốc ghi nhận" : "records"}
              </span>
            </div>

            {groupedActivities.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                {locale === "vi"
                  ? "Chưa có hoạt động nào. Thêm tại trang Quản trị (/admin)."
                  : "No activities yet. Add entries in Admin (/admin)."}
              </p>
            ) : (
              <div className="space-y-8">
                {groupedActivities.map(([year, items]) => (
                  <div key={year} className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-start">
                    <div className="sm:col-span-3 pt-1">
                      <span className="font-mono-tech text-sm font-bold" style={{ color: "var(--ink-primary)" }}>
                        {year}
                      </span>
                    </div>

                    <div className="sm:col-span-9 divide-y border-t sm:border-t-0" style={{ borderColor: "var(--border-hairline)" }}>
                      {items.map((act) => (
                        <div
                          key={act.id}
                          className="py-4 first:pt-0 space-y-1.5"
                          style={{ borderColor: "var(--border-hairline)" }}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                              {act.category} | {act.organization}
                            </span>
                            <VerificationBadge status={act.verifyStatus} locale={locale} />
                          </div>
                          <h3 className="text-base font-semibold" style={{ color: "var(--ink-primary)" }}>
                            {locale === "vi" ? act.titleVi : act.titleEn}
                          </h3>
                          <p className="text-xs font-medium" style={{ color: "var(--accent-seal)" }}>
                            {locale === "vi" ? act.roleVi : act.roleEn}
                          </p>
                          <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                            {locale === "vi" ? act.summaryVi : act.summaryEn}
                          </p>
                          {act.verifyCode && (
                            <div className="pt-1">
                              <Link
                                href={`/verify/${encodeURIComponent(act.verifyCode)}`}
                                className="text-xs font-semibold hover:underline underline-offset-4"
                                style={{ color: "var(--ink-primary)" }}
                              >
                                {locale === "vi"
                                  ? `Xem biên bản xác thực (${act.verifyCode})`
                                  : `Inspect record (${act.verifyCode})`}
                              </Link>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 04 / M2 Education (Read.cv Chronological Alignment) */}
          <section id="m2-hoc-van" aria-labelledby="m2-heading" className="scroll-mt-24 space-y-5">
            <div className="flex items-baseline gap-3 pb-3 border-b" style={{ borderColor: "var(--border-hairline)" }}>
              <span className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                04 / M2
              </span>
              <h2 id="m2-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
                {locale === "vi" ? "Học vấn & Đào tạo" : "Education"}
              </h2>
            </div>

            {snapshot.educations.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                {locale === "vi"
                  ? "Chưa có thông tin học vấn. Cập nhật tại trang Quản trị (/admin)."
                  : "No education entries yet. Update in Admin (/admin)."}
              </p>
            ) : (
              <div className="space-y-6">
                {snapshot.educations.map((edu) => (
                  <div key={edu.id} className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-start">
                    <div className="sm:col-span-3 space-y-1">
                      <p className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                        {edu.period}
                      </p>
                    </div>
                    <div className="sm:col-span-9 space-y-2">
                      <h3 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                        {edu.school}
                      </h3>
                      <p className="text-sm font-medium" style={{ color: "var(--ink-secondary)" }}>
                        {edu.program}
                      </p>
                      {edu.gpaNote && (
                        <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                          {edu.gpaNote}
                        </p>
                      )}
                      <ul className="space-y-1.5 text-sm pt-1" style={{ color: "var(--ink-secondary)" }}>
                        {(locale === "vi" ? edu.highlightsVi : edu.highlightsEn).map((h) => (
                          <li key={h} className="flex items-start gap-2.5 leading-relaxed">
                            <span aria-hidden="true" style={{ color: "var(--accent-seal)" }}>
                              /
                            </span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 05 / M5 Cryptographic Certificate Verification Ledger */}
          <section id="m5-chung-chi" aria-labelledby="m5-heading" className="scroll-mt-24 space-y-5">
            <div className="flex items-baseline gap-3 pb-3 border-b" style={{ borderColor: "var(--border-hairline)" }}>
              <span className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                05 / M5
              </span>
              <h2 id="m5-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
                {locale === "vi"
                  ? "Chứng chỉ & Thành tích ký số"
                  : "Verified Credentials"}
              </h2>
            </div>

            {snapshot.achievements.length === 0 ? (
              <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
                {locale === "vi"
                  ? "Chưa có thành tích hoặc chứng chỉ nào. Đăng nhập trang Quản trị (/admin) để bổ sung."
                  : "No certificates recorded yet. Add entries via Admin (/admin)."}
              </div>
            ) : (
              <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-hairline)" }}>
                {snapshot.achievements.map((ach) => {
                  const ver = ach.verifyCode ? verificationMap.get(ach.verifyCode) : undefined;
                  return (
                    <div
                      key={ach.id}
                      className="p-5 sm:p-6 space-y-4"
                      style={{ borderColor: "var(--border-hairline)" }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                          {ach.issuedDate} | {ach.issuer}
                        </span>
                        <VerificationBadge status={ach.verifyStatus} locale={locale} />
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                          {locale === "vi" ? ach.titleVi : ach.titleEn}
                        </h3>
                        <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                          {locale === "vi" ? ach.descriptionVi : ach.descriptionEn}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          {ver && (
                            <span className="font-mono-tech text-[11px]" style={{ color: "var(--ink-muted)" }}>
                              {ver.verifyCode} | SHA-256: {ver.payloadHash.slice(0, 14)}...
                            </span>
                          )}
                          {ach.credentialUrl && (
                            <a
                              href={ach.credentialUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="font-semibold hover:underline underline-offset-4"
                              style={{ color: "var(--ink-primary)" }}
                            >
                              {locale === "vi" ? "Nguồn gốc" : "Source"}
                            </a>
                          )}
                        </div>

                        {ach.verifyCode && (
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setQrState({
                                  open: true,
                                  title: ach.titleVi,
                                  verifyCode: ach.verifyCode!,
                                  payloadHash: ver?.payloadHash,
                                })
                              }
                              className="btn-secondary text-xs min-h-[44px] sm:min-h-[40px] py-1.5 px-3"
                            >
                              <QrCodeIcon />
                              <span>QR</span>
                            </button>
                            <Link
                              href={`/verify/${encodeURIComponent(ach.verifyCode)}`}
                              className="btn-seal text-xs min-h-[44px] sm:min-h-[40px] py-1.5 px-3.5"
                            >
                              <ShieldSealIcon />
                              <span>{locale === "vi" ? "Xác thực" : "Verify"}</span>
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 06 / M7 Editorial Technical Notes */}
          <section id="m7-nhat-ky" aria-labelledby="m7-heading" className="scroll-mt-24 space-y-5">
            <div className="flex items-baseline gap-3 pb-3 border-b" style={{ borderColor: "var(--border-hairline)" }}>
              <span className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                06 / M7
              </span>
              <h2 id="m7-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
                {locale === "vi" ? "Ghi chép kỹ thuật" : "Technical Writing"}
              </h2>
            </div>

            {snapshot.posts.length === 0 ? (
              <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
                {locale === "vi"
                  ? "Chưa có bài viết nào. Đăng nhập trang Quản trị (/admin) để viết nhật ký học tập."
                  : "No posts published yet. Sign in to Admin (/admin) to write a technical note."}
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: "var(--border-hairline)" }}>
                {snapshot.posts.map((post) => (
                  <article
                    key={post.id}
                    className="py-5 first:pt-1 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start"
                    style={{ borderColor: "var(--border-hairline)" }}
                  >
                    <p className="sm:col-span-3 font-mono-tech text-xs pt-1" style={{ color: "var(--ink-muted)" }}>
                      {post.publishedAt}
                    </p>
                    <div className="sm:col-span-9 space-y-2">
                      <h3 className="text-base sm:text-lg font-bold leading-snug" style={{ color: "var(--ink-primary)" }}>
                        <Link
                          href={`/posts/${encodeURIComponent(post.slug)}`}
                          className="hover:underline underline-offset-4"
                        >
                          {locale === "vi" ? post.titleVi : post.titleEn}
                        </Link>
                      </h3>
                      <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                        {locale === "vi" ? post.excerptVi : post.excerptEn}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {post.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded text-[11px] font-mono-tech"
                              style={{
                                backgroundColor: "var(--bg-subtle)",
                                color: "var(--ink-muted)",
                              }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <Link
                          href={`/posts/${encodeURIComponent(post.slug)}`}
                          className="text-xs font-semibold hover:underline underline-offset-4"
                          style={{ color: "var(--accent-seal)" }}
                        >
                          {locale === "vi" ? "Đọc chi tiết" : "Read note"}
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <QrModal
        open={qrState.open}
        onClose={() => setQrState((s) => ({ ...s, open: false }))}
        title={qrState.title}
        verifyCode={qrState.verifyCode}
        payloadHash={qrState.payloadHash}
      />
    </div>
  );
}
