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

const CommandPalette = dynamic(
  () => import("@/components/CommandPalette").then((mod) => mod.CommandPalette),
  { ssr: false }
);

interface SiteHeaderProps {
  domainName: string;
  ownerName: string;
}

export function SiteHeader({ domainName, ownerName }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme, locale, toggleLocale, session, setSession, soundEnabled, toggleSound } =
    useAppContext();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setMobileOpen(false);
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

  const navItems = [
    { href: "/", label: locale === "vi" ? "Hồ sơ" : "Portfolio" },
    { href: "/blueprint", label: locale === "vi" ? "Phác thảo V1" : "Blueprint" },
    { href: "/verify", label: locale === "vi" ? "Xác thực" : "Verify" },
    { href: "/cv", label: locale === "vi" ? "CV / PDF" : "Resume" },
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

  return (
    <>
      <header
        className="no-print sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor:
            theme === "dark" ? "rgba(8, 9, 12, 0.78)" : "rgba(252, 252, 251, 0.86)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div
          aria-hidden="true"
          className="scroll-progress-bar no-print absolute bottom-0 left-0 right-0 h-[2px] pointer-events-none"
          style={{ backgroundColor: "var(--accent-seal)" }}
        />
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 min-h-[44px] min-w-0 flex-1 lg:flex-none"
            aria-label={`${ownerName} (${domainName})`}
            title={
              locale === "vi"
                ? "Tên miền .id.vn đã xác thực eKYC"
                : "eKYC verified .id.vn domain"
            }
          >
            <span
              className="font-mono-tech font-semibold text-sm tracking-tight truncate"
              style={{ color: "var(--ink-primary)" }}
            >
              {domainName}
            </span>
          </Link>

          <nav
            aria-label={locale === "vi" ? "Điều hướng chính" : "Primary navigation"}
            className="hidden lg:flex items-center gap-1"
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
                  className="group relative min-h-[44px] px-3 inline-flex items-center text-sm transition-colors duration-150 whitespace-nowrap hover:text-[var(--ink-primary)]"
                  style={{
                    color: active ? "var(--ink-primary)" : "var(--ink-muted)",
                    fontWeight: active ? 600 : 500,
                  }}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 left-3 right-3 h-[2px] origin-left transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      active
                        ? "scale-x-100 opacity-100"
                        : "scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-45"
                    }`}
                    style={{ backgroundColor: "var(--accent-seal)" }}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden sm:inline-flex min-h-[36px] px-3 rounded-lg border items-center gap-1.5 font-mono-tech text-[11px] font-medium transition-colors hover:bg-[var(--bg-subtle)]"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-hairline)",
                color: "var(--ink-muted)",
              }}
              aria-label={
                locale === "vi"
                  ? "Mở bảng điều hướng nhanh (Ctrl+K)"
                  : "Open quick command palette (Ctrl+K)"
              }
            >
              <span>Ctrl K</span>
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
              className="sound-gate-btn min-h-[40px] min-w-[40px] rounded-lg inline-flex items-center justify-center transition-colors hover:bg-[var(--bg-subtle)]"
              style={{ color: soundEnabled ? "var(--accent-seal)" : "var(--ink-muted)" }}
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
              className="hidden sm:inline-flex min-h-[44px] min-w-[40px] px-2.5 rounded-lg items-center justify-center text-xs font-semibold transition-colors hover:bg-[var(--bg-subtle)]"
              style={{ color: "var(--ink-secondary)" }}
              aria-label={
                locale === "vi" ? "Chuyển sang tiếng Anh" : "Switch to Vietnamese"
              }
            >
              {locale === "vi" ? "EN" : "VI"}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="min-h-[44px] min-w-[44px] rounded-lg inline-flex items-center justify-center transition-colors hover:bg-[var(--bg-subtle)]"
              style={{ color: "var(--ink-secondary)" }}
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
                  className="btn-secondary text-xs py-1.5 px-3.5 min-h-[38px]"
                >
                  {locale === "vi" ? "Đăng xuất" : "Sign out"} ({session.role})
                </button>
              ) : (
                <Link href="/login" className="btn-secondary text-xs py-1.5 px-3.5 min-h-[38px]">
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
              className="lg:hidden min-h-[44px] px-3 rounded-lg inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 hover:bg-[var(--bg-subtle)]"
              style={{ color: "var(--ink-primary)" }}
            >
              {mobileOpen ? <CloseMarkIcon /> : <MenuLinesIcon />}
              <span>Menu</span>
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            id="mobile-nav-drawer"
            role="dialog"
            aria-label={locale === "vi" ? "Trình đơn di động" : "Mobile navigation"}
            className="drawer-enter lg:hidden border-t px-4 py-4 space-y-3"
            style={{
              backgroundColor: "var(--bg-canvas)",
              borderColor: "var(--border-hairline)",
              boxShadow: "var(--shadow-overlay)",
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
                    className="min-h-[44px] px-3 rounded-md flex items-center text-sm"
                    style={{
                      backgroundColor: active ? "var(--bg-subtle)" : "transparent",
                      color: active ? "var(--ink-primary)" : "var(--ink-secondary)",
                      fontWeight: active ? 600 : 500,
                    }}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <div
              className="pt-3 border-t flex flex-col gap-2"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setPaletteOpen(true);
                }}
                className="sm:hidden btn-secondary w-full text-sm"
              >
                {locale === "vi" ? "Tìm nhanh M1-M7 & Thao tác" : "Quick Jump (M1-M7)"}
              </button>
              <button
                type="button"
                onClick={toggleLocale}
                className="sm:hidden btn-secondary w-full text-sm"
              >
                {locale === "vi"
                  ? "Ngôn ngữ: Tiếng Việt (đổi sang EN)"
                  : "Language: English (switch to VI)"}
              </button>
              {session ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-secondary w-full text-sm"
                >
                  {locale === "vi" ? "Đăng xuất" : "Sign out"} ({session.role})
                </button>
              ) : (
                <Link href="/login" className="btn-primary w-full text-sm">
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
