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

  const quickNav = [
    { id: "#m3-nang-luc", code: "M3", label: locale === "vi" ? "Năng lực số" : "Competency" },
    { id: "#m4-du-an", code: "M4", label: locale === "vi" ? "Dự án" : "Projects" },
    { id: "#m2-hoc-van", code: "M2", label: locale === "vi" ? "Học vấn" : "Education" },
    { id: "#m6-hoat-dong", code: "M6", label: locale === "vi" ? "Hoạt động" : "Activities" },
    { id: "#m5-chung-chi", code: "M5", label: locale === "vi" ? "Chứng chỉ" : "Certificates" },
    { id: "#m7-nhat-ky", code: "M7", label: locale === "vi" ? "Nhật ký" : "Journal" },
  ];

  return (
    <div className="w-full">
      {/* BAND 1: Editorial Hero (M1) on Open Alabaster Canvas */}
      <section
        id="m1-dinh-danh"
        aria-labelledby="m1-heading"
        className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-12 sm:pb-16 space-y-12"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center hero-reveal">
          {/* Left: Pure Editorial Typography (Zero nested box soup) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                {profile.faculty}, {profile.university} ({profile.className})
              </p>
              <h1 id="m1-heading" className="heading-hero" style={{ color: "var(--ink-primary)" }}>
                {profile.fullName}
              </h1>
              <p className="text-base sm:text-lg font-medium" style={{ color: "var(--accent-seal)" }}>
                {profile.specialization}
              </p>
            </div>

            <div className="space-y-3 max-w-xl text-sm sm:text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              <p>{locale === "vi" ? profile.summaryVi : profile.summaryEn}</p>
              <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
                <strong className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                  {locale === "vi" ? "Mục tiêu: " : "Objective: "}
                </strong>
                {locale === "vi" ? profile.careerGoalVi : profile.careerGoalEn}
              </p>
            </div>

            {/* Clean 2-action CTA row */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/cv" className="btn-primary">
                <DocumentIcon />
                <span>{locale === "vi" ? "Tải CV dạng PDF" : "Download CV (PDF)"}</span>
              </Link>
              <Link href="/verify" className="btn-secondary">
                <ShieldSealIcon />
                <span>{locale === "vi" ? "Kiểm tra minh chứng" : "Verify Evidence"}</span>
              </Link>
            </div>

            {/* Quiet Editorial Contact & Links Strip */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs pt-2" style={{ color: "var(--ink-muted)" }}>
              <a
                href={`mailto:${profile.email}`}
                className="font-medium hover:underline underline-offset-4"
                style={{ color: "var(--ink-secondary)" }}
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
                {profile.linkedinUrl.includes("cvso.danhba.id.vn") ? "CV Số VNNIC" : "LinkedIn"}
              </a>
              <Link
                href="/blueprint"
                className="font-medium hover:underline underline-offset-4"
                style={{ color: "var(--accent-seal)" }}
              >
                {locale === "vi" ? "Phác thảo Vòng 1" : "Round 1 Blueprint"}
              </Link>
            </div>
          </div>

          {/* Right: Signature Focal Point - Obsidian Cryptographic Identity Pass */}
          <aside
            aria-label={locale === "vi" ? "Thẻ định danh số mật mã" : "Cryptographic digital identity pass"}
            className="lg:col-span-5 credential-card p-6 sm:p-7 space-y-6"
          >
            <div className="flex items-start justify-between gap-3 pb-5 border-b border-slate-800">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-tech font-medium text-teal-300">
                  <KeyFingerprintIcon className="w-3.5 h-3.5" />
                  <span>VNNIC / .ID.VN VERIFIED</span>
                </span>
                <p className="font-mono-tech text-lg font-semibold text-slate-50 tracking-tight">
                  {profile.domainName}
                </p>
              </div>
              <a
                href="/.well-known/did.json"
                className="font-mono-tech text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-700 text-teal-300 hover:border-teal-400 transition-colors shrink-0"
              >
                did.json
              </a>
            </div>

            <dl className="space-y-3 text-xs">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-slate-400 shrink-0">W3C DID</dt>
                <dd className="font-mono-tech text-slate-200 text-right break-all">
                  {didWeb}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-slate-400 shrink-0">
                  {locale === "vi" ? "Khóa công khai" : "Public key"}
                </dt>
                <dd className="font-mono-tech text-slate-300 text-right break-all">
                  {publicKeyId.split("#")[1] || "Ed25519"}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-slate-400 shrink-0">
                  {locale === "vi" ? "Chứng thực" : "Proof suite"}
                </dt>
                <dd className="font-mono-tech text-teal-300 text-right">
                  Ed25519 + SHA-256
                </dd>
              </div>
            </dl>

            <div className="grid grid-cols-3 gap-3 pt-5 border-t border-slate-800">
              <div>
                <div className="text-2xl font-bold text-slate-50 font-mono-tech">
                  {snapshot.projects.length}
                </div>
                <div className="text-[11px] text-slate-400">
                  {locale === "vi" ? "Dự án M4" : "Projects"}
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-teal-300 font-mono-tech">
                  {verifiedCount}
                </div>
                <div className="text-[11px] text-slate-400">
                  {locale === "vi" ? "Đã ký số" : "Signed"}
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-50 font-mono-tech">
                  {coveredDomains}/6
                </div>
                <div className="text-[11px] text-slate-400">
                  {locale === "vi" ? "Miền NLS" : "Domains"}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Hairline Architectural Index Rail (No boxed pills) */}
        <div
          className="pt-5 border-t flex flex-col md:flex-row md:items-center justify-between gap-4"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <nav
            aria-label={locale === "vi" ? "Mục lục hồ sơ M1 đến M7" : "Dossier M1-M7 index"}
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            {quickNav.map((item) => (
              <a
                key={item.id}
                href={item.id}
                className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-medium transition-colors hover:underline underline-offset-4"
                style={{ color: "var(--ink-secondary)" }}
              >
                <span className="font-mono-tech font-semibold" style={{ color: "var(--accent-seal)" }}>
                  {item.code}
                </span>
                <span>{item.label}</span>
              </a>
            ))}
          </nav>

          {profile.isPlaceholder && (
            <p className="text-xs shrink-0" style={{ color: "var(--ink-muted)" }}>
              {locale === "vi"
                ? "Bản Vòng 1 (có mục khung mẫu) | "
                : "Round 1 draft (sample items noted) | "}
              <Link
                href="/blueprint"
                className="font-semibold hover:underline underline-offset-4"
                style={{ color: "var(--ink-primary)" }}
              >
                {locale === "vi" ? "Xem phác thảo" : "Blueprint"}
              </Link>
            </p>
          )}
        </div>
      </section>

      {/* BAND 2: Full-Bleed Dark Obsidian Showcase for M3 Digital Competency */}
      <DigitalCompetencySection
        skills={snapshot.skills}
        projects={snapshot.projects}
        locale={locale}
      />

      {/* BAND 3: Open-Canvas Editorial Sections (M4, M2+M6, M5, M7) */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20 space-y-20 sm:space-y-24">
        {/* M4: Open Architectural Case-Study Monograph (Zero nested card soup) */}
        <section id="m4-du-an" aria-labelledby="m4-heading" className="scroll-mt-24 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="font-mono-tech text-xs font-medium" style={{ color: "var(--accent-seal)" }}>
                M4 / {locale === "vi" ? "Dự án và sản phẩm" : "Projects and products"}
              </p>
              <h2 id="m4-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
                {locale === "vi"
                  ? "Dự án kỹ thuật và minh chứng triển khai"
                  : "Technical case studies and verifiable evidence"}
              </h2>
            </div>
            <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
              {snapshot.projects.length} {locale === "vi" ? "hồ sơ dự án" : "case studies"}
            </p>
          </div>

          {snapshot.projects.length === 0 ? (
            <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
              {locale === "vi"
                ? "Chưa có dự án nào. Đăng nhập trang Quản trị (/admin) để thêm ít nhất 02 dự án M4."
                : "No projects recorded yet. Sign in to Admin (/admin) to add at least 2 projects."}
            </div>
          ) : (
            <div className="divide-y border-y" style={{ borderColor: "var(--border-hairline)" }}>
              {snapshot.projects.map((project, idx) => {
                const ver = project.verifyCode
                  ? verificationMap.get(project.verifyCode)
                  : undefined;
                const ordinal = String(idx + 1).padStart(2, "0");
                return (
                  <article
                    key={project.id}
                    id={`project-${project.slug}`}
                    className="py-10 space-y-7"
                    style={{ borderColor: "var(--border-hairline)" }}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="flex items-start gap-4 max-w-3xl">
                        <span
                          className="font-mono-tech text-sm font-semibold pt-1 shrink-0"
                          style={{ color: "var(--accent-seal)" }}
                        >
                          {ordinal}
                        </span>
                        <div className="space-y-1.5">
                          <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                            {project.period}
                            {project.featured
                              ? locale === "vi"
                                ? " | Dự án trọng tâm"
                                : " | Flagship"
                              : ""}
                          </p>
                          <h3 className="text-xl sm:text-2xl font-bold tracking-tight" style={{ color: "var(--ink-primary)" }}>
                            {locale === "vi" ? project.titleVi : project.titleEn}
                          </h3>
                        </div>
                      </div>
                      <VerificationBadge status={project.verifyStatus} locale={locale} />
                    </div>

                    {/* Clean 3-column open editorial prose */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 lg:pl-9 text-sm">
                      <div className="space-y-1.5">
                        <h4 className="text-xs font-semibold" style={{ color: "var(--ink-primary)" }}>
                          {locale === "vi" ? "Bài toán" : "Problem"}
                        </h4>
                        <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                          {locale === "vi" ? project.problemVi : project.problemEn}
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="text-xs font-semibold" style={{ color: "var(--ink-primary)" }}>
                          {locale === "vi" ? "Vai trò thực hiện" : "Role"}
                        </h4>
                        <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                          {locale === "vi" ? project.roleVi : project.roleEn}
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="text-xs font-semibold" style={{ color: "var(--ink-primary)" }}>
                          {locale === "vi" ? "Kết quả & minh chứng" : "Outcome"}
                        </h4>
                        <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                          {locale === "vi" ? project.resultVi : project.resultEn}
                        </p>
                      </div>
                    </div>

                    {/* Tools & Cryptographic Action Bar */}
                    <div className="lg:pl-9 flex flex-col lg:flex-row lg:items-center justify-between gap-5 pt-1">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {project.tools.map((tool) => (
                            <span
                              key={tool}
                              className="px-2.5 py-1 rounded-md text-xs font-medium"
                              style={{
                                backgroundColor: "var(--bg-subtle)",
                                color: "var(--ink-secondary)",
                              }}
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
                          {project.repoUrl && (
                            <a
                              href={project.repoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="font-semibold hover:underline underline-offset-4"
                              style={{ color: "var(--ink-primary)" }}
                            >
                              {locale === "vi" ? "Mã nguồn GitHub" : "GitHub"}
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
                              {locale === "vi" ? "Minh chứng trực tiếp" : "Direct evidence"}
                            </a>
                          )}
                          {ver && (
                            <span className="font-mono-tech" style={{ color: "var(--ink-muted)" }}>
                              SHA-256: {ver.payloadHash.slice(0, 16)}...
                            </span>
                          )}
                        </div>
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
                            className="btn-secondary text-xs"
                          >
                            <QrCodeIcon />
                            <span>{locale === "vi" ? "Mã QR" : "QR"}</span>
                          </button>
                          <Link
                            href={`/verify/${encodeURIComponent(project.verifyCode)}`}
                            className={project.verifyStatus === "VERIFIED" ? "btn-seal text-xs" : "btn-secondary text-xs"}
                          >
                            <ShieldSealIcon />
                            <span>
                              {locale === "vi" ? "Kiểm tra toàn vẹn" : "Verify integrity"}
                            </span>
                          </Link>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* M2 (Education) & M6 (Activities) - Clean Open Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          <section
            id="m2-hoc-van"
            aria-labelledby="m2-heading"
            className="lg:col-span-5 scroll-mt-24 space-y-6"
          >
            <div className="space-y-2 pb-4 border-b" style={{ borderColor: "var(--border-hairline)" }}>
              <p className="font-mono-tech text-xs font-medium" style={{ color: "var(--accent-seal)" }}>
                M2 / {locale === "vi" ? "Học vấn" : "Education"}
              </p>
              <h2 id="m2-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
                {locale === "vi" ? "Quá trình đào tạo" : "Academic timeline"}
              </h2>
            </div>

            {snapshot.educations.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                {locale === "vi"
                  ? "Chưa có thông tin học vấn. Cập nhật tại trang Quản trị (/admin)."
                  : "No education entries yet. Update in Admin (/admin)."}
              </p>
            ) : (
              <ol className="relative border-l pl-6 space-y-8" style={{ borderColor: "var(--border-control)" }}>
                {snapshot.educations.map((edu) => (
                  <li key={edu.id} className="relative space-y-2">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[29px] top-1.5 w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: "var(--accent-seal)" }}
                    />
                    <p className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                      {edu.period}
                    </p>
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
                    <ul className="space-y-2 text-sm pt-2" style={{ color: "var(--ink-secondary)" }}>
                      {(locale === "vi" ? edu.highlightsVi : edu.highlightsEn).map((h) => (
                        <li key={h} className="flex items-start gap-2.5 leading-relaxed">
                          <span aria-hidden="true" style={{ color: "var(--accent-seal)" }}>
                            /
                          </span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section
            id="m6-hoat-dong"
            aria-labelledby="m6-heading"
            className="lg:col-span-7 scroll-mt-24 space-y-6"
          >
            <div className="space-y-2 pb-4 border-b" style={{ borderColor: "var(--border-hairline)" }}>
              <p className="font-mono-tech text-xs font-medium" style={{ color: "var(--accent-seal)" }}>
                M6 / {locale === "vi" ? "Hoạt động và kinh nghiệm" : "Activities and experience"}
              </p>
              <h2 id="m6-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
                {locale === "vi" ? "Workshop, CLB và trải nghiệm theo năm" : "Workshops, clubs, and experience"}
              </h2>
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
                  <div key={year} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-mono-tech text-sm font-bold" style={{ color: "var(--ink-primary)" }}>
                        {year}
                      </h3>
                      <span className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                        {items.length} {locale === "vi" ? "mục" : "items"}
                      </span>
                    </div>

                    <div className="divide-y border-t" style={{ borderColor: "var(--border-hairline)" }}>
                      {items.map((act) => (
                        <div
                          key={act.id}
                          className="py-5 space-y-2"
                          style={{ borderColor: "var(--border-hairline)" }}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                              {act.category} | {act.organization}
                            </span>
                            <VerificationBadge status={act.verifyStatus} locale={locale} />
                          </div>
                          <p className="text-base font-semibold" style={{ color: "var(--ink-primary)" }}>
                            {locale === "vi" ? act.titleVi : act.titleEn}
                          </p>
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
                                  : `Inspect verification (${act.verifyCode})`}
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
        </div>

        {/* M5: Precision Certificate Verification Ledger */}
        <section id="m5-chung-chi" aria-labelledby="m5-heading" className="scroll-mt-24 space-y-6">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono-tech text-xs font-medium" style={{ color: "var(--accent-seal)" }}>
              M5 / {locale === "vi" ? "Thành tích và chứng chỉ" : "Achievements and certificates"}
            </p>
            <h2 id="m5-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
              {locale === "vi"
                ? "Sổ cái chứng chỉ kèm mã QR và chữ ký số"
                : "Verifiable certificate ledger with QR and signature"}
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
                    className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                    style={{ borderColor: "var(--border-hairline)" }}
                  >
                    <div className="space-y-1.5 min-w-0 flex-1 max-w-3xl">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                          {ach.issuedDate}
                        </span>
                        <VerificationBadge status={ach.verifyStatus} locale={locale} />
                      </div>
                      <h3 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                        {locale === "vi" ? ach.titleVi : ach.titleEn}
                      </h3>
                      <p className="text-xs font-medium" style={{ color: "var(--ink-secondary)" }}>
                        {ach.issuer}
                      </p>
                      <p className="text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                        {locale === "vi" ? ach.descriptionVi : ach.descriptionEn}
                      </p>
                      {ver && (
                        <p className="font-mono-tech text-[11px] break-all pt-0.5" style={{ color: "var(--ink-muted)" }}>
                          {ver.verifyCode} | SHA-256: {ver.payloadHash.slice(0, 20)}...
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center lg:justify-end gap-2 shrink-0 lg:min-w-[270px]">
                      {ach.credentialUrl && (
                        <a
                          href={ach.credentialUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-ghost text-xs px-3"
                        >
                          {locale === "vi" ? "Nguồn gốc" : "Source"}
                        </a>
                      )}
                      {ach.verifyCode && (
                        <>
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
                            className="btn-secondary text-xs px-3"
                          >
                            <QrCodeIcon />
                            <span>QR</span>
                          </button>
                          <Link
                            href={`/verify/${encodeURIComponent(ach.verifyCode)}`}
                            className="btn-seal text-xs px-3.5"
                          >
                            <ShieldSealIcon />
                            <span>{locale === "vi" ? "Xác thực" : "Verify"}</span>
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* M7: Magazine-Aligned Editorial Reading List */}
        <section id="m7-nhat-ky" aria-labelledby="m7-heading" className="scroll-mt-24 space-y-6">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono-tech text-xs font-medium" style={{ color: "var(--accent-seal)" }}>
              M7 / {locale === "vi" ? "Blog và Nhật ký phát triển" : "Blog and learning journal"}
            </p>
            <h2 id="m7-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
              {locale === "vi"
                ? "Ghi chép kỹ thuật về An toàn thông tin và Định danh số"
                : "Technical notes on Information Security and Digital Identity"}
            </h2>
          </div>

          {snapshot.posts.length === 0 ? (
            <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
              {locale === "vi"
                ? "Chưa có bài viết nào. Đăng nhập trang Quản trị (/admin) để viết nhật ký học tập."
                : "No posts published yet. Sign in to Admin (/admin) to write a technical note."}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
              {snapshot.posts.map((post) => (
                <article
                  key={post.id}
                  className="pt-6 border-t flex flex-col justify-between gap-5"
                  style={{ borderColor: "var(--border-control)" }}
                >
                  <div className="space-y-3 flex-1">
                    <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                      {post.publishedAt}
                    </p>
                    <h3 className="text-lg sm:text-xl font-bold leading-snug tracking-tight" style={{ color: "var(--ink-primary)" }}>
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
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded text-[11px] font-medium"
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
                      className="min-h-[36px] inline-flex items-center text-xs font-semibold hover:underline underline-offset-4 shrink-0"
                      style={{ color: "var(--accent-seal)" }}
                    >
                      {locale === "vi" ? "Đọc bài viết" : "Read note"}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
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
