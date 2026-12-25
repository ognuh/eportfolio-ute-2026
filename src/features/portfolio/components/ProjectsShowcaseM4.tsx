"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Locale, PostRecord, ProjectRecord, VerificationRecord } from "@/types/portfolio";
import { VerificationBadge } from "@/components/VerificationBadge";
import { ProjectArchitectureVisual } from "@/components/ProjectArchitectureVisual";
import { ProjectPreviewImage } from "@/components/ProjectPreviewImage";
import { DocumentIcon, ExternalLinkIcon, QrCodeIcon, ShieldSealIcon } from "@/components/Icons";
import { SpotlightCard } from "@/components/SpotlightCard";
import { DualModeSpecimenPreview } from "./DualModeSpecimenPreview";
import type { QrDialogState } from "../types";

const CASE_STUDY_SLUG_BY_PROJECT: Record<string, string> = {
  "eportfolio-verifiable-identity": "vi-sao-dung-did-web-va-ed25519-cho-eportfolio",
};

type DomainFilterKey = "all" | "d1" | "d2" | "d3" | "d4" | "d5" | "d6";
type DetailTabKey = "result" | "problem" | "role";

interface ProjectsShowcaseM4Props {
  projects: ProjectRecord[];
  posts?: PostRecord[];
  verificationMap: Map<string, VerificationRecord>;
  domainName: string;
  keyFragment: string;
  locale: Locale;
  onOpenQr: (state: QrDialogState) => void;
}

function projectMatchesFilter(project: ProjectRecord, filter: DomainFilterKey): boolean {
  if (filter === "all") return true;
  const code = Number(filter.replace("d", ""));
  return project.domainCodes.includes(code);
}

export function ProjectsShowcaseM4({
  projects,
  posts = [],
  verificationMap,
  domainName,
  keyFragment,
  locale,
  onOpenQr,
}: ProjectsShowcaseM4Props) {
  const isVi = locale === "vi";
  const [activeFilter, setActiveFilter] = useState<DomainFilterKey>("all");
  const [highlightedSlug, setHighlightedSlug] = useState<string | null>(null);
  const [detailTabByProject, setDetailTabByProject] = useState<Record<string, DetailTabKey>>({});
  const [mediaTabByProject, setMediaTabByProject] = useState<
    Record<string, "preview" | "architecture">
  >({});
  const [featuredTabByProject, setFeaturedTabByProject] = useState<
    Record<string, "dual-mode" | "blueprint">
  >({});

  const filterBarRef = useRef<HTMLDivElement | null>(null);
  const filterBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });
  const highlightTimerRef = useRef<number | null>(null);

  const filterOptions = useMemo<{ id: DomainFilterKey; label: string; count: number }[]>(() => {
    const base: { id: DomainFilterKey; label: string }[] = [
      { id: "all", label: isVi ? "Tất cả" : "All" },
      { id: "d4", label: isVi ? "An toàn (D4)" : "Security (D4)" },
      { id: "d3", label: isVi ? "Web (D3)" : "Web (D3)" },
      { id: "d6", label: isVi ? "AI & CV (D6)" : "AI & CV (D6)" },
      { id: "d1", label: isVi ? "CSDL (D1)" : "Data (D1)" },
    ];
    return base
      .map((opt) => ({
        ...opt,
        count: projects.filter((p) => projectMatchesFilter(p, opt.id)).length,
      }))
      .filter((opt) => opt.id === "all" || opt.count > 0);
  }, [isVi, projects]);

  const filteredProjects = useMemo(
    () => projects.filter((p) => projectMatchesFilter(p, activeFilter)),
    [projects, activeFilter]
  );

  const featuredProjects = useMemo(() => filteredProjects.filter((p) => p.featured), [filteredProjects]);
  const standardProjects = useMemo(() => filteredProjects.filter((p) => !p.featured), [filteredProjects]);
  const postSlugSet = useMemo(() => new Set(posts.map((p) => p.slug)), [posts]);

  // Update sliding active pill geometry on filter bar
  useEffect(() => {
    const btn = filterBtnRefs.current[activeFilter];
    if (!btn) {
      setPillStyle((prev) => ({ ...prev, ready: false }));
      return;
    }
    setPillStyle({
      left: btn.offsetLeft,
      width: btn.offsetWidth,
      ready: true,
    });
  }, [activeFilter, filterOptions, locale]);

  useEffect(() => {
    const onResize = () => {
      const btn = filterBtnRefs.current[activeFilter];
      if (!btn) return;
      setPillStyle({
        left: btn.offsetLeft,
        width: btn.offsetWidth,
        ready: true,
      });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeFilter]);

  const triggerHighlight = (slug: string) => {
    setHighlightedSlug(slug);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedSlug(null);
      highlightTimerRef.current = null;
    }, 1350);
  };

  // Listen to M3 -> M4 custom filter events and URL hashchange so cross-links never break when filtered
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;
      if (!hash.startsWith("#project-")) return;
      const slug = hash.slice("#project-".length);
      if (!slug) return;
      setActiveFilter("all");
      triggerHighlight(slug);
      window.requestAnimationFrame(() => {
        const target = document.getElementById(`project-${slug}`);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    };

    const onCustomFilter = (e: Event) => {
      const detail = (e as CustomEvent<{ domainCode?: number; targetSlug?: string }>).detail;
      if (!detail) return;
      if (detail.targetSlug) {
        setActiveFilter("all");
        triggerHighlight(detail.targetSlug);
        window.requestAnimationFrame(() => {
          document
            .getElementById(`project-${detail.targetSlug}`)
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
        });
        return;
      }
      if (typeof detail.domainCode === "number") {
        const candidateKey = `d${detail.domainCode}` as DomainFilterKey;
        const hasVisibleTab = filterOptions.some((o) => o.id === candidateKey);
        setActiveFilter(hasVisibleTab ? candidateKey : "all");
        document.getElementById("m4-du-an")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("ep:m4-filter", onCustomFilter);
    syncFromHash();

    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("ep:m4-filter", onCustomFilter);
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, [filterOptions]);

  const detailTabs: { id: DetailTabKey; label: string }[] = [
    { id: "result", label: isVi ? "Kết quả" : "Outcome" },
    { id: "problem", label: isVi ? "Bài toán" : "Problem" },
    { id: "role", label: isVi ? "Thực hiện" : "Build" },
  ];

  const getDetailCopy = (project: ProjectRecord, tab: DetailTabKey) => {
    if (tab === "problem") return isVi ? project.problemVi : project.problemEn;
    if (tab === "role") return isVi ? project.roleVi : project.roleEn;
    return isVi ? project.resultVi : project.resultEn;
  };

  return (
    <section
      id="m4-du-an"
      aria-labelledby="m4-heading"
      className="scroll-mt-24 scroll-reveal space-y-7"
    >
      {/* Header + Sliding Domain Filter Bar */}
      <div
        className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="space-y-1">
          <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
            <span className="font-mono-tech">M4</span> /{" "}
            {isVi ? "Dự án và sản phẩm" : "Projects and products"}
          </p>
          <h2 id="m4-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
            {isVi
              ? "Dự án kỹ thuật và minh chứng triển khai"
              : "Technical projects and verifiable evidence"}
          </h2>
        </div>

        {/* Filter Tabs with Sliding Active Pill */}
        <div
          ref={filterBarRef}
          role="tablist"
          aria-label={isVi ? "Lọc dự án theo miền năng lực số" : "Filter projects by domain"}
          className="relative inline-flex items-center gap-0.5 p-1 rounded-full border overflow-x-auto no-scrollbar max-w-full"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-hairline)",
          }}
        >
          {pillStyle.ready && (
            <span
              aria-hidden="true"
              className="absolute top-1 bottom-1 left-0 rounded-full pointer-events-none transition-all duration-200"
              style={{
                width: `${pillStyle.width}px`,
                transform: `translate3d(${pillStyle.left}px, 0, 0)`,
                backgroundColor: "var(--bg-seal)",
                border: "1px solid var(--accent-seal)",
                transitionTimingFunction: "var(--ease-out-expo)",
              }}
            />
          )}
          {filterOptions.map((opt) => {
            const selected = activeFilter === opt.id;
            return (
              <button
                key={opt.id}
                ref={(el) => {
                  filterBtnRefs.current[opt.id] = el;
                }}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveFilter(opt.id)}
                className="relative z-10 min-h-[34px] px-3.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors shrink-0"
                style={{
                  color: selected ? "var(--accent-seal)" : "var(--ink-muted)",
                }}
              >
                {opt.label}{" "}
                <span className="font-mono-tech text-[10.5px] opacity-75">({opt.count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="dossier-panel p-6 flex flex-wrap items-center justify-between gap-3 text-sm" style={{ color: "var(--ink-secondary)" }}>
          <span>
            {isVi
              ? "Không có dự án khớp bộ lọc này."
              : "No projects match this filter."}
          </span>
          <button
            type="button"
            onClick={() => setActiveFilter("all")}
            className="btn-secondary text-xs"
          >
            {isVi ? "Hiện tất cả" : "Show all"}
          </button>
        </div>
      ) : (
        <div className="space-y-12">
          {/* Flagship Project Showcase */}
          {featuredProjects.map((project, idx) => {
            const ver = project.verifyCode ? verificationMap.get(project.verifyCode) : undefined;
            const ordinal = String(idx + 1).padStart(2, "0");
            const activeFeaturedTab = featuredTabByProject[project.id] || "dual-mode";
            const activeDetailTab = detailTabByProject[project.id] || "result";
            const mappedCaseStudySlug = CASE_STUDY_SLUG_BY_PROJECT[project.slug];
            const caseStudySlug =
              mappedCaseStudySlug && postSlugSet.has(mappedCaseStudySlug)
                ? mappedCaseStudySlug
                : null;
            const isHighlighted = highlightedSlug === project.slug;

            return (
              <SpotlightCard
                as="article"
                key={project.id}
                id={`project-${project.slug}`}
                className={`scroll-mt-28 group border-t pt-8 pb-4 space-y-6 rounded-none bg-transparent ${
                  isHighlighted ? "project-highlight-ring" : ""
                }`}
                style={{ borderColor: "var(--border-hairline)" }}
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-4 max-w-3xl">
                    <span
                      className="font-mono-tech text-xs font-semibold pt-2 shrink-0 tracking-[0.12em]"
                      style={{ color: "var(--accent-seal)" }}
                    >
                      {ordinal}
                    </span>
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                        <span className="font-mono-tech uppercase tracking-[0.08em] text-[10.5px]">
                          {project.period} {"//"} {isVi ? "Dự án trọng tâm" : "Flagship work"}
                        </span>
                        {project.verifyCode && (
                          <span className="archival-chip font-mono-tech text-[10px]" style={{ color: "var(--ink-muted)" }}>
                            {project.verifyCode}
                          </span>
                        )}
                      </div>
                      <h3
                        className="text-2xl sm:text-3xl lg:text-[2.15rem] font-light leading-tight tracking-[-0.024em]"
                        style={{ color: "var(--ink-primary)" }}
                      >
                        {isVi ? project.titleVi : project.titleEn}
                      </h3>
                    </div>
                  </div>
                  <VerificationBadge status={project.verifyStatus} locale={locale} />
                </div>

                {/* Interactive Stage: X-Ray Drag Slider OR Architecture Diagram */}
                <div className="space-y-3">
                  <div
                    role="tablist"
                    aria-label={
                      isVi
                        ? "Chuyển đổi thanh kéo X-Ray và sơ đồ kiến trúc"
                        : "Switch between X-Ray drag slider and architecture blueprint"
                    }
                    className="inline-flex items-center gap-1 p-1 rounded-xl border"
                    style={{
                      backgroundColor: "var(--bg-canvas)",
                      borderColor: "var(--border-hairline)",
                    }}
                  >
                    {(
                      [
                        {
                          id: "dual-mode",
                          label: isVi ? "X-Ray: UI / JSON-LD" : "X-Ray: UI / JSON-LD",
                        },
                        {
                          id: "blueprint",
                          label: isVi ? "Sơ đồ kiến trúc" : "Architecture",
                        },
                      ] as const
                    ).map((tab) => {
                      const selected = activeFeaturedTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          onClick={() =>
                            setFeaturedTabByProject((prev) => ({
                              ...prev,
                              [project.id]: tab.id,
                            }))
                          }
                          className="min-h-[32px] px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors"
                          style={{
                            backgroundColor: selected ? "var(--bg-seal)" : "transparent",
                            color: selected ? "var(--accent-seal)" : "var(--ink-muted)",
                          }}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {activeFeaturedTab === "dual-mode" ? (
                    <DualModeSpecimenPreview
                      domainName={domainName}
                      keyFragment={keyFragment}
                      verifyCode={project.verifyCode}
                      payloadHash={ver?.payloadHash}
                      locale={locale}
                    />
                  ) : (
                    <ProjectArchitectureVisual
                      slug={project.slug}
                      locale={locale}
                      domainName={domainName}
                      keyFragment={keyFragment}
                      verifyCode={project.verifyCode}
                      payloadHash={ver?.payloadHash}
                      featured={project.featured}
                    />
                  )}
                </div>

                {/* Decluttered Tabbed Project Brief (Outcome open by default) */}
                <div
                  className="rounded-xl border p-4 space-y-2.5"
                  style={{
                    backgroundColor: "var(--bg-canvas)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  <div className="flex flex-wrap items-center gap-1.5 border-b pb-2" style={{ borderColor: "var(--border-hairline)" }}>
                    {detailTabs.map((t) => {
                      const active = activeDetailTab === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() =>
                            setDetailTabByProject((prev) => ({
                              ...prev,
                              [project.id]: t.id,
                            }))
                          }
                          className="min-h-[30px] px-2.5 py-0.5 rounded-md text-xs font-semibold transition-colors"
                          style={{
                            backgroundColor: active ? "var(--bg-seal)" : "transparent",
                            color: active ? "var(--accent-seal)" : "var(--ink-muted)",
                          }}
                        >
                          {t.label}
                        </button>
                      );
                    })}
                  </div>
                  <p
                    className="tab-panel-enter text-sm leading-relaxed max-w-[74ch]"
                    key={activeDetailTab}
                    style={{
                      color: activeDetailTab === "result" ? "var(--ink-primary)" : "var(--ink-secondary)",
                    }}
                  >
                    {getDetailCopy(project, activeDetailTab)}
                  </p>
                </div>

                {/* Footer: Tech Stack + Links + Verify/QR CTAs */}
                <div
                  className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-3 border-t"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <div className="space-y-2.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {project.tools.map((tool) => (
                        <span
                          key={tool}
                          className="font-mono-tech text-[11px] px-2.5 py-0.5 rounded-full border"
                          style={{
                            backgroundColor: "var(--bg-canvas)",
                            borderColor: "var(--border-hairline)",
                            color: "var(--ink-secondary)",
                          }}
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold underline decoration-[var(--border-control)] underline-offset-4 hover:decoration-[var(--accent-seal)]"
                          style={{ color: "var(--ink-primary)" }}
                        >
                          <span>{isVi ? "Mã nguồn GitHub" : "GitHub"}</span>
                          <ExternalLinkIcon className="w-3 h-3 opacity-75 shrink-0" />
                        </a>
                      )}
                      {project.evidenceUrl && (
                        <a
                          href={project.evidenceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold underline decoration-[var(--border-control)] underline-offset-4 hover:decoration-[var(--accent-seal)]"
                          style={{ color: "var(--accent-seal)" }}
                        >
                          <span>{isVi ? "Minh chứng trực tiếp" : "Live deployment"}</span>
                          <ExternalLinkIcon className="w-3 h-3 opacity-75 shrink-0" />
                        </a>
                      )}
                      {caseStudySlug && (
                        <Link
                          href={`/posts/${encodeURIComponent(caseStudySlug)}`}
                          className="inline-flex items-center gap-1 font-semibold underline decoration-[var(--border-control)] underline-offset-4 hover:decoration-[var(--accent-seal)]"
                          style={{ color: "var(--ink-primary)" }}
                        >
                          <DocumentIcon className="w-3.5 h-3.5 shrink-0 text-[var(--accent-seal)]" />
                          <span>{isVi ? "Case Study" : "Case Study"}</span>
                        </Link>
                      )}
                    </div>
                  </div>

                  {project.verifyCode && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenQr({
                            open: true,
                            title: project.titleVi,
                            verifyCode: project.verifyCode!,
                            payloadHash: ver?.payloadHash,
                          })
                        }
                        className="btn-secondary text-xs"
                      >
                        <QrCodeIcon />
                        <span>{isVi ? "Mã QR" : "QR"}</span>
                      </button>
                      <Link
                        href={`/verify/${encodeURIComponent(project.verifyCode)}`}
                        className={
                          project.verifyStatus === "VERIFIED"
                            ? "btn-seal text-xs"
                            : "btn-secondary text-xs"
                        }
                      >
                        <ShieldSealIcon />
                        <span>{isVi ? "Kiểm tra & Tamper Sandbox" : "Verify & Sandbox"}</span>
                      </Link>
                    </div>
                  )}
                </div>
              </SpotlightCard>
            );
          })}

          {/* Secondary Projects Open Exhibition Grid */}
          {standardProjects.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-12 items-stretch">
              {standardProjects.map((project, idx) => {
                const ver = project.verifyCode ? verificationMap.get(project.verifyCode) : undefined;
                const ordinal = String(featuredProjects.length + idx + 1).padStart(2, "0");
                const activeTab = mediaTabByProject[project.id] || "preview";
                const activeDetailTab = detailTabByProject[project.id] || "result";
                const isHighlighted = highlightedSlug === project.slug;

                return (
                  <SpotlightCard
                    as="article"
                    key={project.id}
                    id={`project-${project.slug}`}
                    className={`scroll-mt-28 group border-t pt-7 flex flex-col justify-between gap-6 rounded-none bg-transparent ${
                      isHighlighted ? "project-highlight-ring" : ""
                    }`}
                    style={{ borderColor: "var(--border-hairline)" }}
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1.5 min-w-0">
                          <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em]" style={{ color: "var(--ink-muted)" }}>
                            <span className="font-semibold" style={{ color: "var(--accent-seal)" }}>
                              {ordinal}
                            </span>{" "}
                            {"//"} {project.period}
                          </p>
                          <h3
                            className="text-xl sm:text-2xl font-light leading-snug tracking-[-0.02em]"
                            style={{ color: "var(--ink-primary)" }}
                          >
                            {isVi ? project.titleVi : project.titleEn}
                          </h3>
                        </div>
                        <VerificationBadge status={project.verifyStatus} locale={locale} />
                      </div>

                      <div className="space-y-2.5">
                        <div
                          role="tablist"
                          aria-label={
                            isVi
                              ? "Chuyển đổi ảnh chụp và sơ đồ kiến trúc"
                              : "Switch between preview and architecture diagram"
                          }
                          className="inline-flex items-center gap-1 p-1 rounded-full border"
                          style={{
                            backgroundColor: "var(--bg-surface)",
                            borderColor: "var(--border-hairline)",
                          }}
                        >
                          {(
                            [
                              { id: "preview", label: isVi ? "Ảnh sản phẩm" : "Product UI" },
                              {
                                id: "architecture",
                                label: isVi ? "Sơ đồ kiến trúc" : "Architecture",
                              },
                            ] as const
                          ).map((tab) => {
                            const selected = activeTab === tab.id;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={selected}
                                onClick={() =>
                                  setMediaTabByProject((prev) => ({
                                    ...prev,
                                    [project.id]: tab.id,
                                  }))
                                }
                                className="min-h-[32px] px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors"
                                style={{
                                  backgroundColor: selected ? "var(--bg-seal)" : "transparent",
                                  color: selected ? "var(--accent-seal)" : "var(--ink-muted)",
                                }}
                              >
                                {tab.label}
                              </button>
                            );
                          })}
                        </div>

                        {activeTab === "preview" ? (
                          <ProjectPreviewImage
                            slug={project.slug}
                            title={isVi ? project.titleVi : project.titleEn}
                            locale={locale}
                          />
                        ) : (
                          <ProjectArchitectureVisual
                            slug={project.slug}
                            locale={locale}
                            domainName={domainName}
                            keyFragment={keyFragment}
                            verifyCode={project.verifyCode}
                            payloadHash={ver?.payloadHash}
                            featured={false}
                          />
                        )}
                      </div>

                      {/* Concise Tabbed Copy */}
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-1 border-b pb-1.5" style={{ borderColor: "var(--border-hairline)" }}>
                          {detailTabs.map((t) => {
                            const active = activeDetailTab === t.id;
                            return (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() =>
                                  setDetailTabByProject((prev) => ({
                                    ...prev,
                                    [project.id]: t.id,
                                  }))
                                }
                                className="min-h-[28px] px-2.5 py-0.5 rounded-md text-[11.5px] font-semibold transition-colors"
                                style={{
                                  backgroundColor: active ? "var(--bg-seal)" : "transparent",
                                  color: active ? "var(--accent-seal)" : "var(--ink-muted)",
                                }}
                              >
                                {t.label}
                              </button>
                            );
                          })}
                        </div>
                        <p
                          key={activeDetailTab}
                          className="tab-panel-enter text-sm leading-relaxed"
                          style={{
                            color:
                              activeDetailTab === "result"
                                ? "var(--ink-primary)"
                                : "var(--ink-secondary)",
                          }}
                        >
                          {getDetailCopy(project, activeDetailTab)}
                        </p>
                      </div>
                    </div>

                    <div
                      className="space-y-3.5 pt-4 border-t"
                      style={{ borderColor: "var(--border-hairline)" }}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        {project.tools.map((tool) => (
                          <span
                            key={tool}
                            className="font-mono-tech text-[11px] px-2.5 py-0.5 rounded-full border"
                            style={{
                              backgroundColor: "var(--bg-surface)",
                              borderColor: "var(--border-hairline)",
                              color: "var(--ink-secondary)",
                            }}
                          >
                            {tool}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                          {project.repoUrl ? (
                            <a
                              href={project.repoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-semibold hover:underline underline-offset-4"
                              style={{ color: "var(--ink-primary)" }}
                            >
                              <span>GitHub</span>
                              <ExternalLinkIcon className="w-3 h-3 opacity-75 shrink-0" />
                            </a>
                          ) : (
                            <span
                              className="inline-flex items-center text-[11px] font-medium"
                              style={{ color: "var(--ink-muted)" }}
                              title={
                                isVi
                                  ? "Mã nguồn được giữ riêng tư để bảo vệ quy tắc an toàn dữ liệu học sinh; vui lòng kiểm tra qua bản demo trực tiếp."
                                  : "Source code kept private to protect student privacy rules; inspect via the live demo."
                              }
                            >
                              {isVi ? "Mã nguồn riêng tư" : "Private repo"}
                            </span>
                          )}
                          {project.evidenceUrl && (
                            <a
                              href={project.evidenceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-semibold hover:underline underline-offset-4"
                              style={{ color: "var(--accent-seal)" }}
                            >
                              <span>{isVi ? "Xem trực tiếp" : "Live demo"}</span>
                              <ExternalLinkIcon className="w-3 h-3 opacity-75 shrink-0" />
                            </a>
                          )}
                        </div>

                        {project.verifyCode && (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                onOpenQr({
                                  open: true,
                                  title: project.titleVi,
                                  verifyCode: project.verifyCode!,
                                  payloadHash: ver?.payloadHash,
                                })
                              }
                              className="btn-secondary text-xs px-2.5"
                            >
                              <QrCodeIcon />
                              <span>QR</span>
                            </button>
                            <Link
                              href={`/verify/${encodeURIComponent(project.verifyCode)}`}
                              className="btn-secondary text-xs px-3"
                            >
                              <ShieldSealIcon />
                              <span>{isVi ? "Xác thực" : "Verify"}</span>
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
