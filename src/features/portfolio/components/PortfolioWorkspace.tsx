"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { PortfolioSnapshot } from "@/types/portfolio";
import { useAppContext } from "@/components/AppProviders";
import { SECTION_IDS, type QrDialogState } from "../types";
import { MobileSectionBar } from "./MobileSectionBar";
import { StickyIdentityRail } from "./StickyIdentityRail";
import { HeroIdentityM1 } from "./HeroIdentityM1";
import { EducationTimelineM2 } from "./EducationTimelineM2";
import { CompetencyMatrixM3 } from "./CompetencyMatrixM3";
import { ProjectsShowcaseM4 } from "./ProjectsShowcaseM4";
import { CertificatesLedgerM5 } from "./CertificatesLedgerM5";
import { ActivitiesTimelineM6 } from "./ActivitiesTimelineM6";
import { EngineeringNotesM7 } from "./EngineeringNotesM7";

const QrModal = dynamic(
  () => import("@/components/QrModal").then((mod) => mod.QrModal),
  { ssr: false }
);

interface PortfolioWorkspaceProps {
  snapshot: PortfolioSnapshot;
  didWeb: string;
  publicKeyId: string;
}

export function PortfolioWorkspace({
  snapshot,
  didWeb,
  publicKeyId,
}: PortfolioWorkspaceProps) {
  const { locale } = useAppContext();
  const [activeSection, setActiveSection] = useState<string>("m1-dinh-danh");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const toastTimerRef = useRef<number | null>(null);
  const [qrState, setQrState] = useState<QrDialogState>({
    open: false,
    title: "",
    verifyCode: "",
  });
  const mobileNavRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const { verifications, profile } = snapshot;

  const verificationMap = useMemo(() => {
    const map = new Map<string, (typeof verifications)[number]>();
    for (const v of verifications) {
      map.set(v.verifyCode, v);
    }
    return map;
  }, [verifications]);

  const verifiedCount = useMemo(
    () => verifications.filter((v) => v.status === "VERIFIED").length,
    [verifications]
  );
  const coveredDomains = useMemo(
    () => new Set(snapshot.skills.map((s) => s.domainCode)).size,
    [snapshot.skills]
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
          if (entry.isIntersecting) visibleSet.add(entry.target.id);
          else visibleSet.delete(entry.target.id);
        }
        if (visibleSet.size > 0) pickVisible();
      },
      { rootMargin: "-16% 0px -62% 0px", threshold: [0, 0.1, 0.25] }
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
      if (!rafId) rafId = window.requestAnimationFrame(handleEdgeScroll);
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
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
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

  const monogram = useMemo(
    () =>
      profile.fullName
        .trim()
        .split(/\s+/)
        .slice(0, 3)
        .map((part) => part.charAt(0).toUpperCase())
        .join(""),
    [profile.fullName]
  );

  const keyFragment = publicKeyId.split("#")[1] || "key-1";

  return (
    <div className="relative w-full">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] -z-10 opacity-70"
        style={{
          background:
            "radial-gradient(62% 72% at 62% 0%, var(--bg-seal) 0%, transparent 72%)",
        }}
      />
      <MobileSectionBar
        items={quickNav}
        activeSection={activeSection}
        onSelect={setActiveSection}
        navRefs={mobileNavRefs}
        locale={locale}
      />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 lg:pt-12 pb-16">
        <div className="lg:grid lg:grid-cols-[272px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)] lg:gap-12 xl:gap-16 items-start">
          <StickyIdentityRail
            profile={profile}
            monogram={monogram}
            locale={locale}
            quickNav={quickNav}
            activeSection={activeSection}
            activeNavIndex={activeNavIndex}
            onSelectSection={setActiveSection}
            projectsCount={snapshot.projects.length}
            verifiedCount={verifiedCount}
            totalVerifications={verifications.length}
            coveredDomains={coveredDomains}
            copiedEmail={copiedEmail}
            onCopyEmail={handleCopyEmail}
            onCopyDid={handleCopyDid}
          />

          <div className="min-w-0 space-y-16 lg:space-y-24">
            <HeroIdentityM1
              snapshot={snapshot}
              didWeb={didWeb}
              keyFragment={keyFragment}
              monogram={monogram}
              verifiedCount={verifiedCount}
              locale={locale}
              copiedEmail={copiedEmail}
              onCopyEmail={handleCopyEmail}
            />

            <EducationTimelineM2 educations={snapshot.educations} locale={locale} />

            <CompetencyMatrixM3
              skills={snapshot.skills}
              projects={snapshot.projects}
              achievements={snapshot.achievements}
              activities={snapshot.activities}
              verifications={snapshot.verifications}
              locale={locale}
            />

            <ProjectsShowcaseM4
              projects={snapshot.projects}
              posts={snapshot.posts}
              verificationMap={verificationMap}
              domainName={profile.domainName}
              keyFragment={keyFragment}
              locale={locale}
              onOpenQr={setQrState}
            />

            <CertificatesLedgerM5
              achievements={snapshot.achievements}
              verificationMap={verificationMap}
              locale={locale}
              onOpenQr={setQrState}
            />

            <ActivitiesTimelineM6 activities={snapshot.activities} locale={locale} />

            <EngineeringNotesM7 posts={snapshot.posts} locale={locale} />
          </div>
        </div>
      </div>

      {qrState.open && (
        <QrModal
          open={qrState.open}
          onClose={() => setQrState((s) => ({ ...s, open: false }))}
          title={qrState.title}
          verifyCode={qrState.verifyCode}
          payloadHash={qrState.payloadHash}
        />
      )}

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="toast-enter fixed bottom-5 right-5 z-40 rounded-xl border px-4 py-2.5 text-xs font-semibold"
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
