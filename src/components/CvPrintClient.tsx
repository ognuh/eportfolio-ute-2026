"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import type { PortfolioSnapshot } from "@/types/portfolio";
import { DIGITAL_DOMAINS } from "@/types/portfolio";
import { useAppContext } from "@/components/AppProviders";
import { DocumentIcon } from "@/components/Icons";

type CvTemplateId = "swiss" | "ats" | "architectural";

export function CvPrintClient({ snapshot }: { snapshot: PortfolioSnapshot }) {
  const { locale, toggleLocale } = useAppContext();
  const [template, setTemplate] = useState<CvTemplateId>("swiss");
  const [showQr, setShowQr] = useState<boolean>(true);
  const [qrUrl, setQrUrl] = useState<string>("");
  const { profile } = snapshot;

  const isEn = locale === "en";
  const githubDisplay = profile.githubUrl.replace(/^https?:\/\//, "");

  useEffect(() => {
    const target = `https://${profile.domainName}`;
    QRCode.toDataURL(target, {
      width: 140,
      margin: 1,
      color: { dark: "#111315", light: "#ffffff" },
    })
      .then(setQrUrl)
      .catch(() => setQrUrl(""));
  }, [profile.domainName]);

  const templates: { id: CvTemplateId; name: string; desc: string }[] = [
    {
      id: "swiss",
      name: "Swiss Editorial (Read.cv)",
      desc: isEn
        ? "Two-column left-label grid, hairline dividers, generous editorial spacing."
        : "Chia cột nhãn mục bên trái kiểu Read.cv, đường kẻ mảnh, thoáng mắt chuẩn quốc tế.",
    },
    {
      id: "ats",
      name: isEn ? "Classic Tech ATS (LaTeX)" : "Chuẩn Tech ATS (Jake's / Harvard)",
      desc: isEn
        ? "Single-column LaTeX hierarchy engineered for global ATS and engineering recruiters."
        : "Một cột cổ điển theo chuẩn Jake's Resume (LaTeX), tối ưu hệ thống lọc ATS quốc tế.",
    },
    {
      id: "architectural",
      name: isEn ? "Modern Split Dossier (A4)" : "Hồ sơ 2 Cột Kiến trúc (A4)",
      desc: isEn
        ? "Stone-tinted identity sidebar paired with structured security and engineering work."
        : "Thanh bên tông giấy đá nhạt chứa định danh, QR và 6 miền năng lực số cạnh cột dự án.",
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <h1 className="text-base sm:text-lg font-bold tracking-tight" style={{ color: "var(--ink-primary)" }}>
              {isEn ? "International Resume Studio (A4)" : "Trình xuất CV Quốc tế chuẩn A4"}
            </h1>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              {activeTemplateMeta.desc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLocale}
              className="btn-secondary text-xs min-h-[44px] sm:min-h-[40px] py-1.5 px-3"
            >
              {isEn ? "EN -> VI" : "VI -> EN"}
            </button>
            <Link href="/" className="btn-ghost text-xs min-h-[44px] sm:min-h-[40px] py-1.5 px-2.5">
              {isEn ? "Dashboard" : "Về Hồ sơ"}
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-primary text-xs min-h-[44px] sm:min-h-[40px] py-1.5 px-4"
            >
              <DocumentIcon />
              <span>{isEn ? "Print / Save PDF" : "In / Lưu PDF A4"}</span>
            </button>
          </div>
        </div>

        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div
            role="tablist"
            aria-label={isEn ? "International CV templates" : "Chọn mẫu CV quốc tế"}
            className="flex flex-wrap items-center gap-2"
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
                  className="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? "var(--btn-primary-bg)" : "var(--bg-canvas)",
                    color: active ? "var(--btn-primary-fg)" : "var(--ink-primary)",
                    borderColor: active ? "var(--btn-primary-bg)" : "var(--border-hairline)",
                  }}
                >
                  {t.name}
                </button>
              );
            })}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium min-h-[44px] sm:min-h-[36px] shrink-0" style={{ color: "var(--ink-secondary)" }}>
            <input
              type="checkbox"
              checked={showQr}
              onChange={(e) => setShowQr(e.target.checked)}
              className="w-4 h-4 accent-[#0b6e5d]"
            />
            <span>{isEn ? "Include .id.vn QR" : "Kèm mã QR .id.vn"}</span>
          </label>
        </div>
      </div>

      {/* ================= TEMPLATE 1: SWISS EDITORIAL (READ.CV) ================= */}
      {template === "swiss" && (
        <article className="cv-sheet rounded-lg p-7 sm:p-11 space-y-7 text-[#111315]">
          <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b border-[#e2dfd7] pb-6">
            <div className="space-y-1.5 max-w-xl">
              <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#0b6e5d] font-semibold">
                {profile.domainName} · {profile.location}
              </p>
              <h2 className="text-3xl sm:text-[34px] font-bold tracking-tight text-[#111315] leading-tight">
                {profile.fullName}
              </h2>
              <p className="text-sm font-semibold text-[#3a4149]">
                {profile.specialization}
              </p>
              <p className="text-xs text-[#555e68]">
                {profile.faculty}, {profile.university} ({profile.className} · MSSV: {profile.studentId})
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-mono-tech text-[11px] text-[#3a4149]">
                <span>{profile.email}</span>
                <span>https://{profile.domainName}</span>
                <span>{githubDisplay}</span>
              </div>
            </div>

            {showQr && qrUrl && (
              <div className="flex flex-col items-center gap-1 shrink-0">
                <img
                  src={qrUrl}
                  alt={`QR ${profile.domainName}`}
                  width={82}
                  height={82}
                  className="border border-[#e2dfd7] p-1 bg-white"
                />
                <span className="font-mono-tech text-[9px] text-[#555e68]">
                  did:web:{profile.domainName}
                </span>
              </div>
            )}
          </header>

          {/* Summary */}
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
            <h3 className="sm:col-span-3 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#555e68] pt-0.5">
              {isEn ? "Profile" : "Tóm tắt"}
            </h3>
            <div className="sm:col-span-9 space-y-2 text-[13px] leading-relaxed text-[#262b30]">
              <p>{isEn ? profile.summaryEn : profile.summaryVi}</p>
              <p className="text-[#3a4149]">
                <strong className="font-semibold text-[#111315]">
                  {isEn ? "Objective: " : "Mục tiêu: "}
                </strong>
                {isEn ? profile.careerGoalEn : profile.careerGoalVi}
              </p>
            </div>
          </section>

          {/* Education (M2) */}
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 pt-5 border-t border-[#e2dfd7]">
            <h3 className="sm:col-span-3 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#555e68] pt-0.5">
              {isEn ? "Education" : "Học vấn"}
            </h3>
            <div className="sm:col-span-9 space-y-3">
              {snapshot.educations.map((e) => (
                <div key={e.id} className="space-y-1 text-xs">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-bold text-[#111315]">{e.school}</span>
                    <span className="font-mono-tech text-[11px] text-[#555e68]">{e.period}</span>
                  </div>
                  <p className="font-medium text-[#3a4149]">{e.program}</p>
                  <ul className="space-y-1 text-[#555e68] pt-1">
                    {(isEn ? e.highlightsEn : e.highlightsVi).map((h) => (
                      <li key={h}>- {h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Projects (M4) */}
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 pt-5 border-t border-[#e2dfd7]">
            <h3 className="sm:col-span-3 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#555e68] pt-0.5">
              {isEn ? "Selected Work" : "Dự án thực tế"}
            </h3>
            <div className="sm:col-span-9 space-y-5">
              {snapshot.projects.map((p) => (
                <div key={p.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-sm font-bold text-[#111315]">
                      {isEn ? p.titleEn : p.titleVi}
                    </h4>
                    <span className="font-mono-tech text-[11px] text-[#555e68] shrink-0">
                      {p.period}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#3a4149]">
                    <strong className="text-[#111315]">{isEn ? "Role: " : "Vai trò: "}</strong>
                    {isEn ? p.roleEn : p.roleVi}
                  </p>
                  <p className="text-xs leading-relaxed text-[#3a4149]">
                    <strong className="text-[#111315]">{isEn ? "Impact: " : "Kết quả: "}</strong>
                    {isEn ? p.resultEn : p.resultVi}
                  </p>
                  <p className="font-mono-tech text-[11px] text-[#555e68]">
                    {p.tools.join(" · ")}
                    {p.verifyCode ? ` | Verify: ${p.verifyCode}` : ""}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Skills / Digital Domains (M3) */}
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 pt-5 border-t border-[#e2dfd7]">
            <h3 className="sm:col-span-3 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#555e68] pt-0.5">
              {isEn ? "Competency" : "Năng lực số"}
            </h3>
            <div className="sm:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
              {domainSummary.map((d) => (
                <div key={d.code} className="pb-2 border-b border-[#efece6]">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-[#111315]">
                      {d.label}
                    </span>
                    <span className="font-mono-tech text-[11px] font-semibold text-[#0b6e5d]">
                      {d.score}/8
                    </span>
                  </div>
                  <p className="text-[11px] text-[#555e68] mt-0.5 leading-snug">
                    {d.skillNames.join(", ")}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Credentials & Activities (M5 + M6) */}
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 pt-5 border-t border-[#e2dfd7]">
            <h3 className="sm:col-span-3 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#555e68] pt-0.5">
              {isEn ? "Identity & Activities" : "Chứng thực & Hoạt động"}
            </h3>
            <div className="sm:col-span-9 space-y-2 text-xs text-[#3a4149]">
              {snapshot.achievements.map((a) => (
                <div key={a.id} className="flex flex-wrap items-baseline justify-between gap-2">
                  <span>
                    <strong className="text-[#111315]">{isEn ? a.titleEn : a.titleVi}</strong> ({a.issuer})
                    {a.verifyCode ? ` [${a.verifyCode}]` : ""}
                  </span>
                  <span className="font-mono-tech text-[11px] text-[#555e68] shrink-0">{a.issuedDate}</span>
                </div>
              ))}
              {snapshot.activities.map((act) => (
                <div key={act.id} className="flex flex-wrap items-baseline justify-between gap-2">
                  <span>
                    <strong className="text-[#111315]">{isEn ? act.titleEn : act.titleVi}</strong> ({act.organization}, {isEn ? act.roleEn : act.roleVi})
                  </span>
                  <span className="font-mono-tech text-[11px] text-[#555e68] shrink-0">{act.year}</span>
                </div>
              ))}
            </div>
          </section>
        </article>
      )}

      {/* ================= TEMPLATE 2: CLASSIC TECH ATS (JAKE'S / HARVARD LATEX) ================= */}
      {template === "ats" && (
        <article className="cv-sheet rounded-lg p-7 sm:p-11 space-y-5 text-[#111315]">
          <header className="flex items-start justify-between gap-4 border-b-2 border-[#111315] pb-4">
            <div className={showQr ? "space-y-1" : "w-full text-center space-y-1"}>
              <h2 className="text-3xl font-bold tracking-tight text-[#111315]">
                {profile.fullName}
              </h2>
              <p className="text-xs font-semibold text-[#3a4149]">
                {profile.specialization} | {profile.faculty}, {profile.university} ({profile.className} | MSSV: {profile.studentId})
              </p>
              <p className="font-mono-tech text-[11px] text-[#3a4149]">
                {profile.location} | {profile.email} | https://{profile.domainName} | {profile.githubUrl}
              </p>
            </div>
            {showQr && qrUrl && (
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
            <h3 className="text-xs font-bold uppercase tracking-wider border-b border-[#111315] pb-0.5 text-[#111315]">
              {isEn ? "Summary & Objective" : "Mục tiêu nghề nghiệp"}
            </h3>
            <p className="text-xs leading-relaxed text-[#262b30]">
              {isEn ? profile.summaryEn : profile.summaryVi} {isEn ? profile.careerGoalEn : profile.careerGoalVi}
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider border-b border-[#111315] pb-0.5 text-[#111315]">
              {isEn ? "Education" : "Học vấn"}
            </h3>
            {snapshot.educations.map((e) => (
              <div key={e.id} className="space-y-1 text-xs">
                <div className="flex flex-wrap justify-between gap-2 font-bold text-[#111315]">
                  <span>{e.school}</span>
                  <span className="font-mono-tech font-normal text-[#3a4149]">{e.period}</span>
                </div>
                <p className="italic text-[#3a4149]">{e.program}{e.gpaNote ? ` | ${e.gpaNote}` : ""}</p>
                <ul className="list-disc pl-5 space-y-0.5 text-[#262b30]">
                  {(isEn ? e.highlightsEn : e.highlightsVi).map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider border-b border-[#111315] pb-0.5 text-[#111315]">
              {isEn ? "Technical Projects" : "Dự án kỹ thuật"}
            </h3>
            {snapshot.projects.map((p) => (
              <div key={p.id} className="space-y-1 text-xs">
                <div className="flex flex-wrap justify-between gap-2">
                  <strong className="text-[#111315]">{isEn ? p.titleEn : p.titleVi}</strong>
                  <span className="font-mono-tech text-[#3a4149] shrink-0">{p.period}</span>
                </div>
                <p className="italic font-mono-tech text-[11px] text-[#555e68]">
                  {p.tools.join(", ")}
                </p>
                <ul className="list-disc pl-5 space-y-0.5 text-[#262b30]">
                  <li>{isEn ? p.problemEn : p.problemVi}</li>
                  <li>{isEn ? p.roleEn : p.roleVi}</li>
                  <li>
                    {isEn ? p.resultEn : p.resultVi}
                    {p.verifyCode ? ` (Ed25519 Verify ID: ${p.verifyCode})` : ""}
                  </li>
                </ul>
              </div>
            ))}
          </section>

          <section className="space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider border-b border-[#111315] pb-0.5 text-[#111315]">
              {isEn ? "Technical Skills & Circular 02/2025 Competency" : "Kỹ năng chuyên môn & Năng lực số (TT 02/2025)"}
            </h3>
            <ul className="space-y-1 text-xs text-[#262b30]">
              {snapshot.skills.map((sk) => (
                <li key={sk.id}>
                  <strong className="text-[#111315]">{sk.category} ({sk.proficiency}/8): </strong>
                  {sk.name}. <span className="text-[#555e68]">{sk.evidenceNote}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider border-b border-[#111315] pb-0.5 text-[#111315]">
              {isEn ? "Digital Identity & Activities" : "Định danh xác thực & Hoạt động"}
            </h3>
            <ul className="space-y-1 text-xs text-[#262b30]">
              {snapshot.achievements.map((a) => (
                <li key={a.id} className="flex flex-wrap justify-between gap-2">
                  <span>
                    <strong className="text-[#111315]">{isEn ? a.titleEn : a.titleVi}</strong>, {a.issuer}
                    {a.verifyCode ? ` (${a.verifyCode})` : ""}
                  </span>
                  <span className="font-mono-tech text-[#555e68]">{a.issuedDate}</span>
                </li>
              ))}
              {snapshot.activities.map((act) => (
                <li key={act.id} className="flex flex-wrap justify-between gap-2">
                  <span>
                    <strong className="text-[#111315]">{isEn ? act.titleEn : act.titleVi}</strong>, {act.organization} ({isEn ? act.roleEn : act.roleVi})
                  </span>
                  <span className="font-mono-tech text-[#555e68]">{act.year}</span>
                </li>
              ))}
            </ul>
          </section>
        </article>
      )}

      {/* ================= TEMPLATE 3: ARCHITECTURAL SPLIT DOSSIER ================= */}
      {template === "architectural" && (
        <article className="cv-sheet rounded-lg overflow-hidden grid grid-cols-1 md:grid-cols-12 text-[#111315]">
          {/* Refined Warm-Stone Architectural Sidebar (Balanced for Screen & A4 Print) */}
          <aside className="md:col-span-4 bg-[#f3f2ee] border-b md:border-b-0 md:border-r border-[#e2dfd7] p-6 sm:p-7 space-y-6">
            <div className="space-y-1.5 border-b border-[#dcd9d0] pb-5">
              <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#0b6e5d] font-semibold">
                VNNIC .ID.VN IDENTITY
              </p>
              <h2 className="text-2xl font-bold leading-tight text-[#111315]">
                {profile.fullName}
              </h2>
              <p className="text-xs font-semibold text-[#0b6e5d]">
                {profile.specialization}
              </p>
            </div>

            <div className="space-y-1.5 text-[11px] text-[#3a4149]">
              <p className="font-mono-tech text-[#555e68] uppercase tracking-wider text-[10px] font-semibold">
                {isEn ? "Contact & Identity" : "Liên hệ & Định danh"}
              </p>
              <p className="font-mono-tech font-medium text-[#111315] break-all">{profile.domainName}</p>
              <p className="font-mono-tech break-all">MSSV: {profile.studentId} ({profile.className})</p>
              <p className="font-mono-tech break-all">{profile.email}</p>
              <p>{profile.location}</p>
              <p className="font-mono-tech text-[#0b6e5d] break-all">did:web:{profile.domainName}</p>
            </div>

            {showQr && qrUrl && (
              <div className="bg-white border border-[#dcd9d0] rounded-md p-2 inline-flex flex-col items-center gap-1">
                <img
                  src={qrUrl}
                  alt={`QR ${profile.domainName}`}
                  width={84}
                  height={84}
                />
                <span className="font-mono-tech text-[9px] text-[#555e68]">
                  Scan to verify
                </span>
              </div>
            )}

            <div className="space-y-3 pt-4 border-t border-[#dcd9d0]">
              <p className="font-mono-tech text-[#555e68] uppercase tracking-wider text-[10px] font-semibold">
                {isEn ? "6 Digital Domains (TT 02/2025)" : "6 Miền Năng Lực Số"}
              </p>
              <div className="space-y-2.5">
                {domainSummary.map((d) => (
                  <div key={d.code} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-medium text-[#111315]">{d.label}</span>
                      <span className="font-mono-tech font-semibold text-[#0b6e5d]">{d.score}/8</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#e2dfd7] overflow-hidden">
                      <div
                        className="h-full bg-[#0b6e5d]"
                        style={{ width: `${(d.score / 8) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-[#dcd9d0] text-[11px]">
              <p className="font-mono-tech text-[#555e68] uppercase tracking-wider text-[10px] font-semibold">
                {isEn ? "Education" : "Học vấn (M2)"}
              </p>
              {snapshot.educations.map((e) => (
                <div key={e.id} className="space-y-1">
                  <p className="font-bold text-[#111315]">{e.school}</p>
                  <p className="text-[#3a4149]">{e.program}</p>
                  <p className="font-mono-tech font-medium text-[#0b6e5d] text-[10px]">{e.period}</p>
                </div>
              ))}
            </div>
          </aside>

          {/* Clean Light Right Column */}
          <div className="md:col-span-8 p-6 sm:p-8 space-y-6 bg-white text-[#111315]">
            <section className="space-y-2">
              <h3 className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#0b6e5d] border-b border-[#e2dfd7] pb-1">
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
              <h3 className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#0b6e5d] border-b border-[#e2dfd7] pb-1">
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
              <h3 className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#0b6e5d] border-b border-[#e2dfd7] pb-1">
                {isEn ? "Verified Identity & Activities (M5/M6)" : "Định danh & Hoạt động (M5/M6)"}
              </h3>
              <ul className="space-y-2 text-xs text-[#3a4149]">
                {snapshot.achievements.map((a) => (
                  <li key={a.id}>
                    <div className="flex flex-wrap justify-between gap-2">
                      <strong className="text-[#111315]">{isEn ? a.titleEn : a.titleVi}</strong>
                      <span className="font-mono-tech text-[11px] text-[#555e68]">{a.issuedDate}</span>
                    </div>
                    <p className="text-[11px] text-[#555e68]">
                      {a.issuer}{a.verifyCode ? ` | Verify: ${a.verifyCode}` : ""}
                    </p>
                  </li>
                ))}
                {snapshot.activities.map((act) => (
                  <li key={act.id}>
                    <div className="flex flex-wrap justify-between gap-2">
                      <strong className="text-[#111315]">{isEn ? act.titleEn : act.titleVi}</strong>
                      <span className="font-mono-tech text-[11px] text-[#555e68]">{act.year}</span>
                    </div>
                    <p className="text-[11px] text-[#555e68]">
                      {act.organization} ({isEn ? act.roleEn : act.roleVi})
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </article>
      )}
    </div>
  );
}
