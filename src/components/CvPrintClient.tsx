"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import type { PortfolioSnapshot } from "@/types/portfolio";
import { DIGITAL_DOMAINS } from "@/types/portfolio";
import { useAppContext } from "@/components/AppProviders";
import { DocumentIcon } from "@/components/Icons";

type CvTemplateId = "swiss" | "ats" | "executive";

export function CvPrintClient({ snapshot }: { snapshot: PortfolioSnapshot }) {
  const { locale, toggleLocale } = useAppContext();
  const [template, setTemplate] = useState<CvTemplateId>("swiss");
  const [showQr, setShowQr] = useState<boolean>(true);
  const [qrUrl, setQrUrl] = useState<string>("");
  const { profile } = snapshot;

  const isEn = locale === "en";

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
      name: isEn ? "Swiss Editorial (Read.cv)" : "Swiss Editorial (Read.cv)",
      desc: isEn
        ? "Two-column left-date timeline, crisp editorial typography, generous whitespace."
        : "Cột thời gian bên trái kiểu Read.cv, phân cấp chữ gọn gàng, nhiều khoảng thở.",
    },
    {
      id: "ats",
      name: isEn ? "Classic Tech ATS (LaTeX)" : "Chuẩn Tech ATS (Jake's / Harvard)",
      desc: isEn
        ? "Single-column LaTeX aesthetic engineered for Big Tech ATS parsers."
        : "Một cột cổ điển kiểu Jake's Resume (LaTeX), tối ưu máy lọc ATS quốc tế.",
    },
    {
      id: "executive",
      name: isEn ? "Executive Dossier (Split)" : "Executive Dossier (2 Cột Tối/Sáng)",
      desc: isEn
        ? "Dark obsidian identity sidebar paired with structured security evidence."
        : "Thanh bên Carbon Obsidian chứa năng lực & QR, cột phải liệt kê dự án.",
    },
  ];

  const domainSummary = DIGITAL_DOMAINS.map((d) => {
    const items = snapshot.skills.filter((s) => s.domainCode === d.code);
    const maxScore = items.length ? Math.max(...items.map((s) => s.proficiency)) : 0;
    return {
      code: d.code,
      title: isEn ? d.shortLabelEn : d.shortLabelVi,
      score: maxScore,
      skillNames: items.map((s) => s.name),
    };
  });

  const activeTemplateMeta =
    templates.find((t) => t.id === template) || templates[0];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Control Bar (Hidden on Print) */}
      <div className="no-print space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
              {isEn ? "International Resume Studio (Live M1-M6 Data)" : "Trình xuất CV Quốc tế (Dữ liệu đồng bộ M1-M6)"}
            </p>
            <h1 className="heading-section" style={{ color: "var(--ink-primary)" }}>
              {isEn ? "Select a CV style and export A4 PDF" : "Chọn phong cách CV quốc tế & xuất bản in A4"}
            </h1>
            <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
              {activeTemplateMeta.desc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLocale}
              className="btn-secondary text-xs"
            >
              {isEn ? "Ngôn ngữ: EN (Đổi sang VI)" : "Ngôn ngữ: VI (Switch to EN)"}
            </button>
            <Link href="/" className="btn-ghost text-xs">
              {isEn ? "Back to Portfolio" : "Về Hồ sơ"}
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-primary text-xs"
            >
              <DocumentIcon />
              <span>{isEn ? "Print / Save PDF" : "In / Lưu PDF A4"}</span>
            </button>
          </div>
        </div>

        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b"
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
                  className="min-h-[44px] px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? "var(--btn-primary-bg)" : "var(--bg-surface)",
                    color: active ? "var(--btn-primary-fg)" : "var(--ink-primary)",
                    borderColor: active ? "var(--btn-primary-bg)" : "var(--border-control)",
                  }}
                >
                  {t.name}
                </button>
              );
            })}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium min-h-[44px]" style={{ color: "var(--ink-secondary)" }}>
            <input
              type="checkbox"
              checked={showQr}
              onChange={(e) => setShowQr(e.target.checked)}
              className="w-4 h-4 accent-[#0b6e5d]"
            />
            <span>{isEn ? "Include .id.vn QR seal" : "Đính kèm mã QR .id.vn"}</span>
          </label>
        </div>
      </div>

      {/* ================= TEMPLATE 1: SWISS EDITORIAL (READ.CV) ================= */}
      {template === "swiss" && (
        <article className="cv-sheet rounded-lg p-7 sm:p-12 space-y-8 text-[#111315]">
          <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b border-[#e2dfd7] pb-6">
            <div className="space-y-2 max-w-2xl">
              <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#0b6e5d] font-semibold">
                {profile.domainName} | {profile.location}
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111315]">
                {profile.fullName}
              </h2>
              <p className="text-sm font-semibold text-[#3a4149]">
                {profile.specialization}
              </p>
              <p className="text-xs text-[#555e68]">
                {profile.faculty}, {profile.university} ({profile.className} | MSSV: {profile.studentId})
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-mono-tech text-[11px] text-[#3a4149]">
                <span>{profile.email}</span>
                <span>https://{profile.domainName}</span>
                <span>github.com/ognuh</span>
              </div>
            </div>

            {showQr && qrUrl && (
              <div className="flex flex-col items-center gap-1 shrink-0">
                <img
                  src={qrUrl}
                  alt={`QR ${profile.domainName}`}
                  width={84}
                  height={84}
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
            <h3 className="sm:col-span-3 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#555e68]">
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

          {/* Projects (M4) */}
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 pt-5 border-t border-[#e2dfd7]">
            <h3 className="sm:col-span-3 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#555e68]">
              {isEn ? "Selected Work" : "Dự án (M4)"}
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
            <h3 className="sm:col-span-3 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#555e68]">
              {isEn ? "Competency (M3)" : "Năng lực số (M3)"}
            </h3>
            <div className="sm:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
              {domainSummary.map((d) => (
                <div key={d.code} className="pb-2 border-b border-[#efece6]">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-[#111315]">
                      {d.code}. {d.title}
                    </span>
                    <span className="font-mono-tech text-[11px] font-semibold text-[#0b6e5d]">
                      {d.score}/8
                    </span>
                  </div>
                  <p className="text-[11px] text-[#555e68] mt-0.5">
                    {d.skillNames.join(", ")}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Education (M2) */}
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 pt-5 border-t border-[#e2dfd7]">
            <h3 className="sm:col-span-3 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#555e68]">
              {isEn ? "Education (M2)" : "Học vấn (M2)"}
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
                      <li key={h}>/ {h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Credentials & Activities (M5 + M6) */}
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 pt-5 border-t border-[#e2dfd7]">
            <h3 className="sm:col-span-3 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#555e68]">
              {isEn ? "Credentials & Activities" : "Chứng chỉ & Hoạt động"}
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

          <section className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider border-b border-[#111315] pb-0.5 text-[#111315]">
              {isEn ? "Technical Projects" : "Dự án kỹ thuật"}
            </h3>
            {snapshot.projects.map((p) => (
              <div key={p.id} className="space-y-1 text-xs">
                <div className="flex flex-wrap justify-between gap-2">
                  <span>
                    <strong className="text-[#111315]">{isEn ? p.titleEn : p.titleVi}</strong>
                    <span className="font-mono-tech text-[11px] text-[#555e68]"> | {p.tools.join(", ")}</span>
                  </span>
                  <span className="font-mono-tech text-[#3a4149] shrink-0">{p.period}</span>
                </div>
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
              {isEn ? "Certifications & Activities" : "Chứng chỉ xác thực & Hoạt động"}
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

      {/* ================= TEMPLATE 3: EXECUTIVE TWO-COLUMN DOSSIER ================= */}
      {template === "executive" && (
        <article className="cv-sheet rounded-lg overflow-hidden grid grid-cols-1 md:grid-cols-12">
          {/* Dark Carbon Obsidian Sidebar */}
          <aside className="md:col-span-4 bg-[#0d1117] text-[#f3f5f7] p-6 sm:p-7 space-y-6">
            <div className="space-y-2 border-b border-slate-800 pb-5">
              <p className="font-mono-tech text-[10px] uppercase tracking-wider text-emerald-400">
                VNNIC .ID.VN IDENTITY
              </p>
              <h2 className="text-2xl font-bold leading-tight text-white">
                {profile.fullName}
              </h2>
              <p className="text-xs font-medium text-emerald-300">
                {profile.specialization}
              </p>
            </div>

            <div className="space-y-2 text-[11px] text-slate-300">
              <p className="font-mono-tech text-slate-400 uppercase tracking-wider text-[10px]">
                {isEn ? "Contact & Identity" : "Liên hệ & Định danh"}
              </p>
              <p className="font-mono-tech break-all">{profile.domainName}</p>
              <p className="font-mono-tech break-all">MSSV: {profile.studentId} ({profile.className})</p>
              <p className="font-mono-tech break-all">{profile.email}</p>
              <p>{profile.location}</p>
              <p className="font-mono-tech text-emerald-400 break-all">did:web:{profile.domainName}</p>
            </div>

            {showQr && qrUrl && (
              <div className="bg-white rounded-md p-2 inline-flex flex-col items-center gap-1">
                <img
                  src={qrUrl}
                  alt={`QR ${profile.domainName}`}
                  width={88}
                  height={88}
                />
                <span className="font-mono-tech text-[9px] text-[#111315]">
                  Scan to verify
                </span>
              </div>
            )}

            <div className="space-y-3 pt-2 border-t border-slate-800">
              <p className="font-mono-tech text-slate-400 uppercase tracking-wider text-[10px]">
                {isEn ? "6 Digital Domains (TT 02/2025)" : "6 Miền Năng Lực Số"}
              </p>
              <div className="space-y-2.5">
                {domainSummary.map((d) => (
                  <div key={d.code} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-200">{d.code}. {d.title}</span>
                      <span className="font-mono-tech text-emerald-400">{d.score}/8</span>
                    </div>
                    <div className="w-full h-1 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-emerald-400"
                        style={{ width: `${(d.score / 8) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800 text-[11px]">
              <p className="font-mono-tech text-slate-400 uppercase tracking-wider text-[10px]">
                {isEn ? "Education" : "Học vấn (M2)"}
              </p>
              {snapshot.educations.map((e) => (
                <div key={e.id} className="space-y-1">
                  <p className="font-semibold text-white">{e.school}</p>
                  <p className="text-slate-300">{e.program}</p>
                  <p className="font-mono-tech text-emerald-400 text-[10px]">{e.period}</p>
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

            <section className="space-y-3">
              <h3 className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#0b6e5d] border-b border-[#e2dfd7] pb-1">
                {isEn ? "Selected Engineering Work (M4)" : "Dự án trọng tâm (M4)"}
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
                {isEn ? "Verified Credentials & Experience (M5/M6)" : "Chứng chỉ & Hoạt động (M5/M6)"}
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
