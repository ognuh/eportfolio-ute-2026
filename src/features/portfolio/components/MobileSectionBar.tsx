"use client";

import React from "react";
import type { Locale } from "@/types/portfolio";

export interface QuickNavItem {
  id: string;
  code: string;
  label: string;
}

interface MobileSectionBarProps {
  items: QuickNavItem[];
  activeSection: string;
  onSelect: (id: string) => void;
  navRefs: React.MutableRefObject<Record<string, HTMLAnchorElement | null>>;
  locale: Locale;
}

export function MobileSectionBar({
  items,
  activeSection,
  onSelect,
  navRefs,
  locale,
}: MobileSectionBarProps) {
  return (
    <nav
      aria-label={locale === "vi" ? "Điều hướng nhanh M1 đến M7" : "Quick jump M1 to M7"}
      className="lg:hidden sticky top-14 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: "var(--bg-canvas)",
        borderColor: "var(--border-hairline)",
      }}
    >
      <div className="relative max-w-[1240px] mx-auto">
        <div className="px-4 sm:px-6 pr-10 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1">
            {items.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  ref={(el) => {
                    navRefs.current[item.id] = el;
                  }}
                  href={`#${item.id}`}
                  onClick={() => onSelect(item.id)}
                  aria-current={isActive ? "location" : undefined}
                  className="relative min-h-[44px] px-2.5 inline-flex items-center gap-1.5 text-xs whitespace-nowrap transition-colors duration-150 shrink-0"
                  style={{
                    color: isActive ? "var(--ink-primary)" : "var(--ink-muted)",
                    fontWeight: isActive ? 600 : 500,
                  }}
                >
                  <span
                    className="font-mono-tech text-[11px] font-semibold"
                    style={{
                      color: isActive ? "var(--accent-seal)" : "var(--ink-muted)",
                    }}
                  >
                    {item.code}
                  </span>
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 left-2.5 right-2.5 h-[2px] origin-center transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"
                    }`}
                    style={{ backgroundColor: "var(--accent-seal)" }}
                  />
                </a>
              );
            })}
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 bottom-0 w-10"
          style={{
            background: "linear-gradient(to left, var(--bg-canvas) 25%, transparent)",
          }}
        />
      </div>
    </nav>
  );
}
