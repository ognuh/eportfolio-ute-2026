"use client";

import React from "react";
import { useAppContext } from "@/components/AppProviders";
import {
  getLensDisplayMeta,
  type AdaptiveLens,
} from "./intent-engine";
import { playTactileFeedback } from "@/lib/tactile-audio";
import { emitSpatialHudToggle } from "@/lib/spatial-events";

const LENS_OPTIONS: AdaptiveLens[] = ["JUDGE", "RECRUITER", "ENGINEER"];

export function AdaptiveLensBar() {
  const { lens, lensMode, setLensOverride, locale } = useAppContext();
  const isEn = locale === "en";
  const meta = getLensDisplayMeta(lens, locale);

  return (
    <div
      aria-label={isEn ? "Adaptive real-time perspective selector" : "Bộ chuyển thấu kính thích ứng thời gian thực"}
      className="stagger-1 rounded-2xl border px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 backdrop-blur-md"
      style={{
        backgroundColor: "var(--dock-bg)",
        borderColor: "var(--border-hairline)",
      }}
    >
      <div className="flex items-center gap-2 min-w-0 text-[11px]">
        <span
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono-tech text-[10px] font-bold shrink-0"
          style={{ backgroundColor: "var(--bg-seal)", color: "var(--accent-seal)" }}
        >
          <span>{lensMode === "auto" ? "AUTO" : "PIN"}</span>
          <span>/</span>
          <span>{meta.code}</span>
        </span>
        <span className="truncate" style={{ color: "var(--ink-secondary)" }}>
          {meta.banner}
        </span>
      </div>

      <div className="flex items-center gap-1 shrink-0 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => {
            setLensOverride(null);
            playTactileFeedback("tick", 4);
          }}
          aria-pressed={lensMode === "auto"}
          className="h-7 px-2 rounded-lg font-mono-tech text-[10px] font-semibold transition-colors whitespace-nowrap"
          style={{
            backgroundColor: lensMode === "auto" ? "var(--bg-subtle)" : "transparent",
            color: lensMode === "auto" ? "var(--ink-primary)" : "var(--ink-muted)",
          }}
        >
          Auto
        </button>

        {LENS_OPTIONS.map((opt) => {
          const optMeta = getLensDisplayMeta(opt, locale);
          const active = lens === opt && lensMode === "manual";
          const inferred = lens === opt && lensMode === "auto";
          return (
            <button
              key={opt}
              type="button"
              onClick={() => {
                setLensOverride(opt);
                playTactileFeedback("detent", 6);
              }}
              aria-pressed={active}
              className="h-7 px-2.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap border"
              style={{
                backgroundColor: active
                  ? "var(--bg-seal)"
                  : inferred
                    ? "var(--bg-surface)"
                    : "transparent",
                borderColor: active
                  ? "var(--accent-seal)"
                  : inferred
                    ? "var(--border-control)"
                    : "transparent",
                color: active || inferred ? "var(--accent-seal)" : "var(--ink-muted)",
              }}
            >
              {optMeta.shortLabel}
            </button>
          );
        })}

        {lens === "ENGINEER" && (
          <button
            type="button"
            onClick={() => {
              emitSpatialHudToggle(true);
              playTactileFeedback("tick", 4);
            }}
            className="h-7 px-2 rounded-lg font-mono-tech text-[10px] font-semibold border whitespace-nowrap ml-1"
            style={{
              borderColor: "var(--accent-seal)",
              color: "var(--accent-seal)",
              backgroundColor: "var(--bg-seal)",
            }}
          >
            Lab
          </button>
        )}
      </div>
    </div>
  );
}
