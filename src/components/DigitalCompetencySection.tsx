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
      className="scroll-mt-24 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b" style={{ borderColor: "var(--border-hairline)" }}>
        <div className="flex items-baseline gap-3">
          <span className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
            01 / M3
          </span>
          <h2 id="m3-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
            {locale === "vi"
              ? "Năng lực số 6 miền (TT 02/2025)"
              : "Six Digital Competency Domains"}
          </h2>
        </div>
        <span className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
          {locale === "vi" ? "Thang đánh giá 1-8" : "8-Level Scale"}
        </span>
      </div>

      {skills.length === 0 ? (
        <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
          {locale === "vi"
            ? "Chưa có dữ liệu kỹ năng nào. Đăng nhập trang Quản trị (/admin) để thêm kỹ năng theo 6 miền năng lực số."
            : "No skills recorded yet. Sign in to Admin (/admin) to add skills mapped to the 6 domains."}
        </div>
      ) : (
        <div className="showcase-band p-5 sm:p-7 space-y-6">
          {/* Top split: Radar (5 cols) + Interactive 6-domain selector (7 cols) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 space-y-3">
              <div className="w-full h-[250px] sm:h-[265px]" aria-label="Biểu đồ Radar 6 miền năng lực số">
                <ResponsiveContainer width="100%" height="100%" debounce={40}>
                  <RadarChart
                    cx="50%"
                    cy="50%"
                    outerRadius="62%"
                    margin={{ top: 8, right: 32, bottom: 8, left: 32 }}
                    data={chartData}
                  >
                    <PolarGrid stroke="#253142" strokeDasharray="3 3" />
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
                      stroke="#34d399"
                      fill="#34d399"
                      fillOpacity={0.2}
                      strokeWidth={2.2}
                      isAnimationActive={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0d1117",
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
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
                <span><strong className="font-mono-tech text-slate-200">1-2</strong> {locale === "vi" ? "Cơ bản" : "Foundation"}</span>
                <span><strong className="font-mono-tech text-slate-200">3-4</strong> {locale === "vi" ? "Trung cấp" : "Interm."}</span>
                <span><strong className="font-mono-tech text-slate-200">5-6</strong> {locale === "vi" ? "Nâng cao" : "Adv."}</span>
                <span><strong className="font-mono-tech text-slate-200">7-8</strong> {locale === "vi" ? "Chuyên sâu" : "Expert"}</span>
              </div>
            </div>

            <div className="md:col-span-7 space-y-4">
              <div
                role="tablist"
                aria-label={locale === "vi" ? "Chọn miền năng lực số" : "Select digital domain"}
                className="grid grid-cols-2 gap-2"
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
                        backgroundColor: active ? "#122c28" : "#131922",
                        color: active ? "#f3f5f7" : "#c6cdd5",
                        borderColor: active ? "#34d399" : "#252f3f",
                      }}
                    >
                      <span className="text-xs font-medium truncate">
                        {d.code}.{" "}
                        {locale === "vi"
                          ? COMPACT_RADAR_LABELS_VI[d.code]
                          : COMPACT_RADAR_LABELS_EN[d.code]}
                      </span>
                      <span
                        className="font-mono-tech text-[11px] font-semibold shrink-0"
                        style={{ color: active ? "#34d399" : "#8e99a6" }}
                      >
                        {dScore}/8
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2 pt-1">
                <h3 className="text-base font-semibold text-slate-100">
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
                      <span className="text-emerald-400" aria-hidden="true">/</span>
                      <span>{comp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Full-width Skill Evidence Drawer */}
          <div
            role="tabpanel"
            className="pt-5 border-t border-slate-800 space-y-3"
          >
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
                  className="p-4 rounded-xl border border-slate-800 bg-[#0a0d12] space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-100">
                      {sk.name}
                    </span>
                    <span className="font-mono-tech text-xs font-semibold text-emerald-400">
                      {sk.levelLabel} ({sk.proficiency}/8)
                    </span>
                  </div>
                  <div
                    className="w-full h-1.5 rounded-full overflow-hidden bg-slate-800"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full rounded-full bg-emerald-400"
                      style={{ width: `${(sk.proficiency / 8) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">
                    {sk.evidenceNote}
                  </p>
                </div>
              ))
            )}

            {linkedProjects.length > 0 && (
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400">
                  {locale === "vi" ? "Minh chứng liên kết:" : "Linked work:"}
                </span>
                {linkedProjects.map((p) => (
                  <a
                    key={p.id}
                    href={`#project-${p.slug}`}
                    className="min-h-[36px] inline-flex items-center px-3 py-1 rounded-md border border-slate-700 bg-slate-900 text-xs font-medium text-emerald-300 hover:border-emerald-400 transition-colors"
                  >
                    {locale === "vi" ? p.titleVi : p.titleEn}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
