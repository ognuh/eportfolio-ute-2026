"use client";

import React, { useMemo, useState } from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  DIGITAL_DOMAINS,
  type Locale,
  type ProjectRecord,
  type SkillRecord,
} from "@/types/portfolio";
import { useAppContext } from "@/components/AppProviders";

interface DigitalCompetencySectionProps {
  skills: SkillRecord[];
  projects: ProjectRecord[];
  locale: Locale;
}

const COMPACT_RADAR_LABELS_VI: Record<number, string> = {
  1: "Dữ liệu",
  2: "Giao tiếp",
  3: "Sáng tạo",
  4: "An toàn",
  5: "Giải quyết VĐ",
  6: "Ứng dụng AI",
};

const COMPACT_RADAR_LABELS_EN: Record<number, string> = {
  1: "Data",
  2: "Collab",
  3: "Creation",
  4: "Security",
  5: "Problem",
  6: "AI Use",
};

export function DigitalCompetencySection({
  skills,
  projects,
  locale,
}: DigitalCompetencySectionProps) {
  const { theme } = useAppContext();
  const [selectedDomain, setSelectedDomain] = useState<number>(4);

  const chartData = useMemo(() => {
    return DIGITAL_DOMAINS.map((d) => {
      const domainSkills = skills.filter((s) => s.domainCode === d.code);
      const maxLevel = domainSkills.length
        ? Math.max(...domainSkills.map((s) => s.proficiency))
        : 0;
      return {
        domainCode: d.code,
        label:
          locale === "vi"
            ? COMPACT_RADAR_LABELS_VI[d.code] || d.shortLabelVi
            : COMPACT_RADAR_LABELS_EN[d.code] || d.shortLabelEn,
        fullTitle: locale === "vi" ? d.titleVi : d.titleEn,
        score: maxLevel,
        maxScale: 8,
      };
    });
  }, [skills, locale]);

  const activeDomainMeta =
    DIGITAL_DOMAINS.find((d) => d.code === selectedDomain) || DIGITAL_DOMAINS[0];
  const activeSkills = skills.filter((s) => s.domainCode === selectedDomain);
  const linkedProjects = projects.filter((p) =>
    p.domainCodes.includes(selectedDomain)
  );

  const radarStroke = theme === "dark" ? "#5EEAD4" : "#0D6E6E";
  const radarFill = theme === "dark" ? "#2DD4BF" : "#0D6E6E";
  const gridColor = theme === "dark" ? "#263858" : "#CBD5E1";
  const tickColor = theme === "dark" ? "#CBD5E1" : "#334155";

  return (
    <section
      id="m3-nang-luc"
      aria-labelledby="m3-heading"
      className="scroll-mt-24 space-y-6"
    >
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-semibold flex items-center gap-2" style={{ color: "var(--accent-seal)" }}>
          <span className="font-mono-tech px-1.5 py-0.5 rounded" style={{ backgroundColor: "var(--bg-seal)" }}>
            M3
          </span>
          <span>{locale === "vi" ? "Kỹ năng và năng lực số" : "Skills and digital competency"}</span>
        </p>
        <h2 id="m3-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
          {locale === "vi"
            ? "Khung 6 miền năng lực số (Thông tư 02/2025/TT-BGDĐT)"
            : "Six digital competency domains (Circular 02/2025)"}
        </h2>
        <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
          {locale === "vi"
            ? "Tự đánh giá theo thang 8 bậc. Chọn từng miền để xem kỹ năng cụ thể và dự án minh chứng."
            : "Self-assessed on an 8-level scale. Select any domain to inspect linked skills and projects."}
        </p>
      </div>

      {skills.length === 0 ? (
        <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
          {locale === "vi"
            ? "Chưa có dữ liệu kỹ năng nào. Đăng nhập trang Quản trị (/admin) để thêm kỹ năng theo 6 miền năng lực số."
            : "No skills recorded yet. Sign in to Admin (/admin) to add skills mapped to the 6 domains."}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Radar Chart */}
          <div className="dossier-panel p-5 sm:p-6 lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                {locale === "vi" ? "Biểu đồ phân bố (Bậc 1-8)" : "Distribution chart (Levels 1-8)"}
              </span>
              <span
                className="font-mono-tech px-2 py-0.5 rounded"
                style={{ backgroundColor: "var(--bg-subtle)", color: "var(--ink-muted)" }}
              >
                TT 02/2025
              </span>
            </div>

            <div className="w-full h-[270px] sm:h-[290px]" aria-label="Biểu đồ Radar 6 miền năng lực số">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart
                  cx="50%"
                  cy="50%"
                  outerRadius="64%"
                  margin={{ top: 10, right: 30, bottom: 10, left: 30 }}
                  data={chartData}
                >
                  <PolarGrid stroke={gridColor} strokeDasharray="3 3" />
                  <PolarAngleAxis
                    dataKey="label"
                    tick={{ fill: tickColor, fontSize: 11, fontWeight: 500 }}
                  />
                  <PolarRadiusAxis
                    domain={[0, 8]}
                    tick={false}
                    axisLine={false}
                  />
                  <Radar
                    name={locale === "vi" ? "Bậc năng lực" : "Level"}
                    dataKey="score"
                    stroke={radarStroke}
                    fill={radarFill}
                    fillOpacity={0.2}
                    strokeWidth={2.2}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === "dark" ? "#111A2E" : "#FFFFFF",
                      borderColor: gridColor,
                      borderRadius: "8px",
                      color: theme === "dark" ? "#F1F5F9" : "#0F172A",
                      fontSize: "12px",
                    }}
                    formatter={(value: number) => [
                      `${value} / 8`,
                      locale === "vi" ? "Bậc hiện tại" : "Current level",
                    ]}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div
              className="grid grid-cols-2 gap-x-4 gap-y-1.5 pt-3 border-t text-xs"
              style={{ borderColor: "var(--border-subtle)", color: "var(--ink-muted)" }}
            >
              <div>
                <span className="font-mono-tech font-semibold" style={{ color: "var(--ink-secondary)" }}>
                  1-2
                </span>{" "}
                {locale === "vi" ? "Cơ bản" : "Foundation"}
              </div>
              <div>
                <span className="font-mono-tech font-semibold" style={{ color: "var(--ink-secondary)" }}>
                  3-4
                </span>{" "}
                {locale === "vi" ? "Trung cấp" : "Intermediate"}
              </div>
              <div>
                <span className="font-mono-tech font-semibold" style={{ color: "var(--ink-secondary)" }}>
                  5-6
                </span>{" "}
                {locale === "vi" ? "Nâng cao" : "Advanced"}
              </div>
              <div>
                <span className="font-mono-tech font-semibold" style={{ color: "var(--ink-secondary)" }}>
                  7-8
                </span>{" "}
                {locale === "vi" ? "Chuyên sâu" : "Specialized"}
              </div>
            </div>
          </div>

          {/* Right: Interactive Domain Tabs & Evidence Breakdown */}
          <div className="dossier-panel p-5 sm:p-6 lg:col-span-7 flex flex-col gap-5">
            <div
              role="tablist"
              aria-label={locale === "vi" ? "Chọn miền năng lực số" : "Select digital domain"}
              className="grid grid-cols-2 sm:grid-cols-3 gap-2"
            >
              {DIGITAL_DOMAINS.map((d) => {
                const active = selectedDomain === d.code;
                const dScore =
                  chartData.find((c) => c.domainCode === d.code)?.score || 0;
                return (
                  <button
                    key={d.code}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedDomain(d.code)}
                    className="min-h-[44px] px-3 py-2 rounded-lg border text-left transition-colors flex items-center justify-between gap-2"
                    style={{
                      backgroundColor: active ? "var(--btn-primary-bg)" : "var(--bg-canvas)",
                      color: active ? "var(--btn-primary-fg)" : "var(--ink-primary)",
                      borderColor: active ? "var(--btn-primary-bg)" : "var(--border-subtle)",
                    }}
                  >
                    <span className="text-xs font-semibold truncate">
                      {d.code}. {locale === "vi" ? COMPACT_RADAR_LABELS_VI[d.code] : COMPACT_RADAR_LABELS_EN[d.code]}
                    </span>
                    <span
                      className="font-mono-tech text-[11px] font-semibold shrink-0"
                      style={{
                        color: active ? "#E2E8F0" : "var(--accent-seal)",
                      }}
                    >
                      {dScore}/8
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              className="space-y-4 pt-4 border-t flex-1 flex flex-col justify-between"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <div className="space-y-4">
                <div>
                  <h3 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                    {locale === "vi"
                      ? `Miền ${activeDomainMeta.code}: ${activeDomainMeta.titleVi}`
                      : `Domain ${activeDomainMeta.code}: ${activeDomainMeta.titleEn}`}
                  </h3>
                  <ul className="mt-2 space-y-1 text-xs" style={{ color: "var(--ink-muted)" }}>
                    {(locale === "vi"
                      ? activeDomainMeta.componentsVi
                      : activeDomainMeta.componentsEn
                    ).map((comp) => (
                      <li key={comp} className="flex items-start gap-2">
                        <span style={{ color: "var(--accent-seal)" }} aria-hidden="true">
                          ·
                        </span>
                        <span>{comp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Domain skills */}
                <div className="space-y-3">
                  {activeSkills.length === 0 ? (
                    <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
                      {locale === "vi"
                        ? "Chưa có kỹ năng nào được gán cho miền này."
                        : "No skills assigned to this domain yet."}
                    </p>
                  ) : (
                    activeSkills.map((sk) => (
                      <div
                        key={sk.id}
                        className="p-4 rounded-lg border space-y-2.5"
                        style={{
                          backgroundColor: "var(--bg-canvas)",
                          borderColor: "var(--border-subtle)",
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold" style={{ color: "var(--ink-primary)" }}>
                            {sk.name}
                          </span>
                          <span
                            className="font-mono-tech text-xs font-semibold px-2 py-0.5 rounded-md"
                            style={{
                              backgroundColor: "var(--bg-seal)",
                              color: "var(--accent-seal)",
                            }}
                          >
                            {sk.levelLabel} ({sk.proficiency}/8)
                          </span>
                        </div>
                        <div
                          className="w-full h-1.5 rounded-full overflow-hidden"
                          style={{ backgroundColor: "var(--bg-subtle)" }}
                          aria-hidden="true"
                        >
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${(sk.proficiency / 8) * 100}%`,
                              backgroundColor: "var(--accent-seal)",
                            }}
                          />
                        </div>
                        <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                          {sk.evidenceNote}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Linked projects for this domain */}
              {linkedProjects.length > 0 && (
                <div
                  className="pt-3 border-t flex flex-wrap items-center gap-2"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <span className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? "Minh chứng:" : "Evidence:"}
                  </span>
                  {linkedProjects.map((p) => (
                    <a
                      key={p.id}
                      href={`#project-${p.slug}`}
                      className="min-h-[36px] inline-flex items-center px-3 py-1 rounded-md border text-xs font-medium hover:underline underline-offset-4"
                      style={{
                        borderColor: "var(--border-subtle)",
                        color: "var(--brand-primary)",
                        backgroundColor: "var(--bg-surface)",
                      }}
                    >
                      {locale === "vi" ? p.titleVi : p.titleEn}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
