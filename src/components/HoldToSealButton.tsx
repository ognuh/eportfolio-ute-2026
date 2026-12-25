"use client";

import React, { useEffect, useRef, useState } from "react";
import { ShieldSealIcon } from "@/components/Icons";
import { playTactileFeedback } from "@/lib/tactile-audio";

interface HoldToSealButtonProps {
  disabled?: boolean;
  busy?: boolean;
  label: string;
  busyLabel?: string;
  holdMs?: number;
  onConfirm: () => void;
}

/**
 * Press-and-Hold physical Ed25519 signing seal button (600ms fill ring).
 * Prevents accidental clicks and gives tactile confirmation via Web Audio + haptics.
 */
export function HoldToSealButton({
  disabled = false,
  busy = false,
  label,
  busyLabel = "Đang ký số...",
  holdMs = 600,
  onConfirm,
}: HoldToSealButtonProps) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startAtRef = useRef<number>(0);
  const completedRef = useRef<boolean>(false);

  const stopHold = (reset = true) => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHolding(false);
    if (reset) setProgress(0);
  };

  useEffect(() => {
    return () => stopHold(false);
  }, []);

  const step = (now: number) => {
    const elapsed = now - startAtRef.current;
    const ratio = Math.min(1, elapsed / holdMs);
    setProgress(ratio);
    if (ratio >= 1) {
      if (!completedRef.current) {
        completedRef.current = true;
        stopHold(true);
        playTactileFeedback("sealLock", 18);
        onConfirm();
      }
      return;
    }
    rafRef.current = window.requestAnimationFrame(step);
  };

  const beginHold = () => {
    if (disabled || busy) return;
    completedRef.current = false;
    setHolding(true);
    startAtRef.current = performance.now();
    playTactileFeedback("pulse", 6);
    rafRef.current = window.requestAnimationFrame(step);
  };

  return (
    <button
      type="button"
      disabled={disabled || busy}
      onPointerDown={beginHold}
      onPointerUp={() => stopHold(true)}
      onPointerLeave={() => stopHold(true)}
      onPointerCancel={() => stopHold(true)}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
          e.preventDefault();
          beginHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          stopHold(true);
        }
      }}
      className="btn-seal relative overflow-hidden text-xs select-none"
      style={{
        transform: holding ? "scale(0.97)" : undefined,
        transition: "transform 160ms var(--ease-out-expo)",
      }}
      aria-label={`${label} (nhấn giữ 0.6 giây để đóng dấu)`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 pointer-events-none"
        style={{
          width: `${Math.round(progress * 100)}%`,
          background: "linear-gradient(90deg, rgba(255,255,255,0.16), rgba(255,255,255,0.34))",
        }}
      />
      <ShieldSealIcon className="relative z-10 w-4 h-4" />
      <span className="relative z-10">
        {busy
          ? busyLabel
          : holding
            ? `Giữ đóng dấu ${Math.round(progress * 100)}%`
            : `${label} (giữ 0.6s)`}
      </span>
    </button>
  );
}
