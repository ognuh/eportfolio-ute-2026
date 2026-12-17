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

  return (
    <section
      id="m3-nang-luc"
      aria-labelledby="m3-heading"
      className="showcase-band scroll-mt-16 py-16 sm:py-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono-tech text-xs font-medium text-teal-300">
              M3 / {locale === "vi" ? "Kỹ năng và năng lực số" : "Skills and digital competency"}
            </p>
            <h2 id="m3-heading" className="heading-section text-slate-50">
              {locale === "vi"
                ? "Khung 6 miền năng lực số (Thông tư 02/2025/TT-BGDĐT)"
                : "Six digital competency domains (Circular 02/2025)"}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 max-w-sm">
            {locale === "vi"
              ? "Tự đánh giá theo thang 8 bậc. Chọn từng miền để đối chiếu kỹ năng và dự án minh chứng."
              : "Self-assessed on an 8-level scale. Select any domain to inspect linked skills and evidence."}
          </p>
        </div>

        {skills.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-sm text-slate-300">
            {locale === "vi"
              ? "Chưa có dữ liệu kỹ năng nào. Đăng nhập trang Quản trị (/admin) để thêm kỹ năng theo 6 miền năng lực số."
              : "No skills recorded yet. Sign in to Admin (/admin) to add skills mapped to the 6 domains."}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left: Clean Obsidian Radar Chart */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/50 p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-200">
                  {locale === "vi" ? "Phân bố năng lực (Thang 1-8)" : "Proficiency profile (1-8)"}
                </span>
                <span className="font-mono-tech text-slate-400">
                  TT 02/2025
                </span>
              </div>

              <div className="w-full h-[270px] sm:h-[300px]" aria-label="Biểu đồ Radar 6 miền năng lực số">
                <ResponsiveContainer width="100%" height="100%" debounce={40}>
                  <RadarChart
                    cx="50%"
                    cy="50%"
                    outerRadius="64%"
                    margin={{ top: 10, right: 30, bottom: 10, left: 30 }}
                    data={chartData}
                  >
                    <PolarGrid stroke="#25344d" strokeDasharray="3 3" />
                    <PolarAngleAxis
                      dataKey="label"
                      tick={{ fill: "#cbd5e1", fontSize: 11, fontWeight: 500 }}
                    />
                    <PolarRadiusAxis
                      domain={[0, 8]}
                      tick={false}
                      axisLine={false}
                    />
                    <Radar
                      name={locale === "vi" ? "Bậc năng lực" : "Level"}
                      dataKey="score"
                      stroke="#2dd4bf"
                      fill="#2dd4bf"
                      fillOpacity={0.22}
                      strokeWidth={2.2}
                      isAnimationActive={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        borderColor: "#334155",
                        borderRadius: "8px",
                        color: "#f8fafc",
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

              <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-4 border-t border-slate-800 text-xs text-slate-400">
                <div>
                  <span className="font-mono-tech text-slate-200">1-2</span>{" "}
                  {locale === "vi" ? "Cơ bản" : "Foundation"}
                </div>
                <div>
                  <span className="font-mono-tech text-slate-200">3-4</span>{" "}
                  {locale === "vi" ? "Trung cấp" : "Intermediate"}
                </div>
                <div>
                  <span className="font-mono-tech text-slate-200">5-6</span>{" "}
                  {locale === "vi" ? "Nâng cao" : "Advanced"}
                </div>
                <div>
                  <span className="font-mono-tech text-slate-200">7-8</span>{" "}
                  {locale === "vi" ? "Chuyên sâu" : "Specialized"}
                </div>
              </div>
            </div>

            {/* Right: Interactive Domain Selector & Detail */}
            <div className="lg:col-span-7 space-y-6">
              <div
                role="tablist"
                aria-label={locale === "vi" ? "Chọn miền năng lực số" : "Select digital domain"}
                className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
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
                      className="min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-2"
                      style={{
                        backgroundColor: active ? "#132a36" : "rgba(15, 23, 42, 0.55)",
                        color: active ? "#f8fafc" : "#cbd5e1",
                        borderColor: active ? "#2dd4bf" : "#1e293b",
                      }}
                    >
                      <span className="text-xs font-semibold truncate">
                        {d.code}.{" "}
                        {locale === "vi"
                          ? COMPACT_RADAR_LABELS_VI[d.code]
                          : COMPACT_RADAR_LABELS_EN[d.code]}
                      </span>
                      <span
                        className="font-mono-tech text-[11px] font-semibold shrink-0"
                        style={{ color: active ? "#2dd4bf" : "#94a3b8" }}
                      >
                        {dScore}/8
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                role="tabpanel"
                className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 sm:p-6 space-y-5"
              >
                <div className="space-y-2">
                  <h3 className="heading-sub text-slate-50">
                    {locale === "vi"
                      ? `Miền ${activeDomainMeta.code}: ${activeDomainMeta.titleVi}`
                      : `Domain ${activeDomainMeta.code}: ${activeDomainMeta.titleEn}`}
                  </h3>
                  <ul className="space-y-1 text-xs text-slate-400">
                    {(locale === "vi"
                      ? activeDomainMeta.componentsVi
                      : activeDomainMeta.componentsEn
                    ).map((comp) => (
                      <li key={comp} className="flex items-start gap-2">
                        <span className="text-teal-300" aria-hidden="true">
                          /
                        </span>
                        <span>{comp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Skills list */}
                <div className="space-y-3">
                  {activeSkills.length === 0 ? (
                    <p className="text-sm text-slate-400">
                      {locale === "vi"
                        ? "Chưa có kỹ năng nào được gán cho miền này."
                        : "No skills assigned to this domain yet."}
                    </p>
                  ) : (
                    activeSkills.map((sk) => (
                      <div
                        key={sk.id}
                        className="p-4 rounded-xl border border-slate-800/90 bg-slate-950/60 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-100">
                            {sk.name}
                          </span>
                          <span className="font-mono-tech text-xs font-semibold text-teal-300">
                            {sk.levelLabel} ({sk.proficiency}/8)
                          </span>
                        </div>
                        <div
                          className="w-full h-1.5 rounded-full overflow-hidden bg-slate-800"
                          aria-hidden="true"
                        >
                          <div
                            className="h-full rounded-full bg-teal-400"
                            style={{ width: `${(sk.proficiency / 8) * 100}%` }}
                          />
                        </div>
                        <p className="text-xs leading-relaxed text-slate-300">
                          {sk.evidenceNote}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                {linkedProjects.length > 0 && (
                  <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center gap-2">
                    <span className="text-xs text-slate-400">
                      {locale === "vi" ? "Dự án minh chứng:" : "Linked evidence:"}
                    </span>
                    {linkedProjects.map((p) => (
                      <a
                        key={p.id}
                        href={`#project-${p.slug}`}
                        className="min-h-[36px] inline-flex items-center px-3 py-1 rounded-lg border border-slate-700 bg-slate-900 text-xs font-medium text-teal-300 hover:border-teal-400 transition-colors"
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
      </div>
    </section>
  );
}
