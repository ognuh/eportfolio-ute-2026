"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { PortfolioSnapshot } from "@/types/portfolio";
import { DIGITAL_DOMAINS } from "@/types/portfolio";
import { useAppContext } from "@/components/AppProviders";
import { getLensDisplayMeta } from "@/features/personalization/intent-engine";
import {
  CheckIcon,
  CopyIcon,
  DocumentIcon,
  DownloadIcon,
  KeyFingerprintIcon,
  ShieldSealIcon,
} from "@/components/Icons";
import {
  buildDigitalIdentityCardSvg,
  buildPortfolioPassportJsonLd,
  type CvDensity,
  type CvTemplateId,
} from "../types";
import { CvTemplateSwiss } from "./CvTemplateSwiss";
import { CvTemplateAts } from "./CvTemplateAts";
import { CvTemplateArchitectural } from "./CvTemplateArchitectural";

const EXCLUDED_STACK_ITEMS = new Set(["Node Test", "Firestore Rules"]);

export function CvStudioWorkspace({ snapshot }: { snapshot: PortfolioSnapshot }) {
  const { locale, lens, recordIntent } = useAppContext();
  const lensPreset = getLensDisplayMeta(lens, locale).cvPreset;
  const [template, setTemplate] = useState<CvTemplateId>(lensPreset.template);
  const [density, setDensity] = useState<CvDensity>(lensPreset.density);
  const [showQr, setShowQr] = useState<boolean>(true);
  const [showAvatar, setShowAvatar] = useState<boolean>(true);
  const [qrUrl, setQrUrl] = useState<string>("");
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [exportingPng, setExportingPng] = useState<boolean>(false);
  const { profile } = snapshot;

  useEffect(() => {
    recordIntent("open_cv");
  }, [recordIntent]);

  const isEn = locale === "en";
  const githubDisplay = profile.githubUrl.replace(/^https?:\/\//, "");
  const monogram = useMemo(
    () =>
      profile.fullName
        .trim()
        .split(/\s+/)
        .slice(0, 3)
        .map((part) => part.charAt(0).toUpperCase())
        .join(""),
    [profile.fullName]
  );

  // Dynamic import of qrcode keeps initial /cv JS lighter
  useEffect(() => {
    let active = true;
    const target = `https://${profile.domainName}`;
    import("qrcode")
      .then((QRCode) =>
        QRCode.toDataURL(target, {
          width: 180,
          margin: 1,
          color: { dark: "#0f1419", light: "#ffffff" },
        })
      )
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {
        if (active) setQrUrl("");
      });
    return () => {
      active = false;
    };
  }, [profile.domainName]);

  const handleCopyCvLink = async () => {
    try {
      const target =
        typeof window !== "undefined" ? window.location.href : `https://${profile.domainName}/cv`;
      await navigator.clipboard.writeText(target);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleDownloadPassport = () => {
    const passport = buildPortfolioPassportJsonLd(snapshot);
    const blob = new Blob([JSON.stringify(passport, null, 2)], {
      type: "application/ld+json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${profile.domainName}-competency-passport.jsonld`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadIdentityCard = () => {
    const svg = buildDigitalIdentityCardSvg({ snapshot, qrDataUrl: qrUrl });
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${profile.domainName}-identity-card.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadIdentityCardPng = async () => {
    if (exportingPng || typeof window === "undefined") return;
    setExportingPng(true);
    try {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      const computedSans = window.getComputedStyle(document.body).fontFamily;
      const rootStyle = window.getComputedStyle(document.documentElement);
      const computedMono =
        rootStyle.getPropertyValue("--font-mono").trim() ||
        '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace';

      const svg = buildDigitalIdentityCardSvg({
        snapshot,
        qrDataUrl: qrUrl,
        sansFontFamily: computedSans,
        monoFontFamily: computedMono,
      });

      const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      const svgUrl = URL.createObjectURL(svgBlob);

      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error("SVG rasterization failed"));
          el.src = svgUrl;
        });

        const canvas = document.createElement("canvas");
        canvas.width = 1920;
        canvas.height = 1080;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas context unavailable");
        ctx.drawImage(img, 0, 0, 1920, 1080);

        const pngDataUrl = canvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.href = pngDataUrl;
        a.download = `${profile.domainName}-identity-card-2x.png`;
        a.click();
      } finally {
        URL.revokeObjectURL(svgUrl);
      }
    } catch {
      handleDownloadIdentityCard();
    } finally {
      setExportingPng(false);
    }
  };

  const templates: { id: CvTemplateId; name: string; desc: string }[] = [
    {
      id: "swiss",
      name: isEn ? "Minimal 2-Col" : "Tối giản 2 cột",
      desc: isEn
        ? "Clean left section labels with clickable PDF links and 1-page A4 print fit."
        : "Nhãn mục gọn bên trái, link bấm trực tiếp trên PDF, căn chuẩn 1 trang A4.",
    },
    {
      id: "ats",
      name: isEn ? "Classic ATS" : "Chuẩn ATS (1 cột)",
      desc: isEn
        ? "Single-column parser-friendly layout tuned for quick recruiter screening."
        : "Bố cục 1 cột tối ưu hệ thống lọc CV (ATS) và đọc lướt nhanh trong 6 giây.",
    },
    {
      id: "architectural",
      name: isEn ? "Split Sidebar" : "Chia cột",
      desc: isEn
        ? "Two-column sheet highlighting 6 digital domains, tech stack, and QR."
        : "Chia 2 cột cố định khi in A4, nổi bật 6 miền năng lực số và mã QR.",
    },
  ];

  const domainSummary = useMemo(
    () =>
      DIGITAL_DOMAINS.map((d) => {
        const items = snapshot.skills.filter((s) => s.domainCode === d.code);
        const maxScore = items.length ? Math.max(...items.map((s) => s.proficiency)) : 0;
        return {
          code: d.code,
          label: isEn ? d.shortLabelEn : d.shortLabelVi,
          score: maxScore,
          skillNames: items.map((s) => s.name),
        };
      }),
    [snapshot.skills, isEn]
  );

  const coreTechStack = useMemo(() => {
    const set = new Set<string>();
    for (const p of snapshot.projects) {
      for (const tool of p.tools) {
        const clean = tool.trim();
        if (clean && !EXCLUDED_STACK_ITEMS.has(clean)) {
          set.add(clean);
        }
      }
    }
    return Array.from(set);
  }, [snapshot.projects]);

  const softSkillsSummary = isEn
    ? "Git/PR teamwork (UTE-26T3), technical writing, defense presentation, independent debugging"
    : "Làm việc nhóm qua Git/PR (UTE-26T3), viết tài liệu kỹ thuật, thuyết trình phản biện, tự gỡ lỗi độc lập";

  const languageSummary = isEn
    ? "Vietnamese (Native), English (Technical docs & bilingual code documentation, basic speaking)"
    : "Tiếng Việt (Bản ngữ), Tiếng Anh (Đọc tài liệu kỹ thuật gốc & viết tài liệu mã nguồn, giao tiếp cơ bản)";

  const activeTemplateMeta = templates.find((t) => t.id === template) || templates[0];
  const templateProps = {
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
  };

  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
      {/* Decluttered Studio Toolbar */}
      <div className="no-print dossier-panel p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <h1
              className="text-base sm:text-lg font-bold tracking-tight"
              style={{ color: "var(--ink-primary)" }}
            >
              {isEn ? "Curriculum Vitae (A4 PDF)" : "Hồ sơ in chuẩn A4 (CV PDF)"}
            </h1>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              {activeTemplateMeta.desc}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyCvLink}
              className="btn-secondary text-xs min-h-[40px] sm:min-h-[38px] py-1 px-3"
            >
              {copiedLink ? <CheckIcon className="w-3.5 h-3.5" /> : <CopyIcon className="w-3.5 h-3.5" />}
              <span>
                {copiedLink
                  ? isEn
                    ? "Copied"
                    : "Đã chép"
                  : isEn
                    ? "Copy link"
                    : "Chép link"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-primary text-xs min-h-[40px] sm:min-h-[38px] py-1 px-4"
            >
              <DocumentIcon />
              <span>{isEn ? "Print / Save PDF" : "In / Lưu PDF A4"}</span>
            </button>
          </div>
        </div>

        {/* Template & Density Row */}
        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3 border-t"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div
            role="tablist"
            aria-label={isEn ? "CV layout templates" : "Chọn mẫu CV"}
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg border"
            style={{
              backgroundColor: "var(--bg-canvas)",
              borderColor: "var(--border-hairline)",
            }}
          >
            {templates.map((t) => {
              const active = template === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTemplate(t.id)}
                  className="min-h-[36px] sm:min-h-[32px] px-3 py-1 rounded-md text-xs font-semibold transition-all duration-150"
                  style={{
                    backgroundColor: active ? "var(--btn-primary-bg)" : "transparent",
                    color: active ? "var(--btn-primary-fg)" : "var(--ink-secondary)",
                  }}
                >
                  {t.name}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label={isEn ? "Page density" : "Mật độ trang in A4"}
            className="inline-flex items-center gap-1 p-1 rounded-lg border self-start sm:self-auto"
            style={{
              backgroundColor: "var(--bg-canvas)",
              borderColor: "var(--border-hairline)",
            }}
          >
            {(
              [
                { id: "compact", label: isEn ? "1-Page A4" : "Gọn 1 trang A4" },
                { id: "standard", label: isEn ? "Detailed" : "Đầy đủ" },
              ] as { id: CvDensity; label: string }[]
            ).map((opt) => {
              const active = density === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDensity(opt.id)}
                  className="min-h-[34px] sm:min-h-[32px] px-2.5 py-1 rounded text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? "var(--bg-seal)" : "transparent",
                    color: active ? "var(--accent-seal)" : "var(--ink-muted)",
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Options + Compact Extra Exports Strip */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <label
              className="inline-flex items-center gap-1.5 font-medium min-h-[32px] shrink-0"
              style={{ color: "var(--ink-secondary)" }}
            >
              <input
                type="checkbox"
                checked={showAvatar}
                onChange={(e) => setShowAvatar(e.target.checked)}
                className="w-3.5 h-3.5 accent-[#0f4c81]"
              />
              <span>{isEn ? "Photo" : "Ảnh chân dung"}</span>
            </label>
            <label
              className="inline-flex items-center gap-1.5 font-medium min-h-[32px] shrink-0"
              style={{ color: "var(--ink-secondary)" }}
            >
              <input
                type="checkbox"
                checked={showQr}
                onChange={(e) => setShowQr(e.target.checked)}
                className="w-3.5 h-3.5 accent-[#0f4c81]"
              />
              <span>{isEn ? "QR .id.vn" : "Mã QR .id.vn"}</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <button
              type="button"
              onClick={handleDownloadPassport}
              className="inline-flex items-center gap-1 font-semibold hover:underline underline-offset-4"
              style={{ color: "var(--accent-seal)" }}
              title={
                isEn
                  ? "Download offline W3C Open Badges 3.0 portfolio passport (.jsonld)"
                  : "Tải Hộ chiếu Năng lực số chuẩn W3C Open Badges 3.0 (.jsonld)"
              }
            >
              <ShieldSealIcon className="w-3.5 h-3.5" />
              <span>{isEn ? "Passport .jsonld" : "Hộ chiếu .jsonld"}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadIdentityCardPng}
              disabled={exportingPng}
              className="inline-flex items-center gap-1 font-medium hover:underline underline-offset-4"
              style={{ color: "var(--ink-secondary)" }}
            >
              <DownloadIcon className="w-3.5 h-3.5" />
              <span>{exportingPng ? "..." : isEn ? "ID Card .png" : "Thẻ .png 2x"}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadIdentityCard}
              className="inline-flex items-center gap-1 font-medium hover:underline underline-offset-4"
              style={{ color: "var(--ink-secondary)" }}
            >
              <KeyFingerprintIcon className="w-3.5 h-3.5" />
              <span>{isEn ? "ID Card .svg" : "Thẻ .svg"}</span>
            </button>
          </div>
        </div>
      </div>

      <div key={`${template}-${locale}-${density}`} className="cv-sheet-enter">
        {template === "swiss" && <CvTemplateSwiss {...templateProps} />}
        {template === "ats" && <CvTemplateAts {...templateProps} />}
        {template === "architectural" && <CvTemplateArchitectural {...templateProps} />}
      </div>
    </div>
  );
}
