"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { PortfolioSnapshot } from "@/types/portfolio";
import { useAppContext } from "@/components/AppProviders";
import { DigitalCompetencySection } from "@/components/DigitalCompetencySection";
import { VerificationBadge } from "@/components/VerificationBadge";
import { CandidateAvatar } from "@/components/CandidateAvatar";
import { ProjectArchitectureVisual } from "@/components/ProjectArchitectureVisual";
import { ProjectPreviewImage } from "@/components/ProjectPreviewImage";
import { QrModal } from "@/components/QrModal";
import {
  DocumentIcon,
  KeyFingerprintIcon,
  QrCodeIcon,
  ShieldSealIcon,
} from "@/components/Icons";

interface DashboardClientProps {
  snapshot: PortfolioSnapshot;
  didWeb: string;
  publicKeyId: string;
}

const SECTION_IDS = [
  "m1-dinh-danh",
  "m2-hoc-van",
  "m3-nang-luc",
  "m4-du-an",
  "m5-chung-chi",
  "m6-hoat-dong",
  "m7-nhat-ky",
] as const;

export function DashboardClient({
  snapshot,
  didWeb,
  publicKeyId,
}: DashboardClientProps) {
  const { locale } = useAppContext();
  const [activeSection, setActiveSection] = useState<string>("m1-dinh-danh");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const toastTimerRef = useRef<number | null>(null);
  const [qrState, setQrState] = useState<{
    open: boolean;
    title: string;
    verifyCode: string;
    payloadHash?: string;
  }>({ open: false, title: "", verifyCode: "" });
  const mobileNavRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const { verifications, activities, profile } = snapshot;

  const verificationMap = useMemo(() => {
    const map = new Map<string, (typeof verifications)[number]>();
    for (const v of verifications) {
      map.set(v.verifyCode, v);
    }
    return map;
  }, [verifications]);

  const verifiedCount = verifications.filter(
    (v) => v.status === "VERIFIED"
  ).length;
  const coveredDomains = new Set(snapshot.skills.map((s) => s.domainCode)).size;

  const groupedActivities = useMemo(() => {
    const map = new Map<number, typeof activities>();
    for (const act of activities) {
      const list = map.get(act.year) || [];
      list.push(act);
      map.set(act.year, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
  }, [activities]);

  const featuredProjects = useMemo(
    () => snapshot.projects.filter((p) => p.featured),
    [snapshot.projects]
  );
  const standardProjects = useMemo(
    () => snapshot.projects.filter((p) => !p.featured),
    [snapshot.projects]
  );

  const quickNav = useMemo(
    () => [
      { id: "m1-dinh-danh", code: "M1", label: locale === "vi" ? "Định danh số" : "Digital Identity" },
      { id: "m2-hoc-van", code: "M2", label: locale === "vi" ? "Học vấn" : "Education" },
      { id: "m3-nang-luc", code: "M3", label: locale === "vi" ? "Năng lực số" : "Competency" },
      { id: "m4-du-an", code: "M4", label: locale === "vi" ? "Dự án kỹ thuật" : "Projects" },
      { id: "m5-chung-chi", code: "M5", label: locale === "vi" ? "Chứng chỉ" : "Certificates" },
      { id: "m6-hoat-dong", code: "M6", label: locale === "vi" ? "Hoạt động" : "Activities" },
      { id: "m7-nhat-ky", code: "M7", label: locale === "vi" ? "Nhật ký học tập" : "Journal" },
    ],
    [locale]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const visibleSet = new Set<string>();
    const pickVisible = () => {
      for (const id of SECTION_IDS) {
        if (visibleSet.has(id)) {
          setActiveSection((prev) => (prev === id ? prev : id));
          return;
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleSet.add(entry.target.id);
          } else {
            visibleSet.delete(entry.target.id);
          }
        }
        if (visibleSet.size > 0) {
          pickVisible();
        }
      },
      {
        rootMargin: "-16% 0px -62% 0px",
        threshold: [0, 0.1, 0.25],
      }
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    let rafId = 0;
    const handleEdgeScroll = () => {
      rafId = 0;
      if (window.scrollY < 32) {
        setActiveSection((prev) => (prev === SECTION_IDS[0] ? prev : SECTION_IDS[0]));
        return;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 36) {
        const lastId = SECTION_IDS[SECTION_IDS.length - 1];
        setActiveSection((prev) => (prev === lastId ? prev : lastId));
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(handleEdgeScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || window.innerWidth >= 1024) return;
    const el = mobileNavRefs.current[activeSection];
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [activeSection]);

  const activeNavIndex = Math.max(
    0,
    quickNav.findIndex((item) => item.id === activeSection)
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg("");
      toastTimerRef.current = null;
    }, 2000);
  };

  const handleCopyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      showToast(locale === "vi" ? `Đã sao chép: ${email}` : `Copied: ${email}`);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleCopyDid = async () => {
    try {
      await navigator.clipboard.writeText(didWeb);
      showToast(locale === "vi" ? `Đã sao chép DID: ${didWeb}` : `Copied DID: ${didWeb}`);
    } catch {
      // Ignore clipboard failure
    }
  };

  const monogram = useMemo(() => {
    const parts = profile.fullName.trim().split(/\s+/);
    return parts
      .slice(0, 3)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  }, [profile.fullName]);

  const keyFragment = publicKeyId.split("#")[1] || "key-1";

  return (
    <div className="w-full">
      {/* Mobile & Tablet Sticky Section Index Bar (< 1024px) */}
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
              {quickNav.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    ref={(el) => {
                      mobileNavRefs.current[item.id] = el;
                    }}
                    href={`#${item.id}`}
                    onClick={() => setActiveSection(item.id)}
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

      {/* Main Asymmetric 12-Column Monograph Container */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 lg:pt-12 pb-16">
        <div className="lg:grid lg:grid-cols-[272px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)] lg:gap-12 xl:gap-16 items-start">
          {/* LEFT STICKY IDENTITY & SCROLLSPY RAIL (Desktop >= 1024px) */}
          <aside
            aria-label={locale === "vi" ? "Thanh định danh và mục lục hồ sơ" : "Identity and dossier navigation rail"}
            className="hidden lg:flex lg:flex-col lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:justify-between gap-7 pr-2"
          >
            <div className="space-y-7">
              {/* Candidate Anchor Block */}
              <div className="space-y-3.5">
                <div className="flex items-center gap-3.5">
                  <CandidateAvatar
                    avatarUrl={profile.avatarUrl}
                    monogram={monogram}
                    fullName={profile.fullName}
                    locale={locale}
                    sizeClass="w-14 h-14"
                    textSizeClass="text-sm"
                  />
                  <div className="min-w-0">
                    <p
                      className="text-sm font-bold tracking-tight truncate"
                      style={{ color: "var(--ink-primary)" }}
                    >
                      {profile.fullName}
                    </p>
                    <p
                      className="font-mono-tech text-xs font-medium truncate"
                      style={{ color: "var(--accent-seal)" }}
                    >
                      {profile.domainName}
                    </p>
                  </div>
                </div>

                <div
                  className="text-xs leading-relaxed space-y-0.5"
                  style={{ color: "var(--ink-secondary)" }}
                >
                  <p className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                    {profile.specialization}
                  </p>
                  <p>
                    {profile.faculty}, {profile.university}
                  </p>
                  <p className="text-[11px] tabular-nums" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? `Lớp ${profile.className}` : `Class ${profile.className}`} / MSSV{" "}
                    <span className="font-mono-tech">{profile.studentId}</span>
                  </p>
                </div>
              </div>

              {/* Live Scrollspy Index M1 -> M7 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] pl-4 pr-2">
                  <span
                    className="label-eyebrow"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    {locale === "vi" ? "Mục lục hồ sơ" : "Dossier Index"}
                  </span>
                  <span
                    className="font-mono-tech tabular-nums font-semibold"
                    style={{ color: "var(--accent-seal)" }}
                  >
                    0{activeNavIndex + 1} / 07
                  </span>
                </div>
                <nav
                  aria-label={locale === "vi" ? "Mục lục hồ sơ M1 đến M7" : "Dossier M1-M7 index"}
                  className="relative border-l"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[1px] top-1.5 h-6 w-[2px] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      backgroundColor: "var(--accent-seal)",
                      transform: `translate3d(0, ${activeNavIndex * 36}px, 0)`,
                    }}
                  />
                  {quickNav.map((item) => {
                    const isActive = activeSection === item.id;
                    return (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        onClick={() => setActiveSection(item.id)}
                        aria-current={isActive ? "location" : undefined}
                        className="group relative h-9 flex items-center gap-2.5 pl-4 pr-2 text-xs transition-colors duration-150"
                        style={{
                          color: isActive ? "var(--ink-primary)" : "var(--ink-muted)",
                          fontWeight: isActive ? 600 : 500,
                        }}
                      >
                        <span
                          className="font-mono-tech text-[11px] font-semibold w-6 shrink-0 transition-colors duration-150"
                          style={{
                            color: isActive ? "var(--accent-seal)" : "var(--ink-muted)",
                          }}
                        >
                          {item.code}
                        </span>
                        <span className="truncate group-hover:underline underline-offset-4">
                          {item.label}
                        </span>
                      </a>
                    );
                  })}
                </nav>
              </div>

              {/* Real Snapshot Telemetry Strip */}
              <div
                className="grid grid-cols-3 rounded-lg border divide-x text-center overflow-hidden"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                <div className="py-2.5 px-1.5" style={{ borderColor: "var(--border-hairline)" }}>
                  <div className="font-mono-tech tabular-nums text-sm font-bold" style={{ color: "var(--ink-primary)" }}>
                    {snapshot.projects.length}
                  </div>
                  <div className="text-[10px]" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? "Dự án" : "Projects"}
                  </div>
                </div>
                <div className="py-2.5 px-1.5" style={{ borderColor: "var(--border-hairline)" }}>
                  <div className="font-mono-tech tabular-nums text-sm font-bold" style={{ color: "var(--accent-seal)" }}>
                    {verifiedCount}/{verifications.length}
                  </div>
                  <div className="text-[10px]" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? "Ký Ed25519" : "Signed"}
                  </div>
                </div>
                <div className="py-2.5 px-1.5" style={{ borderColor: "var(--border-hairline)" }}>
                  <div className="font-mono-tech tabular-nums text-sm font-bold" style={{ color: "var(--ink-primary)" }}>
                    {coveredDomains}/6
                  </div>
                  <div className="text-[10px]" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? "Miền NLS" : "Domains"}
                  </div>
                </div>
              </div>
            </div>

            {/* Persistent Quick Actions */}
            <div
              className="space-y-3 pt-5 border-t"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <div className="grid grid-cols-1 gap-2">
                <Link href="/cv" className="btn-primary w-full text-xs">
                  <DocumentIcon />
                  <span>{locale === "vi" ? "Xem & In CV (A4)" : "Open & Print Resume"}</span>
                </Link>
                <Link href="/verify" className="btn-secondary w-full text-xs">
                  <ShieldSealIcon />
                  <span>{locale === "vi" ? "Cổng xác thực Ed25519" : "Verify Credentials"}</span>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] pt-1" style={{ color: "var(--ink-secondary)" }}>
                <button
                  type="button"
                  onClick={() => handleCopyEmail(profile.email)}
                  className="font-medium hover:underline underline-offset-4 whitespace-nowrap"
                  style={{ color: copiedEmail ? "var(--accent-seal)" : "var(--ink-primary)" }}
                >
                  {copiedEmail
                    ? locale === "vi"
                      ? "Đã chép email"
                      : "Copied"
                    : locale === "vi"
                      ? "Chép email"
                      : "Email"}
                </button>
                <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="hover:underline underline-offset-4 whitespace-nowrap">
                  GitHub
                </a>
                <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="hover:underline underline-offset-4 whitespace-nowrap">
                  CV Số
                </a>
                <a
                  href="/.well-known/did.json"
                  className="font-mono-tech hover:underline underline-offset-4 whitespace-nowrap"
                  style={{ color: "var(--accent-seal)" }}
                >
                  did.json
                </a>
                <button
                  type="button"
                  onClick={handleCopyDid}
                  className="font-medium hover:underline underline-offset-4 whitespace-nowrap"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {locale === "vi" ? "Chép DID" : "DID"}
                </button>
              </div>
            </div>
          </aside>

          {/* RIGHT EDITORIAL MONOGRAPH STREAM (M1 -> M7 Sequential) */}
          <div className="min-w-0 space-y-16 lg:space-y-24">
            {/* M1: Thẻ hồ sơ đầu trang (Swiss Editorial Monograph Opening) */}
            <section
              id="m1-dinh-danh"
              aria-labelledby="m1-heading"
              className="scroll-mt-24 space-y-7"
            >
              <div className="stagger-1 flex items-start gap-4 max-w-3xl">
                <CandidateAvatar
                  avatarUrl={profile.avatarUrl}
                  monogram={monogram}
                  fullName={profile.fullName}
                  locale={locale}
                  sizeClass="w-16 h-16 sm:w-20 sm:h-20"
                  textSizeClass="text-base"
                  className="lg:hidden mt-1"
                />
                <div className="space-y-2.5 min-w-0">
                  <p
                    className="text-xs font-semibold tracking-tight"
                    style={{ color: "var(--accent-seal)" }}
                  >
                    <span className="font-mono-tech">M1</span> /{" "}
                    {locale === "vi" ? "Định danh số & Hồ sơ mở đầu" : "Digital Identity & Overview"}
                  </p>
                  <h1 id="m1-heading" className="stagger-2 heading-hero" style={{ color: "var(--ink-primary)" }}>
                    {profile.fullName}
                  </h1>
                  <p className="stagger-2 text-base sm:text-lg font-semibold" style={{ color: "var(--accent-seal)" }}>
                    {profile.specialization}
                  </p>
                  <p className="stagger-2 text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                    {profile.faculty}, {profile.university} ({locale === "vi" ? `Lớp ${profile.className}` : `Class ${profile.className}`}, MSSV {profile.studentId}, {profile.location})
                  </p>
                  <p className="stagger-2 text-xs font-medium tabular-nums" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? (
                      <>
                        Nhóm dự thi Bảng A (<span className="font-mono-tech">UTE-26T3</span>): Đại diện Phạm Nguyễn Hưng (<span className="font-mono-tech">26115053126321</span>) &amp; Đồng tác giả Phạm Trường Kiên (<span className="font-mono-tech">26115053126326</span>)
                      </>
                    ) : (
                      <>
                        Track A Team (<span className="font-mono-tech">UTE-26T3</span>): Lead Pham Nguyen Hung (<span className="font-mono-tech">26115053126321</span>) &amp; Co-author Pham Truong Kien (<span className="font-mono-tech">26115053126326</span>)
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* 2x2 Swiss Hairline Specification Matrix (Zero Truncation) */}
              <div
                aria-label={locale === "vi" ? "Thông số định danh số .id.vn" : ".id.vn digital identity specifications"}
                className="stagger-3 grid grid-cols-1 sm:grid-cols-2 rounded-lg border overflow-hidden"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                <div
                  className="p-4 space-y-1 border-b sm:border-r"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <p className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? "Tên miền quốc gia" : "National Domain"}
                  </p>
                  <p className="font-mono-tech text-xs font-semibold flex items-center gap-1.5" style={{ color: "var(--accent-seal)" }}>
                    <KeyFingerprintIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>{profile.domainName}</span>
                  </p>
                </div>

                <div
                  className="p-4 space-y-1 border-b"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <p className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? "Định danh W3C" : "W3C Identifier"}
                  </p>
                  <a
                    href="/.well-known/did.json"
                    className="block font-mono-tech text-xs font-medium break-all hover:underline underline-offset-4"
                    style={{ color: "var(--ink-primary)" }}
                    title={didWeb}
                  >
                    {didWeb}
                  </a>
                </div>

                <div
                  className="p-4 space-y-1 border-b sm:border-b-0 sm:border-r"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <p className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? "Chữ ký minh chứng" : "Cryptographic Proof"}
                  </p>
                  <p className="font-mono-tech text-xs font-medium break-all" style={{ color: "var(--ink-primary)" }}>
                    Ed25519 ({keyFragment})
                  </p>
                </div>

                <div className="p-4 space-y-1">
                  <p className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? "Toàn vẹn dữ liệu" : "Signed Records"}
                  </p>
                  <p className="tabular-nums text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                    <span className="font-mono-tech">
                      {verifiedCount}/{verifications.length}
                    </span>{" "}
                    {locale === "vi" ? "minh chứng đã ký" : "verified items"}
                  </p>
                </div>
              </div>

              {/* Summary & Career Objective (Optimal Reading Measure) */}
              <div
                className="stagger-4 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 pt-6 border-t"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <div className="md:col-span-7 space-y-2">
                  <h2 className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? "Tóm tắt bản thân" : "Profile Summary"}
                  </h2>
                  <p className="text-sm sm:text-[15px] leading-relaxed max-w-[66ch]" style={{ color: "var(--ink-primary)" }}>
                    {locale === "vi" ? profile.summaryVi : profile.summaryEn}
                  </p>
                </div>
                <div className="md:col-span-5 space-y-2">
                  <h2 className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                    {locale === "vi" ? "Định hướng nghề nghiệp" : "Career Objective"}
                  </h2>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                    {locale === "vi" ? profile.careerGoalVi : profile.careerGoalEn}
                  </p>
                </div>
              </div>

              {/* Mobile/Tablet Primary Actions (Hidden on lg+ since Left Sticky Rail carries them) */}
              <div className="flex flex-wrap items-center gap-2.5 lg:hidden">
                <Link href="/cv" className="btn-primary">
                  <DocumentIcon />
                  <span>{locale === "vi" ? "Xem & In CV (A4)" : "Open & Print Resume"}</span>
                </Link>
                <Link href="/verify" className="btn-secondary">
                  <ShieldSealIcon />
                  <span>{locale === "vi" ? "Kiểm tra minh chứng" : "Verify Credentials"}</span>
                </Link>
              </div>

              {/* Clean Single-Row Contact & Reference Strip */}
              <div
                className="stagger-5 flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 border-t text-xs font-medium"
                style={{ borderColor: "var(--border-hairline)", color: "var(--ink-secondary)" }}
              >
                <button
                  type="button"
                  onClick={() => handleCopyEmail(profile.email)}
                  className="min-h-[44px] sm:min-h-[36px] inline-flex items-center font-medium whitespace-nowrap underline decoration-[var(--border-control)] underline-offset-4 hover:decoration-[var(--accent-seal)]"
                  style={{ color: copiedEmail ? "var(--accent-seal)" : "var(--ink-primary)" }}
                >
                  {copiedEmail
                    ? locale === "vi"
                      ? "Đã sao chép email"
                      : "Email copied"
                    : profile.email}
                </button>
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[36px] inline-flex items-center whitespace-nowrap underline decoration-[var(--border-control)] underline-offset-4 hover:decoration-[var(--accent-seal)]"
                >
                  GitHub
                </a>
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[36px] inline-flex items-center whitespace-nowrap underline decoration-[var(--border-control)] underline-offset-4 hover:decoration-[var(--accent-seal)]"
                >
                  CV Số VNNIC
                </a>
                <Link
                  href="/blueprint"
                  className="min-h-[36px] inline-flex items-center whitespace-nowrap underline decoration-[var(--border-control)] underline-offset-4 hover:decoration-[var(--accent-seal)]"
                  style={{ color: "var(--accent-seal)" }}
                >
                  {locale === "vi" ? "Phác thảo Vòng 1" : "Round 1 Blueprint"}
                </Link>
              </div>
            </section>

            {/* M2: Học vấn (Open Architectural Timeline) */}
            <section id="m2-hoc-van" aria-labelledby="m2-heading" className="scroll-mt-24 scroll-reveal space-y-6">
              <div
                className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <div className="space-y-1">
                  <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                    <span className="font-mono-tech">M2</span> / {locale === "vi" ? "Học vấn" : "Education"}
                  </p>
                  <h2 id="m2-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
                    {locale === "vi" ? "Quá trình đào tạo và học phần tiêu biểu" : "Academic timeline and coursework"}
                  </h2>
                </div>
                <span className="text-xs font-medium tabular-nums shrink-0" style={{ color: "var(--ink-muted)" }}>
                  <span className="font-mono-tech">{snapshot.educations.length}</span>{" "}
                  {locale === "vi" ? "bậc đào tạo" : "entries"}
                </span>
              </div>

              {snapshot.educations.length === 0 ? (
                <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
                  {locale === "vi"
                    ? "Chưa có thông tin học vấn. Cập nhật tại trang Quản trị (/admin)."
                    : "No education entries yet. Update in Admin (/admin)."}
                </div>
              ) : (
                <ol className="relative border-l-2 pl-6 sm:pl-8 space-y-8 ml-1" style={{ borderColor: "var(--accent-seal)" }}>
                  {snapshot.educations.map((edu) => (
                    <li
                      key={edu.id}
                      className="relative grid grid-cols-1 md:grid-cols-[156px_minmax(0,1fr)] gap-4 sm:gap-6 items-start"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-2.5 h-2.5 rounded-full border-2"
                        style={{
                          backgroundColor: "var(--bg-canvas)",
                          borderColor: "var(--accent-seal)",
                        }}
                      />
                      <div className="space-y-1">
                        <p className="text-xs font-semibold tabular-nums" style={{ color: "var(--accent-seal)" }}>
                          {edu.period}
                        </p>
                        {edu.gpaNote && (
                          <p className="text-xs leading-snug" style={{ color: "var(--ink-muted)" }}>
                            {edu.gpaNote}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2.5">
                        <div>
                          <h3 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                            {edu.school}
                          </h3>
                          <p className="text-sm font-medium mt-0.5" style={{ color: "var(--ink-secondary)" }}>
                            {edu.program}
                          </p>
                        </div>
                        <div className="space-y-2 text-sm leading-relaxed max-w-[66ch]" style={{ color: "var(--ink-secondary)" }}>
                          {(locale === "vi" ? edu.highlightsVi : edu.highlightsEn).map((h) => (
                            <p key={h}>{h}</p>
                          ))}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            {/* M3: Kỹ năng & Năng lực số (Instrument Panel) */}
            <DigitalCompetencySection
              skills={snapshot.skills}
              projects={snapshot.projects}
              locale={locale}
            />

            {/* M4: Dự án & Sản phẩm (Asymmetric Flagship + 2-Column Showcase) */}
            <section id="m4-du-an" aria-labelledby="m4-heading" className="scroll-mt-24 scroll-reveal space-y-7">
              <div
                className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <div className="space-y-1">
                  <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                    <span className="font-mono-tech">M4</span> /{" "}
                    {locale === "vi" ? "Dự án và sản phẩm" : "Projects and products"}
                  </p>
                  <h2 id="m4-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
                    {locale === "vi"
                      ? "Dự án kỹ thuật và minh chứng triển khai"
                      : "Technical projects and verifiable evidence"}
                  </h2>
                </div>
                <span className="text-xs font-medium tabular-nums shrink-0" style={{ color: "var(--ink-muted)" }}>
                  <span className="font-mono-tech">{snapshot.projects.length}</span>{" "}
                  {locale === "vi" ? "dự án" : "projects"}
                </span>
              </div>

              {snapshot.projects.length === 0 ? (
                <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
                  {locale === "vi"
                    ? "Chưa có dự án nào. Đăng nhập trang Quản trị (/admin) để thêm ít nhất 02 dự án M4."
                    : "No projects recorded yet. Sign in to Admin (/admin) to add at least 2 projects."}
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Flagship Project Showcase (Full Width) */}
                  {featuredProjects.map((project, idx) => {
                    const ver = project.verifyCode
                      ? verificationMap.get(project.verifyCode)
                      : undefined;
                    const ordinal = String(idx + 1).padStart(2, "0");

                    return (
                      <article
                        key={project.id}
                        id={`project-${project.slug}`}
                        className="group rounded-lg border p-6 sm:p-7 space-y-6 transition-colors duration-200 hover:border-[var(--border-control)]"
                        style={{
                          backgroundColor: "var(--bg-surface)",
                          borderColor: "var(--border-hairline)",
                          borderTopWidth: "2px",
                          borderTopColor: "var(--accent-seal)",
                        }}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="flex items-start gap-3.5 max-w-2xl">
                            <span
                              className="font-mono-tech text-sm font-bold pt-1 shrink-0"
                              style={{ color: "var(--accent-seal)" }}
                            >
                              {ordinal}
                            </span>
                            <div className="space-y-1">
                              <p className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                                <span className="font-mono-tech">{project.period}</span> /{" "}
                                {locale === "vi" ? "Dự án trọng tâm" : "Flagship project"}
                              </p>
                              <h3 className="text-xl sm:text-2xl font-bold tracking-tight" style={{ color: "var(--ink-primary)" }}>
                                {locale === "vi" ? project.titleVi : project.titleEn}
                              </h3>
                            </div>
                          </div>
                          <VerificationBadge status={project.verifyStatus} locale={locale} />
                        </div>

                        {/* Live Cryptographic Pipeline Schematic (Engineering Artifact) */}
                        <ProjectArchitectureVisual
                          slug={project.slug}
                          locale={locale}
                          domainName={profile.domainName}
                          keyFragment={keyFragment}
                          verifyCode={project.verifyCode}
                          payloadHash={ver?.payloadHash}
                          featured={project.featured}
                        />

                        {/* 3-Column Editorial Case Study Analysis */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 text-sm">
                          <div className="space-y-1.5">
                            <h4 className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                              {locale === "vi" ? "Bài toán đặt ra" : "Problem"}
                            </h4>
                            <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                              {locale === "vi" ? project.problemVi : project.problemEn}
                            </p>
                          </div>

                          <div className="space-y-1.5">
                            <h4 className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                              {locale === "vi" ? "Phần trực tiếp làm" : "Implementation"}
                            </h4>
                            <p className="leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                              {locale === "vi" ? project.roleVi : project.roleEn}
                            </p>
                          </div>

                          <div className="space-y-1.5">
                            <h4 className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
                              {locale === "vi" ? "Kết quả chạy thực tế" : "Deployed Outcome"}
                            </h4>
                            <p className="leading-relaxed font-medium" style={{ color: "var(--ink-primary)" }}>
                              {locale === "vi" ? project.resultVi : project.resultEn}
                            </p>
                          </div>
                        </div>

                        {/* Stack & Verification Footer */}
                        <div
                          className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 border-t"
                          style={{ borderColor: "var(--border-hairline)" }}
                        >
                          <div className="space-y-2 min-w-0">
                            <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                              {project.tools.join(" / ")}
                            </p>
                            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
                              {project.repoUrl && (
                                <a
                                  href={project.repoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-semibold underline decoration-[var(--border-control)] underline-offset-4 hover:decoration-[var(--accent-seal)]"
                                  style={{ color: "var(--ink-primary)" }}
                                >
                                  {locale === "vi" ? "Mã nguồn GitHub" : "GitHub"}
                                </a>
                              )}
                              {project.evidenceUrl && (
                                <a
                                  href={project.evidenceUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-semibold underline decoration-[var(--border-control)] underline-offset-4 hover:decoration-[var(--accent-seal)]"
                                  style={{ color: "var(--accent-seal)" }}
                                >
                                  {locale === "vi" ? "Minh chứng trực tiếp" : "Live deployment"}
                                </a>
                              )}
                            </div>
                          </div>

                          {project.verifyCode && (
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setQrState({
                                    open: true,
                                    title: project.titleVi,
                                    verifyCode: project.verifyCode!,
                                    payloadHash: ver?.payloadHash,
                                  })
                                }
                                className="btn-secondary text-xs"
                              >
                                <QrCodeIcon />
                                <span>{locale === "vi" ? "Mã QR" : "QR"}</span>
                              </button>
                              <Link
                                href={`/verify/${encodeURIComponent(project.verifyCode)}`}
                                className={
                                  project.verifyStatus === "VERIFIED"
                                    ? "btn-seal text-xs"
                                    : "btn-secondary text-xs"
                                }
                              >
                                <ShieldSealIcon />
                                <span>{locale === "vi" ? "Kiểm tra toàn vẹn" : "Verify"}</span>
                              </Link>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}

                  {/* Secondary Projects 2-Column Editorial Grid */}
                  {standardProjects.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                      {standardProjects.map((project, idx) => {
                        const ver = project.verifyCode
                          ? verificationMap.get(project.verifyCode)
                          : undefined;
                        const ordinal = String(featuredProjects.length + idx + 1).padStart(2, "0");

                        return (
                          <article
                            key={project.id}
                            id={`project-${project.slug}`}
                            className="group monograph-card p-6 flex flex-col justify-between gap-5"
                          >
                            <div className="space-y-4">
                              <div className="flex items-start justify-between gap-3">
                                <div className="space-y-1 min-w-0">
                                  <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                                    <span className="font-semibold" style={{ color: "var(--accent-seal)" }}>
                                      {ordinal}
                                    </span>{" "}
                                    / {project.period}
                                  </p>
                                  <h3 className="text-[17px] font-bold leading-snug tracking-tight md:min-h-[4.625rem]" style={{ color: "var(--ink-primary)" }}>
                                    {locale === "vi" ? project.titleVi : project.titleEn}
                                  </h3>
                                </div>
                                <VerificationBadge status={project.verifyStatus} locale={locale} />
                              </div>

                              <ProjectPreviewImage
                                slug={project.slug}
                                title={locale === "vi" ? project.titleVi : project.titleEn}
                                locale={locale}
                              />

                              <ProjectArchitectureVisual
                                slug={project.slug}
                                locale={locale}
                                domainName={profile.domainName}
                                keyFragment={keyFragment}
                                verifyCode={project.verifyCode}
                                payloadHash={ver?.payloadHash}
                                featured={false}
                              />

                              <div className="space-y-3 text-sm leading-relaxed">
                                <p className="md:min-h-[5.75rem]" style={{ color: "var(--ink-secondary)" }}>
                                  <strong className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                                    {locale === "vi" ? "Bài toán: " : "Context: "}
                                  </strong>
                                  {locale === "vi" ? project.problemVi : project.problemEn}
                                </p>
                                <p className="md:min-h-[7.25rem]" style={{ color: "var(--ink-secondary)" }}>
                                  <strong className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                                    {locale === "vi" ? "Thực hiện: " : "Role: "}
                                  </strong>
                                  {locale === "vi" ? project.roleVi : project.roleEn}
                                </p>
                                <p style={{ color: "var(--ink-primary)" }}>
                                  <strong className="font-semibold">
                                    {locale === "vi" ? "Kết quả: " : "Outcome: "}
                                  </strong>
                                  {locale === "vi" ? project.resultVi : project.resultEn}
                                </p>
                              </div>
                            </div>

                            <div
                              className="space-y-3.5 pt-4 border-t"
                              style={{ borderColor: "var(--border-hairline)" }}
                            >
                              <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                                {project.tools.join(" / ")}
                              </p>

                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                                  {project.repoUrl && (
                                    <a
                                      href={project.repoUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="font-semibold hover:underline underline-offset-4"
                                      style={{ color: "var(--ink-primary)" }}
                                    >
                                      {locale === "vi" ? "GitHub" : "GitHub"}
                                    </a>
                                  )}
                                  {project.evidenceUrl && (
                                    <a
                                      href={project.evidenceUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="font-semibold hover:underline underline-offset-4"
                                      style={{ color: "var(--accent-seal)" }}
                                    >
                                      {locale === "vi" ? "Xem trực tiếp" : "Live demo"}
                                    </a>
                                  )}
                                </div>

                                {project.verifyCode && (
                                  <div className="flex items-center gap-2 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setQrState({
                                          open: true,
                                          title: project.titleVi,
                                          verifyCode: project.verifyCode!,
                                          payloadHash: ver?.payloadHash,
                                        })
                                      }
                                      className="btn-secondary text-xs px-2.5"
                                    >
                                      <QrCodeIcon />
                                      <span>QR</span>
                                    </button>
                                    <Link
                                      href={`/verify/${encodeURIComponent(project.verifyCode)}`}
                                      className="btn-secondary text-xs px-3"
                                    >
                                      <ShieldSealIcon />
                                      <span>{locale === "vi" ? "Xác thực" : "Verify"}</span>
                                    </Link>
                                  </div>
                                )}
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* M5: Thành tích & Chứng chỉ (Swiss Certificate Ledger) */}
            <section id="m5-chung-chi" aria-labelledby="m5-heading" className="scroll-mt-24 scroll-reveal space-y-5">
              <div
                className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <div className="space-y-1">
                  <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                    <span className="font-mono-tech">M5</span> /{" "}
                    {locale === "vi" ? "Thành tích và chứng chỉ" : "Achievements and certificates"}
                  </p>
                  <h2 id="m5-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
                    {locale === "vi"
                      ? "Sổ cái chứng chỉ xác thực (Link đối chiếu, QR, Chữ ký số)"
                      : "Verifiable certificate ledger"}
                  </h2>
                </div>
                <span className="text-xs font-medium tabular-nums shrink-0" style={{ color: "var(--ink-muted)" }}>
                  <span className="font-mono-tech">{snapshot.achievements.length}</span>{" "}
                  {locale === "vi" ? "mục" : "items"}
                </span>
              </div>

              {snapshot.achievements.length === 0 ? (
                <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
                  {locale === "vi"
                    ? "Chưa có thành tích hoặc chứng chỉ nào. Đăng nhập trang Quản trị (/admin) để bổ sung."
                    : "No certificates recorded yet. Add entries via Admin (/admin)."}
                </div>
              ) : (
                <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-hairline)" }}>
                  {snapshot.achievements.map((ach) => {
                    const ver = ach.verifyCode ? verificationMap.get(ach.verifyCode) : undefined;
                    return (
                      <div
                        key={ach.id}
                        className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                        style={{ borderColor: "var(--border-hairline)" }}
                      >
                        <div className="space-y-1.5 min-w-0 flex-1 max-w-2xl">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                              {ach.issuedDate}
                            </span>
                            <VerificationBadge status={ach.verifyStatus} locale={locale} />
                          </div>
                          <h3 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                            {locale === "vi" ? ach.titleVi : ach.titleEn}
                          </h3>
                          <p className="text-xs font-medium" style={{ color: "var(--ink-secondary)" }}>
                            {ach.issuer}
                          </p>
                          <p className="text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                            {locale === "vi" ? ach.descriptionVi : ach.descriptionEn}
                          </p>
                          {ver && (
                            <p className="font-mono-tech text-[11px] break-all pt-0.5" style={{ color: "var(--ink-muted)" }}>
                              {ver.verifyCode} | SHA-256: {ver.payloadHash.slice(0, 20)}...
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center lg:justify-end gap-2 shrink-0">
                          {ach.credentialUrl && (
                            <a
                              href={ach.credentialUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="btn-ghost text-xs px-3"
                            >
                              {locale === "vi" ? "Nguồn gốc" : "Source"}
                            </a>
                          )}
                          {ach.verifyCode && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setQrState({
                                    open: true,
                                    title: ach.titleVi,
                                    verifyCode: ach.verifyCode!,
                                    payloadHash: ver?.payloadHash,
                                  })
                                }
                                className="btn-secondary text-xs px-3"
                              >
                                <QrCodeIcon />
                                <span>QR</span>
                              </button>
                              <Link
                                href={`/verify/${encodeURIComponent(ach.verifyCode)}`}
                                className="btn-seal text-xs px-3.5"
                              >
                                <ShieldSealIcon />
                                <span>{locale === "vi" ? "Xác thực" : "Verify"}</span>
                              </Link>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* M6: Hoạt động & Kinh nghiệm (Open Read.cv Yearly Ledger) */}
            <section id="m6-hoat-dong" aria-labelledby="m6-heading" className="scroll-mt-24 scroll-reveal space-y-6">
              <div
                className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <div className="space-y-1">
                  <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                    <span className="font-mono-tech">M6</span> /{" "}
                    {locale === "vi" ? "Hoạt động và kinh nghiệm" : "Activities and experience"}
                  </p>
                  <h2 id="m6-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
                    {locale === "vi" ? "Danh sách hoạt động, CLB và trải nghiệm theo năm" : "Activities, clubs, and experience by year"}
                  </h2>
                </div>
                <span className="text-xs font-medium tabular-nums shrink-0" style={{ color: "var(--ink-muted)" }}>
                  <span className="font-mono-tech">{activities.length}</span>{" "}
                  {locale === "vi" ? "hoạt động" : "records"}
                </span>
              </div>

              {groupedActivities.length === 0 ? (
                <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
                  {locale === "vi"
                    ? "Chưa có hoạt động nào. Thêm tại trang Quản trị (/admin)."
                    : "No activities yet. Add entries in Admin (/admin)."}
                </div>
              ) : (
                <div className="space-y-8">
                  {groupedActivities.map(([year, items]) => (
                    <div
                      key={year}
                      className="grid grid-cols-1 md:grid-cols-[88px_minmax(0,1fr)] gap-4 sm:gap-6 items-start"
                    >
                      <div className="pt-0.5">
                        <span className="font-mono-tech tabular-nums text-base font-bold" style={{ color: "var(--ink-primary)" }}>
                          {year}
                        </span>
                      </div>
                      <div
                        className="divide-y border-t md:border-t-0"
                        style={{ borderColor: "var(--border-hairline)" }}
                      >
                        {items.map((act) => (
                          <div
                            key={act.id}
                            className="py-5 first:pt-0 space-y-1.5"
                            style={{ borderColor: "var(--border-hairline)" }}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                                {act.category} / {act.organization}
                              </span>
                              <VerificationBadge status={act.verifyStatus} locale={locale} />
                            </div>
                            <h3 className="text-base font-semibold" style={{ color: "var(--ink-primary)" }}>
                              {locale === "vi" ? act.titleVi : act.titleEn}
                            </h3>
                            <p className="text-xs font-medium" style={{ color: "var(--accent-seal)" }}>
                              {locale === "vi" ? act.roleVi : act.roleEn}
                            </p>
                            <p className="text-sm leading-relaxed max-w-[66ch]" style={{ color: "var(--ink-secondary)" }}>
                              {locale === "vi" ? act.summaryVi : act.summaryEn}
                            </p>
                            {act.verifyCode && (
                              <div className="pt-1">
                                <Link
                                  href={`/verify/${encodeURIComponent(act.verifyCode)}`}
                                  className="text-xs font-semibold hover:underline underline-offset-4"
                                  style={{ color: "var(--ink-primary)" }}
                                >
                                  {locale === "vi"
                                    ? `Xem biên bản xác thực (${act.verifyCode})`
                                    : `Inspect verification (${act.verifyCode})`}
                                </Link>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* M7: Blog, Nhật ký phát triển (Editorial Reading Cards) */}
            <section id="m7-nhat-ky" aria-labelledby="m7-heading" className="scroll-mt-24 scroll-reveal space-y-6">
              <div
                className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <div className="space-y-1">
                  <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                    <span className="font-mono-tech">M7</span> /{" "}
                    {locale === "vi" ? "Blog và Nhật ký phát triển" : "Blog and learning journal"}
                  </p>
                  <h2 id="m7-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
                    {locale === "vi"
                      ? "Bài viết chia sẻ kiến thức và quá trình học tập"
                      : "Latest technical notes and learning journal"}
                  </h2>
                </div>
                <span className="text-xs font-medium tabular-nums shrink-0" style={{ color: "var(--ink-muted)" }}>
                  <span className="font-mono-tech">{snapshot.posts.length}</span>{" "}
                  {locale === "vi" ? "bài viết" : "posts"}
                </span>
              </div>

              {snapshot.posts.length === 0 ? (
                <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
                  {locale === "vi"
                    ? "Chưa có bài viết nào. Đăng nhập trang Quản trị (/admin) để viết nhật ký học tập."
                    : "No posts published yet. Sign in to Admin (/admin) to write a technical note."}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                  {snapshot.posts.map((post) => (
                    <article
                      key={post.id}
                      className="monograph-card p-6 flex flex-col justify-between gap-5"
                    >
                      <div className="space-y-2.5 flex-1">
                        <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                          {post.publishedAt}
                        </p>
                        <h3 className="text-lg font-bold leading-snug tracking-tight" style={{ color: "var(--ink-primary)" }}>
                          <Link
                            href={`/posts/${encodeURIComponent(post.slug)}`}
                            className="hover:underline underline-offset-4"
                          >
                            {locale === "vi" ? post.titleVi : post.titleEn}
                          </Link>
                        </h3>
                        <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                          {locale === "vi" ? post.excerptVi : post.excerptEn}
                        </p>
                      </div>

                      <div
                        className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t"
                        style={{ borderColor: "var(--border-hairline)" }}
                      >
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          {post.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="text-[11px] font-medium"
                              style={{ color: "var(--ink-muted)" }}
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                        <Link
                          href={`/posts/${encodeURIComponent(post.slug)}`}
                          className="min-h-[44px] sm:min-h-[36px] inline-flex items-center text-xs font-semibold hover:underline underline-offset-4 shrink-0"
                          style={{ color: "var(--accent-seal)" }}
                        >
                          {locale === "vi" ? "Đọc bài viết" : "Read note"}
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      <QrModal
        open={qrState.open}
        onClose={() => setQrState((s) => ({ ...s, open: false }))}
        title={qrState.title}
        verifyCode={qrState.verifyCode}
        payloadHash={qrState.payloadHash}
      />

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="toast-enter fixed bottom-5 right-5 z-40 rounded-lg border px-3.5 py-2.5 text-xs font-semibold"
          style={{
            backgroundColor: "var(--bg-canvas)",
            borderColor: "var(--accent-seal)",
            color: "var(--accent-seal)",
            boxShadow: "var(--shadow-sheet)",
          }}
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
