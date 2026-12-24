"use client";

import React, { useMemo, useState } from "react";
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

interface ProjectsShowcaseM4Props {
  projects: ProjectRecord[];
  posts?: PostRecord[];
  verificationMap: Map<string, VerificationRecord>;
  domainName: string;
  keyFragment: string;
  locale: Locale;
  onOpenQr: (state: QrDialogState) => void;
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
  const featuredProjects = useMemo(() => projects.filter((p) => p.featured), [projects]);
  const standardProjects = useMemo(() => projects.filter((p) => !p.featured), [projects]);
  const postSlugSet = useMemo(() => new Set(posts.map((p) => p.slug)), [posts]);
  const [mediaTabByProject, setMediaTabByProject] = useState<
    Record<string, "preview" | "architecture">
  >({});
  const [featuredTabByProject, setFeaturedTabByProject] = useState<
    Record<string, "blueprint" | "dual-mode">
  >({});

  return (
    <section
      id="m4-du-an"
      aria-labelledby="m4-heading"
      className="scroll-mt-24 scroll-reveal space-y-7"
    >
      <div
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="space-y-1">
          <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
            <span className="font-mono-tech">M4</span> /{" "}
            {locale === "vi" ? "Dự án và sản phẩm" : "Projects and products"}
          </p>
          <h2 id="m4-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
            {locale === "vi"
              ? "Dự án kỹ thuật và minh chứng triển khai"
              : "Technical projects and verifiable evidence"}
          </h2>
        </div>
        <span className="text-xs font-medium tabular-nums shrink-0" style={{ color: "var(--ink-muted)" }}>
          <span className="font-mono-tech">{projects.length}</span>{" "}
          {locale === "vi" ? "dự án" : "projects"}
        </span>
      </div>

      {projects.length === 0 ? (
        <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
          {locale === "vi"
            ? "Chưa có dự án nào. Đăng nhập trang Quản trị (/admin) để thêm ít nhất 02 dự án M4."
            : "No projects recorded yet. Sign in to Admin (/admin) to add at least 2 projects."}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Flagship Project Showcase */}
          {featuredProjects.map((project, idx) => {
            const ver = project.verifyCode ? verificationMap.get(project.verifyCode) : undefined;
            const ordinal = String(idx + 1).padStart(2, "0");
            const activeFeaturedTab = featuredTabByProject[project.id] || "blueprint";
            const mappedCaseStudySlug = CASE_STUDY_SLUG_BY_PROJECT[project.slug];
            const caseStudySlug =
              mappedCaseStudySlug && postSlugSet.has(mappedCaseStudySlug)
                ? mappedCaseStudySlug
                : null;

            return (
              <SpotlightCard
                as="article"
                key={project.id}
                id={`project-${project.slug}`}
                className="group dossier-panel p-6 sm:p-7 space-y-6 hover:border-[var(--border-control)]"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 max-w-2xl">
                    <span
                      className="font-mono-tech text-sm font-bold pt-1 shrink-0"
                      style={{ color: "var(--accent-seal)" }}
                    >
                      {ordinal}
                    </span>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                        <span>
                          <span className="font-mono-tech">{project.period}</span> /{" "}
                          {locale === "vi" ? "Dự án trọng tâm" : "Flagship project"}
                        </span>
                        {project.verifyCode && (
                          <span className="archival-chip font-mono-tech text-[10px]" style={{ color: "var(--ink-muted)" }}>
                            {project.verifyCode}
                          </span>
                        )}
                      </div>
                      <h3
                        className="text-xl sm:text-2xl font-bold tracking-tight"
                        style={{ color: "var(--ink-primary)" }}
                      >
                        {locale === "vi" ? project.titleVi : project.titleEn}
                      </h3>
                    </div>
                  </div>
                  <VerificationBadge status={project.verifyStatus} locale={locale} />
                </div>

                <div className="space-y-3">
                  <div
                    role="tablist"
                    aria-label={
                      locale === "vi"
                        ? "Chuyển đổi sơ đồ kiến trúc và bản xem trước Sáng/Tối"
                        : "Switch between architecture blueprint and Light/Dark UI specimen"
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
                          id: "blueprint",
                          label: locale === "vi" ? "Sơ đồ kiến trúc" : "Architecture",
                        },
                        {
                          id: "dual-mode",
                          label: locale === "vi" ? "Giao diện Sáng / Tối" : "Light & Dark UI",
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

                  {activeFeaturedTab === "blueprint" ? (
                    <ProjectArchitectureVisual
                      slug={project.slug}
                      locale={locale}
                      domainName={domainName}
                      keyFragment={keyFragment}
                      verifyCode={project.verifyCode}
                      payloadHash={ver?.payloadHash}
                      featured={project.featured}
                    />
                  ) : (
                    <DualModeSpecimenPreview
                      domainName={domainName}
                      keyFragment={keyFragment}
                      verifyCode={project.verifyCode}
                      locale={locale}
                    />
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 text-sm">
                  <div className="space-y-1.5">
                    <h4 className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                      {locale === "vi" ? "Bài toán đặt ra" : "Problem"}
                    </h4>
                    <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                      {locale === "vi" ? project.problemVi : project.problemEn}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                      {locale === "vi" ? "Phần trực tiếp làm" : "Implementation"}
                    </h4>
                    <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                      {locale === "vi" ? project.roleVi : project.roleEn}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                      {locale === "vi" ? "Kết quả chạy thực tế" : "Deployed Outcome"}
                    </h4>
                    <p className="leading-relaxed font-medium" style={{ color: "var(--ink-primary)" }}>
                      {locale === "vi" ? project.resultVi : project.resultEn}
                    </p>
                  </div>
                </div>

                <div
                  className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 border-t"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <div className="space-y-3 min-w-0">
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
                          <span>{locale === "vi" ? "Mã nguồn GitHub" : "GitHub"}</span>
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
                          <span>{locale === "vi" ? "Minh chứng trực tiếp" : "Live deployment"}</span>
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
                          <span>
                            {locale === "vi"
                              ? "Phân tích kỹ thuật (Case Study)"
                              : "Technical Case Study"}
                          </span>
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
                        <span>{locale === "vi" ? "Mã QR" : "QR"}</span>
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
                        <span>
                          {locale === "vi" ? "Kiểm tra & Tamper Sandbox" : "Verify & Sandbox"}
                        </span>
                      </Link>
                    </div>
                  )}
                </div>
              </SpotlightCard>
            );
          })}

          {/* Secondary Projects 2-Column Editorial Grid */}
          {standardProjects.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {standardProjects.map((project, idx) => {
                const ver = project.verifyCode ? verificationMap.get(project.verifyCode) : undefined;
                const ordinal = String(featuredProjects.length + idx + 1).padStart(2, "0");
                const activeTab = mediaTabByProject[project.id] || "preview";

                return (
                  <SpotlightCard
                    as="article"
                    key={project.id}
                    id={`project-${project.slug}`}
                    className="group monograph-card p-6 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                            <span className="font-semibold" style={{ color: "var(--accent-seal)" }}>
                              {ordinal}
                            </span>{" "}
                            / {project.period}
                          </p>
                          <h3
                            className="text-[17px] font-bold leading-snug tracking-tight"
                            style={{ color: "var(--ink-primary)" }}
                          >
                            {locale === "vi" ? project.titleVi : project.titleEn}
                          </h3>
                        </div>
                        <VerificationBadge status={project.verifyStatus} locale={locale} />
                      </div>

                      <div className="space-y-2.5">
                        <div
                          role="tablist"
                          aria-label={
                            locale === "vi"
                              ? "Chuyển đổi ảnh chụp và sơ đồ kiến trúc"
                              : "Switch between preview and architecture diagram"
                          }
                          className="inline-flex items-center gap-1 p-1 rounded-xl border"
                          style={{
                            backgroundColor: "var(--bg-canvas)",
                            borderColor: "var(--border-hairline)",
                          }}
                        >
                          {(
                            [
                              { id: "preview", label: locale === "vi" ? "Ảnh sản phẩm" : "Product UI" },
                              {
                                id: "architecture",
                                label: locale === "vi" ? "Sơ đồ kiến trúc" : "Architecture",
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
                            title={locale === "vi" ? project.titleVi : project.titleEn}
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

                      <div className="space-y-2.5 text-sm leading-relaxed">
                        <p style={{ color: "var(--ink-secondary)" }}>
                          <strong className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                            {locale === "vi" ? "Bài toán: " : "Context: "}
                          </strong>
                          {locale === "vi" ? project.problemVi : project.problemEn}
                        </p>
                        <p style={{ color: "var(--ink-secondary)" }}>
                          <strong className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                            {locale === "vi" ? "Thực hiện: " : "Role: "}
                          </strong>
                          {locale === "vi" ? project.roleVi : project.roleEn}
                        </p>
                        <p style={{ color: "var(--ink-primary)" }}>
                          <strong className="font-semibold">
                            {locale === "vi" ? "Kết quả: " : "Outcome: "}
                          </strong>
                          {locale === "vi" ? project.resultVi : project.resultEn}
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
                                locale === "vi"
                                  ? "Mã nguồn được giữ riêng tư để bảo vệ quy tắc an toàn dữ liệu học sinh; vui lòng kiểm tra qua bản demo trực tiếp."
                                  : "Source code kept private to protect student privacy rules; inspect via the live demo."
                              }
                            >
                              {locale === "vi" ? "Mã nguồn riêng tư" : "Private repo"}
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
                              <span>{locale === "vi" ? "Xem trực tiếp" : "Live demo"}</span>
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
                              <span>{locale === "vi" ? "Xác thực" : "Verify"}</span>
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
