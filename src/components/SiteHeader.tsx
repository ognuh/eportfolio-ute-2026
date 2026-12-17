"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAppContext } from "@/components/AppProviders";
import {
  CloseMarkIcon,
  MenuLinesIcon,
  MoonModeIcon,
  ShieldSealIcon,
  SunModeIcon,
} from "@/components/Icons";

interface SiteHeaderProps {
  domainName: string;
  ownerName: string;
}

export function SiteHeader({ domainName, ownerName }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme, locale, toggleLocale, session, setSession } =
    useAppContext();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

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
    { href: "/cv", label: locale === "vi" ? "CV PDF" : "CV PDF" },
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
    <header
      className="no-print sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor:
          theme === "dark" ? "rgba(17, 26, 46, 0.88)" : "rgba(255, 255, 255, 0.9)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 min-h-[44px] min-w-0 flex-1 md:flex-none"
          aria-label={`${ownerName} (${domainName})`}
        >
          <span
            className="w-8 h-8 rounded-md flex items-center justify-center font-bold text-[11px] tracking-tight shrink-0"
            style={{
              backgroundColor: "var(--btn-primary-bg)",
              color: "var(--btn-primary-fg)",
            }}
          >
            PNH
          </span>
          <span className="flex flex-col leading-tight min-w-0">
            <span
              className="font-bold text-sm truncate"
              style={{ color: "var(--ink-primary)" }}
            >
              {ownerName}
            </span>
            <span
              className="font-mono-tech text-[11px] truncate"
              style={{ color: "var(--accent-seal)" }}
            >
              {domainName}
            </span>
          </span>
        </Link>

        {/* Desktop & tablet navigation */}
        <nav
          aria-label={locale === "vi" ? "Điều hướng chính" : "Primary navigation"}
          className="hidden md:flex items-center gap-1"
        >
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="min-h-[44px] px-3.5 inline-flex items-center text-sm rounded-lg transition-colors whitespace-nowrap"
                style={{
                  color: active ? "var(--brand-primary)" : "var(--ink-secondary)",
                  backgroundColor: active ? "var(--bg-subtle)" : "transparent",
                  fontWeight: active ? 600 : 500,
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Utility controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLocale}
            className="hidden sm:inline-flex min-h-[44px] min-w-[44px] px-2.5 rounded-lg border items-center justify-center text-xs font-semibold transition-colors"
            style={{
              borderColor: "var(--border-subtle)",
              color: "var(--ink-secondary)",
              backgroundColor: "var(--bg-surface)",
            }}
            aria-label={
              locale === "vi"
                ? "Chuyển sang tiếng Anh"
                : "Switch to Vietnamese"
            }
          >
            {locale === "vi" ? "EN" : "VI"}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="min-h-[44px] min-w-[44px] px-2.5 rounded-lg border inline-flex items-center justify-center transition-colors"
            style={{
              borderColor: "var(--border-subtle)",
              color: "var(--ink-secondary)",
              backgroundColor: "var(--bg-surface)",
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

          <div className="hidden md:flex items-center gap-2">
            {session ? (
              <button
                type="button"
                onClick={handleLogout}
                className="btn-secondary text-xs"
              >
                {locale === "vi" ? "Đăng xuất" : "Sign out"} ({session.role})
              </button>
            ) : (
              <Link href="/login" className="btn-primary text-xs px-3.5">
                <ShieldSealIcon className="w-4 h-4" />
                <span>{locale === "vi" ? "Đăng nhập" : "Sign in"}</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Trigger (fits cleanly at 375px with >= 44px touch target) */}
          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className="md:hidden min-h-[44px] px-3 rounded-lg border inline-flex items-center gap-1.5 text-xs font-semibold shrink-0"
            style={{
              borderColor: "var(--border-control)",
              color: "var(--ink-primary)",
              backgroundColor: "var(--bg-surface)",
            }}
          >
            {mobileOpen ? <CloseMarkIcon /> : <MenuLinesIcon />}
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-label={locale === "vi" ? "Trình đơn di động" : "Mobile navigation"}
          className="md:hidden border-t px-4 py-4 space-y-3"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
            boxShadow: "var(--shadow-overlay)",
          }}
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className="min-h-[44px] px-3 rounded-lg flex items-center text-sm"
                  style={{
                    backgroundColor: active ? "var(--bg-subtle)" : "transparent",
                    color: active ? "var(--brand-primary)" : "var(--ink-primary)",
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
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <button
              type="button"
              onClick={toggleLocale}
              className="sm:hidden btn-secondary w-full text-sm"
            >
              {locale === "vi" ? "Ngôn ngữ: Tiếng Việt (đổi sang EN)" : "Language: English (switch to VI)"}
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
                <ShieldSealIcon className="w-4 h-4" />
                <span>
                  {locale === "vi" ? "Đăng nhập Quản trị / Xác thực" : "Admin / Verifier Sign in"}
                </span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
