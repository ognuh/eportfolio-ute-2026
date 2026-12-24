"use client";

import React from "react";
import { useAppContext } from "@/components/AppProviders";
import type { Locale } from "@/types/portfolio";

interface DualModeSpecimenPreviewProps {
  domainName: string;
  keyFragment: string;
  verifyCode?: string | null;
  locale: Locale;
}

export function DualModeSpecimenPreview({
  domainName,
  keyFragment,
  verifyCode,
  locale,
}: DualModeSpecimenPreviewProps) {
  const { theme, toggleTheme } = useAppContext();
  const isVi = locale === "vi";

  const handleSelectMode = (target: "light" | "dark") => {
    if (theme !== target) {
      toggleTheme();
    }
  };

  return (
    <div
      aria-label={
        isVi
          ? "Bản xem trước hệ thống giao diện Sáng và Tối"
          : "Dual-mode Light and Dark UI system preview"
      }
      className="media-fade-enter archival-frame blueprint-canvas-dense rounded-lg border overflow-hidden"
      style={{ borderColor: "var(--border-hairline)" }}
    >
      <div className="archival-bar">
        <div className="flex items-center gap-2 min-w-0">
          <span className="archival-dot" aria-hidden="true" />
          <span
            className="font-mono-tech text-[10px] font-bold shrink-0"
            style={{ color: "var(--accent-seal)" }}
          >
            FIG 02
          </span>
          <span className="text-[11px] font-medium truncate" style={{ color: "var(--ink-muted)" }}>
            {isVi
              ? "Hệ thống giao diện Sáng / Tối (Nhấn để chuyển thử)"
              : "Dual-Mode Design System (Click to switch theme)"}
          </span>
        </div>
        <span className="font-mono-tech text-[10px] shrink-0" style={{ color: "var(--ink-muted)" }}>
          WCAG AA / FOUC-FREE
        </span>
      </div>

      <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
        {/* Light Mode Specimen Card */}
        <button
          type="button"
          onClick={() => handleSelectMode("light")}
          aria-pressed={theme === "light"}
          className="group/mode text-left rounded-lg border p-3.5 space-y-3 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--accent-seal)]"
          style={{
            backgroundColor: "#FCFCFB",
            color: "#0E1116",
            borderColor: theme === "light" ? "#0F4C81" : "#D6DCE5",
            boxShadow:
              theme === "light"
                ? "0 0 0 1px #0F4C81, 0 10px 24px -16px rgba(15, 76, 129, 0.35)"
                : "0 4px 12px -8px rgba(14, 17, 22, 0.14)",
          }}
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b" style={{ borderColor: "#E4E7EC" }}>
            <div className="flex items-center gap-1.5">
              <span
                className="inline-block w-2 h-2 rounded-full"
                style={{ backgroundColor: "#0F4C81" }}
                aria-hidden="true"
              />
              <span className="font-mono-tech text-[10px] font-bold" style={{ color: "#0E1116" }}>
                LIGHT // PAPER
              </span>
            </div>
            <span
              className="font-mono-tech text-[9.5px] px-1.5 py-0.5 rounded font-semibold"
              style={{
                backgroundColor: theme === "light" ? "#EDF4FC" : "#F4F5F7",
                color: theme === "light" ? "#0F4C81" : "#555F6E",
              }}
            >
              {theme === "light" ? (isVi ? "Đang bật" : "Active") : "#FCFCFB"}
            </span>
          </div>

          <div className="space-y-1.5">
            <p className="font-mono-tech text-[9.5px] font-semibold" style={{ color: "#0F4C81" }}>
              {domainName}
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <div
                className="rounded border p-2 space-y-0.5"
                style={{ backgroundColor: "#F4F5F7", borderColor: "#E4E7EC" }}
              >
                <span className="block font-mono-tech text-[9px]" style={{ color: "#555F6E" }}>
                  DID:WEB
                </span>
                <span className="block font-mono-tech text-[10px] font-semibold truncate" style={{ color: "#0E1116" }}>
                  {keyFragment}
                </span>
              </div>
              <div
                className="rounded border p-2 space-y-0.5"
                style={{ backgroundColor: "#EDF4FC", borderColor: "#D6E4F5" }}
              >
                <span className="block font-mono-tech text-[9px]" style={{ color: "#0F4C81" }}>
                  ED25519
                </span>
                <span className="block font-mono-tech text-[10px] font-semibold truncate" style={{ color: "#0F4C81" }}>
                  {verifyCode || "VERIFIED"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-[10px]">
            <span className="font-mono-tech" style={{ color: "#555F6E" }}>
              #0E1116 / #0F4C81
            </span>
            <span className="font-mono-tech font-semibold" style={{ color: "#0F4C81" }}>
              AA 8.6:1
            </span>
          </div>
        </button>

        {/* Dark Mode Specimen Card */}
        <button
          type="button"
          onClick={() => handleSelectMode("dark")}
          aria-pressed={theme === "dark"}
          className="group/mode text-left rounded-lg border p-3.5 space-y-3 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--accent-seal)]"
          style={{
            backgroundColor: "#0E0E10",
            color: "#F4F4F6",
            borderColor: theme === "dark" ? "#60A5FA" : "#25252C",
            boxShadow:
              theme === "dark"
                ? "0 0 0 1px #60A5FA, 0 12px 28px -16px rgba(96, 165, 250, 0.35)"
                : "0 8px 20px -12px rgba(0, 0, 0, 0.45)",
          }}
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b" style={{ borderColor: "#25252C" }}>
            <div className="flex items-center gap-1.5">
              <span
                className="inline-block w-2 h-2 rounded-full"
                style={{ backgroundColor: "#60A5FA" }}
                aria-hidden="true"
              />
              <span className="font-mono-tech text-[10px] font-bold" style={{ color: "#F4F4F6" }}>
                DARK // OBSIDIAN
              </span>
            </div>
            <span
              className="font-mono-tech text-[9.5px] px-1.5 py-0.5 rounded font-semibold"
              style={{
                backgroundColor: theme === "dark" ? "#15223B" : "#16161A",
                color: theme === "dark" ? "#60A5FA" : "#8E95A2",
              }}
            >
              {theme === "dark" ? (isVi ? "Đang bật" : "Active") : "#0E0E10"}
            </span>
          </div>

          <div className="space-y-1.5">
            <p className="font-mono-tech text-[9.5px] font-semibold" style={{ color: "#60A5FA" }}>
              {domainName}
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <div
                className="rounded border p-2 space-y-0.5"
                style={{ backgroundColor: "#16161A", borderColor: "#25252C" }}
              >
                <span className="block font-mono-tech text-[9px]" style={{ color: "#8E95A2" }}>
                  DID:WEB
                </span>
                <span className="block font-mono-tech text-[10px] font-semibold truncate" style={{ color: "#F4F4F6" }}>
                  {keyFragment}
                </span>
              </div>
              <div
                className="rounded border p-2 space-y-0.5"
                style={{ backgroundColor: "#15223B", borderColor: "#1E3A5F" }}
              >
                <span className="block font-mono-tech text-[9px]" style={{ color: "#93C5FD" }}>
                  ED25519
                </span>
                <span className="block font-mono-tech text-[10px] font-semibold truncate" style={{ color: "#60A5FA" }}>
                  {verifyCode || "VERIFIED"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-[10px]">
            <span className="font-mono-tech" style={{ color: "#8E95A2" }}>
              #F4F4F6 / #60A5FA
            </span>
            <span className="font-mono-tech font-semibold" style={{ color: "#60A5FA" }}>
              AA 7.6:1
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}
