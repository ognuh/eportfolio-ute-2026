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

  const { verifications, activities } = snapshot;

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

  const featuredProject =
    snapshot.projects.find((p) => p.featured) || snapshot.projects[0] || null;
  const supportingProjects = snapshot.projects.filter(
    (p) => !featuredProject || p.id !== featuredProject.id
  );

  const groupedActivities = useMemo(() => {
    const map = new Map<number, typeof activities>();
    for (const act of activities) {
      const list = map.get(act.year) || [];
      list.push(act);
      map.set(act.year, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
  }, [activities]);

  const { profile } = snapshot;

  const quickNav = [
    { id: "#m3-nang-luc", code: "M3", label: locale === "vi" ? "Năng lực số" : "Competency" },
    { id: "#m4-du-an", code: "M4", label: locale === "vi" ? "Dự án" : "Projects" },
    { id: "#m2-hoc-van", code: "M2", label: locale === "vi" ? "Học vấn" : "Education" },
    { id: "#m6-hoat-dong", code: "M6", label: locale === "vi" ? "Hoạt động" : "Activities" },
    { id: "#m5-chung-chi", code: "M5", label: locale === "vi" ? "Chứng chỉ" : "Certificates" },
    { id: "#m7-nhat-ky", code: "M7", label: locale === "vi" ? "Nhật ký" : "Journal" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-6 space-y-16 sm:space-y-20">
      {/* M1: Editorial Hero + Archival Cryptographic Identity Pass */}
      <section
        id="m1-dinh-danh"
        aria-labelledby="m1-heading"
        className="space-y-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Clean Editorial Identity */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold flex flex-wrap items-center gap-2" style={{ color: "var(--accent-seal)" }}>
                <span className="font-mono-tech px-1.5 py-0.5 rounded" style={{ backgroundColor: "var(--bg-seal)" }}>
                  M1
                </span>
                <span>
                  {profile.faculty}, {profile.university} ({profile.className})
                </span>
              </p>
              <h1 id="m1-heading" className="heading-hero" style={{ color: "var(--ink-primary)" }}>
                {profile.fullName}
              </h1>
              <p className="text-base font-medium" style={{ color: "var(--brand-primary)" }}>
                {profile.specialization}
              </p>
            </div>

            <p className="text-sm sm:text-base max-w-2xl leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              {locale === "vi" ? profile.summaryVi : profile.summaryEn}
            </p>

            <div
              className="pl-4 border-l-2 space-y-1 max-w-2xl"
              style={{ borderColor: "var(--accent-seal)" }}
            >
              <p className="text-xs font-semibold" style={{ color: "var(--ink-primary)" }}>
                {locale === "vi" ? "Mục tiêu nghề nghiệp" : "Career objective"}
              </p>
              <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                {locale === "vi" ? profile.careerGoalVi : profile.careerGoalEn}
              </p>
            </div>

            {/* Disciplined CTA Hierarchy: 1 Primary, 1 Secondary, 1 Ghost */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/cv" className="btn-primary">
                <DocumentIcon />
                <span>{locale === "vi" ? "Tải CV dạng PDF" : "Download CV (PDF)"}</span>
              </Link>
              <Link href="/verify" className="btn-secondary">
                <ShieldSealIcon />
                <span>{locale === "vi" ? "Kiểm tra minh chứng" : "Verify Evidence"}</span>
              </Link>
              <Link href="/blueprint" className="btn-ghost">
                <span>{locale === "vi" ? "Phác thảo Vòng 1" : "Round 1 Blueprint"}</span>
              </Link>
            </div>

            {/* Clean Contact Row */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs pt-1" style={{ color: "var(--ink-muted)" }}>
              <a
                href={`mailto:${profile.email}`}
                className="font-medium hover:underline underline-offset-4"
                style={{ color: "var(--ink-secondary)" }}
              >
                {profile.email}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="font-medium hover:underline underline-offset-4"
                style={{ color: "var(--brand-primary)" }}
              >
                GitHub
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="font-medium hover:underline underline-offset-4"
                style={{ color: "var(--brand-primary)" }}
              >
                {profile.linkedinUrl.includes("cvso.danhba.id.vn") ? "CV Số VNNIC" : "LinkedIn"}
              </a>
            </div>
          </div>

          {/* Right: Single Memorable Focal Point - Digital Identity Pass */}
          <aside
            aria-label={locale === "vi" ? "Thẻ định danh số mật mã" : "Cryptographic digital identity pass"}
            className="lg:col-span-5 credential-card p-6 space-y-5"
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-700/70">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-300">
                  <KeyFingerprintIcon className="w-4 h-4" />
                  <span>{locale === "vi" ? "Định danh số chính chủ .id.vn" : "Verified .id.vn Digital Identity"}</span>
                </span>
                <p className="font-mono-tech text-base font-semibold text-slate-50">
                  https://{profile.domainName}
                </p>
              </div>
              <a
                href="/.well-known/did.json"
                className="font-mono-tech text-xs px-2.5 py-1 rounded-md border border-teal-400/40 text-teal-300 hover:bg-teal-400/10 transition-colors shrink-0"
              >
                did.json
              </a>
            </div>

            <dl className="space-y-3 text-xs">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-slate-400 shrink-0">W3C DID</dt>
                <dd className="font-mono-tech text-teal-300 text-right break-all">
                  {didWeb}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-slate-400 shrink-0">
                  {locale === "vi" ? "Khóa công khai" : "Public key"}
                </dt>
                <dd className="font-mono-tech text-slate-200 text-right break-all">
                  {publicKeyId.split("#")[1] || "Ed25519"}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-slate-400 shrink-0">
                  {locale === "vi" ? "Chữ ký & Băm" : "Cryptography"}
                </dt>
                <dd className="font-mono-tech text-slate-200 text-right">
                  Ed25519 + SHA-256
                </dd>
              </div>
            </dl>

            {/* Real DB-driven summary metrics */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-700/70">
              <div>
                <div className="text-xl font-bold text-slate-50 font-mono-tech">
                  {snapshot.projects.length}
                </div>
                <div className="text-[11px] text-slate-300">
                  {locale === "vi" ? "Dự án M4" : "Projects"}
                </div>
              </div>
              <div>
                <div className="text-xl font-bold text-teal-300 font-mono-tech">
                  {verifiedCount}
                </div>
                <div className="text-[11px] text-slate-300">
                  {locale === "vi" ? "Đã ký số" : "Signed"}
                </div>
              </div>
              <div>
                <div className="text-xl font-bold text-slate-50 font-mono-tech">
                  {coveredDomains}/6
                </div>
                <div className="text-[11px] text-slate-300">
                  {locale === "vi" ? "Miền NLS" : "Domains"}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Clean Horizontal M1-M7 Dossier Index Strip + Subtle Round 1 Status */}
        <div
          className="flex flex-col md:flex-row md:items-center justify-between gap-3 py-3 border-y"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <nav
            aria-label={locale === "vi" ? "Mục lục hồ sơ M1 đến M7" : "Dossier M1-M7 index"}
            className="flex flex-wrap items-center gap-1.5"
          >
            {quickNav.map((item) => (
              <a
                key={item.id}
                href={item.id}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors"
                style={{
                  color: "var(--ink-secondary)",
                  backgroundColor: "var(--bg-subtle)",
                }}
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
                className="font-semibold underline underline-offset-4"
                style={{ color: "var(--brand-primary)" }}
              >
                {locale === "vi" ? "Xem phác thảo" : "View blueprint"}
              </Link>
            </p>
          )}
        </div>
      </section>

      {/* M3: Interactive 6-Domain Digital Competency Radar */}
      <DigitalCompetencySection
        skills={snapshot.skills}
        projects={snapshot.projects}
        locale={locale}
      />

      {/* M4: Projects & Products */}
      <section id="m4-du-an" aria-labelledby="m4-heading" className="scroll-mt-24 space-y-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold flex items-center gap-2" style={{ color: "var(--accent-seal)" }}>
            <span className="font-mono-tech px-1.5 py-0.5 rounded" style={{ backgroundColor: "var(--bg-seal)" }}>
              M4
            </span>
            <span>{locale === "vi" ? "Dự án và sản phẩm" : "Projects and products"}</span>
          </p>
          <h2 id="m4-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
            {locale === "vi"
              ? "Hồ sơ kỹ thuật theo bài toán, vai trò và minh chứng"
              : "Technical case studies: problem, role, and verifiable evidence"}
          </h2>
        </div>

        {snapshot.projects.length === 0 ? (
          <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
            {locale === "vi"
              ? "Chưa có dự án nào. Đăng nhập trang Quản trị (/admin) để thêm ít nhất 02 dự án M4."
              : "No projects recorded yet. Sign in to Admin (/admin) to add at least 2 projects."}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Flagship Featured Project */}
            {featuredProject && (() => {
              const ver = featuredProject.verifyCode
                ? verificationMap.get(featuredProject.verifyCode)
                : undefined;
              return (
                <article
                  id={`project-${featuredProject.slug}`}
                  className="dossier-panel p-6 sm:p-7 space-y-6"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                        {featuredProject.period} | {locale === "vi" ? "Dự án trọng tâm" : "Featured project"}
                      </p>
                      <h3 className="heading-sub text-lg sm:text-xl" style={{ color: "var(--ink-primary)" }}>
                        {locale === "vi" ? featuredProject.titleVi : featuredProject.titleEn}
                      </h3>
                    </div>
                    <VerificationBadge status={featuredProject.verifyStatus} locale={locale} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div
                      className="p-4 rounded-lg space-y-1.5"
                      style={{ backgroundColor: "var(--bg-canvas)" }}
                    >
                      <h4 className="text-xs font-semibold" style={{ color: "var(--brand-primary)" }}>
                        {locale === "vi" ? "Vấn đề cần giải quyết" : "Problem"}
                      </h4>
                      <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                        {locale === "vi" ? featuredProject.problemVi : featuredProject.problemEn}
                      </p>
                    </div>
                    <div
                      className="p-4 rounded-lg space-y-1.5"
                      style={{ backgroundColor: "var(--bg-canvas)" }}
                    >
                      <h4 className="text-xs font-semibold" style={{ color: "var(--brand-primary)" }}>
                        {locale === "vi" ? "Vai trò thực hiện" : "Role"}
                      </h4>
                      <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                        {locale === "vi" ? featuredProject.roleVi : featuredProject.roleEn}
                      </p>
                    </div>
                    <div
                      className="p-4 rounded-lg space-y-1.5"
                      style={{ backgroundColor: "var(--bg-canvas)" }}
                    >
                      <h4 className="text-xs font-semibold" style={{ color: "var(--brand-primary)" }}>
                        {locale === "vi" ? "Kết quả đạt được" : "Outcome"}
                      </h4>
                      <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                        {locale === "vi" ? featuredProject.resultVi : featuredProject.resultEn}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {featuredProject.tools.map((tool) => (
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

                  <div
                    className="pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                      {featuredProject.repoUrl && (
                        <a
                          href={featuredProject.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="min-h-[36px] inline-flex items-center font-semibold hover:underline underline-offset-4"
                          style={{ color: "var(--brand-primary)" }}
                        >
                          {locale === "vi" ? "Mã nguồn GitHub" : "GitHub Repository"}
                        </a>
                      )}
                      {featuredProject.evidenceUrl && (
                        <a
                          href={featuredProject.evidenceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="min-h-[36px] inline-flex items-center font-semibold hover:underline underline-offset-4"
                          style={{ color: "var(--brand-primary)" }}
                        >
                          {locale === "vi" ? "Minh chứng trực tiếp" : "Direct Evidence"}
                        </a>
                      )}
                      {ver && (
                        <span className="font-mono-tech" style={{ color: "var(--ink-muted)" }}>
                          SHA-256: {ver.payloadHash.slice(0, 16)}...
                        </span>
                      )}
                    </div>

                    {featuredProject.verifyCode && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setQrState({
                              open: true,
                              title: featuredProject.titleVi,
                              verifyCode: featuredProject.verifyCode!,
                              payloadHash: ver?.payloadHash,
                            })
                          }
                          className="btn-secondary text-xs"
                        >
                          <QrCodeIcon />
                          <span>{locale === "vi" ? "Mã QR" : "QR Code"}</span>
                        </button>
                        <Link
                          href={`/verify/${encodeURIComponent(featuredProject.verifyCode)}`}
                          className="btn-seal text-xs"
                        >
                          <ShieldSealIcon />
                          <span>{locale === "vi" ? "Kiểm tra toàn vẹn" : "Verify integrity"}</span>
                        </Link>
                      </div>
                    )}
                  </div>
                </article>
              );
            })()}

            {/* Supporting Projects: full-width balanced split when 1 item; 2-col grid when >= 2 */}
            {supportingProjects.length > 0 && (
              <div
                className={
                  supportingProjects.length === 1
                    ? "space-y-6"
                    : "grid grid-cols-1 md:grid-cols-2 gap-6"
                }
              >
                {supportingProjects.map((project) => {
                  const ver = project.verifyCode
                    ? verificationMap.get(project.verifyCode)
                    : undefined;
                  const isSingleSupporting = supportingProjects.length === 1;
                  return (
                    <article
                      key={project.id}
                      id={`project-${project.slug}`}
                      className="dossier-panel p-6 flex flex-col justify-between gap-5"
                    >
                      <div className={isSingleSupporting ? "grid grid-cols-1 lg:grid-cols-12 gap-6" : "space-y-4"}>
                        <div className={isSingleSupporting ? "lg:col-span-5 space-y-3" : "space-y-3"}>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                              {project.period}
                            </span>
                            <VerificationBadge status={project.verifyStatus} locale={locale} />
                          </div>
                          <h3 className="heading-sub text-lg" style={{ color: "var(--ink-primary)" }}>
                            {locale === "vi" ? project.titleVi : project.titleEn}
                          </h3>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {project.tools.map((t) => (
                              <span
                                key={t}
                                className="px-2.5 py-1 rounded-md text-xs font-medium"
                                style={{
                                  backgroundColor: "var(--bg-subtle)",
                                  color: "var(--ink-secondary)",
                                }}
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div
                          className={
                            isSingleSupporting
                              ? "lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm"
                              : "space-y-3 text-sm"
                          }
                        >
                          <div className="space-y-1">
                            <h4 className="text-xs font-semibold" style={{ color: "var(--brand-primary)" }}>
                              {locale === "vi" ? "Bài toán" : "Problem"}
                            </h4>
                            <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                              {locale === "vi" ? project.problemVi : project.problemEn}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-xs font-semibold" style={{ color: "var(--brand-primary)" }}>
                              {locale === "vi" ? "Vai trò" : "Role"}
                            </h4>
                            <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                              {locale === "vi" ? project.roleVi : project.roleEn}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-xs font-semibold" style={{ color: "var(--brand-primary)" }}>
                              {locale === "vi" ? "Kết quả" : "Result"}
                            </h4>
                            <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                              {locale === "vi" ? project.resultVi : project.resultEn}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div
                        className="pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                        style={{ borderColor: "var(--border-subtle)" }}
                      >
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                          {project.repoUrl && (
                            <a
                              href={project.repoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="min-h-[36px] inline-flex items-center font-semibold hover:underline underline-offset-4"
                              style={{ color: "var(--brand-primary)" }}
                            >
                              {locale === "vi" ? "Mã nguồn GitHub" : "GitHub Repository"}
                            </a>
                          )}
                          {project.evidenceUrl && (
                            <a
                              href={project.evidenceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="min-h-[36px] inline-flex items-center font-semibold hover:underline underline-offset-4"
                              style={{ color: "var(--brand-primary)" }}
                            >
                              {locale === "vi" ? "Tài liệu đối chiếu" : "Reference"}
                            </a>
                          )}
                          {ver && (
                            <span className="font-mono-tech" style={{ color: "var(--ink-muted)" }}>
                              SHA-256: {ver.payloadHash.slice(0, 16)}...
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
                              className="btn-secondary text-xs"
                            >
                              <QrCodeIcon />
                              <span>{locale === "vi" ? "Mã QR" : "QR Code"}</span>
                            </button>
                            <Link
                              href={`/verify/${encodeURIComponent(project.verifyCode)}`}
                              className="btn-secondary text-xs"
                            >
                              <ShieldSealIcon />
                              <span>{locale === "vi" ? "Xem biên bản" : "Inspect"}</span>
                            </Link>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* M2 (Education) & M6 (Activities) Balanced Paired Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section
          id="m2-hoc-van"
          aria-labelledby="m2-heading"
          className="lg:col-span-5 scroll-mt-24 flex flex-col gap-5"
        >
          <div className="space-y-1.5">
            <p className="text-xs font-semibold flex items-center gap-2" style={{ color: "var(--accent-seal)" }}>
              <span className="font-mono-tech px-1.5 py-0.5 rounded" style={{ backgroundColor: "var(--bg-seal)" }}>
                M2
              </span>
              <span>{locale === "vi" ? "Học vấn" : "Education"}</span>
            </p>
            <h2 id="m2-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
              {locale === "vi" ? "Quá trình đào tạo" : "Academic timeline"}
            </h2>
          </div>

          <div className="dossier-panel p-6 flex-1">
            {snapshot.educations.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                {locale === "vi"
                  ? "Chưa có thông tin học vấn. Cập nhật tại trang Quản trị (/admin)."
                  : "No education entries yet. Update in Admin (/admin)."}
              </p>
            ) : (
              <ol className="relative border-l-2 pl-5 space-y-6" style={{ borderColor: "var(--accent-seal)" }}>
                {snapshot.educations.map((edu) => (
                  <li key={edu.id} className="space-y-2">
                    <p className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                      {edu.period}
                    </p>
                    <h3 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                      {edu.school}
                    </h3>
                    <p className="text-sm font-medium" style={{ color: "var(--brand-primary)" }}>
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
                          <span aria-hidden="true" className="font-bold" style={{ color: "var(--accent-seal)" }}>
                            ·
                          </span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        <section
          id="m6-hoat-dong"
          aria-labelledby="m6-heading"
          className="lg:col-span-7 scroll-mt-24 flex flex-col gap-5"
        >
          <div className="space-y-1.5">
            <p className="text-xs font-semibold flex items-center gap-2" style={{ color: "var(--accent-seal)" }}>
              <span className="font-mono-tech px-1.5 py-0.5 rounded" style={{ backgroundColor: "var(--bg-seal)" }}>
                M6
              </span>
              <span>{locale === "vi" ? "Hoạt động và kinh nghiệm" : "Activities and experience"}</span>
            </p>
            <h2 id="m6-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
              {locale === "vi" ? "Workshop, CLB và trải nghiệm theo năm" : "Workshops, clubs, and experience"}
            </h2>
          </div>

          <div className="flex-1 space-y-5">
            {groupedActivities.length === 0 ? (
              <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
                {locale === "vi"
                  ? "Chưa có hoạt động nào. Thêm tại trang Quản trị (/admin)."
                  : "No activities yet. Add entries in Admin (/admin)."}
              </div>
            ) : (
              groupedActivities.map(([year, items]) => (
                <div key={year} className="dossier-panel p-6 space-y-5 h-full">
                  <div
                    className="flex items-center justify-between border-b pb-3"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <h3 className="font-mono-tech text-sm font-bold" style={{ color: "var(--brand-primary)" }}>
                      {locale === "vi" ? `Năm ${year}` : `Year ${year}`}
                    </h3>
                    <span className="text-xs" style={{ color: "var(--ink-muted)" }}>
                      {items.length} {locale === "vi" ? "hoạt động" : "items"}
                    </span>
                  </div>
                  <div className="divide-y" style={{ borderColor: "var(--border-subtle)" }}>
                    {items.map((act, idx) => (
                      <div
                        key={act.id}
                        className={idx === 0 ? "pb-4 space-y-1.5" : "pt-4 space-y-1.5"}
                        style={{ borderColor: "var(--border-subtle)" }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                            {act.category} | {act.organization}
                          </span>
                          <VerificationBadge status={act.verifyStatus} locale={locale} />
                        </div>
                        <p className="text-sm font-semibold" style={{ color: "var(--ink-primary)" }}>
                          {locale === "vi" ? act.titleVi : act.titleEn}
                        </p>
                        <p className="text-xs font-medium" style={{ color: "var(--brand-primary)" }}>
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
                              style={{ color: "var(--accent-seal)" }}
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
              ))
            )}
          </div>
        </section>
      </div>

      {/* M5: Achievements & Certificates Verification Ledger */}
      <section id="m5-chung-chi" aria-labelledby="m5-heading" className="scroll-mt-24 space-y-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold flex items-center gap-2" style={{ color: "var(--accent-seal)" }}>
            <span className="font-mono-tech px-1.5 py-0.5 rounded" style={{ backgroundColor: "var(--bg-seal)" }}>
              M5
            </span>
            <span>{locale === "vi" ? "Thành tích và chứng chỉ" : "Achievements and certificates"}</span>
          </p>
          <h2 id="m5-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
            {locale === "vi"
              ? "Sổ cái chứng chỉ kèm mã QR và kiểm tra chữ ký số"
              : "Verifiable certificate ledger with QR and cryptographic proof"}
          </h2>
        </div>

        {snapshot.achievements.length === 0 ? (
          <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
            {locale === "vi"
              ? "Chưa có thành tích hoặc chứng chỉ nào. Đăng nhập trang Quản trị (/admin) để bổ sung."
              : "No certificates recorded yet. Add entries via Admin (/admin)."}
          </div>
        ) : (
          <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-subtle)" }}>
            {snapshot.achievements.map((ach) => {
              const ver = ach.verifyCode ? verificationMap.get(ach.verifyCode) : undefined;
              return (
                <div
                  key={ach.id}
                  className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  style={{ borderColor: "var(--border-subtle)" }}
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
                    <p className="text-xs font-medium" style={{ color: "var(--brand-primary)" }}>
                      {ach.issuer}
                    </p>
                    <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                      {locale === "vi" ? ach.descriptionVi : ach.descriptionEn}
                    </p>
                    {ver && (
                      <p className="font-mono-tech text-xs break-all pt-0.5" style={{ color: "var(--ink-muted)" }}>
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

      {/* M7: Security Notes & Learning Journal (Aligned Titles & Footer Tags) */}
      <section id="m7-nhat-ky" aria-labelledby="m7-heading" className="scroll-mt-24 space-y-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold flex items-center gap-2" style={{ color: "var(--accent-seal)" }}>
            <span className="font-mono-tech px-1.5 py-0.5 rounded" style={{ backgroundColor: "var(--bg-seal)" }}>
              M7
            </span>
            <span>{locale === "vi" ? "Blog và Nhật ký phát triển" : "Blog and learning journal"}</span>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {snapshot.posts.map((post) => (
              <article key={post.id} className="dossier-panel p-6 flex flex-col justify-between gap-5">
                <div className="space-y-2.5 flex-1">
                  <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                    {post.publishedAt}
                  </p>
                  <h3 className="heading-sub text-lg" style={{ color: "var(--ink-primary)" }}>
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

                <div
                  className="pt-4 border-t flex flex-wrap items-center justify-between gap-3"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    {post.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md text-[11px] font-medium"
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
                    style={{ color: "var(--brand-primary)" }}
                  >
                    {locale === "vi" ? "Đọc bài viết" : "Read note"}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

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
