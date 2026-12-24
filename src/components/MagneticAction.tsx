"use client";

import React, { useRef } from "react";

interface MagneticActionProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

/**
 * Lightweight mouse-attracted magnetic wrapper for primary hero CTAs.
 * Automatically bypassed for touch devices and prefers-reduced-motion users.
 */
export function MagneticAction({
  children,
  strength = 0.2,
  className = "",
}: MagneticActionProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = Math.max(-10, Math.min(10, (e.clientX - (rect.left + rect.width / 2)) * strength));
    const dy = Math.max(-8, Math.min(8, (e.clientY - (rect.top + rect.height / 2)) * strength));
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handlePointerLeave = () => {
    const el = wrapRef.current;
    if (!el) return;
    el.style.transform = "translate3d(0, 0, 0)";
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`magnetic-wrap ${className}`.trim()}
    >
      {children}
    </div>
  );
}
