"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { SPRING_PRESETS, isSpringSettled, stepSpring2D } from "@/lib/physics";
import { playTactileFeedback } from "@/lib/tactile-audio";

interface SlotButtonBaseProps {
  children: React.ReactNode;
  hoverLabel?: React.ReactNode;
  className?: string;
  strength?: number;
  icon?: React.ReactNode;
}

type SlotButtonProps =
  | (SlotButtonBaseProps & {
      href: string;
      onClick?: () => void;
      type?: never;
    })
  | (SlotButtonBaseProps & {
      href?: never;
      onClick?: () => void;
      type?: "button" | "submit" | "reset";
    });

/**
 * Alche-inspired dual-track SlotButton driven by a semi-implicit Euler spring magnet.
 * Keeps the outer hit-area stationary to eliminate hover jitter.
 */
export function SlotButton({
  children,
  hoverLabel,
  className = "btn-primary px-5",
  strength = 0.14,
  icon,
  href,
  onClick,
  type = "button",
}: SlotButtonProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const springRef = useRef({ x: 0, y: 0, vx: 0, vy: 0 });
  const targetRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const tick = (now: number) => {
    const inner = innerRef.current;
    if (!inner) {
      rafRef.current = null;
      return;
    }
    const dt = (now - lastTimeRef.current) / 1000;
    lastTimeRef.current = now;

    springRef.current = stepSpring2D(
      springRef.current,
      targetRef.current.x,
      targetRef.current.y,
      SPRING_PRESETS.magneticSlot,
      dt
    );

    const s = springRef.current;
    const settledX = isSpringSettled({ position: s.x, velocity: s.vx }, targetRef.current.x, 0.04, 0.25);
    const settledY = isSpringSettled({ position: s.y, velocity: s.vy }, targetRef.current.y, 0.04, 0.25);

    if (settledX && settledY) {
      s.x = targetRef.current.x;
      s.y = targetRef.current.y;
      s.vx = 0;
      s.vy = 0;
      inner.style.transform =
        s.x === 0 && s.y === 0 ? "" : `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0)`;
      rafRef.current = null;
      return;
    }

    inner.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0)`;
    rafRef.current = window.requestAnimationFrame(tick);
  };

  const kickLoop = () => {
    if (rafRef.current === null) {
      lastTimeRef.current = performance.now();
      rafRef.current = window.requestAnimationFrame(tick);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const outer = outerRef.current;
    if (!outer) return;
    const rect = outer.getBoundingClientRect();
    const dx = Math.max(-7, Math.min(7, (e.clientX - (rect.left + rect.width / 2)) * strength));
    const dy = Math.max(-4.5, Math.min(4.5, (e.clientY - (rect.top + rect.height / 2)) * strength));
    targetRef.current = { x: dx, y: dy };
    kickLoop();
  };

  const handlePointerEnter = () => {
    playTactileFeedback("tick", 0);
  };

  const handlePointerLeave = () => {
    targetRef.current = { x: 0, y: 0 };
    kickLoop();
  };

  const content = (
    <span className="inline-flex items-center gap-2">
      {icon}
      <span className="slot-btn-track">
        <span className="slot-btn-face">{children}</span>
        <span className="slot-btn-face slot-btn-face-alt" aria-hidden="true">
          {hoverLabel ?? children}
        </span>
      </span>
    </span>
  );

  return (
    <div
      ref={outerRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className="magnetic-outer"
    >
      <div ref={innerRef} className="magnetic-inner">
        {href ? (
          <Link
            href={href}
            onClick={() => {
              playTactileFeedback("tick", 4);
              onClick?.();
            }}
            className={`slot-btn ${className}`}
          >
            {content}
          </Link>
        ) : (
          <button
            type={type}
            onClick={() => {
              playTactileFeedback("tick", 4);
              onClick?.();
            }}
            className={`slot-btn ${className}`}
          >
            {content}
          </button>
        )}
      </div>
    </div>
  );
}
