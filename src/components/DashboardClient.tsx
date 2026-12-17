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

  // Exact official Dashboard sequence M1 -> M7 per UTE x VNNIC 2026 document
  const quickNav = [
    { id: "#m1-dinh-danh", code: "M1", label: locale === "vi" ? "Định danh" : "Identity" },
    { id: "#m2-hoc-van", code: "M2", label: locale === "vi" ? "Học vấn" : "Education" },
    { id: "#m3-nang-luc", code: "M3", label: locale === "vi" ? "Năng lực số" : "Competency" },
    { id: "#m4-du-an", code: "M4", label: locale === "vi" ? "Dự án" : "Projects" },
    { id: "#m5-chung-chi", code: "M5", label: locale === "vi" ? "Chứng chỉ" : "Certificates" },
    { id: "#m6-hoat-dong", code: "M6", label: locale === "vi" ? "Hoạt động" : "Activities" },
    { id: "#m7-nhat-ky", code: "M7", label: locale === "vi" ? "Nhật ký" : "Journal" },
  ];

  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-16 space-y-16 sm:space-y-20">
      {/* M1: Thẻ hồ sơ đầu trang (Open Design-Engineer Monograph Header) */}
      <section
        id="m1-dinh-danh"
        aria-labelledby="m1-heading"
        className="space-y-8 hero-reveal"
      >
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-8">
            {/* Identity Header */}
            <div className="space-y-2 min-w-0 max-w-xl">
              <p className="font-mono-tech text-xs font-semibold tracking-tight" style={{ color: "var(--accent-seal)" }}>
                M1 / {locale === "vi" ? "Định danh số" : "Digital Identity"}
              </p>
              <h1 id="m1-heading" className="heading-hero" style={{ color: "var(--ink-primary)" }}>
                {profile.fullName}
              </h1>
              <p className="text-sm sm:text-base font-semibold" style={{ color: "var(--accent-seal)" }}>
                {profile.specialization}
              </p>
              <div className="text-xs sm:text-sm leading-relaxed space-y-0.5 pt-0.5" style={{ color: "var(--ink-secondary)" }}>
                <p>
                  {profile.faculty}, {profile.university}
                </p>
                <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                  {locale === "vi" ? `Lớp ${profile.className}` : `Class ${profile.className}`}, MSSV {profile.studentId}, {profile.location}
                </p>
              </div>
            </div>

            {/* Clean Unified Digital Identity Summary Strip */}
            <aside
              aria-label={locale === "vi" ? "Thông số định danh số .id.vn" : ".id.vn digital identity proof"}
              className="rounded-lg border p-4 md:w-[272px] space-y-3 shrink-0"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                  <KeyFingerprintIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{profile.domainName}</span>
                </span>
                <a
                  href="/.well-known/did.json"
                  className="font-mono-tech text-[11px] font-medium hover:underline underline-offset-4"
                  style={{ color: "var(--ink-secondary)" }}
                >
                  did.json
                </a>
              </div>

              <div className="text-[11px] font-mono-tech space-y-0.5" style={{ color: "var(--ink-muted)" }}>
                <p className="truncate">{didWeb}</p>
                <p>Ed25519 + SHA-256 ({publicKeyId.split("#")[1] || "key-1"})</p>
              </div>

              <div
                className="grid grid-cols-3 gap-3 pt-2.5 border-t text-center"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <div>
                  <div className="font-mono-tech text-base font-bold" style={{ color: "var(--ink-primary)" }}>
                    {snapshot.projects.length}
                  </div>
                  <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? "Dự án M4" : "Projects"}
                  </div>
                </div>
                <div>
                  <div className="font-mono-tech text-base font-bold" style={{ color: "var(--accent-seal)" }}>
                    {verifiedCount}/{verifications.length}
                  </div>
                  <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? "Đã ký số" : "Signed"}
                  </div>
                </div>
                <div>
                  <div className="font-mono-tech text-base font-bold" style={{ color: "var(--ink-primary)" }}>
                    {coveredDomains}/6
                  </div>
                  <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? "Miền NLS" : "Domains"}
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* Summary & Career Goal */}
          <div
            className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-5 border-t"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <div className="md:col-span-7 space-y-1.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                {locale === "vi" ? "Tóm tắt bản thân" : "Profile Summary"}
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed" style={{ color: "var(--ink-primary)" }}>
                {locale === "vi" ? profile.summaryVi : profile.summaryEn}
              </p>
            </div>
            <div className="md:col-span-5 space-y-1.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                {locale === "vi" ? "Định hướng nghề nghiệp" : "Career Objective"}
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                {locale === "vi" ? profile.careerGoalVi : profile.careerGoalEn}
              </p>
            </div>
          </div>

          {/* Actions & Contact Links */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <Link href="/cv" className="btn-primary">
                <DocumentIcon />
                <span>{locale === "vi" ? "Xem & In CV (A4)" : "Open & Print Resume"}</span>
              </Link>
              <Link href="/verify" className="btn-secondary">
                <ShieldSealIcon />
                <span>{locale === "vi" ? "Kiểm tra minh chứng" : "Verify Credentials"}</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium" style={{ color: "var(--ink-secondary)" }}>
              <button
                type="button"
                onClick={() => handleCopyEmail(profile.email)}
                className="min-h-[44px] sm:min-h-[36px] inline-flex items-center font-medium hover:underline underline-offset-4"
                style={{ color: copiedEmail ? "var(--accent-seal)" : "var(--ink-primary)" }}
              >
                {copiedEmail
                  ? locale === "vi"
                    ? "Đã sao chép email"
                    : "Email copied"
                  : profile.email}
              </button>
              <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="hover:underline underline-offset-4">
                GitHub
              </a>
              <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="hover:underline underline-offset-4">
                CV Số VNNIC
              </a>
              <Link href="/blueprint" className="hover:underline underline-offset-4" style={{ color: "var(--accent-seal)" }}>
                {locale === "vi" ? "Phác thảo Vòng 1" : "Round 1 Blueprint"}
              </Link>
            </div>
          </div>
        </div>

        {/* Clean Sequential M1-M7 Dashboard Index Strip */}
        <nav
          aria-label={locale === "vi" ? "Mục lục hồ sơ M1 đến M7" : "Dossier M1-M7 index"}
          className="flex flex-wrap items-center gap-x-5 gap-y-1 px-4 py-1.5 rounded-lg border"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-hairline)",
          }}
        >
          {quickNav.map((item) => (
            <a
              key={item.id}
              href={item.id}
              className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-medium transition-colors hover:underline underline-offset-4"
              style={{ color: "var(--ink-secondary)" }}
            >
              <span className="font-mono-tech font-semibold" style={{ color: "var(--accent-seal)" }}>
                {item.code}
              </span>
              <span>{item.label}</span>
            </a>
          ))}
        </nav>
      </section>

      {/* M2: Học vấn (Open Architectural Timeline - Zero Box Clutter) */}
      <section id="m2-hoc-van" aria-labelledby="m2-heading" className="scroll-mt-24 space-y-6">
        <div
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div className="space-y-1">
            <p className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
              M2 / {locale === "vi" ? "Học vấn" : "Education"}
            </p>
            <h2 id="m2-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
              {locale === "vi" ? "Quá trình đào tạo và học phần tiêu biểu" : "Academic timeline and coursework"}
            </h2>
          </div>
          <span className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
            {snapshot.educations.length} {locale === "vi" ? "bậc đào tạo" : "entries"}
          </span>
        </div>

        {snapshot.educations.length === 0 ? (
          <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
            {locale === "vi"
              ? "Chưa có thông tin học vấn. Cập nhật tại trang Quản trị (/admin)."
              : "No education entries yet. Update in Admin (/admin)."}
          </div>
        ) : (
          <ol className="relative border-l-2 pl-6 sm:pl-8 space-y-8 ml-1" style={{ borderColor: "var(--accent-seal)" }}>
            {snapshot.educations.map((edu) => (
              <li
                key={edu.id}
                className="relative grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-start"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-2.5 h-2.5 rounded-full border-2"
                  style={{
                    backgroundColor: "var(--bg-canvas)",
                    borderColor: "var(--accent-seal)",
                  }}
                />
                <div className="md:col-span-3 space-y-1">
                  <p className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                    {edu.period}
                  </p>
                  {edu.gpaNote && (
                    <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                      {edu.gpaNote}
                    </p>
                  )}
                </div>

                <div className="md:col-span-9 space-y-2.5">
                  <div>
                    <h3 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                      {edu.school}
                    </h3>
                    <p className="text-sm font-medium mt-0.5" style={{ color: "var(--ink-secondary)" }}>
                      {edu.program}
                    </p>
                  </div>
                  <div className="space-y-2 text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                    {(locale === "vi" ? edu.highlightsVi : edu.highlightsEn).map((h) => (
                      <p key={h}>{h}</p>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* M3: Kỹ năng & Năng lực số (Instrument Panel) */}
      <DigitalCompetencySection
        skills={snapshot.skills}
        projects={snapshot.projects}
        locale={locale}
      />

      {/* M4: Dự án & Sản phẩm (Open Architectural Case Studies) */}
      <section id="m4-du-an" aria-labelledby="m4-heading" className="scroll-mt-24 space-y-2">
        <div
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div className="space-y-1">
            <p className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
              M4 / {locale === "vi" ? "Dự án và sản phẩm" : "Projects and products"}
            </p>
            <h2 id="m4-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
              {locale === "vi"
                ? "Dự án kỹ thuật và minh chứng triển khai"
                : "Technical projects and verifiable evidence"}
            </h2>
          </div>
          <span className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
            {snapshot.projects.length} {locale === "vi" ? "dự án" : "projects"}
          </span>
        </div>

        {snapshot.projects.length === 0 ? (
          <div className="dossier-panel p-6 text-sm mt-4" style={{ color: "var(--ink-secondary)" }}>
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
                  className="py-8 sm:py-10 space-y-6"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-4 max-w-3xl">
                      <span
                        className="font-mono-tech text-sm font-semibold pt-1 shrink-0"
                        style={{ color: "var(--accent-seal)" }}
                      >
                        {ordinal}
                      </span>
                      <div className="space-y-1">
                        <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                          {project.period}
                          {project.featured
                            ? locale === "vi"
                              ? " / Dự án trọng tâm"
                              : " / Flagship"
                            : ""}
                        </p>
                        <h3 className="text-xl sm:text-2xl font-bold tracking-tight" style={{ color: "var(--ink-primary)" }}>
                          {locale === "vi" ? project.titleVi : project.titleEn}
                        </h3>
                      </div>
                    </div>
                    <VerificationBadge status={project.verifyStatus} locale={locale} />
                  </div>

                  {/* Problem - Role - Outcome grid (Asymmetric Featured vs Standard) */}
                  {project.featured ? (
                    <div
                      className="sm:ml-9 pl-4 sm:pl-5 border-l-2 space-y-5 text-sm"
                      style={{ borderColor: "var(--accent-seal)" }}
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                            {locale === "vi" ? "Bài toán đặt ra" : "Problem"}
                          </h4>
                          <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                            {locale === "vi" ? project.problemVi : project.problemEn}
                          </p>
                        </div>
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                            {locale === "vi" ? "Phần trực tiếp làm" : "Implementation"}
                          </h4>
                          <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                            {locale === "vi" ? project.roleVi : project.roleEn}
                          </p>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                          {locale === "vi" ? "Kết quả chạy thực tế" : "Deployed Outcome"}
                        </h4>
                        <p className="leading-relaxed font-medium" style={{ color: "var(--ink-primary)" }}>
                          {locale === "vi" ? project.resultVi : project.resultEn}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:pl-9 text-sm">
                      <div className="md:col-span-7 space-y-3">
                        <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                          <strong className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                            {locale === "vi" ? "Bài toán: " : "Context: "}
                          </strong>
                          {locale === "vi" ? project.problemVi : project.problemEn}
                        </p>
                        <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                          <strong className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                            {locale === "vi" ? "Thực hiện: " : "Role: "}
                          </strong>
                          {locale === "vi" ? project.roleVi : project.roleEn}
                        </p>
                      </div>
                      <div className="md:col-span-5 space-y-1.5">
                        <h4 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                          {locale === "vi" ? "Kết quả & minh chứng" : "Result & Evidence"}
                        </h4>
                        <p className="leading-relaxed" style={{ color: "var(--ink-primary)" }}>
                          {locale === "vi" ? project.resultVi : project.resultEn}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Tools & Verification Footer */}
                  <div className="sm:pl-9 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-1">
                    <div className="space-y-2">
                      <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                        {project.tools.join(" / ")}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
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
                          className={
                            project.verifyStatus === "VERIFIED"
                              ? "btn-seal text-xs"
                              : "btn-secondary text-xs"
                          }
                        >
                          <ShieldSealIcon />
                          <span>{locale === "vi" ? "Kiểm tra toàn vẹn" : "Verify"}</span>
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

      {/* M5: Thành tích & Chứng chỉ (Elevated Ledger Surface) */}
      <section id="m5-chung-chi" aria-labelledby="m5-heading" className="scroll-mt-24 space-y-5">
        <div
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div className="space-y-1">
            <p className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
              M5 / {locale === "vi" ? "Thành tích và chứng chỉ" : "Achievements and certificates"}
            </p>
            <h2 id="m5-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
              {locale === "vi"
                ? "Sổ cái chứng chỉ xác thực (Link đối chiếu, QR, Chữ ký số)"
                : "Verifiable certificate ledger"}
            </h2>
          </div>
          <span className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
            {snapshot.achievements.length} {locale === "vi" ? "mục" : "items"}
          </span>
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

                  <div className="flex flex-wrap items-center lg:justify-end gap-2 shrink-0">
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

      {/* M6: Hoạt động & Kinh nghiệm (Open Read.cv Yearly Ledger) */}
      <section id="m6-hoat-dong" aria-labelledby="m6-heading" className="scroll-mt-24 space-y-6">
        <div
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div className="space-y-1">
            <p className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
              M6 / {locale === "vi" ? "Hoạt động và kinh nghiệm" : "Activities and experience"}
            </p>
            <h2 id="m6-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
              {locale === "vi" ? "Danh sách hoạt động, CLB và trải nghiệm theo năm" : "Activities, clubs, and experience by year"}
            </h2>
          </div>
          <span className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
            {activities.length} {locale === "vi" ? "hoạt động" : "records"}
          </span>
        </div>

        {groupedActivities.length === 0 ? (
          <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
            {locale === "vi"
              ? "Chưa có hoạt động nào. Thêm tại trang Quản trị (/admin)."
              : "No activities yet. Add entries in Admin (/admin)."}
          </div>
        ) : (
          <div className="space-y-8">
            {groupedActivities.map(([year, items]) => (
              <div
                key={year}
                className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-start"
              >
                <div className="md:col-span-2 pt-1">
                  <span className="font-mono-tech text-base font-bold" style={{ color: "var(--ink-primary)" }}>
                    {year}
                  </span>
                </div>
                <div
                  className="md:col-span-10 divide-y border-t md:border-t-0"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  {items.map((act) => (
                    <div
                      key={act.id}
                      className="py-5 first:pt-0 space-y-1.5"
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

      {/* M7: Blog, Nhật ký phát triển (Open Editorial Reading List) */}
      <section id="m7-nhat-ky" aria-labelledby="m7-heading" className="scroll-mt-24 space-y-6">
        <div
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div className="space-y-1">
            <p className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
              M7 / {locale === "vi" ? "Blog và Nhật ký phát triển" : "Blog and learning journal"}
            </p>
            <h2 id="m7-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
              {locale === "vi"
                ? "Bài viết chia sẻ kiến thức và quá trình học tập"
                : "Latest technical notes and learning journal"}
            </h2>
          </div>
          <span className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
            {snapshot.posts.length} {locale === "vi" ? "bài viết" : "posts"}
          </span>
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
                className="pt-5 border-t-2 flex flex-col justify-between gap-5"
                style={{ borderColor: "var(--border-control)" }}
              >
                <div className="space-y-2.5 flex-1">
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

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {post.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-mono-tech"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={`/posts/${encodeURIComponent(post.slug)}`}
                    className="min-h-[44px] sm:min-h-[36px] inline-flex items-center text-xs font-semibold hover:underline underline-offset-4 shrink-0"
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
