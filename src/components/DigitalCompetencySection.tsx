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
        label: locale === "vi" ? d.shortLabelVi : d.shortLabelEn,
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

  const radarStroke = theme === "dark" ? "#2DD4BF" : "#0F766E";
  const radarFill = theme === "dark" ? "#2DD4BF" : "#0F766E";
  const gridColor = theme === "dark" ? "#2A3B57" : "#CBD5E1";
  const tickColor = theme === "dark" ? "#CBD5E1" : "#334155";

  return (
    <section
      id="m3-nang-luc"
      aria-labelledby="m3-heading"
      className="scroll-mt-24 space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
            M3: {locale === "vi" ? "Kỹ năng và năng lực số" : "Skills and digital competency"}
          </p>
          <h2 id="m3-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
            {locale === "vi"
              ? "Mức độ 6 miền năng lực số theo Thông tư 02/2025/TT-BGDĐT (thang 8 bậc)"
              : "Proficiency across the 6 digital competency domains (Circular 02/2025, 8-level scale)"}
          </h2>
        </div>
        <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
          {locale === "vi"
            ? "Chọn từng miền bên dưới để xem kỹ năng và dự án minh chứng tương ứng."
            : "Select a domain below to inspect linked skills and supporting projects."}
        </p>
      </div>

      {skills.length === 0 ? (
        <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
          {locale === "vi"
            ? "Chưa có dữ liệu kỹ năng nào. Đăng nhập trang Quản trị (/admin) để thêm kỹ năng theo 6 miền năng lực số."
            : "No skills recorded yet. Sign in to Admin (/admin) to add skills mapped to the 6 domains."}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Radar Chart */}
          <div className="dossier-panel p-5 lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                {locale === "vi"
                  ? "Phân bố tự đánh giá (Bậc 1 đến 8)"
                  : "Self-assessment distribution (Levels 1 to 8)"}
              </span>
              <span className="font-mono-tech" style={{ color: "var(--ink-muted)" }}>
                TT 02/2025
              </span>
            </div>

            <div className="w-full h-[290px]" aria-label="Biểu đồ Radar 6 miền năng lực số">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="72%" data={chartData}>
                  <PolarGrid stroke={gridColor} />
                  <PolarAngleAxis
                    dataKey="label"
                    tick={{ fill: tickColor, fontSize: 12, fontWeight: 500 }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 8]}
                    tickCount={5}
                    tick={{ fill: tickColor, fontSize: 10 }}
                  />
                  <Radar
                    name={locale === "vi" ? "Bậc năng lực" : "Level"}
                    dataKey="score"
                    stroke={radarStroke}
                    fill={radarFill}
                    fillOpacity={0.22}
                    strokeWidth={2}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === "dark" ? "#141F35" : "#FFFFFF",
                      borderColor: gridColor,
                      borderRadius: "6px",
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
              className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t text-xs"
              style={{ borderColor: "var(--border-subtle)", color: "var(--ink-muted)" }}
            >
              <div>Bậc 1-2: Cơ bản</div>
              <div>Bậc 3-4: Trung cấp</div>
              <div>Bậc 5-6: Nâng cao</div>
              <div>Bậc 7-8: Chuyên sâu</div>
            </div>
          </div>

          {/* Right: Interactive Domain Tabs & Evidence Breakdown */}
          <div className="dossier-panel p-5 lg:col-span-7 space-y-5">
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
                    className="min-h-[44px] px-3 py-2 rounded-md border text-left transition-colors flex items-center justify-between gap-2"
                    style={{
                      backgroundColor: active ? "var(--brand-primary)" : "var(--bg-canvas)",
                      color: active ? "var(--brand-on-primary)" : "var(--ink-primary)",
                      borderColor: active ? "var(--brand-primary)" : "var(--border-control)",
                    }}
                  >
                    <span className="text-xs font-semibold truncate">
                      {locale === "vi" ? d.shortLabelVi : d.shortLabelEn}
                    </span>
                    <span
                      className="font-mono-tech text-xs shrink-0"
                      style={{
                        opacity: active ? 0.95 : 0.8,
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
              className="space-y-4 pt-2 border-t"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <div>
                <h3 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                  {locale === "vi"
                    ? `Miền ${activeDomainMeta.code}: ${activeDomainMeta.titleVi}`
                    : `Domain ${activeDomainMeta.code}: ${activeDomainMeta.titleEn}`}
                </h3>
                <ul className="mt-2 space-y-1 text-xs" style={{ color: "var(--ink-secondary)" }}>
                  {(locale === "vi"
                    ? activeDomainMeta.componentsVi
                    : activeDomainMeta.componentsEn
                  ).map((comp) => (
                    <li key={comp} className="flex items-start gap-2">
                      <span style={{ color: "var(--accent-seal)" }} aria-hidden="true">
                        +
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
                      className="p-3.5 rounded-md border space-y-2"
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
                          className="font-mono-tech text-xs font-semibold px-2 py-0.5 rounded"
                          style={{
                            backgroundColor: "var(--bg-seal)",
                            color: "var(--accent-seal)",
                          }}
                        >
                          {sk.levelLabel} ({sk.proficiency}/8)
                        </span>
                      </div>
                      <div
                        className="w-full h-2 rounded overflow-hidden"
                        style={{ backgroundColor: "var(--bg-subtle)" }}
                        aria-hidden="true"
                      >
                        <div
                          className="h-full rounded"
                          style={{
                            width: `${(sk.proficiency / 8) * 100}%`,
                            backgroundColor: "var(--accent-seal)",
                          }}
                        />
                      </div>
                      <p className="text-xs" style={{ color: "var(--ink-secondary)" }}>
                        {sk.evidenceNote}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Linked projects for this domain */}
              {linkedProjects.length > 0 && (
                <div className="pt-2 border-t space-y-2" style={{ borderColor: "var(--border-subtle)" }}>
                  <p className="text-xs font-semibold" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? "Dự án minh chứng thuộc miền này:" : "Linked evidence projects:"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {linkedProjects.map((p) => (
                      <a
                        key={p.id}
                        href={`#project-${p.slug}`}
                        className="min-h-[36px] inline-flex items-center px-3 py-1 rounded border text-xs font-medium underline-offset-4 hover:underline"
                        style={{
                          borderColor: "var(--border-control)",
                          color: "var(--brand-primary)",
                          backgroundColor: "var(--bg-surface)",
                        }}
                      >
                        {locale === "vi" ? p.titleVi : p.titleEn}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
