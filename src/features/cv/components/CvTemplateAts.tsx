import React from "react";
import { CandidateAvatar } from "@/components/CandidateAvatar";
import type { CvTemplateProps } from "../types";

export function CvTemplateAts({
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
          ? "cv-compact p-5 sm:p-7 space-y-2.5 print:space-y-2"
          : "p-6 sm:p-11 space-y-5"
      }`}
    >
      <header className="flex items-start justify-between gap-3 border-b-2 border-[#0f4c81] pb-2.5">
        <div
          className={`flex items-start gap-3 ${
            showQr || showAvatar ? "" : "w-full justify-center text-center"
          }`}
        >
          {showAvatar && (
            <CandidateAvatar
              avatarUrl={profile.avatarUrl}
              monogram={monogram}
              fullName={profile.fullName}
              locale={locale}
              sizeClass={compact ? "w-12 h-12" : "w-16 h-16"}
              textSizeClass="text-xs"
              className="border-[#d1d5db] bg-[#f7f8fa] text-[#0f1419]"
            />
          )}
          <div className="space-y-0.5">
            <h2
              className={`font-bold tracking-tight text-[#0f1419] leading-tight ${
                compact ? "text-xl print:text-[20px]" : "text-[26px] sm:text-3xl"
              }`}
            >
              {profile.fullName}
            </h2>
            <p className="text-[11.5px] font-semibold text-[#0f4c81]">
              {profile.specialization} | {profile.location}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono-tech text-[10.5px] text-[#374151]">
              <a
                href={`mailto:${profile.email}`}
                className="text-[#0f4c81] underline decoration-[#cbd5e1] underline-offset-2"
              >
                {profile.email}
              </a>
              <span>|</span>
              <a
                href={baseUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[#0f4c81] underline decoration-[#cbd5e1] underline-offset-2"
              >
                {profile.domainName}
              </a>
              <span>|</span>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[#0f4c81] underline decoration-[#cbd5e1] underline-offset-2"
              >
                {githubDisplay}
              </a>
              <span>|</span>
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[#0f4c81] underline decoration-[#cbd5e1] underline-offset-2"
              >
                {isEn ? "VNNIC Digital CV" : "CV Số VNNIC"}
              </a>
            </div>
          </div>
        </div>
        {showQr && qrUrl && (
          /* eslint-disable-next-line @next/next/no-img-element -- Local QR data URL for print/modal */
          <img
            src={qrUrl}
            alt={`QR ${profile.domainName}`}
            width={compact ? 54 : 72}
            height={compact ? 54 : 72}
            className="border border-[#d1d5db] p-0.5 bg-white shrink-0"
          />
        )}
      </header>

      <section className="cv-avoid-break space-y-0.5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider border-b border-[#0f1419] pb-0.5 text-[#0f1419]">
          {isEn ? "Summary & Objective" : "Tóm tắt & Mục tiêu"}
        </h3>
        <p className="text-[11px] print:text-[10px] leading-snug text-[#262b30]">
          {isEn ? profile.summaryEn : profile.summaryVi}{" "}
          {!compact && (isEn ? profile.careerGoalEn : profile.careerGoalVi)}
        </p>
      </section>

      <section className="cv-avoid-break space-y-1">
        <h3 className="text-[11px] font-bold uppercase tracking-wider border-b border-[#0f1419] pb-0.5 text-[#0f1419]">
          {isEn ? "Education" : "Học vấn"}
        </h3>
        {snapshot.educations.map((e) => (
          <div key={e.id} className="cv-avoid-break space-y-0.5 text-[11px] print:text-[10px]">
            <div className="flex flex-wrap justify-between gap-2 font-bold text-[#0f1419]">
              <span>{e.school}</span>
              <span className="tabular-nums font-normal text-[#374151]">{e.period}</span>
            </div>
            <p className="italic text-[#374151]">
              {e.program} | {profile.faculty} (MSSV {profile.studentId})
            </p>
            {!compact && (
              <div className="space-y-0.5 text-[#262b30] pt-0.5 leading-relaxed">
                {(isEn ? e.highlightsEn : e.highlightsVi).map((h) => (
                  <p key={h}>{h}</p>
                ))}
              </div>
            )}
          </div>
        ))}
      </section>

      <section className={compact ? "space-y-2 print:space-y-1.5" : "space-y-3.5"}>
        <h3 className="text-[11px] font-bold uppercase tracking-wider border-b border-[#0f1419] pb-0.5 text-[#0f1419]">
          {isEn ? "Technical Projects" : "Dự án kỹ thuật"}
        </h3>
        {snapshot.projects.map((p) => (
          <div key={p.id} className="cv-avoid-break space-y-0.5 text-[11px] print:text-[10px] leading-snug">
            <div className="flex flex-wrap justify-between gap-2">
              <strong className="text-[#0f1419]">{isEn ? p.titleEn : p.titleVi}</strong>
              <span className="font-mono-tech text-[10px] text-[#374151] shrink-0">{p.period}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono-tech text-[10px] text-[#525c6a]">
              <span>{p.tools.join(", ")}</span>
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
            {!compact && <p className="text-[#262b30]">{isEn ? p.problemEn : p.problemVi}</p>}
            <p className="text-[#262b30]">
              <strong className="text-[#0f1419]">{isEn ? "Built: " : "Thực hiện: "}</strong>
              {isEn ? p.roleEn : p.roleVi}
            </p>
            <p className="text-[#262b30]">
              <strong className="text-[#0f1419]">{isEn ? "Outcome: " : "Kết quả: "}</strong>
              {isEn ? p.resultEn : p.resultVi}
            </p>
          </div>
        ))}
      </section>

      <section className="cv-avoid-break space-y-1">
        <h3 className="text-[11px] font-bold uppercase tracking-wider border-b border-[#0f1419] pb-0.5 text-[#0f1419]">
          {isEn
            ? "Technical Stack, Soft Skills & Digital Competencies"
            : "Công nghệ, Kỹ năng & Khung năng lực số (TT 02/2025)"}
        </h3>
        <div className="space-y-0.5 text-[11px] print:text-[10px] leading-snug text-[#262b30]">
          <p>
            <strong className="text-[#0f1419]">
              {isEn ? "Core Stack: " : "Công nghệ chính: "}
            </strong>
            <span className="font-mono-tech text-[10px] text-[#0f4c81]">
              {coreTechStack.join(" | ")}
            </span>
          </p>
          <p>
            <strong className="text-[#0f1419]">{isEn ? "Soft Skills: " : "Kỹ năng mềm: "}</strong>
            {softSkillsSummary}
          </p>
          <p>
            <strong className="text-[#0f1419]">{isEn ? "Languages: " : "Ngoại ngữ: "}</strong>
            {languageSummary}
          </p>
          {!compact &&
            snapshot.skills.map((sk) => (
              <p key={sk.id}>
                <strong className="text-[#0f1419]">
                  {sk.category} ({sk.proficiency}/8):{" "}
                </strong>
                {sk.name}. <span className="text-[#525c6a]">{sk.evidenceNote}</span>
              </p>
            ))}
          {compact && (
            <p className="text-[10.5px] print:text-[9.8px] text-[#374151]">
              <strong className="text-[#0f1419]">
                {isEn ? "6 Digital Domains: " : "6 miền năng lực số: "}
              </strong>
              {domainSummary.map((d) => `${d.label} (${d.score}/8)`).join(" | ")}
            </p>
          )}
        </div>
      </section>

      <section className="cv-avoid-break space-y-1">
        <h3 className="text-[11px] font-bold uppercase tracking-wider border-b border-[#0f1419] pb-0.5 text-[#0f1419]">
          {isEn ? "Verified Identity & Activities" : "Chứng thực định danh & Hoạt động"}
        </h3>
        <div className="space-y-0.5 text-[11px] print:text-[10px] text-[#262b30]">
          {snapshot.achievements.map((a) => (
            <div key={a.id} className="cv-avoid-break flex flex-wrap justify-between gap-2">
              <span>
                <strong className="text-[#0f1419]">{isEn ? a.titleEn : a.titleVi}</strong>, {a.issuer}
                {a.verifyCode && (
                  <>
                    {" "}
                    <a
                      href={`${baseUrl}/verify/${encodeURIComponent(a.verifyCode)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono-tech text-[10px] text-[#0f4c81] underline decoration-[#cbd5e1] underline-offset-2"
                    >
                      ({a.verifyCode})
                    </a>
                  </>
                )}
              </span>
              <span className="font-mono-tech text-[10px] text-[#525c6a]">{a.issuedDate}</span>
            </div>
          ))}
          {snapshot.activities.map((act) => (
            <div key={act.id} className="cv-avoid-break flex flex-wrap justify-between gap-2">
              <span>
                <strong className="text-[#0f1419]">{isEn ? act.titleEn : act.titleVi}</strong>,{" "}
                {act.organization} ({isEn ? act.roleEn : act.roleVi})
              </span>
              <span className="font-mono-tech text-[10px] text-[#525c6a]">{act.year}</span>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
