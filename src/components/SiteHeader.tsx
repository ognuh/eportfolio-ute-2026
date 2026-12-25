"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { useAppContext } from "@/components/AppProviders";
import {
  CloseMarkIcon,
  MenuLinesIcon,
  MoonModeIcon,
  SunModeIcon,
} from "@/components/Icons";
import { emitSpatialHudToggle } from "@/lib/spatial-events";
import { playTactileFeedback } from "@/lib/tactile-audio";
import type { AdaptiveLens } from "@/features/personalization/intent-engine";

const CommandPalette = dynamic(
  () => import("@/components/CommandPalette").then((mod) => mod.CommandPalette),
  { ssr: false }
);

interface SiteHeaderProps {
  domainName: string;
  ownerName: string;
}

const SECTION_SHORTCUTS = [
  { id: "m1-dinh-danh", code: "M1" },
  { id: "m2-hoc-van", code: "M2" },
  { id: "m3-nang-luc", code: "M3" },
  { id: "m4-du-an", code: "M4" },
  { id: "m5-chung-chi", code: "M5" },
  { id: "m6-hoat-dong", code: "M6" },
  { id: "m7-nhat-ky", code: "M7" },
];

const LENS_CYCLE: AdaptiveLens[] = ["JUDGE", "RECRUITER", "ENGINEER"];

function lensShortTag(lens: AdaptiveLens): string {
  if (lens === "RECRUITER") return "HR";
  if (lens === "ENGINEER") return "DEV";
  return "JUDGE";
}

export function SiteHeader({ domainName, ownerName }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    theme,
    toggleTheme,
    locale,
    toggleLocale,
    session,
    setSession,
    soundEnabled,
    toggleSound,
    lens,
    lensMode,
    setLensOverride,
  } = useAppContext();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [showSoundPrompt, setShowSoundPrompt] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);

  const brandBase = domainName.split(".")[0]?.toUpperCase() || "PHAMHUNG08";
  const brandSuffix = domainName.includes(".") ? `.${domainName.split(".").slice(1).join(".")}` : "";

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/") {
      setShowSoundPrompt(false);
      return;
    }
    try {
      if (window.sessionStorage.getItem("ep-sound-prompted") === "1") {
        return;
      }
      setShowSoundPrompt(true);
    } catch {
      setShowSoundPrompt(false);
    }

    const onScroll = () => {
      if (window.scrollY > 120) {
        setShowSoundPrompt(false);
        try {
          window.sessionStorage.setItem("ep-sound-prompted", "1");
        } catch {
          // Ignore storage failures
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    const onOpenPalette = () => setPaletteOpen(true);
    window.addEventListener("keydown", onGlobalKey);
    window.addEventListener("ep:open-palette", onOpenPalette);
    return () => {
      window.removeEventListener("keydown", onGlobalKey);
      window.removeEventListener("ep:open-palette", onOpenPalette);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const dismissSoundPrompt = (enableAudio: boolean) => {
    setShowSoundPrompt(false);
    try {
      window.sessionStorage.setItem("ep-sound-prompted", "1");
    } catch {
      // Ignore storage failures
    }
    if (enableAudio && !soundEnabled) {
      toggleSound();
    }
  };

  const cycleLens = () => {
    const idx = LENS_CYCLE.indexOf(lens);
    const next = LENS_CYCLE[(idx + 1) % LENS_CYCLE.length];
    setLensOverride(next);
    playTactileFeedback("detent", 6);
  };

  const navItems = [
    { href: "/", label: locale === "vi" ? "Hồ sơ" : "Portfolio" },
    { href: "/blueprint", label: locale === "vi" ? "Phác thảo" : "Blueprint" },
    { href: "/verify", label: locale === "vi" ? "Xác thực" : "Verify" },
    { href: "/cv", label: locale === "vi" ? "CV" : "Resume" },
    ...(session?.role === "ADMIN"
      ? [{ href: "/admin", label: locale === "vi" ? "Quản trị" : "Admin" }]
      : []),
    ...(session?.role === "VERIFIER"
      ? [{ href: "/verifier", label: locale === "vi" ? "Duyệt" : "Verifier" }]
      : []),
  ];

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setSession(null);
    router.push("/");
    router.refresh();
  };

  const headerBg =
    theme === "dark"
      ? "linear-gradient(180deg, rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0) 100%)"
      : "linear-gradient(180deg, rgba(252, 252, 251, 0.88) 0%, rgba(252, 252, 251, 0) 100%)";

  return (
    <>
      <header
        className="no-print sticky top-0 z-40"
        style={{ background: headerBg }}
      >
        <div
          aria-hidden="true"
          className="scroll-progress-bar no-print absolute top-0 left-0 right-0 h-[1.5px] pointer-events-none"
          style={{ backgroundColor: "var(--accent-seal)" }}
        />

        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 min-h-[44px] min-w-0"
            aria-label={`${ownerName} (${domainName})`}
            title={
              locale === "vi"
                ? "Tên miền .id.vn đã xác thực eKYC"
                : "eKYC verified .id.vn domain"
            }
          >
            <span
              className="text-xs font-semibold uppercase tracking-[0.14em] whitespace-nowrap"
              style={{ color: "var(--ink-primary)" }}
            >
              {brandBase}
            </span>
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: "var(--accent-seal)" }}
            />
            {brandSuffix && (
              <span
                className="hidden sm:inline font-mono-tech text-[11px] tracking-[0.06em] whitespace-nowrap"
                style={{ color: "var(--ink-muted)" }}
              >
                / {brandSuffix}
              </span>
            )}
          </Link>

          <nav
            aria-label={locale === "vi" ? "Điều hướng chính" : "Primary navigation"}
            className="hidden lg:flex items-center gap-5"
          >
            {navItems.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => router.prefetch(item.href)}
                  onFocus={() => router.prefetch(item.href)}
                  aria-current={active ? "page" : undefined}
                  className="group relative min-h-[40px] inline-flex items-center text-[11.5px] tracking-[0.08em] uppercase transition-colors duration-150 whitespace-nowrap hover:text-[var(--ink-primary)]"
                  style={{
                    color: active ? "var(--ink-primary)" : "var(--ink-muted)",
                    fontWeight: active ? 500 : 400,
                  }}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-1 left-0 right-0 h-[1px] origin-left transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      active
                        ? "scale-x-100 opacity-100"
                        : "scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-50"
                    }`}
                    style={{ backgroundColor: "var(--accent-seal)" }}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={cycleLens}
              title={
                locale === "vi"
                  ? "Đổi nhanh thấu kính thích ứng (Giám khảo / Tuyển dụng / Kỹ sư)"
                  : "Cycle adaptive lens (Judge / Recruiter / Engineer)"
              }
              className="hidden lg:inline-flex h-8 px-3 rounded-full border items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.08em] uppercase transition-colors hover:border-[var(--accent-seal)] backdrop-blur-md"
              style={{
                backgroundColor: "var(--dock-bg)",
                borderColor: "var(--border-hairline)",
                color: "var(--ink-secondary)",
              }}
            >
              <span style={{ color: "var(--ink-muted)" }}>LENS:</span>
              <span style={{ color: "var(--accent-seal)" }}>{lensShortTag(lens)}</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              title={
                soundEnabled
                  ? locale === "vi"
                    ? "Tắt âm thanh tương tác"
                    : "Mute tactile audio"
                  : locale === "vi"
                    ? "Bật âm thanh tương tác (Web Audio)"
                    : "Enable tactile audio (Web Audio)"
              }
              aria-label={
                soundEnabled
                  ? locale === "vi"
                    ? "Tắt âm thanh tương tác"
                    : "Mute tactile audio"
                  : locale === "vi"
                    ? "Bật âm thanh tương tác"
                    : "Enable tactile audio"
              }
              className="w-10 h-10 rounded-full border inline-flex items-center justify-center transition-transform duration-150 hover:scale-105 backdrop-blur-md"
              style={{
                backgroundColor: "var(--dock-bg)",
                borderColor: soundEnabled ? "var(--accent-seal)" : "var(--border-hairline)",
                color: soundEnabled ? "var(--accent-seal)" : "var(--ink-primary)",
              }}
            >
              <span className={`sound-bars ${soundEnabled ? "is-on" : ""}`} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </button>

            <button
              type="button"
              onClick={toggleLocale}
              className="hidden sm:inline-flex h-10 px-3 rounded-full border items-center justify-center font-mono-tech text-[10.5px] font-medium tracking-[0.08em] transition-colors hover:border-[var(--border-control)] backdrop-blur-md"
              style={{
                backgroundColor: "var(--dock-bg)",
                borderColor: "var(--border-hairline)",
                color: "var(--ink-secondary)",
              }}
              aria-label={
                locale === "vi" ? "Chuyển sang tiếng Anh" : "Switch to Vietnamese"
              }
            >
              {locale === "vi" ? "EN" : "VI"}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="w-10 h-10 rounded-full border inline-flex items-center justify-center transition-colors hover:border-[var(--border-control)] backdrop-blur-md"
              style={{
                backgroundColor: "var(--dock-bg)",
                borderColor: "var(--border-hairline)",
                color: "var(--ink-secondary)",
              }}
              aria-label={
                theme === "light"
                  ? locale === "vi"
                    ? "Chuyển sang giao diện tối"
                    : "Switch to dark theme"
                  : locale === "vi"
                    ? "Chuyển sang giao diện sáng"
                    : "Switch to light theme"
              }
            >
              {theme === "light" ? <MoonModeIcon /> : <SunModeIcon />}
            </button>

            <div className="hidden lg:flex items-center pl-1">
              {session ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="alche-pill-btn text-[11px] min-h-[38px] px-4 py-1.5"
                >
                  {locale === "vi" ? "Đăng xuất" : "Sign out"} ({session.role})
                </button>
              ) : (
                <Link href="/login" className="alche-pill-btn text-[11px] min-h-[38px] px-4 py-1.5">
                  {locale === "vi" ? "Đăng nhập" : "Sign in"}
                </Link>
              )}
            </div>

            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={
                mobileOpen
                  ? locale === "vi"
                    ? "Đóng trình đơn"
                    : "Close menu"
                  : locale === "vi"
                    ? "Mở trình đơn"
                    : "Open menu"
              }
              className="lg:hidden w-10 h-10 rounded-full border inline-flex items-center justify-center shrink-0 backdrop-blur-md transition-colors hover:border-[var(--border-control)]"
              style={{
                backgroundColor: "var(--dock-bg)",
                borderColor: mobileOpen ? "var(--accent-seal)" : "var(--border-hairline)",
                color: "var(--ink-primary)",
              }}
            >
              {mobileOpen ? <CloseMarkIcon className="w-4 h-4" /> : <MenuLinesIcon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Non-blocking subtle Sound Gate Prompt Pill */}
        {showSoundPrompt && !mobileOpen && (
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 flex justify-end pt-1 pointer-events-none">
            <div
              role="region"
              aria-label={locale === "vi" ? "Gợi ý âm thanh tương tác" : "Audio prompt"}
              className="pointer-events-auto inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border backdrop-blur-xl text-[10.5px]"
              style={{
                backgroundColor: "var(--dock-bg)",
                borderColor: "var(--border-hairline)",
                color: "var(--ink-secondary)",
              }}
            >
              <span className="font-mono-tech uppercase tracking-[0.08em]">
                {locale === "vi" ? "SOUND // Bật âm thanh?" : "SOUND // Enable audio?"}
              </span>
              <button
                type="button"
                onClick={() => dismissSoundPrompt(true)}
                className="font-mono-tech font-semibold uppercase tracking-[0.08em] px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: "var(--accent-seal)",
                  color: "var(--accent-on-seal)",
                }}
              >
                ON
              </button>
              <button
                type="button"
                onClick={() => dismissSoundPrompt(false)}
                className="font-mono-tech uppercase tracking-[0.08em] hover:underline"
                style={{ color: "var(--ink-muted)" }}
              >
                SKIP
              </button>
            </div>
          </div>
        )}

        {mobileOpen && (
          <div
            id="mobile-nav-drawer"
            role="dialog"
            aria-label={locale === "vi" ? "Trình đơn di động" : "Mobile navigation"}
            className="drawer-enter lg:hidden border-t border-b px-5 py-5 space-y-5 backdrop-blur-2xl"
            style={{
              backgroundColor: theme === "dark" ? "rgba(0, 0, 0, 0.94)" : "rgba(252, 252, 251, 0.96)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => {
                const active =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onMouseEnter={() => router.prefetch(item.href)}
                    onFocus={() => router.prefetch(item.href)}
                    aria-current={active ? "page" : undefined}
                    className="min-h-[44px] px-2 flex items-center justify-between text-base font-light tracking-tight border-b"
                    style={{
                      borderColor: "var(--border-hairline)",
                      color: active ? "var(--accent-seal)" : "var(--ink-primary)",
                    }}
                  >
                    <span>{item.label}</span>
                    {active && <span className="font-mono-tech text-[10px]">ACTIVE</span>}
                  </Link>
                );
              })}
            </div>

            {pathname === "/" && (
              <div className="space-y-2">
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.12em]" style={{ color: "var(--ink-muted)" }}>
                  {locale === "vi" ? "Phân cảnh M1 - M7" : "Sections M1 - M7"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SECTION_SHORTCUTS.map((s) => (
                    <a
                      key={s.id}
                      href={`#${s.id}`}
                      onClick={() => setMobileOpen(false)}
                      className="h-8 px-3 rounded-full border font-mono-tech text-[11px] inline-flex items-center"
                      style={{
                        borderColor: "var(--border-hairline)",
                        color: "var(--ink-secondary)",
                      }}
                    >
                      {s.code}
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.12em]" style={{ color: "var(--ink-muted)" }}>
                {locale === "vi" ? "Thấu kính thích ứng" : "Adaptive Lens"} ({lensMode.toUpperCase()})
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setLensOverride(null);
                    playTactileFeedback("tick", 4);
                  }}
                  className="h-8 px-3 rounded-full border font-mono-tech text-[10.5px]"
                  style={{
                    borderColor: lensMode === "auto" ? "var(--accent-seal)" : "var(--border-hairline)",
                    color: lensMode === "auto" ? "var(--accent-seal)" : "var(--ink-muted)",
                  }}
                >
                  Auto
                </button>
                {LENS_CYCLE.map((opt) => {
                  const active = lens === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setLensOverride(opt);
                        playTactileFeedback("detent", 6);
                      }}
                      className="h-8 px-3 rounded-full border text-[11px]"
                      style={{
                        borderColor: active ? "var(--accent-seal)" : "var(--border-hairline)",
                        color: active ? "var(--accent-seal)" : "var(--ink-secondary)",
                        backgroundColor: active ? "var(--bg-seal)" : "transparent",
                      }}
                    >
                      {opt === "JUDGE"
                        ? locale === "vi"
                          ? "Giám khảo"
                          : "Judge"
                        : opt === "RECRUITER"
                          ? locale === "vi"
                            ? "Tuyển dụng"
                            : "Recruiter"
                          : locale === "vi"
                            ? "Kỹ sư"
                            : "Engineer"}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  emitSpatialHudToggle(true);
                }}
                className="btn-secondary text-xs min-h-[40px]"
              >
                Stage Lab
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setPaletteOpen(true);
                }}
                className="btn-secondary text-xs min-h-[40px]"
              >
                Ctrl+K
              </button>
              <button
                type="button"
                onClick={toggleLocale}
                className="sm:hidden btn-secondary text-xs min-h-[40px] col-span-2"
              >
                {locale === "vi" ? "Language: EN" : "Ngôn ngữ: VI"}
              </button>
            </div>

            <div className="pt-1">
              {session ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-secondary w-full text-xs"
                >
                  {locale === "vi" ? "Đăng xuất" : "Sign out"} ({session.role})
                </button>
              ) : (
                <Link href="/login" className="btn-primary w-full text-xs">
                  {locale === "vi" ? "Đăng nhập Quản trị / Xác thực" : "Admin / Verifier Sign in"}
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {paletteOpen && (
        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          domainName={domainName}
          locale={locale}
        />
      )}
    </>
  );
}
