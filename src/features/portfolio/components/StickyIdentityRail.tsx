"use client";

import React from "react";
import Link from "next/link";
import type { Locale, ProfileRecord } from "@/types/portfolio";
import { CandidateAvatar } from "@/components/CandidateAvatar";
import { DocumentIcon, ShieldSealIcon } from "@/components/Icons";
import type { QuickNavItem } from "./MobileSectionBar";

interface StickyIdentityRailProps {
  profile: ProfileRecord;
  monogram: string;
  locale: Locale;
  quickNav: QuickNavItem[];
  activeSection: string;
  activeNavIndex: number;
  onSelectSection: (id: string) => void;
  projectsCount: number;
  verifiedCount: number;
  totalVerifications: number;
  coveredDomains: number;
  copiedEmail: boolean;
  onCopyEmail: (email: string) => void;
  onCopyDid: () => void;
}

export function StickyIdentityRail({
  profile,
  monogram,
  locale,
  quickNav,
  activeSection,
  activeNavIndex,
  onSelectSection,
  projectsCount,
  verifiedCount,
  totalVerifications,
  coveredDomains,
  copiedEmail,
  onCopyEmail,
  onCopyDid,
}: StickyIdentityRailProps) {
  return (
    <aside
      aria-label={
        locale === "vi"
          ? "Thanh định danh và mục lục hồ sơ"
          : "Identity and dossier navigation rail"
      }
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
            <span className="label-eyebrow" style={{ color: "var(--ink-muted)" }}>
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
            className="relative border-l space-y-0.5 pl-2"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <span
              aria-hidden="true"
              className="absolute -left-[1px] top-1.5 h-6 w-[2px] rounded-full transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                backgroundColor: "var(--accent-seal)",
                transform: `translate3d(0, ${activeNavIndex * 38}px, 0)`,
              }}
            />
            {quickNav.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => onSelectSection(item.id)}
                  aria-current={isActive ? "location" : undefined}
                  className="group relative h-9 flex items-center gap-2.5 px-2.5 rounded-lg text-xs transition-colors duration-150 hover:bg-[var(--bg-subtle)]/70"
                  style={{
                    backgroundColor: isActive ? "var(--bg-seal)" : undefined,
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
                  <span className="truncate">{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Real Snapshot Telemetry Strip */}
        <div
          className="grid grid-cols-3 rounded-2xl border divide-x text-center overflow-hidden"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-hairline)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div className="py-3 px-1.5" style={{ borderColor: "var(--border-hairline)" }}>
            <div
              className="font-mono-tech tabular-nums text-sm font-bold"
              style={{ color: "var(--ink-primary)" }}
            >
              {projectsCount}
            </div>
            <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
              {locale === "vi" ? "Dự án" : "Projects"}
            </div>
          </div>
          <div className="py-3 px-1.5" style={{ borderColor: "var(--border-hairline)" }}>
            <div
              className="font-mono-tech tabular-nums text-sm font-bold"
              style={{ color: "var(--accent-seal)" }}
            >
              {verifiedCount}/{totalVerifications}
            </div>
            <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
              {locale === "vi" ? "Ký Ed25519" : "Signed"}
            </div>
          </div>
          <div className="py-3 px-1.5" style={{ borderColor: "var(--border-hairline)" }}>
            <div
              className="font-mono-tech tabular-nums text-sm font-bold"
              style={{ color: "var(--ink-primary)" }}
            >
              {coveredDomains}/6
            </div>
            <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
              {locale === "vi" ? "Miền NLS" : "Domains"}
            </div>
          </div>
        </div>
      </div>

      {/* Persistent Quick Actions */}
      <div className="space-y-3 pt-5 border-t" style={{ borderColor: "var(--border-hairline)" }}>
        <div className="grid grid-cols-1 gap-2">
          <Link href="/cv" className="btn-primary w-full text-xs">
            <DocumentIcon />
            <span>{locale === "vi" ? "Tải & In CV (PDF)" : "Download & Print CV (PDF)"}</span>
          </Link>
          <Link href="/verify" className="btn-secondary w-full text-xs">
            <ShieldSealIcon />
            <span>{locale === "vi" ? "Cổng xác thực Ed25519" : "Verify Credentials"}</span>
          </Link>
        </div>

        <div
          className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] pt-1"
          style={{ color: "var(--ink-secondary)" }}
        >
          <button
            type="button"
            onClick={() => onCopyEmail(profile.email)}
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
          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="hover:underline underline-offset-4 whitespace-nowrap"
          >
            GitHub
          </a>
          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="hover:underline underline-offset-4 whitespace-nowrap"
          >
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
            onClick={onCopyDid}
            className="font-medium hover:underline underline-offset-4 whitespace-nowrap"
            style={{ color: "var(--ink-muted)" }}
          >
            {locale === "vi" ? "Chép DID" : "DID"}
          </button>
        </div>
      </div>
    </aside>
  );
}
