"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { Locale } from "@/types/portfolio";
import { playTactileFeedback } from "@/lib/tactile-audio";
import type { QuickNavItem } from "../types";

interface FloatingGlassDockProps {
  items: QuickNavItem[];
  activeSection: string;
  onSelect: (id: string) => void;
  locale: Locale;
}

/**
 * Alche.studio-inspired Left-Edge Vertical Spatial Rail (desktop xl+ only).
 * Stays compact (~64px wide) so it never overlaps the 1240px centered column on 1440px screens;
 * section labels appear in a sleek floating tooltip on hover/focus.
 */
export function FloatingGlassDock({
  items,
  activeSection,
  onSelect,
  locale,
}: FloatingGlassDockProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const openCommandPalette = () => {
    playTactileFeedback("tick", 4);
    window.dispatchEvent(new CustomEvent("ep:open-palette"));
  };

  const isEn = locale === "en";

  const railMarkup = (
    <nav
      aria-label={isEn ? "Section scroll rail M1 to M7" : "Thanh chỉ báo phân cảnh M1 đến M7"}
      className="no-print hidden xl:flex fixed left-4 top-1/2 -translate-y-1/2 z-30 flex-col items-start gap-3.5"
    >
      {items.map((item) => {
        const isActive = activeSection === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            onClick={() => {
              playTactileFeedback("tick", 4);
              onSelect(item.id);
            }}
            aria-current={isActive ? "location" : undefined}
            aria-label={`${item.code} - ${item.label}`}
            className="group relative flex items-center gap-2 py-0.5 focus-visible:outline-offset-4"
          >
            <span
              aria-hidden="true"
              className="h-[1.5px] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                width: isActive ? "22px" : "10px",
                backgroundColor: isActive ? "var(--accent-seal)" : "var(--ink-muted)",
                opacity: isActive ? 1 : 0.6,
              }}
            />
            <span
              className="font-mono-tech text-[10px] tracking-[0.1em] uppercase transition-colors"
              style={{
                color: isActive ? "var(--accent-seal)" : "var(--ink-muted)",
                fontWeight: isActive ? 600 : 400,
              }}
            >
              {item.code}
            </span>
            <span
              aria-hidden="true"
              className="absolute left-full ml-2.5 px-2.5 py-1 rounded-full border backdrop-blur-md text-[10.5px] tracking-wide whitespace-nowrap pointer-events-none opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0"
              style={{
                backgroundColor: "var(--dock-bg)",
                borderColor: "var(--border-hairline)",
                color: "var(--ink-primary)",
              }}
            >
              {item.label}
            </span>
          </a>
        );
      })}

      <button
        type="button"
        onClick={openCommandPalette}
        aria-label={isEn ? "Open quick command palette" : "Mở bảng lệnh nhanh"}
        className="mt-2 pt-2.5 border-t flex items-center gap-1.5 font-mono-tech text-[9.5px] tracking-[0.1em] uppercase transition-colors hover:text-[var(--accent-seal)]"
        style={{
          borderColor: "var(--border-hairline)",
          color: "var(--ink-muted)",
        }}
      >
        <span>⌘K</span>
      </button>
    </nav>
  );

  if (mounted && typeof document !== "undefined") {
    return createPortal(railMarkup, document.body);
  }
  return null;
}
