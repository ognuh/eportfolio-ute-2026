"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { CloseMarkIcon } from "@/components/Icons";
import type { Locale } from "@/types/portfolio";

interface ProjectViewItem {
  id: string;
  labelVi: string;
  labelEn: string;
  src: string;
  captionVi: string;
  captionEn: string;
  displayUrl: string;
  modeTag: string;
  fitMode: "cover" | "contain";
  redacted?: boolean;
}

const PROJECT_VIEWS_MAP: Record<string, ProjectViewItem[]> = {
  "tu-van-tam-ly-hoc-duong": [
    {
      id: "client",
      labelVi: "Cổng học sinh",
      labelEn: "Student view",
      src: "/projects/tu-van-tam-ly.jpg",
      captionVi: "Giao diện trò chuyện ẩn danh với mã phiên HS-*",
      captionEn: "Anonymous counseling interface with HS-* room code",
      displayUrl: "tuvantamlyhocduong.vercel.app/chat",
      modeTag: "ANON / HTTPS",
      fitMode: "cover",
    },
    {
      id: "admin",
      labelVi: "Quản trị AI & RAG",
      labelEn: "AI & RAG Admin",
      src: "/projects/tu-van-tam-ly-admin.jpg",
      captionVi:
        "Bảng điều phối AI Gemini sàng lọc nguy cơ cao, RAG & SOP (đã che nội dung tin nhắn)",
      captionEn:
        "AI Gemini risk triage, RAG & SOP admin desk (messages redacted)",
      displayUrl: "tuvantamlyhocduong.vercel.app/admin",
      modeTag: "REDACTED / RBAC",
      fitMode: "contain",
      redacted: true,
    },
  ],
  "vision-arcade": [
    {
      id: "runner",
      labelVi: "Chế độ 3D Runner",
      labelEn: "3D Runner mode",
      src: "/projects/vision-arcade.jpg",
      captionVi: "Đồ họa WebGL2 Three.js kết hợp nhận diện cử chỉ cục bộ 60fps",
      captionEn: "WebGL2 Three.js combined with on-device gesture tracking",
      displayUrl: "visionarcade.vercel.app",
      modeTag: "WEBGL2 / ON-DEVICE",
      fitMode: "cover",
    },
  ],
};

interface ProjectPreviewImageProps {
  slug: string;
  title: string;
  locale?: Locale;
}

export function ProjectPreviewImage({
  slug,
  title,
  locale = "vi",
}: ProjectPreviewImageProps) {
  const views = PROJECT_VIEWS_MAP[slug] || [];
  const [activeIdx, setActiveIdx] = useState(0);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeView = views[activeIdx] || views[0];
  const isVi = locale === "vi";

  useEffect(() => {
    setActiveIdx(0);
    setLightboxOpen(false);
  }, [slug]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
      } else if (e.key === "ArrowRight" && views.length > 1) {
        setActiveIdx((prev) => (prev + 1) % views.length);
      } else if (e.key === "ArrowLeft" && views.length > 1) {
        setActiveIdx((prev) => (prev - 1 + views.length) % views.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxOpen, views.length]);

  if (!activeView || failedSrcs[activeView.src]) return null;

  return (
    <div className="space-y-2.5">
      <div
        className="group/preview rounded-2xl border overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--border-control)] hover:shadow-[var(--shadow-sheet)]"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-hairline)",
          boxShadow: "var(--shadow-card)",
        }}
      >
        {/* Clean Minimal Browser Header */}
        <div
          className="px-3.5 py-2 border-b flex items-center justify-between gap-3"
          style={{
            backgroundColor: "var(--bg-canvas)",
            borderColor: "var(--border-hairline)",
          }}
        >
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span
              className="w-2 h-2 rounded-full opacity-55"
              style={{ backgroundColor: "var(--border-control)" }}
            />
            <span
              className="w-2 h-2 rounded-full opacity-40"
              style={{ backgroundColor: "var(--border-control)" }}
            />
            <span
              className="w-2 h-2 rounded-full opacity-25"
              style={{ backgroundColor: "var(--border-control)" }}
            />
          </div>
          <span
            className="font-mono-tech text-[10px] truncate px-2.5 py-0.5 rounded-full border"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-hairline)",
              color: "var(--ink-muted)",
            }}
          >
            {activeView.displayUrl}
          </span>
          <span className="w-8 shrink-0 hidden sm:block" aria-hidden="true" />
        </div>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={
            isVi
              ? `Phóng to ảnh ${title} (${activeView.labelVi})`
              : `Enlarge preview for ${title} (${activeView.labelEn})`
          }
          className="aspect-[16/10] w-full overflow-hidden relative block text-left cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[var(--accent-seal)]"
          style={{
            backgroundColor:
              activeView.fitMode === "contain" ? "#f4f6f9" : "var(--bg-surface)",
          }}
        >
          <Image
            key={activeView.src}
            src={activeView.src}
            alt={`${title} - ${isVi ? activeView.labelVi : activeView.labelEn}`}
            fill
            sizes="(max-width: 768px) 100vw, 560px"
            onError={() =>
              setFailedSrcs((prev) => ({ ...prev, [activeView.src]: true }))
            }
            className={`media-fade-enter transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover/preview:scale-[1.045] ${
              activeView.fitMode === "contain"
                ? "object-contain p-1"
                : "object-cover object-top"
            }`}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md border absolute right-3 bottom-3 opacity-0 translate-y-1 transition-all duration-200 group-hover/preview:opacity-100 group-hover/preview:translate-y-0"
            style={{
              backgroundColor: "rgba(14, 17, 22, 0.72)",
              borderColor: "rgba(255, 255, 255, 0.16)",
              color: "#ffffff",
            }}
          >
            {isVi ? "Nhấn để phóng to" : "Click to zoom"}
          </span>
        </button>
      </div>

      {/* Fixed-height view bar (h-9) ensures #02 and #03 cards stay pixel-aligned */}
      <div className="h-9 flex items-center justify-between gap-2">
        {views.length > 1 ? (
          <div
            role="tablist"
            aria-label={isVi ? "Chọn góc nhìn sản phẩm" : "Select product view"}
            className="inline-flex items-center gap-1 p-0.5 rounded-xl border"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-hairline)",
            }}
          >
            {views.map((v, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveIdx(idx)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.985]"
                  style={{
                    backgroundColor: selected
                      ? "var(--bg-canvas)"
                      : "transparent",
                    color: selected
                      ? "var(--accent-seal)"
                      : "var(--ink-muted)",
                    boxShadow: selected ? "var(--shadow-card)" : "none",
                  }}
                >
                  {isVi ? v.labelVi : v.labelEn}
                </button>
              );
            })}
          </div>
        ) : (
          <span
            className="text-[11px] font-semibold px-3 py-1 rounded-full border truncate"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-hairline)",
              color: "var(--ink-muted)",
            }}
          >
            {isVi ? activeView.labelVi : activeView.labelEn}
          </span>
        )}

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="text-[11px] font-semibold px-3 py-1 rounded-lg border transition-colors hover:bg-[var(--bg-subtle)] shrink-0"
          style={{
            borderColor: "var(--border-hairline)",
            color: "var(--ink-secondary)",
          }}
        >
          {isVi ? "Phóng to" : "Zoom"}
        </button>
      </div>

      {lightboxOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${title} (${isVi ? activeView.labelVi : activeView.labelEn})`}
            className="overlay-enter fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 backdrop-blur-[2px]"
            style={{ backgroundColor: "rgba(14, 17, 22, 0.72)" }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxOpen(false);
            }}
          >
            <div
              className="dialog-enter w-full max-w-5xl rounded-xl border overflow-hidden"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-subtle)",
                boxShadow: "var(--shadow-overlay)",
              }}
            >
              <div
                className="px-4 py-3 border-b flex items-center justify-between gap-3"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                <div className="min-w-0">
                  <p
                    className="text-sm font-bold truncate"
                    style={{ color: "var(--ink-primary)" }}
                  >
                    {title}
                  </p>
                  <p
                    className="text-xs truncate"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    {isVi ? activeView.captionVi : activeView.captionEn}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label={isVi ? "Đóng xem ảnh" : "Close preview"}
                  className="min-h-[40px] min-w-[40px] rounded-md border inline-flex items-center justify-center hover:bg-[var(--bg-subtle)] shrink-0"
                  style={{
                    borderColor: "var(--border-control)",
                    color: "var(--ink-primary)",
                  }}
                >
                  <CloseMarkIcon />
                </button>
              </div>

              <div
                className="p-3 sm:p-4 flex items-center justify-center max-h-[76vh] overflow-hidden"
                style={{
                  backgroundColor:
                    activeView.fitMode === "contain"
                      ? "#f4f6f9"
                      : "var(--bg-surface)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- Local verified project preview inside lightbox */}
                <img
                  key={`modal-${activeView.src}`}
                  src={activeView.src}
                  alt={`${title} - ${isVi ? activeView.labelVi : activeView.labelEn}`}
                  className="media-fade-enter max-h-[68vh] w-auto max-w-full rounded border object-contain"
                  style={{ borderColor: "var(--border-hairline)" }}
                />
              </div>

              {views.length > 1 && (
                <div
                  className="px-4 py-2.5 border-t flex items-center justify-between gap-3"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    {views.map((v, idx) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setActiveIdx(idx)}
                        className="px-2.5 py-1 rounded text-xs font-semibold border transition-colors"
                        style={{
                          backgroundColor:
                            idx === activeIdx
                              ? "var(--bg-seal)"
                              : "var(--bg-canvas)",
                          color:
                            idx === activeIdx
                              ? "var(--accent-seal)"
                              : "var(--ink-secondary)",
                          borderColor:
                            idx === activeIdx
                              ? "var(--accent-seal)"
                              : "var(--border-hairline)",
                        }}
                      >
                        {isVi ? v.labelVi : v.labelEn}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIdx(
                          (prev) => (prev - 1 + views.length) % views.length
                        )
                      }
                      className="btn-secondary min-h-[36px] py-1 px-3 text-xs"
                    >
                      {isVi ? "Trước" : "Prev"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIdx((prev) => (prev + 1) % views.length)
                      }
                      className="btn-secondary min-h-[36px] py-1 px-3 text-xs"
                    >
                      {isVi ? "Sau" : "Next"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
