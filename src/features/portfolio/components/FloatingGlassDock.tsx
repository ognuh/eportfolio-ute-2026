"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import type { Locale } from "@/types/portfolio";
import { DocumentIcon, ShieldSealIcon } from "@/components/Icons";
import { gaussianFalloff } from "@/lib/physics";
import { playTactileFeedback } from "@/lib/tactile-audio";
import type { QuickNavItem } from "../types";

interface FloatingGlassDockProps {
  items: QuickNavItem[];
  activeSection: string;
  onSelect: (id: string) => void;
  locale: Locale;
}

export function FloatingGlassDock({
  items,
  activeSection,
  onSelect,
  locale,
}: FloatingGlassDockProps) {
  const [mounted, setMounted] = useState(false);
  const dockRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const pointerXRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const [capsule, setCapsule] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  useEffect(() => {
    setMounted(true);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // Measure sliding active capsule position cleanly whenever activeSection or viewport changes
  useEffect(() => {
    if (!mounted) return;
    const syncCapsule = () => {
      const el = itemRefs.current[activeSection];
      if (!el) return;
      setCapsule({
        left: el.offsetLeft,
        width: el.offsetWidth,
        ready: true,
      });
    };
    syncCapsule();
    window.addEventListener("resize", syncCapsule);
    return () => window.removeEventListener("resize", syncCapsule);
  }, [activeSection, mounted, items]);

  // Auto-center active section pill on narrow/mobile screens
  useEffect(() => {
    if (!mounted || typeof window === "undefined" || window.innerWidth >= 768) return;
    const el = itemRefs.current[activeSection];
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [activeSection, mounted]);

  const applyDockMagnification = () => {
    rafRef.current = null;
    const dock = dockRef.current;
    if (!dock) return;
    const buttons = dock.querySelectorAll<HTMLElement>("[data-dock-magnify]");
    const pointerX = pointerXRef.current;

    if (pointerX === null) {
      buttons.forEach((btn) => {
        btn.style.transform = "";
      });
      return;
    }

    const dockRect = dock.getBoundingClientRect();
    const localX = pointerX - dockRect.left + dock.scrollLeft;

    buttons.forEach((btn) => {
      const centerX = btn.offsetLeft + btn.offsetWidth / 2;
      const distance = Math.abs(localX - centerX);
      const proximity = gaussianFalloff(distance, 54);
      const scale = 1 + proximity * 0.18;
      const lift = proximity * -3.5;
      btn.style.transform =
        proximity > 0.02
          ? `translate3d(0, ${lift.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`
          : "";
    });
  };

  const handleDockPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      (window.innerWidth < 640 ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }
    pointerXRef.current = e.clientX;
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(applyDockMagnification);
    }
  };

  const handleDockPointerLeave = () => {
    pointerXRef.current = null;
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(applyDockMagnification);
    }
  };

  const openCommandPalette = () => {
    window.dispatchEvent(new CustomEvent("ep:open-palette"));
  };

  const isEn = locale === "en";

  const dockMarkup = (
    <nav
      aria-label={isEn ? "Quick section dock M1 to M7" : "Thanh điều hướng Dock M1 đến M7"}
      className="floating-dock-shell no-print"
    >
      <div
        ref={dockRef}
        onPointerMove={handleDockPointerMove}
        onPointerLeave={handleDockPointerLeave}
        className="floating-glass-dock no-scrollbar"
      >
        {/* Sliding Active Capsule */}
        {capsule.ready && (
          <span
            aria-hidden="true"
            className="dock-active-capsule"
            style={{
              width: `${capsule.width}px`,
              transform: `translate3d(${capsule.left}px, 0, 0)`,
            }}
          />
        )}

        {items.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <a
              key={item.id}
              ref={(el) => {
                itemRefs.current[item.id] = el;
              }}
              href={`#${item.id}`}
              onClick={() => {
                playTactileFeedback("tick", 4);
                onSelect(item.id);
              }}
              aria-current={isActive ? "location" : undefined}
              data-dock-magnify
              className={`dock-item-btn ${isActive ? "is-active" : ""}`}
            >
              <span className="dock-item-tooltip" aria-hidden="true">
                {item.code} / {item.label}
              </span>
              <span className="font-mono-tech text-[11.5px] sm:text-xs font-bold tracking-tight">
                {item.code}
              </span>
            </a>
          );
        })}

        <span
          aria-hidden="true"
          className="w-px h-5 mx-0.5 sm:mx-1 shrink-0"
          style={{ backgroundColor: "var(--border-hairline)" }}
        />

        {/* Quick Command Palette button (available on both Mobile & Desktop!) */}
        <button
          type="button"
          onClick={openCommandPalette}
          data-dock-magnify
          aria-label={isEn ? "Open quick command palette" : "Mở bảng lệnh nhanh"}
          className="dock-item-btn"
          style={{ color: "var(--ink-primary)" }}
        >
          <span className="dock-item-tooltip" aria-hidden="true">
            {isEn ? "Commands (Ctrl+K)" : "Lệnh nhanh (Ctrl+K)"}
          </span>
          <span className="font-mono-tech text-[11px] font-bold">⌘K</span>
        </button>

        <Link
          href="/cv"
          data-dock-magnify
          aria-label={isEn ? "View & Download CV (PDF)" : "Xem & tải CV (PDF)"}
          className="dock-item-btn dock-desktop-only"
          style={{ color: "var(--ink-primary)" }}
        >
          <span className="dock-item-tooltip" aria-hidden="true">
            {isEn ? "CV Studio (PDF)" : "Xem & tải CV (PDF)"}
          </span>
          <DocumentIcon className="w-4 h-4" />
        </Link>

        <Link
          href="/verify"
          data-dock-magnify
          aria-label={isEn ? "Verify Credentials" : "Cổng xác thực Ed25519"}
          className="dock-item-btn dock-desktop-only"
          style={{ color: "var(--accent-seal)" }}
        >
          <span className="dock-item-tooltip" aria-hidden="true">
            {isEn ? "Verify Credentials" : "Xác thực Ed25519"}
          </span>
          <ShieldSealIcon className="w-4 h-4" />
        </Link>
      </div>
    </nav>
  );

  if (mounted && typeof document !== "undefined") {
    return createPortal(dockMarkup, document.body);
  }
  return dockMarkup;
}
