"use client";

import React, { useEffect, useRef } from "react";

interface MagneticActionProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

/**
 * Jitter-free magnetic CTA wrapper:
 * - Outer hit-area stays 100% stationary so bounding-rect measurements and
 *   pointerleave boundaries never oscillate.
 * - Inner element smoothly lerps via requestAnimationFrame with subtle travel.
 * - Automatically bypassed on touch pointers and prefers-reduced-motion.
 */
export function MagneticAction({
  children,
  strength = 0.12,
  className = "",
}: MagneticActionProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const stepAnimation = () => {
    const inner = innerRef.current;
    if (!inner) {
      rafRef.current = null;
      return;
    }
    const target = targetRef.current;
    const cur = currentRef.current;

    cur.x += (target.x - cur.x) * 0.18;
    cur.y += (target.y - cur.y) * 0.18;

    if (Math.abs(target.x - cur.x) < 0.05 && Math.abs(target.y - cur.y) < 0.05) {
      cur.x = target.x;
      cur.y = target.y;
      inner.style.transform =
        cur.x === 0 && cur.y === 0
          ? ""
          : `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0)`;
      rafRef.current = null;
      return;
    }

    inner.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0)`;
    rafRef.current = window.requestAnimationFrame(stepAnimation);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const outer = outerRef.current;
    if (!outer) return;
    const rect = outer.getBoundingClientRect();
    const dx = Math.max(-5, Math.min(5, (e.clientX - (rect.left + rect.width / 2)) * strength));
    const dy = Math.max(-3.5, Math.min(3.5, (e.clientY - (rect.top + rect.height / 2)) * strength));
    targetRef.current = { x: dx, y: dy };
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(stepAnimation);
    }
  };

  const handlePointerLeave = () => {
    targetRef.current = { x: 0, y: 0 };
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(stepAnimation);
    }
  };

  return (
    <div
      ref={outerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`magnetic-outer ${className}`.trim()}
    >
      <div ref={innerRef} className="magnetic-inner">
        {children}
      </div>
    </div>
  );
}
