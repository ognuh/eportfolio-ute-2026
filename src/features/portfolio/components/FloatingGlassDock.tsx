"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import type { Locale } from "@/types/portfolio";
import { DocumentIcon, ShieldSealIcon } from "@/components/Icons";
import type { QuickNavItem } from "./MobileSectionBar";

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

  useEffect(() => {
    setMounted(true);
  }, []);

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

  const handleDockPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const dock = dockRef.current;
    if (!dock) return;
    const buttons = dock.querySelectorAll<HTMLElement>("[data-dock-magnify]");
    buttons.forEach((btn) => {
      const rect = btn.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const distance = Math.abs(e.clientX - centerX);
      const proximity = Math.max(0, 1 - distance / 110);
      const scale = 1 + proximity * 0.2;
      const lift = proximity * -4.5;
      btn.style.transform = `translate3d(0, ${lift.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
    });
  };

  const handleDockPointerLeave = () => {
    const dock = dockRef.current;
    if (!dock) return;
    const buttons = dock.querySelectorAll<HTMLElement>("[data-dock-magnify]");
    buttons.forEach((btn) => {
      btn.style.transform = "";
    });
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
        {items.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <a
              key={item.id}
              ref={(el) => {
                itemRefs.current[item.id] = el;
              }}
              href={`#${item.id}`}
              onClick={() => onSelect(item.id)}
              aria-current={isActive ? "location" : undefined}
              data-dock-magnify
              className={`dock-item-btn ${isActive ? "is-active" : ""}`}
            >
              <span className="dock-item-tooltip" aria-hidden="true">
                {item.code} / {item.label}
              </span>
              <span className="font-mono-tech text-xs font-bold tracking-tight">
                {item.code}
              </span>
            </a>
          );
        })}

        <span
          aria-hidden="true"
          className="dock-desktop-only w-px h-6 mx-1 shrink-0"
          style={{ backgroundColor: "var(--border-hairline)" }}
        />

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

  // Portal to document.body so position: fixed is always viewport-anchored regardless of route animations
  if (mounted && typeof document !== "undefined") {
    return createPortal(dockMarkup, document.body);
  }
  return dockMarkup;
}
