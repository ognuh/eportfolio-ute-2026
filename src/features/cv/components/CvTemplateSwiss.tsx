import React from "react";
import { CandidateAvatar } from "@/components/CandidateAvatar";
import type { CvTemplateProps } from "../types";

export function CvTemplateSwiss({
  snapshot,
  locale,
  isEn,
  monogram,
  githubDisplay,
  showQr,
  showAvatar,
  density,
  qrUrl,
  domainSummary,
  coreTechStack,
  softSkillsSummary,
  languageSummary,
}: CvTemplateProps) {
  const { profile } = snapshot;
  const compact = density === "compact";
  const baseUrl = `https://${profile.domainName}`;

  return (
    <article
      className={`cv-sheet rounded-lg text-[#0f1419] ${
        compact
          ? "cv-compact p-5 sm:p-7 space-y-3 print:space-y-2.5"
          : "p-6 sm:p-11 space-y-7"
      }`}
    >
      <header
        className={`flex flex-col sm:flex-row print:flex-row sm:items-start print:items-start justify-between gap-3 border-b border-[#e5e7eb] ${
          compact ? "pb-3 print:pb-2.5" : "pb-6"
        }`}
      >
        <div className="flex items-start gap-3.5 max-w-xl">
          {showAvatar && (
            <CandidateAvatar
              avatarUrl={profile.avatarUrl}
              monogram={monogram}
              fullName={profile.fullName}
              locale={locale}
              sizeClass={compact ? "w-14 h-14 print:w-12 print:h-12" : "w-16 h-16 sm:w-20 sm:h-20"}
              textSizeClass="text-sm"
              className="border-[#e5e7eb] bg-[#f7f8fa] text-[#0f1419]"
            />
          )}
          <div className="space-y-0.5 min-w-0">
            <p className="label-eyebrow text-[#0f4c81] text-[10px]">
              <span className="font-mono-tech">{profile.domainName}</span> / {profile.location}
            </p>
            <h2
              className={`font-bold tracking-tight text-[#0f1419] leading-tight ${
                compact ? "text-xl sm:text-2xl print:text-[21px]" : "text-[26px] sm:text-[34px]"
              }`}
            >
              {profile.fullName}
            </h2>
            <p className="text-xs font-semibold text-[#374151]">{profile.specialization}</p>
            <p className="text-[11px] text-[#525c6a]">
              {profile.faculty}, {profile.university} ({profile.className} | MSSV {profile.studentId})
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 pt-0.5 font-mono-tech text-[10.5px] text-[#0f4c81]">
              <a
                href={`mailto:${profile.email}`}
                className="underline decoration-[#cbd5e1] underline-offset-2 hover:decoration-[#0f4c81]"
              >
                {profile.email}
              </a>
              <a
                href={baseUrl}
                target="_blank"
                rel="noreferrer"
                className="underline decoration-[#cbd5e1] underline-offset-2 hover:decoration-[#0f4c81]"
              >
                {profile.domainName}
              </a>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="underline decoration-[#cbd5e1] underline-offset-2 hover:decoration-[#0f4c81]"
              >
                {githubDisplay}
              </a>
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="underline decoration-[#cbd5e1] underline-offset-2 hover:decoration-[#0f4c81]"
              >
                {isEn ? "VNNIC Digital CV" : "CV Số VNNIC"}
              </a>
            </div>
          </div>
        </div>

        {showQr && qrUrl && (
          <div className="flex flex-col items-center gap-0.5 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element -- Local QR data URL for print/modal */}
            <img
              src={qrUrl}
              alt={`QR ${profile.domainName}`}
              width={compact ? 58 : 82}
              height={compact ? 58 : 82}
              className="border border-[#e5e7eb] p-0.5 bg-white"
            />
            <span className="font-mono-tech text-[9.5px] text-[#525c6a]">
              did:web:{profile.domainName}
            </span>
          </div>
        )}
      </header>

      <section className="cv-avoid-break grid grid-cols-1 sm:grid-cols-12 print:grid-cols-12 gap-2 sm:gap-5 print:gap-4">
        <h3 className="sm:col-span-3 print:col-span-3 label-eyebrow text-[#525c6a] pt-0.5">
          {isEn ? "Profile & Stack" : "Tóm tắt & Công nghệ"}
        </h3>
        <div className="sm:col-span-9 print:col-span-9 space-y-1 text-[11.5px] print:text-[10.5px] leading-snug text-[#262b30]">
          <p>{isEn ? profile.summaryEn : profile.summaryVi}</p>
          {!compact && (
            <p className="text-[#374151]">
              <strong className="font-semibold text-[#0f1419]">
                {isEn ? "Objective: " : "Mục tiêu: "}
              </strong>
              {isEn ? profile.careerGoalEn : profile.careerGoalVi}
            </p>
          )}
          <p className="text-[10.5px] text-[#374151]">
            <strong className="font-semibold text-[#0f1419]">
              {isEn ? "Core Stack: " : "Công nghệ chính: "}
            </strong>
            <span className="font-mono-tech text-[#0f4c81]">{coreTechStack.join(" | ")}</span>
          </p>
        </div>
      </section>

      <section
        className={`cv-avoid-break grid grid-cols-1 sm:grid-cols-12 print:grid-cols-12 gap-2 sm:gap-5 print:gap-4 border-t border-[#e5e7eb] ${
          compact ? "pt-2.5 print:pt-2" : "pt-5"
        }`}
      >
        <h3 className="sm:col-span-3 print:col-span-3 label-eyebrow text-[#525c6a] pt-0.5">
          {isEn ? "Education" : "Học vấn"}
        </h3>
        <div className="sm:col-span-9 print:col-span-9 space-y-1.5">
          {snapshot.educations.map((e) => (
            <div key={e.id} className="cv-avoid-break space-y-0.5 text-[11.5px] print:text-[10.5px]">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xs font-bold text-[#0f1419]">{e.school}</span>
                <span className="tabular-nums text-[10.5px] font-medium text-[#525c6a]">
                  {e.period}
                </span>
              </div>
              <p className="font-medium text-[#374151]">{e.program}</p>
              {!compact && (
                <div className="space-y-1 text-[#525c6a] pt-0.5 leading-relaxed">
                  {(isEn ? e.highlightsEn : e.highlightsVi).map((h) => (
                    <p key={h}>{h}</p>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section
        className={`grid grid-cols-1 sm:grid-cols-12 print:grid-cols-12 gap-2 sm:gap-5 print:gap-4 border-t border-[#e5e7eb] ${
          compact ? "pt-2.5 print:pt-2" : "pt-5"
        }`}
      >
        <h3 className="sm:col-span-3 print:col-span-3 label-eyebrow text-[#525c6a] pt-0.5">
          {isEn ? "Projects" : "Dự án thực tế"}
        </h3>
        <div className={`sm:col-span-9 print:col-span-9 ${compact ? "space-y-2.5 print:space-y-2" : "space-y-5"}`}>
          {snapshot.projects.map((p) => (
            <div key={p.id} className="cv-avoid-break space-y-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="text-xs font-bold text-[#0f1419]">
                  {isEn ? p.titleEn : p.titleVi}
                </h4>
                <span className="font-mono-tech text-[10.5px] text-[#525c6a] shrink-0">
                  {p.period}
                </span>
              </div>
              <p className="text-[11px] print:text-[10px] leading-snug text-[#374151]">
                <strong className="text-[#0f1419]">{isEn ? "Built: " : "Thực hiện: "}</strong>
                {isEn ? p.roleEn : p.roleVi}
              </p>
              <p className="text-[11px] print:text-[10px] leading-snug text-[#262b30]">
                <strong className="text-[#0f1419]">{isEn ? "Outcome: " : "Kết quả: "}</strong>
                {isEn ? p.resultEn : p.resultVi}
              </p>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono-tech text-[10px] text-[#525c6a]">
                <span>{p.tools.join(" / ")}</span>
                {p.repoUrl ? (
                  <a
                    href={p.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#0f4c81] underline decoration-[#cbd5e1] underline-offset-2"
                  >
                    GitHub
                  </a>
                ) : (
                  <span className="font-sans text-[10px] text-[#525c6a]">
                    {isEn ? "(Private repo)" : "(Mã nguồn riêng)"}
                  </span>
                )}
                {p.demoUrl && (
                  <a
                    href={p.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#0f4c81] underline decoration-[#cbd5e1] underline-offset-2"
                  >
                    Demo
                  </a>
                )}
                {p.verifyCode && (
                  <a
                    href={`${baseUrl}/verify/${encodeURIComponent(p.verifyCode)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#0f4c81] font-semibold underline decoration-[#cbd5e1] underline-offset-2"
                  >
                    {isEn ? "Verify" : "Xác thực"}: {p.verifyCode}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        className={`cv-avoid-break grid grid-cols-1 sm:grid-cols-12 print:grid-cols-12 gap-2 sm:gap-5 print:gap-4 border-t border-[#e5e7eb] ${
          compact ? "pt-2.5 print:pt-2" : "pt-5"
        }`}
      >
        <h3 className="sm:col-span-3 print:col-span-3 label-eyebrow text-[#525c6a] pt-0.5">
          {isEn ? "Competencies" : "Năng lực & Kỹ năng"}
        </h3>
        <div className="sm:col-span-9 print:col-span-9 space-y-1.5">
          <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-x-3 gap-y-1 text-[11px] print:text-[10px]">
            {domainSummary.map((d) => (
              <div key={d.code} className="pb-1 border-b border-[#f1f5f9]">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-[#0f1419]">{d.label}</span>
                  <span className="font-mono-tech text-[10.5px] font-semibold text-[#0f4c81]">
                    {d.score}/8
                  </span>
                </div>
                {!compact && (
                  <p className="text-[10.5px] text-[#525c6a] mt-0.5 leading-snug">
                    {d.skillNames.join(", ")}
                  </p>
                )}
              </div>
            ))}
          </div>
          <div className="space-y-0.5 text-[10.5px] print:text-[10px] leading-snug text-[#374151]">
            <p>
              <strong className="text-[#0f1419]">{isEn ? "Soft skills: " : "Kỹ năng mềm: "}</strong>
              {softSkillsSummary}
            </p>
            <p>
              <strong className="text-[#0f1419]">{isEn ? "Languages: " : "Ngoại ngữ: "}</strong>
              {languageSummary}
            </p>
          </div>
        </div>
      </section>

      <section
        className={`cv-avoid-break grid grid-cols-1 sm:grid-cols-12 print:grid-cols-12 gap-2 sm:gap-5 print:gap-4 border-t border-[#e5e7eb] ${
          compact ? "pt-2.5 print:pt-2" : "pt-5"
        }`}
      >
        <h3 className="sm:col-span-3 print:col-span-3 label-eyebrow text-[#525c6a] pt-0.5">
          {isEn ? "Identity & Activities" : "Chứng thực & Hoạt động"}
        </h3>
        <div className="sm:col-span-9 print:col-span-9 space-y-1 text-[11px] print:text-[10px] text-[#374151]">
          {snapshot.achievements.map((a) => (
            <div key={a.id} className="cv-avoid-break flex flex-wrap items-baseline justify-between gap-2">
              <span>
                <strong className="text-[#0f1419]">{isEn ? a.titleEn : a.titleVi}</strong> ({a.issuer})
                {a.verifyCode && (
                  <>
                    {" "}
                    <a
                      href={`${baseUrl}/verify/${encodeURIComponent(a.verifyCode)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono-tech text-[10px] text-[#0f4c81] underline decoration-[#cbd5e1] underline-offset-2"
                    >
                      [{a.verifyCode}]
                    </a>
                  </>
                )}
              </span>
              <span className="font-mono-tech text-[10px] text-[#525c6a] shrink-0">
                {a.issuedDate}
              </span>
            </div>
          ))}
          {snapshot.activities.map((act) => (
            <div key={act.id} className="cv-avoid-break flex flex-wrap items-baseline justify-between gap-2">
              <span>
                <strong className="text-[#0f1419]">{isEn ? act.titleEn : act.titleVi}</strong> (
                {act.organization}, {isEn ? act.roleEn : act.roleVi})
              </span>
              <span className="font-mono-tech text-[10px] text-[#525c6a] shrink-0">
                {act.year}
              </span>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
