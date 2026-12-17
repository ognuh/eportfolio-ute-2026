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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-14">
      {/* Honest Round 1 Placeholder Disclosure (R-23, R-38) */}
      {profile.isPlaceholder && (
        <div
          role="status"
          className="rounded-lg border px-4 py-3 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{
            backgroundColor: "var(--bg-warn)",
            borderColor: "var(--warn-amber)",
            color: "var(--warn-amber)",
          }}
        >
          <p>
            {locale === "vi"
              ? "Trạng thái Vòng 1: Một số mục gắn nhãn [Mẫu khởi tạo] là dữ liệu khung để minh họa cấu trúc M1-M7 và luồng chứng thực Ed25519. Chủ hồ sơ sẽ cập nhật minh chứng thật qua trang Quản trị trước hạn Vòng 2 (25/01/2027)."
              : "Round 1 status: Items labeled [Initial sample] illustrate the M1-M7 schema and Ed25519 verification workflow. The owner will replace them with verified personal evidence via Admin before the Round 2 deadline (25/01/2027)."}
          </p>
          <Link
            href="/blueprint"
            className="shrink-0 font-semibold underline underline-offset-4"
            style={{ color: "var(--warn-amber)" }}
          >
            {locale === "vi" ? "Xem Phác thảo Vòng 1" : "View Round 1 Blueprint"}
          </Link>
        </div>
      )}

      {/* M1: Asymmetric 7/5 Identity Dossier Hero */}
      <section
        id="m1-dinh-danh"
        aria-labelledby="m1-heading"
        className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start"
      >
        <div className="md:col-span-7 space-y-5">
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-lg flex items-center justify-center font-bold text-xl shrink-0 border"
              style={{
                backgroundColor: "var(--brand-primary)",
                color: "var(--brand-on-primary)",
                borderColor: "var(--brand-primary)",
              }}
              aria-label={`Ảnh đại diện khởi tạo ${profile.avatarLabel}`}
            >
              {profile.avatarLabel}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                M1: {locale === "vi" ? "Định danh số cá nhân" : "Personal Digital Identity"}
              </p>
              <h1 id="m1-heading" className="heading-hero" style={{ color: "var(--ink-primary)" }}>
                {profile.fullName}
              </h1>
              <p className="text-sm font-medium" style={{ color: "var(--ink-secondary)" }}>
                {profile.specialization}
              </p>
            </div>
          </div>

          <p className="text-sm sm:text-base max-w-2xl" style={{ color: "var(--ink-secondary)" }}>
            {locale === "vi" ? profile.summaryVi : profile.summaryEn}
          </p>

          <div
            className="p-4 rounded-md border space-y-1 max-w-2xl"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <p className="text-xs font-semibold" style={{ color: "var(--brand-primary)" }}>
              {locale === "vi" ? "Mục tiêu nghề nghiệp" : "Career objective"}
            </p>
            <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
              {locale === "vi" ? profile.careerGoalVi : profile.careerGoalEn}
            </p>
          </div>

          {/* Specific, functional CTAs (R-15, R-26) */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href="/cv" className="btn-primary">
              <DocumentIcon />
              <span>{locale === "vi" ? "Tải CV dạng PDF" : "Download CV (PDF)"}</span>
            </Link>
            <Link href="/verify" className="btn-seal">
              <ShieldSealIcon />
              <span>{locale === "vi" ? "Kiểm tra minh chứng" : "Verify Evidence"}</span>
            </Link>
            <Link href="/blueprint" className="btn-secondary">
              <span>{locale === "vi" ? "Phác thảo Vòng 1" : "Round 1 Blueprint"}</span>
            </Link>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs pt-1" style={{ color: "var(--ink-muted)" }}>
            <span>
              {profile.faculty}, {profile.university} ({profile.className})
            </span>
            <a
              href={`mailto:${profile.email}`}
              className="underline underline-offset-4"
              style={{ color: "var(--brand-primary)" }}
            >
              {profile.email}
            </a>
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4"
              style={{ color: "var(--brand-primary)" }}
            >
              GitHub
            </a>
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4"
              style={{ color: "var(--brand-primary)" }}
            >
              LinkedIn
            </a>
          </div>
        </div>

        {/* Right: Live Cryptographic Identity Ledger */}
        <aside
          aria-label={locale === "vi" ? "Tóm tắt định danh số" : "Digital identity summary"}
          className="md:col-span-5 dossier-panel p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: "var(--border-subtle)" }}>
            <span className="text-sm font-bold flex items-center gap-2" style={{ color: "var(--ink-primary)" }}>
              <KeyFingerprintIcon className="w-4 h-4" />
              <span>{locale === "vi" ? "Gốc tin cậy định danh số" : "Digital Identity Anchor"}</span>
            </span>
            <a
              href="/.well-known/did.json"
              className="font-mono-tech text-xs underline underline-offset-4"
              style={{ color: "var(--accent-seal)" }}
            >
              did.json
            </a>
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between gap-3">
              <dt style={{ color: "var(--ink-muted)" }}>Tên miền .id.vn</dt>
              <dd className="font-mono-tech font-semibold text-right" style={{ color: "var(--ink-primary)" }}>
                https://{profile.domainName}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt style={{ color: "var(--ink-muted)" }}>W3C DID</dt>
              <dd className="font-mono-tech text-right break-all" style={{ color: "var(--accent-seal)" }}>
                {didWeb}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt style={{ color: "var(--ink-muted)" }}>Khóa công khai</dt>
              <dd className="font-mono-tech text-right break-all" style={{ color: "var(--ink-secondary)" }}>
                {publicKeyId.split("#")[1] || "Ed25519"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt style={{ color: "var(--ink-muted)" }}>Thuật toán</dt>
              <dd className="font-mono-tech text-right" style={{ color: "var(--ink-secondary)" }}>
                Ed25519 + SHA-256
              </dd>
            </div>
          </dl>

          {/* Real DB-driven counts only (R-17) */}
          <div
            className="grid grid-cols-3 gap-2 pt-3 border-t text-center"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <div className="p-2.5 rounded" style={{ backgroundColor: "var(--bg-canvas)" }}>
              <div className="text-lg font-bold" style={{ color: "var(--ink-primary)" }}>
                {snapshot.projects.length}
              </div>
              <div className="text-xs" style={{ color: "var(--ink-muted)" }}>
                {locale === "vi" ? "Dự án M4" : "Projects"}
              </div>
            </div>
            <div className="p-2.5 rounded" style={{ backgroundColor: "var(--bg-canvas)" }}>
              <div className="text-lg font-bold" style={{ color: "var(--accent-seal)" }}>
                {verifiedCount}
              </div>
              <div className="text-xs" style={{ color: "var(--ink-muted)" }}>
                {locale === "vi" ? "Đã ký số" : "Signed"}
              </div>
            </div>
            <div className="p-2.5 rounded" style={{ backgroundColor: "var(--bg-canvas)" }}>
              <div className="text-lg font-bold" style={{ color: "var(--ink-primary)" }}>
                {coveredDomains}/6
              </div>
              <div className="text-xs" style={{ color: "var(--ink-muted)" }}>
                {locale === "vi" ? "Miền NLS" : "Domains"}
              </div>
            </div>
          </div>

          {/* Quick section jump menu for Dashboard M1-M7 */}
          <nav
            aria-label={locale === "vi" ? "Mục lục hồ sơ M1 đến M7" : "Dossier M1-M7 quick jump"}
            className="pt-2 border-t flex flex-wrap gap-1.5"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            {[
              { id: "#m3-nang-luc", label: "M3 Năng lực số" },
              { id: "#m4-du-an", label: "M4 Dự án" },
              { id: "#m2-hoc-van", label: "M2 Học vấn" },
              { id: "#m6-hoat-dong", label: "M6 Hoạt động" },
              { id: "#m5-chung-chi", label: "M5 Chứng chỉ" },
              { id: "#m7-nhat-ky", label: "M7 Nhật ký" },
            ].map((j) => (
              <a
                key={j.id}
                href={j.id}
                className="min-h-[36px] inline-flex items-center px-2.5 py-1 rounded text-xs font-medium border"
                style={{
                  borderColor: "var(--border-subtle)",
                  color: "var(--ink-secondary)",
                  backgroundColor: "var(--bg-canvas)",
                }}
              >
                {j.label}
              </a>
            ))}
          </nav>
        </aside>
      </section>

      {/* M3: Interactive 6-Domain Digital Competency Radar */}
      <DigitalCompetencySection
        skills={snapshot.skills}
        projects={snapshot.projects}
        locale={locale}
      />

      {/* M4: Projects & Products (Varied Composition: Flagship Full-Width + Supporting List) */}
      <section id="m4-du-an" aria-labelledby="m4-heading" className="scroll-mt-24 space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
            M4: {locale === "vi" ? "Dự án và sản phẩm" : "Projects and products"}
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
                  className="dossier-panel p-6 space-y-5"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                        {featuredProject.period} | {locale === "vi" ? "Dự án trọng tâm" : "Featured project"}
                      </p>
                      <h3 className="heading-sub text-lg" style={{ color: "var(--ink-primary)" }}>
                        {locale === "vi" ? featuredProject.titleVi : featuredProject.titleEn}
                      </h3>
                    </div>
                    <VerificationBadge status={featuredProject.verifyStatus} locale={locale} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold" style={{ color: "var(--brand-primary)" }}>
                        {locale === "vi" ? "Vấn đề cần giải quyết" : "Problem"}
                      </h4>
                      <p style={{ color: "var(--ink-secondary)" }}>
                        {locale === "vi" ? featuredProject.problemVi : featuredProject.problemEn}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold" style={{ color: "var(--brand-primary)" }}>
                        {locale === "vi" ? "Vai trò thực hiện" : "Role"}
                      </h4>
                      <p style={{ color: "var(--ink-secondary)" }}>
                        {locale === "vi" ? featuredProject.roleVi : featuredProject.roleEn}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold" style={{ color: "var(--brand-primary)" }}>
                        {locale === "vi" ? "Kết quả đạt được" : "Outcome"}
                      </h4>
                      <p style={{ color: "var(--ink-secondary)" }}>
                        {locale === "vi" ? featuredProject.resultVi : featuredProject.resultEn}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {featuredProject.tools.map((tool) => (
                      <span
                        key={tool}
                        className="px-2.5 py-1 rounded text-xs font-medium border"
                        style={{
                          backgroundColor: "var(--bg-canvas)",
                          borderColor: "var(--border-subtle)",
                          color: "var(--ink-primary)",
                        }}
                      >
                        {tool}
                      </span>
                    ))}
                  </div>

                  {/* Cryptographic Seal Bar */}
                  <div
                    className="pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      {featuredProject.repoUrl && (
                        <a
                          href={featuredProject.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="min-h-[36px] inline-flex items-center font-semibold underline underline-offset-4"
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
                          className="min-h-[36px] inline-flex items-center font-semibold underline underline-offset-4"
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
                      <div className="flex flex-wrap items-center gap-2">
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

            {/* Supporting Projects */}
            {supportingProjects.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {supportingProjects.map((project) => {
                  const ver = project.verifyCode
                    ? verificationMap.get(project.verifyCode)
                    : undefined;
                  return (
                    <article
                      key={project.id}
                      id={`project-${project.slug}`}
                      className="dossier-panel p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                            {project.period}
                          </span>
                          <VerificationBadge status={project.verifyStatus} locale={locale} />
                        </div>
                        <h3 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                          {locale === "vi" ? project.titleVi : project.titleEn}
                        </h3>
                        <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                          <strong style={{ color: "var(--ink-primary)" }}>
                            {locale === "vi" ? "Bài toán: " : "Problem: "}
                          </strong>
                          {locale === "vi" ? project.problemVi : project.problemEn}
                        </p>
                        <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                          <strong style={{ color: "var(--ink-primary)" }}>
                            {locale === "vi" ? "Vai trò: " : "Role: "}
                          </strong>
                          {locale === "vi" ? project.roleVi : project.roleEn}
                        </p>
                        <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                          <strong style={{ color: "var(--ink-primary)" }}>
                            {locale === "vi" ? "Kết quả: " : "Result: "}
                          </strong>
                          {locale === "vi" ? project.resultVi : project.resultEn}
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {project.tools.map((t) => (
                            <span
                              key={t}
                              className="px-2 py-0.5 rounded text-xs border"
                              style={{
                                backgroundColor: "var(--bg-canvas)",
                                borderColor: "var(--border-subtle)",
                                color: "var(--ink-secondary)",
                              }}
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div
                        className="pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs"
                        style={{ borderColor: "var(--border-subtle)" }}
                      >
                        <div className="flex items-center gap-3">
                          {project.repoUrl && (
                            <a
                              href={project.repoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="min-h-[36px] inline-flex items-center font-semibold underline underline-offset-4"
                              style={{ color: "var(--brand-primary)" }}
                            >
                              GitHub
                            </a>
                          )}
                          {project.evidenceUrl && (
                            <a
                              href={project.evidenceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="min-h-[36px] inline-flex items-center font-semibold underline underline-offset-4"
                              style={{ color: "var(--brand-primary)" }}
                            >
                              {locale === "vi" ? "Minh chứng" : "Evidence"}
                            </a>
                          )}
                        </div>
                        {project.verifyCode && (
                          <div className="flex items-center gap-2">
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
                              className="btn-secondary text-xs py-1 px-2.5 min-h-[38px]"
                            >
                              QR
                            </button>
                            <Link
                              href={`/verify/${encodeURIComponent(project.verifyCode)}`}
                              className="btn-secondary text-xs py-1 px-2.5 min-h-[38px]"
                            >
                              {locale === "vi" ? "Kiểm tra" : "Verify"}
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

      {/* M2 (Education Timeline) & M6 (Activities by Year) Paired Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section
          id="m2-hoc-van"
          aria-labelledby="m2-heading"
          className="lg:col-span-5 scroll-mt-24 space-y-5"
        >
          <div className="space-y-1">
            <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
              M2: {locale === "vi" ? "Học vấn" : "Education"}
            </p>
            <h2 id="m2-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
              {locale === "vi" ? "Quá trình đào tạo" : "Academic timeline"}
            </h2>
          </div>

          {snapshot.educations.length === 0 ? (
            <div className="dossier-panel p-5 text-sm" style={{ color: "var(--ink-secondary)" }}>
              {locale === "vi"
                ? "Chưa có thông tin học vấn. Cập nhật tại trang Quản trị (/admin)."
                : "No education entries yet. Update in Admin (/admin)."}
            </div>
          ) : (
            <ol className="relative border-l-2 pl-5 space-y-6" style={{ borderColor: "var(--border-control)" }}>
              {snapshot.educations.map((edu) => (
                <li key={edu.id} className="space-y-2">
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
                  <ul className="space-y-1.5 text-sm pt-1" style={{ color: "var(--ink-secondary)" }}>
                    {(locale === "vi" ? edu.highlightsVi : edu.highlightsEn).map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span aria-hidden="true" style={{ color: "var(--brand-primary)" }}>
                          -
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
          className="lg:col-span-7 scroll-mt-24 space-y-5"
        >
          <div className="space-y-1">
            <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
              M6: {locale === "vi" ? "Hoạt động và kinh nghiệm" : "Activities and experience"}
            </p>
            <h2 id="m6-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
              {locale === "vi" ? "Thực tập, workshop và hoạt động theo năm" : "Workshops, clubs, and experience by year"}
            </h2>
          </div>

          {groupedActivities.length === 0 ? (
            <div className="dossier-panel p-5 text-sm" style={{ color: "var(--ink-secondary)" }}>
              {locale === "vi"
                ? "Chưa có hoạt động nào. Thêm tại trang Quản trị (/admin)."
                : "No activities yet. Add entries in Admin (/admin)."}
            </div>
          ) : (
            <div className="space-y-5">
              {groupedActivities.map(([year, items]) => (
                <div key={year} className="dossier-panel p-5 space-y-4">
                  <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: "var(--border-subtle)" }}>
                    <h3 className="font-mono-tech text-base font-bold" style={{ color: "var(--brand-primary)" }}>
                      {locale === "vi" ? `Năm ${year}` : `Year ${year}`}
                    </h3>
                    <span className="text-xs" style={{ color: "var(--ink-muted)" }}>
                      {items.length} {locale === "vi" ? "hoạt động" : "items"}
                    </span>
                  </div>
                  <div className="space-y-4">
                    {items.map((act) => (
                      <div key={act.id} className="space-y-1.5">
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
                        <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                          {locale === "vi" ? act.summaryVi : act.summaryEn}
                        </p>
                        {act.verifyCode && (
                          <div className="pt-1">
                            <Link
                              href={`/verify/${encodeURIComponent(act.verifyCode)}`}
                              className="text-xs font-semibold underline underline-offset-4"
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
              ))}
            </div>
          )}
        </section>
      </div>

      {/* M5: Achievements & Certificates Verification Ledger */}
      <section id="m5-chung-chi" aria-labelledby="m5-heading" className="scroll-mt-24 space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
            M5: {locale === "vi" ? "Thành tích và chứng chỉ" : "Achievements and certificates"}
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
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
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
                    <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                      {locale === "vi" ? ach.descriptionVi : ach.descriptionEn}
                    </p>
                    {ver && (
                      <p className="font-mono-tech text-xs break-all" style={{ color: "var(--ink-muted)" }}>
                        Mã: {ver.verifyCode} | SHA-256: {ver.payloadHash.slice(0, 20)}...
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {ach.credentialUrl && (
                      <a
                        href={ach.credentialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary text-xs"
                      >
                        {locale === "vi" ? "Nguồn cấp gốc" : "Official source"}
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
                          className="btn-secondary text-xs"
                        >
                          <QrCodeIcon />
                          <span>QR</span>
                        </button>
                        <Link
                          href={`/verify/${encodeURIComponent(ach.verifyCode)}`}
                          className="btn-seal text-xs"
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

      {/* M7: Security Notes & Learning Journal */}
      <section id="m7-nhat-ky" aria-labelledby="m7-heading" className="scroll-mt-24 space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
            M7: {locale === "vi" ? "Blog và Nhật ký phát triển" : "Blog and learning journal"}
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {snapshot.posts.map((post) => (
              <article key={post.id} className="dossier-panel p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono-tech" style={{ color: "var(--ink-muted)" }}>
                      {post.publishedAt}
                    </span>
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded border"
                        style={{
                          backgroundColor: "var(--bg-canvas)",
                          borderColor: "var(--border-subtle)",
                          color: "var(--ink-secondary)",
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h3 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                    <Link
                      href={`/posts/${encodeURIComponent(post.slug)}`}
                      className="hover:underline underline-offset-4"
                    >
                      {locale === "vi" ? post.titleVi : post.titleEn}
                    </Link>
                  </h3>
                  <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                    {locale === "vi" ? post.excerptVi : post.excerptEn}
                  </p>
                </div>
                <div>
                  <Link
                    href={`/posts/${encodeURIComponent(post.slug)}`}
                    className="min-h-[44px] inline-flex items-center text-sm font-semibold underline underline-offset-4"
                    style={{ color: "var(--brand-primary)" }}
                  >
                    {locale === "vi" ? "Đọc bài viết đầy đủ" : "Read full technical note"}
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
