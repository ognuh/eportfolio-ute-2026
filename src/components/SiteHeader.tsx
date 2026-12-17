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
    { href: "/", label: locale === "vi" ? "Dashboard" : "Dashboard" },
    { href: "/blueprint", label: locale === "vi" ? "Phác thảo V1" : "Blueprint R1" },
    { href: "/verify", label: locale === "vi" ? "Xác thực" : "Verify" },
    { href: "/cv", label: locale === "vi" ? "CV PDF" : "CV PDF" },
    ...(session?.role === "ADMIN"
      ? [{ href: "/admin", label: locale === "vi" ? "Quản trị" : "Admin" }]
      : []),
    ...(session?.role === "VERIFIER"
      ? [{ href: "/verifier", label: locale === "vi" ? "Duyệt minh chứng" : "Verifier" }]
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
      className="no-print sticky top-0 z-40 border-b"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 min-h-[44px] pr-2"
          aria-label={`${ownerName} (${domainName})`}
        >
          <span
            className="w-8 h-8 rounded flex items-center justify-center font-bold text-xs tracking-tight shrink-0"
            style={{
              backgroundColor: "var(--brand-primary)",
              color: "var(--brand-on-primary)",
            }}
          >
            PH
          </span>
          <span className="flex flex-col leading-tight min-w-0">
            <span className="font-bold text-sm truncate" style={{ color: "var(--ink-primary)" }}>
              {ownerName}
            </span>
            <span
              className="font-mono-tech text-xs truncate"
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
                className="min-h-[44px] px-3 inline-flex items-center text-sm font-medium rounded-md transition-colors"
                style={{
                  color: active ? "var(--brand-primary)" : "var(--ink-secondary)",
                  backgroundColor: active ? "var(--bg-subtle)" : "transparent",
                  fontWeight: active ? 700 : 500,
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Utility controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLocale}
            className="min-h-[44px] min-w-[44px] px-2.5 rounded-md border text-xs font-semibold"
            style={{
              borderColor: "var(--border-control)",
              color: "var(--ink-primary)",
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
            className="min-h-[44px] min-w-[44px] px-2.5 rounded-md border inline-flex items-center justify-center"
            style={{
              borderColor: "var(--border-control)",
              color: "var(--ink-primary)",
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
              <Link href="/login" className="btn-primary text-xs">
                <ShieldSealIcon className="w-4 h-4" />
                <span>{locale === "vi" ? "Đăng nhập" : "Sign in"}</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Trigger with explicit text label (antislop-layoutmobile) */}
          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className="md:hidden min-h-[44px] px-3 rounded-md border inline-flex items-center gap-1.5 text-sm font-semibold"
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
          className="md:hidden border-t px-4 py-4 space-y-2"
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
                  className="min-h-[44px] px-3 rounded-md flex items-center text-sm"
                  style={{
                    backgroundColor: active ? "var(--bg-subtle)" : "transparent",
                    color: active ? "var(--brand-primary)" : "var(--ink-primary)",
                    fontWeight: active ? 700 : 500,
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="pt-2 border-t" style={{ borderColor: "var(--border-subtle)" }}>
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
