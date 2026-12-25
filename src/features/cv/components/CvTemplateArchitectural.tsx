import React from "react";
import { CandidateAvatar } from "@/components/CandidateAvatar";
import type { CvTemplateProps } from "../types";

export function CvTemplateArchitectural({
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
      className={`cv-sheet rounded-lg overflow-hidden grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 text-[#0f1419] ${
        compact ? "cv-compact" : ""
      }`}
    >
      <aside
        className={`md:col-span-4 print:col-span-4 bg-[#f5f7fa] border-b md:border-b-0 print:border-b-0 md:border-r print:border-r border-[#e5e7eb] ${
          compact ? "p-4 space-y-3 print:p-3.5 print:space-y-2.5" : "p-6 sm:p-7 space-y-6"
        }`}
      >
        <div className={`space-y-2 border-b border-[#dbe1ea] ${compact ? "pb-2.5" : "pb-5"}`}>
          {showAvatar && (
            <CandidateAvatar
              avatarUrl={profile.avatarUrl}
              monogram={monogram}
              fullName={profile.fullName}
              locale={locale}
              sizeClass={compact ? "w-14 h-14 print:w-12 print:h-12" : "w-20 h-20"}
              textSizeClass="text-base"
              className="border-[#dbe1ea] bg-white text-[#0f1419]"
            />
          )}
          <div className="space-y-0.5">
            <p className="font-mono-tech text-[9.5px] uppercase tracking-wider text-[#0f4c81] font-semibold">
              {isEn ? "VNNIC .ID.VN IDENTITY" : "ĐỊNH DANH SỐ .ID.VN"}
            </p>
            <h2 className={`${compact ? "text-lg print:text-[17px]" : "text-2xl"} font-bold leading-tight text-[#0f1419]`}>
              {profile.fullName}
            </h2>
            <p className="text-[11px] font-semibold text-[#0f4c81]">{profile.specialization}</p>
          </div>
        </div>

        <div className="space-y-0.5 text-[10.5px] print:text-[9.8px] text-[#374151]">
          <p className="label-eyebrow text-[#525c6a] text-[9.5px]">
            {isEn ? "Contact & Identity" : "Liên hệ & Định danh"}
          </p>
          <a
            href={baseUrl}
            target="_blank"
            rel="noreferrer"
            className="block font-mono-tech font-medium text-[#0f4c81] break-all underline decoration-[#cbd5e1] underline-offset-2"
          >
            {profile.domainName}
          </a>
          <p className="font-mono-tech break-all">
            MSSV: {profile.studentId} ({profile.className})
          </p>
          <a
            href={`mailto:${profile.email}`}
            className="block font-mono-tech break-all text-[#0f1419] underline decoration-[#cbd5e1] underline-offset-2"
          >
            {profile.email}
          </a>
          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="block font-mono-tech break-all text-[#0f4c81] underline decoration-[#cbd5e1] underline-offset-2"
          >
            {githubDisplay}
          </a>
          <p>{profile.location}</p>
          <a
            href={`${baseUrl}/.well-known/did.json`}
            target="_blank"
            rel="noreferrer"
            className="block font-mono-tech text-[#0f4c81] break-all underline decoration-[#cbd5e1] underline-offset-2"
          >
            did:web:{profile.domainName}
          </a>
        </div>

        {showQr && qrUrl && (
          <div className="bg-white border border-[#dbe1ea] rounded-md p-1.5 inline-flex flex-col items-center gap-0.5">
            {/* eslint-disable-next-line @next/next/no-img-element -- Local QR data URL for print/modal */}
            <img
              src={qrUrl}
              alt={`QR ${profile.domainName}`}
              width={compact ? 60 : 84}
              height={compact ? 60 : 84}
            />
            <span className="font-mono-tech text-[9.5px] text-[#525c6a]">
              {isEn ? "Scan to verify" : "Quét để xác thực"}
            </span>
          </div>
        )}

        <div className={`space-y-1.5 border-t border-[#dbe1ea] ${compact ? "pt-2.5" : "pt-4"}`}>
          <p className="label-eyebrow text-[#525c6a] text-[9.5px]">
            {isEn ? "6 Digital Domains" : "6 miền năng lực số"}
          </p>
          <div className={compact ? "space-y-1" : "space-y-2.5"}>
            {domainSummary.map((d) => (
              <div key={d.code} className="space-y-0.5">
                <div className="flex justify-between text-[10.5px] print:text-[9.8px]">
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

        <div className={`space-y-1 border-t border-[#dbe1ea] text-[10.5px] ${compact ? "pt-2.5" : "pt-4"}`}>
          <p className="label-eyebrow text-[#525c6a] text-[9.5px]">
            {isEn ? "Core Stack" : "Công nghệ chính"}
          </p>
          <p className="font-mono-tech text-[9.8px] leading-snug text-[#0f4c81]">
            {coreTechStack.join(" / ")}
          </p>
        </div>

        <div className={`space-y-1 border-t border-[#dbe1ea] text-[10.5px] print:text-[9.8px] ${compact ? "pt-2.5" : "pt-4"}`}>
          <p className="label-eyebrow text-[#525c6a] text-[9.5px]">
            {isEn ? "Education" : "Học vấn"}
          </p>
          {snapshot.educations.map((e) => (
            <div key={e.id} className="cv-avoid-break space-y-0.5">
              <p className="font-bold text-[#0f1419]">{e.school}</p>
              <p className="text-[#374151]">{e.program}</p>
              <p className="tabular-nums font-semibold text-[#0f4c81] text-[9.8px]">{e.period}</p>
            </div>
          ))}
        </div>
      </aside>

      <div
        className={`md:col-span-8 print:col-span-8 bg-white text-[#0f1419] ${
          compact ? "p-4 sm:p-5 space-y-3 print:p-4 print:space-y-2.5" : "p-6 sm:p-8 space-y-6"
        }`}
      >
        <section className="cv-avoid-break space-y-1">
          <h3 className="label-eyebrow font-bold text-[#0f4c81] border-b border-[#e5e7eb] pb-1">
            {isEn ? "Profile" : "Hồ sơ tóm tắt"}
          </h3>
          <p className="text-[11px] print:text-[10px] leading-snug text-[#262b30]">
            {isEn ? profile.summaryEn : profile.summaryVi}
          </p>
          {!compact && (
            <p className="text-[11px] leading-snug text-[#3a4149]">
              <strong className="text-[#111315]">{isEn ? "Objective: " : "Mục tiêu: "}</strong>
              {isEn ? profile.careerGoalEn : profile.careerGoalVi}
            </p>
          )}
        </section>

        <section className={compact ? "space-y-2 print:space-y-1.5" : "space-y-3.5"}>
          <h3 className="label-eyebrow font-bold text-[#0f4c81] border-b border-[#e5e7eb] pb-1">
            {isEn ? "Engineering Projects" : "Dự án thực tế"}
          </h3>
          {snapshot.projects.map((p) => (
            <div key={p.id} className="cv-avoid-break space-y-0.5 text-[11px] print:text-[10px]">
              <div className="flex flex-wrap justify-between gap-2">
                <h4 className="font-bold text-xs text-[#111315]">
                  {isEn ? p.titleEn : p.titleVi}
                </h4>
                <span className="font-mono-tech text-[10px] text-[#555e68]">{p.period}</span>
              </div>
              <p className="text-[#3a4149] leading-snug">
                <strong className="text-[#111315]">{isEn ? "Built: " : "Thực hiện: "}</strong>
                {isEn ? p.roleEn : p.roleVi}
              </p>
              <p className="text-[#3a4149] leading-snug">
                <strong className="text-[#111315]">{isEn ? "Outcome: " : "Kết quả: "}</strong>
                {isEn ? p.resultEn : p.resultVi}
              </p>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono-tech text-[9.8px] text-[#555e68]">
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
                  <span className="font-sans text-[9.8px] text-[#555e68]">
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
        </section>

        <section className="cv-avoid-break space-y-1">
          <h3 className="label-eyebrow font-bold text-[#0f4c81] border-b border-[#e5e7eb] pb-1">
            {isEn ? "Soft Skills & Languages" : "Kỹ năng mềm & Ngoại ngữ"}
          </h3>
          <div className="space-y-0.5 text-[10.5px] print:text-[9.8px] leading-snug text-[#374151]">
            <p>
              <strong className="text-[#0f1419]">{isEn ? "Soft skills: " : "Kỹ năng mềm: "}</strong>
              {softSkillsSummary}
            </p>
            <p>
              <strong className="text-[#0f1419]">{isEn ? "Languages: " : "Ngoại ngữ: "}</strong>
              {languageSummary}
            </p>
          </div>
        </section>

        <section className="cv-avoid-break space-y-1.5">
          <h3 className="label-eyebrow font-bold text-[#0f4c81] border-b border-[#e5e7eb] pb-1">
            {isEn ? "Verified Identity & Activities" : "Chứng thực định danh & Hoạt động"}
          </h3>
          <div className="space-y-1 text-[11px] print:text-[10px] text-[#374151]">
            {snapshot.achievements.map((a) => (
              <div key={a.id} className="cv-avoid-break">
                <div className="flex flex-wrap justify-between gap-2">
                  <strong className="text-[#0f1419]">{isEn ? a.titleEn : a.titleVi}</strong>
                  <span className="font-mono-tech text-[10px] text-[#525c6a]">{a.issuedDate}</span>
                </div>
                <p className="text-[10px] text-[#525c6a]">
                  {a.issuer}
                  {a.verifyCode && (
                    <>
                      {" | "}
                      <a
                        href={`${baseUrl}/verify/${encodeURIComponent(a.verifyCode)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono-tech text-[#0f4c81] underline decoration-[#cbd5e1] underline-offset-2"
                      >
                        {isEn ? "Verify" : "Xác thực"}: {a.verifyCode}
                      </a>
                    </>
                  )}
                </p>
              </div>
            ))}
            {snapshot.activities.map((act) => (
              <div key={act.id} className="cv-avoid-break">
                <div className="flex flex-wrap justify-between gap-2">
                  <strong className="text-[#0f1419]">{isEn ? act.titleEn : act.titleVi}</strong>
                  <span className="font-mono-tech text-[10px] text-[#525c6a]">{act.year}</span>
                </div>
                <p className="text-[10px] text-[#525c6a]">
                  {act.organization} ({isEn ? act.roleEn : act.roleVi})
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}
