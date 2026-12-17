"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useAppContext } from "@/components/AppProviders";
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
  5: "Giải quyết",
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
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const count = DIGITAL_DOMAINS.length;
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIdx = (idx + 1) % count;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIdx = (idx - 1 + count) % count;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = count - 1;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      const targetDomain = DIGITAL_DOMAINS[nextIdx];
      setSelectedDomain(targetDomain.code);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const isDark = theme === "dark";
  const gridStroke = isDark ? "#25252c" : "#e4e7ec";
  const tickColor = isDark ? "#c9ced6" : "#333b48";
  const radarColor = isDark ? "#60a5fa" : "#0f4c81";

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
  const activeDomainScore =
    chartData.find((c) => c.domainCode === selectedDomain)?.score || 0;
  const activeSkills = skills.filter((s) => s.domainCode === selectedDomain);
  const linkedProjects = projects.filter((p) =>
    p.domainCodes.includes(selectedDomain)
  );

  const highestDomain = useMemo(() => {
    return chartData.reduce(
      (best, cur) => (cur.score > best.score ? cur : best),
      chartData[0]
    );
  }, [chartData]);

  const advancedDomainCount = useMemo(
    () => chartData.filter((d) => d.score >= 6).length,
    [chartData]
  );

  return (
    <section
      id="m3-nang-luc"
      aria-labelledby="m3-heading"
      className="scroll-mt-24 scroll-reveal space-y-5"
    >
      <div
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="space-y-1">
          <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
            <span className="font-mono-tech">M3</span> /{" "}
            {locale === "vi" ? "Kỹ năng và năng lực số" : "Skills and digital competency"}
          </p>
          <h2 id="m3-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
            {locale === "vi"
              ? "Khung 6 miền năng lực số (Thông tư 02/2025/TT-BGDĐT)"
              : "Six digital competency domains (Circular 02/2025)"}
          </h2>
        </div>
        <span
          className="text-xs font-medium tabular-nums shrink-0 whitespace-nowrap"
          style={{ color: "var(--ink-muted)" }}
        >
          {locale === "vi" ? "Thang 8 bậc" : "8-level scale"}
        </span>
      </div>

      {skills.length === 0 ? (
        <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
          {locale === "vi"
            ? "Chưa có dữ liệu kỹ năng nào. Đăng nhập trang Quản trị (/admin) để thêm kỹ năng theo 6 miền năng lực số."
            : "No skills recorded yet. Sign in to Admin (/admin) to add skills mapped to the 6 domains."}
        </div>
      ) : (
        <div className="pt-2">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 xl:gap-8 items-start">
            {/* Left: Unified Theme-Aware Radar Chart */}
            <div
              className="isolated-widget xl:col-span-5 rounded-lg border p-5 space-y-4"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                  {locale === "vi" ? "Biểu đồ phân bố năng lực" : "Competency profile"}
                </span>
                <span
                  className="tabular-nums font-semibold"
                  style={{ color: "var(--accent-seal)" }}
                >
                  {locale === "vi" ? `Miền ${selectedDomain}` : `D${selectedDomain}`}:{" "}
                  <span className="font-mono-tech">{activeDomainScore}/8</span>
                </span>
              </div>

              <div className="w-full h-[240px] sm:h-[250px]" aria-label="Biểu đồ Radar 6 miền năng lực số">
                <ResponsiveContainer width="100%" height="100%" debounce={40}>
                  <RadarChart
                    cx="50%"
                    cy="50%"
                    outerRadius="58%"
                    margin={{ top: 10, right: 48, bottom: 10, left: 48 }}
                    data={chartData}
                  >
                    <PolarGrid stroke={gridStroke} strokeDasharray="3 3" />
                    <PolarAngleAxis
                      dataKey="label"
                      tick={{ fill: tickColor, fontSize: 11.5, fontWeight: 500 }}
                    />
                    <PolarRadiusAxis
                      domain={[0, 8]}
                      tick={false}
                      axisLine={false}
                    />
                    <Radar
                      name={locale === "vi" ? "Bậc năng lực" : "Level"}
                      dataKey="score"
                      stroke={radarColor}
                      fill={radarColor}
                      fillOpacity={isDark ? 0.22 : 0.16}
                      strokeWidth={2.2}
                      isAnimationActive={!reducedMotion}
                      animationDuration={420}
                      animationEasing="ease-out"
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? "#16161a" : "#fcfcfb",
                        borderColor: isDark ? "#25252c" : "#e4e7ec",
                        borderRadius: "8px",
                        color: isDark ? "#f4f4f6" : "#0e1116",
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
                style={{ borderColor: "var(--border-hairline)", color: "var(--ink-muted)" }}
              >
                <div>
                  <strong className="font-mono-tech" style={{ color: "var(--ink-primary)" }}>1-2</strong>{" "}
                  {locale === "vi" ? "Cơ bản" : "Foundation"}
                </div>
                <div>
                  <strong className="font-mono-tech" style={{ color: "var(--ink-primary)" }}>3-4</strong>{" "}
                  {locale === "vi" ? "Trung cấp" : "Intermediate"}
                </div>
                <div>
                  <strong className="font-mono-tech" style={{ color: "var(--ink-primary)" }}>5-6</strong>{" "}
                  {locale === "vi" ? "Nâng cao" : "Advanced"}
                </div>
                <div>
                  <strong className="font-mono-tech" style={{ color: "var(--ink-primary)" }}>7-8</strong>{" "}
                  {locale === "vi" ? "Chuyên sâu" : "Specialized"}
                </div>
              </div>

              <div
                className="grid grid-cols-2 gap-2.5 pt-3 border-t"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <div
                  className="rounded-md border px-3 py-2 space-y-0.5"
                  style={{
                    backgroundColor: "var(--bg-canvas)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  <p
                    className="label-eyebrow text-[10px] truncate"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    {locale === "vi" ? "Nổi bật nhất" : "Peak domain"}
                  </p>
                  <p
                    className="text-xs font-semibold truncate"
                    style={{ color: "var(--accent-seal)" }}
                  >
                    {highestDomain?.label}: {highestDomain?.score}/8
                  </p>
                </div>
                <div
                  className="rounded-md border px-3 py-2 space-y-0.5"
                  style={{
                    backgroundColor: "var(--bg-canvas)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  <p
                    className="label-eyebrow text-[10px]"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    {locale === "vi" ? "Nâng cao (>= 6)" : "Advanced (>= 6)"}
                  </p>
                  <p
                    className="tabular-nums text-xs font-semibold"
                    style={{ color: "var(--ink-primary)" }}
                  >
                    <span className="font-mono-tech">{advancedDomainCount}/6</span>{" "}
                    {locale === "vi" ? "miền NLS" : "domains"}
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Domain Selector Tabs & Skill Evidence */}
            <div className="xl:col-span-7 space-y-5">
              <div
                role="tablist"
                aria-label={locale === "vi" ? "Chọn miền năng lực số" : "Select digital domain"}
                className="grid grid-cols-2 sm:grid-cols-3 gap-2"
              >
                {DIGITAL_DOMAINS.map((d, idx) => {
                  const active = selectedDomain === d.code;
                  const dScore =
                    chartData.find((c) => c.domainCode === d.code)?.score || 0;
                  return (
                    <button
                      key={d.code}
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      tabIndex={active ? 0 : -1}
                      onClick={() => setSelectedDomain(d.code)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      className={`min-h-[44px] px-2.5 sm:px-3 py-2 rounded-lg border text-left transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-center justify-between gap-1.5 sm:gap-2 active:scale-[0.985] ${
                        active ? "" : "hover:border-[var(--border-control)] hover:bg-[var(--bg-surface)]"
                      }`}
                      style={{
                        backgroundColor: active ? "var(--bg-seal)" : "var(--bg-canvas)",
                        color: active ? "var(--ink-primary)" : "var(--ink-secondary)",
                        borderColor: active ? "var(--accent-seal)" : "var(--border-hairline)",
                      }}
                    >
                      <span className="text-[11px] sm:text-xs font-semibold leading-snug">
                        {d.code}.{" "}
                        {locale === "vi"
                          ? COMPACT_RADAR_LABELS_VI[d.code]
                          : COMPACT_RADAR_LABELS_EN[d.code]}
                      </span>
                      <span
                        className="font-mono-tech tabular-nums text-[11px] font-semibold shrink-0"
                        style={{ color: active ? "var(--accent-seal)" : "var(--ink-muted)" }}
                      >
                        {dScore}/8
                      </span>
                    </button>
                  );
                })}
              </div>

              <div key={selectedDomain} role="tabpanel" className="tab-panel-enter space-y-4 pt-1">
                <div className="space-y-1.5">
                  <h3 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                    {locale === "vi"
                      ? `Miền ${activeDomainMeta.code}: ${activeDomainMeta.titleVi}`
                      : `Domain ${activeDomainMeta.code}: ${activeDomainMeta.titleEn}`}
                  </h3>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    {(locale === "vi"
                      ? activeDomainMeta.componentsVi
                      : activeDomainMeta.componentsEn
                    ).join("; ")}
                  </p>
                </div>

                <div className="divide-y border-t" style={{ borderColor: "var(--border-hairline)" }}>
                  {activeSkills.length === 0 ? (
                    <p className="py-4 text-sm" style={{ color: "var(--ink-muted)" }}>
                      {locale === "vi"
                        ? "Chưa có kỹ năng nào được gán cho miền này."
                        : "No skills assigned to this domain yet."}
                    </p>
                  ) : (
                    activeSkills.map((sk) => (
                      <div
                        key={sk.id}
                        className="py-4 space-y-2.5"
                        style={{ borderColor: "var(--border-hairline)" }}
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold" style={{ color: "var(--ink-primary)" }}>
                            {sk.name}
                          </span>
                          <span className="tabular-nums text-xs font-semibold shrink-0" style={{ color: "var(--accent-seal)" }}>
                            {sk.levelLabel}{" "}
                            <span className="font-mono-tech">({sk.proficiency}/8)</span>
                          </span>
                        </div>
                        <div
                          className="grid grid-cols-8 gap-1"
                          role="img"
                          aria-label={`${sk.proficiency} / 8`}
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((step) => {
                            const filled = step <= sk.proficiency;
                            return (
                              <span
                                key={step}
                                className={`h-1.5 rounded-[2px] transition-colors duration-200 ${
                                  filled ? "bar-step-enter" : ""
                                }`}
                                style={{
                                  animationDelay: filled
                                    ? `${(step - 1) * 26}ms`
                                    : undefined,
                                  backgroundColor: filled
                                    ? "var(--accent-seal)"
                                    : "var(--bg-subtle)",
                                }}
                              />
                            );
                          })}
                        </div>
                        <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                          {sk.evidenceNote}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                {linkedProjects.length > 0 && (
                  <div
                    className="pt-3 border-t space-y-1.5"
                    style={{ borderColor: "var(--border-hairline)" }}
                  >
                    <span className="block label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                      {locale === "vi" ? "Minh chứng từ dự án" : "Linked projects"}
                    </span>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                      {linkedProjects.map((p) => (
                        <a
                          key={p.id}
                          href={`#project-${p.slug}`}
                          className="min-h-[36px] inline-flex items-center text-xs font-semibold hover:underline underline-offset-4"
                          style={{ color: "var(--accent-seal)" }}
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
        </div>
      )}
    </section>
  );
}
