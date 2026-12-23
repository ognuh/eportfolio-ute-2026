import React from "react";
import type { EducationRecord, Locale } from "@/types/portfolio";

interface EducationTimelineM2Props {
  educations: EducationRecord[];
  locale: Locale;
}

export function EducationTimelineM2({
  educations,
  locale,
}: EducationTimelineM2Props) {
  return (
    <section
      id="m2-hoc-van"
      aria-labelledby="m2-heading"
      className="scroll-mt-24 scroll-reveal space-y-6"
    >
      <div
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="space-y-1">
          <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
            <span className="font-mono-tech">M2</span> / {locale === "vi" ? "Học vấn" : "Education"}
          </p>
          <h2 id="m2-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
            {locale === "vi"
              ? "Quá trình đào tạo và học phần tiêu biểu"
              : "Academic timeline and coursework"}
          </h2>
        </div>
        <span className="text-xs font-medium tabular-nums shrink-0" style={{ color: "var(--ink-muted)" }}>
          <span className="font-mono-tech">{educations.length}</span>{" "}
          {locale === "vi" ? "bậc đào tạo" : "entries"}
        </span>
      </div>

      {educations.length === 0 ? (
        <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
          {locale === "vi"
            ? "Chưa có thông tin học vấn. Cập nhật tại trang Quản trị (/admin)."
            : "No education entries yet. Update in Admin (/admin)."}
        </div>
      ) : (
        <ol
          className="relative border-l-2 pl-6 sm:pl-8 space-y-8 ml-1"
          style={{ borderColor: "var(--accent-seal)" }}
        >
          {educations.map((edu) => (
            <li
              key={edu.id}
              className="relative grid grid-cols-1 md:grid-cols-[156px_minmax(0,1fr)] gap-4 sm:gap-6 items-start"
            >
              <span
                aria-hidden="true"
                className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-2.5 h-2.5 rounded-full border-2"
                style={{
                  backgroundColor: "var(--bg-canvas)",
                  borderColor: "var(--accent-seal)",
                }}
              />
              <div className="space-y-1">
                <p
                  className="text-xs font-semibold tabular-nums"
                  style={{ color: "var(--accent-seal)" }}
                >
                  {edu.period}
                </p>
                {edu.gpaNote && (
                  <p className="text-xs leading-snug" style={{ color: "var(--ink-muted)" }}>
                    {edu.gpaNote}
                  </p>
                )}
              </div>

              <div className="space-y-2.5">
                <div>
                  <h3 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                    {edu.school}
                  </h3>
                  <p className="text-sm font-medium mt-0.5" style={{ color: "var(--ink-secondary)" }}>
                    {edu.program}
                  </p>
                </div>
                <div
                  className="space-y-2 text-sm leading-relaxed max-w-[66ch]"
                  style={{ color: "var(--ink-secondary)" }}
                >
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
  );
}
