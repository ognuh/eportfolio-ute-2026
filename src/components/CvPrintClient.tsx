"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import type { PortfolioSnapshot } from "@/types/portfolio";
import { DIGITAL_DOMAINS } from "@/types/portfolio";
import { useAppContext } from "@/components/AppProviders";
import { CandidateAvatar } from "@/components/CandidateAvatar";
import { DocumentIcon } from "@/components/Icons";

type CvTemplateId = "swiss" | "ats" | "architectural";

export function CvPrintClient({ snapshot }: { snapshot: PortfolioSnapshot }) {
  const { locale, toggleLocale } = useAppContext();
  const [template, setTemplate] = useState<CvTemplateId>("swiss");
  const [showQr, setShowQr] = useState<boolean>(true);
  const [qrUrl, setQrUrl] = useState<string>("");
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const { profile } = snapshot;

  const handleCopyCvLink = async () => {
    try {
      const target =
        typeof window !== "undefined"
          ? window.location.href
          : `https://${profile.domainName}/cv`;
      await navigator.clipboard.writeText(target);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  };

  const isEn = locale === "en";
  const githubDisplay = profile.githubUrl.replace(/^https?:\/\//, "");
  const monogram = profile.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  useEffect(() => {
    const target = `https://${profile.domainName}`;
    QRCode.toDataURL(target, {
      width: 140,
      margin: 1,
      color: { dark: "#0f1419", light: "#ffffff" },
    })
      .then(setQrUrl)
      .catch(() => setQrUrl(""));
  }, [profile.domainName]);

  const templates: { id: CvTemplateId; name: string; desc: string }[] = [
    {
      id: "swiss",
      name: isEn ? "Minimalist Editorial" : "Tối giản 2 cột",
      desc: isEn
        ? "Two-column editorial resume grid with clear hierarchy for web and A4 PDF."
        : "Nhãn mục bên trái, bố cục gọn rõ khi xem trên web và in A4.",
    },
    {
      id: "ats",
      name: isEn ? "Classic ATS" : "Cổ điển 1 cột (ATS)",
      desc: isEn
        ? "Single-column RenderCV-style layout formatted for ATS parsers."
        : "Một cột truyền thống theo chuẩn RenderCV, tối ưu đọc tự động.",
    },
    {
      id: "architectural",
      name: isEn ? "Two-Column Split" : "Hồ sơ chia cột",
      desc: isEn
        ? "Cool-mist sidebar with domain levels and QR beside project work."
        : "Thanh bên tóm tắt 6 miền năng lực số và QR, cột phải trình bày dự án.",
    },
  ];

  const domainSummary = DIGITAL_DOMAINS.map((d) => {
    const items = snapshot.skills.filter((s) => s.domainCode === d.code);
    const maxScore = items.length ? Math.max(...items.map((s) => s.proficiency)) : 0;
    return {
      code: d.code,
      label: isEn ? d.shortLabelEn : d.shortLabelVi,
      score: maxScore,
      skillNames: items.map((s) => s.name),
    };
  });

  const activeTemplateMeta =
    templates.find((t) => t.id === template) || templates[0];

  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
      {/* Compact Studio Control Bar (Hidden on Print) */}
      <div
        className="no-print dossier-panel p-4 sm:p-5 space-y-3.5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="space-y-0.5 min-w-0">
            <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--accent-seal)" }}>
              {isEn ? "A4 Print Studio" : "Trình xuất bản CV chuẩn A4"}
            </p>
            <h1 className="text-sm sm:text-base font-bold tracking-tight" style={{ color: "var(--ink-primary)" }}>
              {isEn ? "Curriculum Vitae (A4 PDF)" : "Hồ sơ in chuẩn A4 (CV)"}
            </h1>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              {activeTemplateMeta.desc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyCvLink}
              className="btn-secondary text-xs min-h-[44px] sm:min-h-[38px] py-1 px-2.5"
            >
              {copiedLink
                ? isEn
                  ? "Link copied"
                  : "Đã chép link CV"
                : isEn
                  ? "Copy link"
                  : "Sao chép link CV"}
            </button>
            <button
              type="button"
              onClick={toggleLocale}
              className="btn-secondary text-xs min-h-[44px] sm:min-h-[38px] py-1 px-2.5"
            >
              {isEn ? "EN -> VI" : "VI -> EN"}
            </button>
            <Link href="/" className="btn-ghost text-xs min-h-[44px] sm:min-h-[38px] py-1 px-2.5">
              {isEn ? "Portfolio" : "Hồ sơ"}
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-primary text-xs min-h-[44px] sm:min-h-[38px] py-1 px-3.5"
            >
              <DocumentIcon />
              <span>{isEn ? "Print / PDF" : "In PDF A4"}</span>
            </button>
          </div>
        </div>

        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2.5 border-t"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div
            role="tablist"
            aria-label={isEn ? "CV layout templates" : "Chọn mẫu CV"}
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg border"
            style={{
              backgroundColor: "var(--bg-canvas)",
              borderColor: "var(--border-hairline)",
            }}
          >
            {templates.map((t) => {
              const active = template === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTemplate(t.id)}
                  className="min-h-[40px] sm:min-h-[34px] px-3 py-1 rounded-md text-xs font-semibold transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.985]"
                  style={{
                    backgroundColor: active ? "var(--btn-primary-bg)" : "transparent",
                    color: active ? "var(--btn-primary-fg)" : "var(--ink-secondary)",
                  }}
                >
                  {t.name}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span
              className="hidden md:inline font-mono-tech text-[11px]"
              style={{ color: "var(--ink-muted)" }}
            >
              {isEn ? "A4 (210x297mm) | Bilingual" : "Khổ A4 (210x297mm) | Song ngữ VI/EN"}
            </span>
            <label className="inline-flex items-center gap-2 text-xs font-medium min-h-[44px] sm:min-h-[36px] shrink-0" style={{ color: "var(--ink-secondary)" }}>
              <input
                type="checkbox"
                checked={showQr}
                onChange={(e) => setShowQr(e.target.checked)}
                className="w-4 h-4 accent-[#0f4c81]"
              />
              <span>{isEn ? "Include .id.vn QR" : "Kèm mã QR .id.vn"}</span>
            </label>
          </div>
        </div>
      </div>

      <div key={`${template}-${locale}`} className="cv-sheet-enter">

      {/* ================= TEMPLATE 1: MINIMALIST EDITORIAL ================= */}
      {template === "swiss" && (
        <article className="cv-sheet rounded-lg p-6 sm:p-11 space-y-7 text-[#0f1419]">
          <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b border-[#e5e7eb] pb-6">
            <div className="flex items-start gap-4 max-w-xl">
              <CandidateAvatar
                avatarUrl={profile.avatarUrl}
                monogram={monogram}
                fullName={profile.fullName}
                locale={locale}
                sizeClass="w-16 h-16 sm:w-20 sm:h-20"
                textSizeClass="text-sm"
                className="border-[#e5e7eb] bg-[#f7f8fa] text-[#0f1419]"
              />
              <div className="space-y-1.5 min-w-0">
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#0f4c81] font-semibold">
                  {profile.domainName} / {profile.location}
                </p>
                <h2 className="text-[26px] sm:text-[34px] font-bold tracking-tight text-[#0f1419] leading-tight">
                  {profile.fullName}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-[#374151]">
                  {profile.specialization}
                </p>
                <p className="text-xs text-[#525c6a]">
                  {profile.faculty}, {profile.university} ({profile.className}, MSSV {profile.studentId})
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-mono-tech text-[11px] text-[#374151]">
                  <span>{profile.email}</span>
                  <span>https://{profile.domainName}</span>
                  <span>{githubDisplay}</span>
                </div>
              </div>
            </div>

            {showQr && qrUrl && (
              <div className="flex flex-col items-center gap-1 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element -- Local QR data URL for print/modal */}
                <img
                  src={qrUrl}
                  alt={`QR ${profile.domainName}`}
                  width={82}
                  height={82}
                  className="border border-[#e5e7eb] p-1 bg-white"
                />
                <span className="font-mono-tech text-[9px] text-[#525c6a]">
                  did:web:{profile.domainName}
                </span>
              </div>
            )}
          </header>

          {/* Summary */}
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
            <h3 className="sm:col-span-3 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#525c6a] pt-0.5">
              {isEn ? "Profile" : "Tóm tắt"}
            </h3>
            <div className="sm:col-span-9 space-y-2 text-[13px] leading-relaxed text-[#262b30]">
              <p>{isEn ? profile.summaryEn : profile.summaryVi}</p>
              <p className="text-[#374151]">
                <strong className="font-semibold text-[#0f1419]">
                  {isEn ? "Objective: " : "Mục tiêu: "}
                </strong>
                {isEn ? profile.careerGoalEn : profile.careerGoalVi}
              </p>
            </div>
          </section>

          {/* Education (M2) */}
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 pt-5 border-t border-[#e5e7eb]">
            <h3 className="sm:col-span-3 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#525c6a] pt-0.5">
              {isEn ? "Education" : "Học vấn"}
            </h3>
            <div className="sm:col-span-9 space-y-3">
              {snapshot.educations.map((e) => (
                <div key={e.id} className="space-y-1 text-xs">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-bold text-[#0f1419]">{e.school}</span>
                    <span className="font-mono-tech text-[11px] text-[#525c6a]">{e.period}</span>
                  </div>
                  <p className="font-medium text-[#374151]">{e.program}</p>
                  <div className="space-y-1 text-[#525c6a] pt-1 leading-relaxed">
                    {(isEn ? e.highlightsEn : e.highlightsVi).map((h) => (
                      <p key={h}>{h}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Projects (M4) */}
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 pt-5 border-t border-[#e5e7eb]">
            <h3 className="sm:col-span-3 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#525c6a] pt-0.5">
              {isEn ? "Selected Work" : "Dự án thực tế"}
            </h3>
            <div className="sm:col-span-9 space-y-5">
              {snapshot.projects.map((p) => (
                <div key={p.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-sm font-bold text-[#0f1419]">
                      {isEn ? p.titleEn : p.titleVi}
                    </h4>
                    <span className="font-mono-tech text-[11px] text-[#525c6a] shrink-0">
                      {p.period}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#374151]">
                    <strong className="text-[#0f1419]">{isEn ? "Role: " : "Vai trò: "}</strong>
                    {isEn ? p.roleEn : p.roleVi}
                  </p>
                  <p className="text-xs leading-relaxed text-[#374151]">
                    <strong className="text-[#0f1419]">{isEn ? "Outcome: " : "Kết quả: "}</strong>
                    {isEn ? p.resultEn : p.resultVi}
                  </p>
                  <p className="font-mono-tech text-[11px] text-[#525c6a]">
                    {p.tools.join(" / ")}
                    {p.verifyCode ? ` | Verify: ${p.verifyCode}` : ""}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Skills / Digital Domains (M3) */}
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 pt-5 border-t border-[#e5e7eb]">
            <h3 className="sm:col-span-3 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#525c6a] pt-0.5">
              {isEn ? "Competency" : "Năng lực số"}
            </h3>
            <div className="sm:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
              {domainSummary.map((d) => (
                <div key={d.code} className="pb-2 border-b border-[#f1f5f9]">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-[#0f1419]">
                      {d.label}
                    </span>
                    <span className="font-mono-tech text-[11px] font-semibold text-[#0f4c81]">
                      {d.score}/8
                    </span>
                  </div>
                  <p className="text-[11px] text-[#525c6a] mt-0.5 leading-snug">
                    {d.skillNames.join(", ")}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Credentials & Activities (M5 + M6) */}
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 pt-5 border-t border-[#e5e7eb]">
            <h3 className="sm:col-span-3 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#525c6a] pt-0.5">
              {isEn ? "Identity & Activities" : "Chứng thực & Hoạt động"}
            </h3>
            <div className="sm:col-span-9 space-y-2 text-xs text-[#374151]">
              {snapshot.achievements.map((a) => (
                <div key={a.id} className="flex flex-wrap items-baseline justify-between gap-2">
                  <span>
                    <strong className="text-[#0f1419]">{isEn ? a.titleEn : a.titleVi}</strong> ({a.issuer})
                    {a.verifyCode ? ` [${a.verifyCode}]` : ""}
                  </span>
                  <span className="font-mono-tech text-[11px] text-[#525c6a] shrink-0">{a.issuedDate}</span>
                </div>
              ))}
              {snapshot.activities.map((act) => (
                <div key={act.id} className="flex flex-wrap items-baseline justify-between gap-2">
                  <span>
                    <strong className="text-[#0f1419]">{isEn ? act.titleEn : act.titleVi}</strong> ({act.organization}, {isEn ? act.roleEn : act.roleVi})
                  </span>
                  <span className="font-mono-tech text-[11px] text-[#525c6a] shrink-0">{act.year}</span>
                </div>
              ))}
            </div>
          </section>
        </article>
      )}

      {/* ================= TEMPLATE 2: CLASSIC ATS (RENDERCV / LATEX) ================= */}
      {template === "ats" && (
        <article className="cv-sheet rounded-lg p-6 sm:p-11 space-y-5 text-[#0f1419]">
          <header className="flex items-start justify-between gap-4 border-b-2 border-[#0f4c81] pb-4">
            <div className={showQr ? "space-y-1" : "w-full text-center space-y-1"}>
              <h2 className="text-[26px] sm:text-3xl font-bold tracking-tight text-[#0f1419]">
                {profile.fullName}
              </h2>
              <p className="text-xs font-semibold text-[#0f4c81]">
                {profile.specialization} | {profile.faculty}, {profile.university} ({profile.className} | MSSV {profile.studentId})
              </p>
              <p className="font-mono-tech text-[11px] text-[#374151]">
                {profile.location} | {profile.email} | https://{profile.domainName} | {profile.githubUrl}
              </p>
            </div>
            {showQr && qrUrl && (
              /* eslint-disable-next-line @next/next/no-img-element -- Local QR data URL for print/modal */
              <img
                src={qrUrl}
                alt={`QR ${profile.domainName}`}
                width={72}
                height={72}
                className="border border-[#d1d5db] p-0.5 bg-white shrink-0"
              />
            )}
          </header>

          <section className="space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider border-b border-[#0f1419] pb-0.5 text-[#0f1419]">
              {isEn ? "Summary & Objective" : "Mục tiêu nghề nghiệp"}
            </h3>
            <p className="text-xs leading-relaxed text-[#262b30]">
              {isEn ? profile.summaryEn : profile.summaryVi} {isEn ? profile.careerGoalEn : profile.careerGoalVi}
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider border-b border-[#0f1419] pb-0.5 text-[#0f1419]">
              {isEn ? "Education" : "Học vấn"}
            </h3>
            {snapshot.educations.map((e) => (
              <div key={e.id} className="space-y-1 text-xs">
                <div className="flex flex-wrap justify-between gap-2 font-bold text-[#0f1419]">
                  <span>{e.school}</span>
                  <span className="font-mono-tech font-normal text-[#374151]">{e.period}</span>
                </div>
                <p className="italic text-[#374151]">{e.program}{e.gpaNote ? ` | ${e.gpaNote}` : ""}</p>
                <div className="space-y-1 text-[#262b30] pt-0.5 leading-relaxed">
                  {(isEn ? e.highlightsEn : e.highlightsVi).map((h) => (
                    <p key={h}>{h}</p>
                  ))}
                </div>
              </div>
            ))}
          </section>

          <section className="space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider border-b border-[#0f1419] pb-0.5 text-[#0f1419]">
              {isEn ? "Technical Projects" : "Dự án kỹ thuật"}
            </h3>
            {snapshot.projects.map((p) => (
              <div key={p.id} className="space-y-1 text-xs leading-relaxed">
                <div className="flex flex-wrap justify-between gap-2">
                  <strong className="text-[#0f1419]">{isEn ? p.titleEn : p.titleVi}</strong>
                  <span className="font-mono-tech text-[#374151] shrink-0">{p.period}</span>
                </div>
                <p className="italic font-mono-tech text-[11px] text-[#525c6a]">
                  {p.tools.join(", ")}
                </p>
                <p className="text-[#262b30]">
                  {isEn ? p.problemEn : p.problemVi}
                </p>
                <p className="text-[#262b30]">
                  <strong className="text-[#0f1419]">{isEn ? "Implementation: " : "Thực hiện: "}</strong>
                  {isEn ? p.roleEn : p.roleVi}
                </p>
                <p className="text-[#262b30]">
                  <strong className="text-[#0f1419]">{isEn ? "Outcome: " : "Kết quả: "}</strong>
                  {isEn ? p.resultEn : p.resultVi}
                  {p.verifyCode ? ` (Verify: ${p.verifyCode})` : ""}
                </p>
              </div>
            ))}
          </section>

          <section className="space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider border-b border-[#0f1419] pb-0.5 text-[#0f1419]">
              {isEn ? "Technical Skills & Circular 02/2025 Competency" : "Kỹ năng chuyên môn & Năng lực số (TT 02/2025)"}
            </h3>
            <div className="space-y-1 text-xs text-[#262b30]">
              {snapshot.skills.map((sk) => (
                <p key={sk.id}>
                  <strong className="text-[#0f1419]">{sk.category} ({sk.proficiency}/8): </strong>
                  {sk.name}. <span className="text-[#525c6a]">{sk.evidenceNote}</span>
                </p>
              ))}
            </div>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider border-b border-[#0f1419] pb-0.5 text-[#0f1419]">
              {isEn ? "Digital Identity & Activities" : "Định danh xác thực & Hoạt động"}
            </h3>
            <div className="space-y-1 text-xs text-[#262b30]">
              {snapshot.achievements.map((a) => (
                <div key={a.id} className="flex flex-wrap justify-between gap-2">
                  <span>
                    <strong className="text-[#0f1419]">{isEn ? a.titleEn : a.titleVi}</strong>, {a.issuer}
                    {a.verifyCode ? ` (${a.verifyCode})` : ""}
                  </span>
                  <span className="font-mono-tech text-[#525c6a]">{a.issuedDate}</span>
                </div>
              ))}
              {snapshot.activities.map((act) => (
                <div key={act.id} className="flex flex-wrap justify-between gap-2">
                  <span>
                    <strong className="text-[#0f1419]">{isEn ? act.titleEn : act.titleVi}</strong>, {act.organization} ({isEn ? act.roleEn : act.roleVi})
                  </span>
                  <span className="font-mono-tech text-[#525c6a]">{act.year}</span>
                </div>
              ))}
            </div>
          </section>
        </article>
      )}

      {/* ================= TEMPLATE 3: TWO-COLUMN ARCHITECTURAL SPLIT ================= */}
      {template === "architectural" && (
        <article className="cv-sheet rounded-lg overflow-hidden grid grid-cols-1 md:grid-cols-12 text-[#0f1419]">
          {/* Cool-Mist Architectural Sidebar */}
          <aside className="md:col-span-4 bg-[#f5f7fa] border-b md:border-b-0 md:border-r border-[#e5e7eb] p-6 sm:p-7 space-y-6">
            <div className="space-y-3 border-b border-[#dbe1ea] pb-5">
              <CandidateAvatar
                avatarUrl={profile.avatarUrl}
                monogram={monogram}
                fullName={profile.fullName}
                locale={locale}
                sizeClass="w-20 h-20"
                textSizeClass="text-base"
                className="border-[#dbe1ea] bg-white text-[#0f1419]"
              />
              <div className="space-y-1.5">
                <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#0f4c81] font-semibold">
                  VNNIC .ID.VN IDENTITY
                </p>
                <h2 className="text-2xl font-bold leading-tight text-[#0f1419]">
                  {profile.fullName}
                </h2>
                <p className="text-xs font-semibold text-[#0f4c81]">
                  {profile.specialization}
                </p>
              </div>
            </div>

            <div className="space-y-1.5 text-[11px] text-[#374151]">
              <p className="font-mono-tech text-[#525c6a] uppercase tracking-wider text-[10px] font-semibold">
                {isEn ? "Contact & Identity" : "Liên hệ & Định danh"}
              </p>
              <p className="font-mono-tech font-medium text-[#0f1419] break-all">{profile.domainName}</p>
              <p className="font-mono-tech break-all">MSSV: {profile.studentId} ({profile.className})</p>
              <p className="font-mono-tech break-all">{profile.email}</p>
              <p>{profile.location}</p>
              <p className="font-mono-tech text-[#0f4c81] break-all">did:web:{profile.domainName}</p>
            </div>

            {showQr && qrUrl && (
              <div className="bg-white border border-[#dbe1ea] rounded-md p-2 inline-flex flex-col items-center gap-1">
                {/* eslint-disable-next-line @next/next/no-img-element -- Local QR data URL for print/modal */}
                <img
                  src={qrUrl}
                  alt={`QR ${profile.domainName}`}
                  width={84}
                  height={84}
                />
                <span className="font-mono-tech text-[9px] text-[#525c6a]">
                  Scan to verify
                </span>
              </div>
            )}

            <div className="space-y-3 pt-4 border-t border-[#dbe1ea]">
              <p className="font-mono-tech text-[#525c6a] uppercase tracking-wider text-[10px] font-semibold">
                {isEn ? "6 Digital Domains (TT 02/2025)" : "6 Miền Năng Lực Số"}
              </p>
              <div className="space-y-2.5">
                {domainSummary.map((d) => (
                  <div key={d.code} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-medium text-[#0f1419]">{d.label}</span>
                      <span className="font-mono-tech font-semibold text-[#0f4c81]">{d.score}/8</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#dbe1ea] overflow-hidden">
                      <div
                        className="h-full bg-[#0f4c81]"
                        style={{ width: `${(d.score / 8) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-[#dbe1ea] text-[11px]">
              <p className="font-mono-tech text-[#525c6a] uppercase tracking-wider text-[10px] font-semibold">
                {isEn ? "Education" : "Học vấn (M2)"}
              </p>
              {snapshot.educations.map((e) => (
                <div key={e.id} className="space-y-1">
                  <p className="font-bold text-[#0f1419]">{e.school}</p>
                  <p className="text-[#374151]">{e.program}</p>
                  <p className="font-mono-tech font-medium text-[#0f4c81] text-[10px]">{e.period}</p>
                </div>
              ))}
            </div>
          </aside>

          {/* Clean Light Right Column */}
          <div className="md:col-span-8 p-6 sm:p-8 space-y-6 bg-white text-[#0f1419]">
            <section className="space-y-2">
              <h3 className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#0f4c81] border-b border-[#e5e7eb] pb-1">
                {isEn ? "Executive Profile" : "Hồ sơ tóm tắt"}
              </h3>
              <p className="text-xs leading-relaxed text-[#262b30]">
                {isEn ? profile.summaryEn : profile.summaryVi}
              </p>
              <p className="text-xs leading-relaxed text-[#3a4149]">
                <strong className="text-[#111315]">{isEn ? "Objective: " : "Mục tiêu: "}</strong>
                {isEn ? profile.careerGoalEn : profile.careerGoalVi}
              </p>
            </section>

            <section className="space-y-3.5">
              <h3 className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#0f4c81] border-b border-[#e5e7eb] pb-1">
                {isEn ? "Selected Engineering Work (M4)" : "Dự án thực tế (M4)"}
              </h3>
              {snapshot.projects.map((p) => (
                <div key={p.id} className="space-y-1 text-xs">
                  <div className="flex flex-wrap justify-between gap-2">
                    <h4 className="font-bold text-sm text-[#111315]">
                      {isEn ? p.titleEn : p.titleVi}
                    </h4>
                    <span className="font-mono-tech text-[11px] text-[#555e68]">{p.period}</span>
                  </div>
                  <p className="text-[#3a4149]">
                    <strong className="text-[#111315]">{isEn ? "Role: " : "Vai trò: "}</strong>
                    {isEn ? p.roleEn : p.roleVi}
                  </p>
                  <p className="text-[#3a4149]">
                    <strong className="text-[#111315]">{isEn ? "Result: " : "Kết quả: "}</strong>
                    {isEn ? p.resultEn : p.resultVi}
                  </p>
                  <p className="font-mono-tech text-[10px] text-[#555e68]">
                    {p.tools.join(" / ")}{p.verifyCode ? ` | ${p.verifyCode}` : ""}
                  </p>
                </div>
              ))}
            </section>

            <section className="space-y-2.5">
              <h3 className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#0f4c81] border-b border-[#e5e7eb] pb-1">
                {isEn ? "Verified Identity & Activities (M5/M6)" : "Định danh & Hoạt động (M5/M6)"}
              </h3>
              <div className="space-y-2.5 text-xs text-[#374151]">
                {snapshot.achievements.map((a) => (
                  <div key={a.id}>
                    <div className="flex flex-wrap justify-between gap-2">
                      <strong className="text-[#0f1419]">{isEn ? a.titleEn : a.titleVi}</strong>
                      <span className="font-mono-tech text-[11px] text-[#525c6a]">{a.issuedDate}</span>
                    </div>
                    <p className="text-[11px] text-[#525c6a]">
                      {a.issuer}{a.verifyCode ? ` | Verify: ${a.verifyCode}` : ""}
                    </p>
                  </div>
                ))}
                {snapshot.activities.map((act) => (
                  <div key={act.id}>
                    <div className="flex flex-wrap justify-between gap-2">
                      <strong className="text-[#0f1419]">{isEn ? act.titleEn : act.titleVi}</strong>
                      <span className="font-mono-tech text-[11px] text-[#525c6a]">{act.year}</span>
                    </div>
                    <p className="text-[11px] text-[#525c6a]">
                      {act.organization} ({isEn ? act.roleEn : act.roleVi})
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </article>
      )}
      </div>
    </div>
  );
}
