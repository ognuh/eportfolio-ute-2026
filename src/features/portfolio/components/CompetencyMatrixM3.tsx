"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useAppContext } from "@/components/AppProviders";
import { VerificationBadge } from "@/components/VerificationBadge";
import { ShieldSealIcon } from "@/components/Icons";
import {
  DIGITAL_DOMAINS,
  type AchievementRecord,
  type ActivityRecord,
  type Locale,
  type ProjectRecord,
  type SkillRecord,
  type VerificationRecord,
} from "@/types/portfolio";
import { buildDomainEvidenceMap } from "../utils/evidence-trace";
import { CompetencyRadarChart } from "./CompetencyRadarChart";

interface CompetencyMatrixM3Props {
  skills: SkillRecord[];
  projects: ProjectRecord[];
  achievements: AchievementRecord[];
  activities: ActivityRecord[];
  verifications: VerificationRecord[];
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

export function CompetencyMatrixM3({
  skills,
  projects,
  achievements,
  activities,
  verifications,
  locale,
}: CompetencyMatrixM3Props) {
  const { theme } = useAppContext();
  const [selectedDomain, setSelectedDomain] = useState<number>(4);
  const [chartMode, setChartMode] = useState<"radar" | "bars">("radar");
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
    if (e.key === "ArrowRight" || e.key === "ArrowDown") nextIdx = (idx + 1) % count;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") nextIdx = (idx - 1 + count) % count;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = count - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      setSelectedDomain(DIGITAL_DOMAINS[nextIdx].code);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const evidenceMap = useMemo(
    () =>
      buildDomainEvidenceMap({
        skills,
        projects,
        achievements,
        activities,
        verifications,
      }),
    [skills, projects, achievements, activities, verifications]
  );

  const chartData = useMemo(
    () =>
      DIGITAL_DOMAINS.map((d) => ({
        domainCode: d.code,
        label:
          locale === "vi"
            ? COMPACT_RADAR_LABELS_VI[d.code] || d.shortLabelVi
            : COMPACT_RADAR_LABELS_EN[d.code] || d.shortLabelEn,
        fullTitle: locale === "vi" ? d.titleVi : d.titleEn,
        score: evidenceMap[d.code]?.score || 0,
        maxScale: 8,
      })),
    [evidenceMap, locale]
  );

  const rankedDomains = useMemo(
    () =>
      [...chartData].sort((a, b) => b.score - a.score || a.domainCode - b.domainCode),
    [chartData]
  );

  const activeDomainMeta =
    DIGITAL_DOMAINS.find((d) => d.code === selectedDomain) || DIGITAL_DOMAINS[0];
  const activeEvidence = evidenceMap[selectedDomain];
  const activeSkills = activeEvidence?.skills || [];
  const linkedProjects = activeEvidence?.projects || [];
  const linkedAchievements = activeEvidence?.achievements || [];
  const linkedActivities = activeEvidence?.activities || [];
  const linkedVerifications = activeEvidence?.verifications || [];

  const highestDomain = useMemo(
    () => chartData.reduce((best, cur) => (cur.score > best.score ? cur : best), chartData[0]),
    [chartData]
  );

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
              ? "Khung 6 miền năng lực số & Ma trận truy vết minh chứng"
              : "Six digital competency domains & Evidence traceability"}
          </h2>
        </div>
        <span
          className="text-xs font-medium tabular-nums shrink-0 whitespace-nowrap"
          style={{ color: "var(--ink-muted)" }}
        >
          {locale === "vi" ? "Thông tư 02/2025 | Thang 8 bậc" : "Circular 02/2025 | 8-level scale"}
        </span>
      </div>

      {skills.length === 0 ? (
        <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
          {locale === "vi"
            ? "Chưa có dữ liệu kỹ năng nào. Đăng nhập trang Quản trị (/admin) để thêm kỹ năng theo 6 miền năng lực số."
            : "No skills recorded yet. Sign in to Admin (/admin) to add skills mapped to the 6 domains."}
        </div>
      ) : (
        <div className="pt-1">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-8 items-start">
            {/* Left: Interactive Pure-SVG Radar / Ranked Horizontal Bars */}
            <div
              className="isolated-widget xl:col-span-5 rounded-2xl border p-4 sm:p-5 space-y-3.5"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-hairline)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold" style={{ color: "var(--ink-primary)" }}>
                  {locale === "vi" ? "Phân bố năng lực số" : "Competency distribution"}
                </span>
                <div
                  role="group"
                  aria-label={locale === "vi" ? "Kiểu biểu đồ năng lực" : "Chart view mode"}
                  className="inline-flex items-center gap-0.5 p-0.5 rounded-md border"
                  style={{
                    backgroundColor: "var(--bg-canvas)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  {(
                    [
                      { id: "radar", label: "Radar" },
                      { id: "bars", label: locale === "vi" ? "Thanh ngang" : "Bars" },
                    ] as const
                  ).map((mode) => {
                    const active = chartMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setChartMode(mode.id)}
                        className="px-2 py-1 rounded text-[11px] font-semibold transition-colors"
                        style={{
                          backgroundColor: active ? "var(--bg-seal)" : "transparent",
                          color: active ? "var(--accent-seal)" : "var(--ink-muted)",
                        }}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {chartMode === "radar" ? (
                <div
                  className="w-full max-w-[340px] mx-auto aspect-[340/246]"
                  aria-label="Biểu đồ Radar 6 miền năng lực số"
                >
                  <CompetencyRadarChart
                    chartData={chartData}
                    selectedDomain={selectedDomain}
                    onSelectDomain={setSelectedDomain}
                    isDark={theme === "dark"}
                    reducedMotion={reducedMotion}
                    locale={locale}
                  />
                </div>
              ) : (
                <div className="space-y-2 py-1" aria-label="Biểu đồ thanh ngang 6 miền năng lực số">
                  {rankedDomains.map((item) => {
                    const active = item.domainCode === selectedDomain;
                    return (
                      <button
                        key={item.domainCode}
                        type="button"
                        onClick={() => setSelectedDomain(item.domainCode)}
                        className="w-full text-left rounded-md border px-2.5 py-2 space-y-1.5 transition-colors"
                        style={{
                          backgroundColor: active ? "var(--bg-seal)" : "var(--bg-canvas)",
                          borderColor: active ? "var(--accent-seal)" : "var(--border-hairline)",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span
                            className="font-semibold truncate"
                            style={{ color: active ? "var(--accent-seal)" : "var(--ink-primary)" }}
                          >
                            {item.domainCode}. {item.label}
                          </span>
                          <span
                            className="font-mono-tech font-bold shrink-0"
                            style={{ color: active ? "var(--accent-seal)" : "var(--ink-secondary)" }}
                          >
                            {item.score}/8
                          </span>
                        </div>
                        <div className="grid grid-cols-8 gap-1">
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((step) => (
                            <span
                              key={step}
                              className="h-1.5 rounded-[2px]"
                              style={{
                                backgroundColor:
                                  step <= item.score
                                    ? "var(--accent-seal)"
                                    : "var(--bg-subtle)",
                              }}
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              <div
                className="pt-2.5 border-t flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] tabular-nums"
                style={{ borderColor: "var(--border-hairline)", color: "var(--ink-muted)" }}
              >
                <span className="whitespace-nowrap">
                  <strong className="font-mono-tech" style={{ color: "var(--ink-primary)" }}>
                    1-2
                  </strong>{" "}
                  {locale === "vi" ? "Cơ bản" : "Basic"}
                </span>
                <span className="whitespace-nowrap">
                  <strong className="font-mono-tech" style={{ color: "var(--ink-primary)" }}>
                    3-4
                  </strong>{" "}
                  {locale === "vi" ? "Trung cấp" : "Inter."}
                </span>
                <span className="whitespace-nowrap">
                  <strong className="font-mono-tech" style={{ color: "var(--ink-primary)" }}>
                    5-6
                  </strong>{" "}
                  {locale === "vi" ? "Nâng cao" : "Adv."}
                </span>
                <span className="whitespace-nowrap">
                  <strong className="font-mono-tech" style={{ color: "var(--ink-primary)" }}>
                    7-8
                  </strong>{" "}
                  {locale === "vi" ? "Chuyên sâu" : "Spec."}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div
                  className="rounded-md border px-3 py-2 space-y-0.5"
                  style={{
                    backgroundColor: "var(--bg-canvas)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  <p className="label-eyebrow text-[11px] truncate" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? "Nổi bật nhất" : "Peak domain"}
                  </p>
                  <p className="text-xs font-semibold truncate" style={{ color: "var(--accent-seal)" }}>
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
                  <p className="label-eyebrow text-[11px]" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? "Nâng cao (>= 6)" : "Advanced (>= 6)"}
                  </p>
                  <p className="tabular-nums text-xs font-semibold" style={{ color: "var(--ink-primary)" }}>
                    <span className="font-mono-tech">{advancedDomainCount}/6</span>{" "}
                    {locale === "vi" ? "miền NLS" : "domains"}
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Domain Selector Tabs, Skills & Interactive Evidence Traceability Matrix */}
            <div className="xl:col-span-7 space-y-5">
              <div
                role="tablist"
                aria-label={locale === "vi" ? "Chọn miền năng lực số" : "Select digital domain"}
                className="grid grid-cols-2 sm:grid-cols-3 gap-2"
              >
                {DIGITAL_DOMAINS.map((d, idx) => {
                  const active = selectedDomain === d.code;
                  const ev = evidenceMap[d.code];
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
                        active
                          ? ""
                          : "hover:border-[var(--border-control)] hover:bg-[var(--bg-surface)]"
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
                        {ev?.score || 0}/8
                      </span>
                    </button>
                  );
                })}
              </div>

              <div key={selectedDomain} role="tabpanel" className="tab-panel-enter space-y-4 pt-1">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                      {locale === "vi"
                        ? `Miền ${activeDomainMeta.code}: ${activeDomainMeta.titleVi}`
                        : `Domain ${activeDomainMeta.code}: ${activeDomainMeta.titleEn}`}
                    </h3>
                    <span
                      className="font-mono-tech text-[11px] font-semibold px-2 py-0.5 rounded border"
                      style={{
                        backgroundColor: "var(--bg-surface)",
                        borderColor: "var(--border-hairline)",
                        color: "var(--accent-seal)",
                      }}
                    >
                      {activeEvidence?.totalEvidenceCount || 0}{" "}
                      {locale === "vi" ? "minh chứng hậu thuẫn" : "linked proofs"}
                    </span>
                  </div>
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
                          <span
                            className="tabular-nums text-xs font-semibold shrink-0"
                            style={{ color: "var(--accent-seal)" }}
                          >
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
                                  animationDelay: filled ? `${(step - 1) * 26}ms` : undefined,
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

                {/* Interactive Evidence Traceability Ledger (M3 <-> M4 / M5 / M6 / Ed25519) */}
                <div
                  className="rounded-lg border p-4 space-y-3"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="label-eyebrow text-[10px]" style={{ color: "var(--ink-muted)" }}>
                      {locale === "vi"
                        ? "Ma trận truy vết bằng chứng (M4 Dự án / M5 Chứng chỉ / M6 Hoạt động)"
                        : "Evidence Traceability Matrix (M4 Projects / M5 Certs / M6 Activities)"}
                    </span>
                    <div className="flex items-center gap-2.5">
                      {linkedProjects.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            window.dispatchEvent(
                              new CustomEvent("ep:m4-filter", {
                                detail: { domainCode: selectedDomain },
                              })
                            );
                          }}
                          className="text-[11px] font-semibold hover:underline underline-offset-4"
                          style={{ color: "var(--accent-seal)" }}
                        >
                          {locale === "vi"
                            ? "Soi dự án miền này ->"
                            : "Filter M4 projects ->"}
                        </button>
                      )}
                      <span className="font-mono-tech text-[10px] font-semibold" style={{ color: "var(--accent-seal)" }}>
                        {activeEvidence?.verifiedCount || 0}/{linkedVerifications.length} Ed25519
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    {linkedProjects.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-md border px-3 py-2 flex flex-wrap items-center justify-between gap-2"
                        style={{
                          backgroundColor: "var(--bg-canvas)",
                          borderColor: "var(--border-hairline)",
                        }}
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <span className="font-mono-tech text-[10px] font-bold" style={{ color: "var(--accent-seal)" }}>
                            M4
                          </span>
                          <a
                            href={`#project-${p.slug}`}
                            onClick={(e) => {
                              e.preventDefault();
                              window.history.replaceState(null, "", `#project-${p.slug}`);
                              window.dispatchEvent(
                                new CustomEvent("ep:m4-filter", {
                                  detail: { targetSlug: p.slug },
                                })
                              );
                            }}
                            className="font-semibold hover:underline underline-offset-4 truncate"
                            style={{ color: "var(--ink-primary)" }}
                          >
                            {locale === "vi" ? p.titleVi : p.titleEn}
                          </a>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <VerificationBadge status={p.verifyStatus} locale={locale} />
                          {p.verifyCode && (
                            <Link
                              href={`/verify/${encodeURIComponent(p.verifyCode)}`}
                              className="font-mono-tech text-[11px] font-semibold hover:underline underline-offset-4"
                              style={{ color: "var(--accent-seal)" }}
                            >
                              {p.verifyCode}
                            </Link>
                          )}
                        </div>
                      </div>
                    ))}

                    {linkedAchievements.map((a) => (
                      <div
                        key={a.id}
                        className="rounded-md border px-3 py-2 flex flex-wrap items-center justify-between gap-2"
                        style={{
                          backgroundColor: "var(--bg-canvas)",
                          borderColor: "var(--border-hairline)",
                        }}
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <span className="font-mono-tech text-[10px] font-bold" style={{ color: "var(--accent-seal)" }}>
                            M5
                          </span>
                          <a
                            href="#m5-chung-chi"
                            className="font-semibold hover:underline underline-offset-4 truncate"
                            style={{ color: "var(--ink-primary)" }}
                          >
                            {locale === "vi" ? a.titleVi : a.titleEn}
                          </a>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <VerificationBadge status={a.verifyStatus} locale={locale} />
                          {a.verifyCode && (
                            <Link
                              href={`/verify/${encodeURIComponent(a.verifyCode)}`}
                              className="font-mono-tech text-[11px] font-semibold hover:underline underline-offset-4"
                              style={{ color: "var(--accent-seal)" }}
                            >
                              {a.verifyCode}
                            </Link>
                          )}
                        </div>
                      </div>
                    ))}

                    {linkedActivities.map((act) => (
                      <div
                        key={act.id}
                        className="rounded-md border px-3 py-2 flex flex-wrap items-center justify-between gap-2"
                        style={{
                          backgroundColor: "var(--bg-canvas)",
                          borderColor: "var(--border-hairline)",
                        }}
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <span className="font-mono-tech text-[10px] font-bold" style={{ color: "var(--ink-muted)" }}>
                            M6
                          </span>
                          <a
                            href="#m6-hoat-dong"
                            className="font-semibold hover:underline underline-offset-4 truncate"
                            style={{ color: "var(--ink-primary)" }}
                          >
                            {locale === "vi" ? act.titleVi : act.titleEn}
                          </a>
                        </div>
                        {act.verifyCode && (
                          <Link
                            href={`/verify/${encodeURIComponent(act.verifyCode)}`}
                            className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-semibold hover:underline underline-offset-4 shrink-0"
                            style={{ color: "var(--accent-seal)" }}
                          >
                            <ShieldSealIcon className="w-3 h-3" />
                            <span>{act.verifyCode}</span>
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
