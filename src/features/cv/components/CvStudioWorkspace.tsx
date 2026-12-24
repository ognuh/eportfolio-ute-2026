"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { PortfolioSnapshot } from "@/types/portfolio";
import { DIGITAL_DOMAINS } from "@/types/portfolio";
import { useAppContext } from "@/components/AppProviders";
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

export function CvStudioWorkspace({ snapshot }: { snapshot: PortfolioSnapshot }) {
  const { locale, toggleLocale } = useAppContext();
  const [template, setTemplate] = useState<CvTemplateId>("swiss");
  const [density, setDensity] = useState<CvDensity>("compact");
  const [showQr, setShowQr] = useState<boolean>(true);
  const [showAvatar, setShowAvatar] = useState<boolean>(true);
  const [qrUrl, setQrUrl] = useState<string>("");
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [exportingPng, setExportingPng] = useState<boolean>(false);
  const { profile } = snapshot;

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
      name: isEn ? "Minimalist Editorial" : "Tối giản 2 cột",
      desc: isEn
        ? "Two-column editorial grid with clickable PDF links and A4 page-break protection."
        : "Nhãn mục bên trái, đường dẫn PDF bấm trực tiếp và tối ưu ngắt trang A4.",
    },
    {
      id: "ats",
      name: isEn ? "Classic ATS" : "Cổ điển 1 cột (ATS)",
      desc: isEn
        ? "Single-column RenderCV-style layout formatted for ATS parsers and fast 6-second scanning."
        : "Một cột chuẩn RenderCV/ATS, nhấn mạnh Core Tech Stack để nhà tuyển dụng quét nhanh trong 6 giây.",
    },
    {
      id: "architectural",
      name: isEn ? "Two-Column Split" : "Hồ sơ chia cột",
      desc: isEn
        ? "Cool-mist sidebar locked to 2 columns on A4 print with 6 domains and QR."
        : "Thanh bên giữ nguyên bố cục 2 cột khi in A4, hiển thị 6 miền năng lực số và QR.",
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
        if (tool.trim()) set.add(tool.trim());
      }
    }
    return Array.from(set);
  }, [snapshot.projects]);

  const softSkillsSummary = isEn
    ? "Team collaboration (UTE-26T3 Git/PR workflow), technical documentation & defense presentation, self-directed problem debugging"
    : "Làm việc nhóm 2 thành viên (UTE-26T3 theo luồng Git/PR), viết tài liệu kỹ thuật & thuyết trình phản biện, tự học và gỡ lỗi độc lập";

  const languageSummary = isEn
    ? "Vietnamese (Native), Technical English (Reading official RFCs & docs: Next.js, W3C DID, Prisma, Firebase, MediaPipe)"
    : "Tiếng Việt (Bản ngữ), Tiếng Anh chuyên ngành CNTT (đọc hiểu trực tiếp tài liệu gốc Next.js, W3C DID, Prisma, Firebase, MediaPipe)";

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
      <div className="no-print dossier-panel archival-frame p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col gap-3">
          <div className="space-y-0.5 min-w-0">
            <p className="label-eyebrow text-[11px]" style={{ color: "var(--accent-seal)" }}>
              {isEn ? "A4 Print Studio & W3C Passport" : "Trình xuất bản CV chuẩn A4 & Thẻ định danh"}
            </p>
            <h1
              className="text-sm sm:text-base font-bold tracking-tight"
              style={{ color: "var(--ink-primary)" }}
            >
              {isEn ? "Curriculum Vitae (A4 PDF)" : "Hồ sơ in chuẩn A4 (CV PDF)"}
            </h1>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              {activeTemplateMeta.desc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadIdentityCardPng}
              disabled={exportingPng}
              className="btn-secondary text-xs min-h-[44px] sm:min-h-[38px] py-1 px-2.5"
              title={
                isEn
                  ? "Download 2x Retina PNG (1920x1080) for Canva/PowerPoint slides with zero font drift"
                  : "Tải ảnh PNG 2x (1920x1080) sắc nét gắn trực tiếp vào slide Canva/PowerPoint không vỡ font"
              }
            >
              <DownloadIcon className="w-3.5 h-3.5" />
              <span>
                {exportingPng
                  ? isEn
                    ? "Rendering..."
                    : "Đang xuất..."
                  : isEn
                    ? "ID Card .png (2x)"
                    : "Thẻ .id.vn (.png 2x)"}
              </span>
            </button>
            <button
              type="button"
              onClick={handleDownloadIdentityCard}
              className="btn-secondary text-xs min-h-[44px] sm:min-h-[38px] py-1 px-2.5"
              title={
                isEn
                  ? "Download vector .id.vn Digital Identity Card (.svg)"
                  : "Tải bản vector Thẻ định danh số .id.vn kèm QR (.svg)"
              }
            >
              <KeyFingerprintIcon className="w-3.5 h-3.5" />
              <span>{isEn ? "ID Card .svg" : "Thẻ .id.vn (.svg)"}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPassport}
              className="btn-seal text-xs min-h-[44px] sm:min-h-[38px] py-1 px-3"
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
              onClick={handleCopyCvLink}
              className="btn-secondary text-xs min-h-[44px] sm:min-h-[38px] py-1 px-2.5"
            >
              {copiedLink ? <CheckIcon className="w-3.5 h-3.5" /> : <CopyIcon className="w-3.5 h-3.5" />}
              <span>
                {copiedLink
                  ? isEn
                    ? "Link copied"
                    : "Đã chép link CV"
                  : isEn
                    ? "Copy link"
                    : "Sao chép link"}
              </span>
            </button>
            <button
              type="button"
              onClick={toggleLocale}
              className="btn-secondary text-xs min-h-[44px] sm:min-h-[38px] py-1 px-2.5"
            >
              {isEn ? "EN -> VI" : "VI -> EN"}
            </button>
            <Link
              href="/"
              className="btn-ghost text-xs min-h-[44px] sm:min-h-[38px] py-1 px-2.5"
            >
              {isEn ? "Portfolio" : "Hồ sơ"}
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-primary text-xs min-h-[44px] sm:min-h-[38px] py-1 px-3.5"
            >
              <DocumentIcon />
              <span>{isEn ? "Print / PDF" : "In PDF A4"}</span>
            </button>
          </div>
        </div>

        <div
          className="flex flex-col gap-3 pt-2.5 border-t"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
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
                    className="min-h-[40px] sm:min-h-[34px] px-3 py-1 rounded-md text-xs font-semibold transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.985]"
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
                  { id: "compact", label: isEn ? "1-Page Fit" : "Gọn 1 trang A4" },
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
                    className="min-h-[36px] sm:min-h-[32px] px-2.5 py-1 rounded text-xs font-semibold transition-colors"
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

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span
              className="text-[11px] font-medium tabular-nums"
              style={{ color: "var(--ink-muted)" }}
            >
              {isEn
                ? "A4 (210x297mm) | Clickable PDF links | Bilingual VI/EN"
                : "Khổ A4 (210x297mm) | Link bấm được trên PDF | Song ngữ VI/EN"}
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <label
                className="inline-flex items-center gap-2 text-xs font-medium min-h-[40px] sm:min-h-[34px] shrink-0"
                style={{ color: "var(--ink-secondary)" }}
              >
                <input
                  type="checkbox"
                  checked={showAvatar}
                  onChange={(e) => setShowAvatar(e.target.checked)}
                  className="w-4 h-4 accent-[#0f4c81]"
                />
                <span>{isEn ? "Show portrait photo" : "Hiện ảnh chân dung"}</span>
              </label>
              <label
                className="inline-flex items-center gap-2 text-xs font-medium min-h-[40px] sm:min-h-[34px] shrink-0"
                style={{ color: "var(--ink-secondary)" }}
              >
                <input
                  type="checkbox"
                  checked={showQr}
                  onChange={(e) => setShowQr(e.target.checked)}
                  className="w-4 h-4 accent-[#0f4c81]"
                />
                <span>{isEn ? "Include .id.vn QR" : "Kèm mã QR .id.vn"}</span>
              </label>
            </div>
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
