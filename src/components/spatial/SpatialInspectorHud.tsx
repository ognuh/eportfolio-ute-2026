"use client";

import React, { useEffect, useState } from "react";
import { CloseMarkIcon } from "@/components/Icons";
import { useAppContext } from "@/components/AppProviders";
import { QUAT_PRESETS, quatToLabel, type Quat } from "@/lib/physics";
import {
  emitSpatialLabUpdate,
  type SpatialTelemetryPayload,
} from "@/lib/spatial-events";
import { playTactileFeedback } from "@/lib/tactile-audio";

const QUAT_BUTTONS: Array<keyof typeof QUAT_PRESETS> = ["-Z", "+X", "+Y", "-X", "-Y", "+Z"];

export function SpatialInspectorHud() {
  const { locale } = useAppContext();
  const isEn = locale === "en";
  const [open, setOpen] = useState(false);
  const [roughness, setRoughness] = useState(0.28);
  const [noiseScale, setNoiseScale] = useState(0.26);
  const [autoSpin, setAutoSpin] = useState(true);
  const [telemetry, setTelemetry] = useState<SpatialTelemetryPayload>({
    fps: 60,
    scrollVelocity: 0,
    entropy: 0,
    tampered: false,
    morphIndex: 0,
    quat: [0.14, -0.22, 0.04, 0.96],
    webglActive: true,
  });

  useEffect(() => {
    const onToggle = (e: Event) => {
      const detail = (e as CustomEvent<{ open?: boolean }>).detail;
      setOpen((prev) => (typeof detail?.open === "boolean" ? detail.open : !prev));
    };
    const onTelemetry = (e: Event) => {
      const detail = (e as CustomEvent<SpatialTelemetryPayload>).detail;
      if (detail) setTelemetry(detail);
    };
    window.addEventListener("ep:spatial-hud-toggle", onToggle);
    window.addEventListener("ep:spatial-telemetry", onTelemetry);
    return () => {
      window.removeEventListener("ep:spatial-hud-toggle", onToggle);
      window.removeEventListener("ep:spatial-telemetry", onTelemetry);
    };
  }, []);

  const applyPresetQuat = (label: keyof typeof QUAT_PRESETS) => {
    const q: Quat = QUAT_PRESETS[label];
    setAutoSpin(false);
    emitSpatialLabUpdate({ quat: q, autoSpin: false });
    playTactileFeedback("tick", 5);
  };

  const handleReset = () => {
    setRoughness(0.28);
    setNoiseScale(0.26);
    setAutoSpin(true);
    emitSpatialLabUpdate({ reset: true });
    playTactileFeedback("detent", 8);
  };

  return (
    <div
      className={`no-print fixed z-40 flex flex-col items-end gap-2 ${
        open
          ? "bottom-4 right-4 left-4 sm:left-auto sm:bottom-6 sm:right-6"
          : "bottom-6 right-6 pointer-events-none lg:pointer-events-auto"
      }`}
    >
      {open && (
        <aside
          aria-label={isEn ? "Stage Lab material and quaternion controls" : "Bảng điều khiển vật liệu và Quaternion"}
          className="dialog-enter w-full max-w-[292px] rounded-2xl border p-3.5 space-y-3 backdrop-blur-xl pointer-events-auto"
          style={{
            backgroundColor: "var(--dock-bg)",
            borderColor: "var(--dock-border)",
            boxShadow: "var(--shadow-overlay)",
          }}
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b" style={{ borderColor: "var(--border-hairline)" }}>
            <div className="min-w-0">
              <p className="font-mono-tech text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--accent-seal)" }}>
                STAGE LAB / WEBGL2
              </p>
              <p className="font-mono-tech text-[10px]" style={{ color: "var(--ink-muted)" }}>
                {telemetry.webglActive ? `${telemetry.fps} FPS` : "CSS FALLBACK"} | M{Math.min(7, telemetry.morphIndex + 1)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={isEn ? "Close Stage Lab" : "Đóng Stage Lab"}
              className="w-7 h-7 rounded-lg inline-flex items-center justify-center hover:bg-[var(--bg-subtle)]"
              style={{ color: "var(--ink-muted)" }}
            >
              <CloseMarkIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5 text-[11px]">
            <label className="block space-y-1">
              <div className="flex justify-between font-mono-tech">
                <span style={{ color: "var(--ink-secondary)" }}>roughness</span>
                <span style={{ color: "var(--ink-primary)" }}>{roughness.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.95}
                step={0.01}
                value={roughness}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setRoughness(val);
                  emitSpatialLabUpdate({ roughness: val });
                }}
                className="w-full accent-[var(--accent-seal)] cursor-pointer"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-mono-tech">
                <span style={{ color: "var(--ink-secondary)" }}>noiseScale</span>
                <span style={{ color: "var(--ink-primary)" }}>{noiseScale.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.0}
                max={0.9}
                step={0.01}
                value={noiseScale}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setNoiseScale(val);
                  emitSpatialLabUpdate({ noiseScale: val });
                }}
                className="w-full accent-[var(--accent-seal)] cursor-pointer"
              />
            </label>

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between font-mono-tech text-[10px]">
                <span style={{ color: "var(--ink-secondary)" }}>Quaternion</span>
                <span style={{ color: "var(--ink-muted)" }}>{quatToLabel(telemetry.quat)}</span>
              </div>
              <div className="grid grid-cols-6 gap-1">
                {QUAT_BUTTONS.map((axis) => (
                  <button
                    key={axis}
                    type="button"
                    onClick={() => applyPresetQuat(axis)}
                    className="h-7 rounded-md border font-mono-tech text-[10px] font-semibold transition-colors hover:bg-[var(--bg-seal)]"
                    style={{
                      backgroundColor: "var(--bg-canvas)",
                      borderColor: "var(--border-hairline)",
                      color: "var(--ink-primary)",
                    }}
                  >
                    {axis}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-1.5 border-t font-mono-tech text-[10px]" style={{ borderColor: "var(--border-hairline)" }}>
              <span style={{ color: telemetry.tampered ? "var(--alert-crimson)" : "var(--ink-muted)" }}>
                entropy: {(telemetry.entropy * 100).toFixed(1)}%
              </span>
              <span style={{ color: "var(--ink-muted)" }}>
                vel: {telemetry.scrollVelocity.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const next = !autoSpin;
                  setAutoSpin(next);
                  emitSpatialLabUpdate({ autoSpin: next });
                  playTactileFeedback("tick", 4);
                }}
                className="flex-1 h-8 rounded-full border font-mono-tech text-[10px] font-semibold transition-colors"
                style={{
                  backgroundColor: autoSpin ? "var(--bg-seal)" : "var(--bg-canvas)",
                  borderColor: autoSpin ? "var(--accent-seal)" : "var(--border-hairline)",
                  color: autoSpin ? "var(--accent-seal)" : "var(--ink-secondary)",
                }}
              >
                {autoSpin ? "Spin: ON" : "Spin: PAUSED"}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="h-8 px-3 rounded-full border font-mono-tech text-[10px] font-semibold hover:bg-[var(--bg-subtle)]"
                style={{
                  backgroundColor: "var(--bg-canvas)",
                  borderColor: "var(--border-hairline)",
                  color: "var(--ink-primary)",
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </aside>
      )}

      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          playTactileFeedback("tick", 4);
        }}
        aria-expanded={open}
        className="hidden lg:inline-flex h-8 px-3.5 rounded-full border backdrop-blur-md font-mono-tech text-[10px] tracking-[0.12em] uppercase font-medium items-center gap-2 transition-colors hover:border-[var(--accent-seal)]"
        style={{
          backgroundColor: "var(--dock-bg)",
          borderColor: open ? "var(--accent-seal)" : "var(--dock-border)",
          color: open ? "var(--accent-seal)" : "var(--ink-secondary)",
        }}
      >
        <span
          aria-hidden="true"
          className="w-1.5 h-1.5 rounded-full"
          style={{
            backgroundColor: telemetry.tampered ? "var(--alert-crimson)" : "var(--accent-seal)",
          }}
        />
        <span>STAGE LAB</span>
      </button>
    </div>
  );
}
