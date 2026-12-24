"use client";

import React from "react";
import Link from "next/link";
import type { AchievementRecord, Locale, VerificationRecord } from "@/types/portfolio";
import { VerificationBadge } from "@/components/VerificationBadge";
import { QrCodeIcon, ShieldSealIcon } from "@/components/Icons";
import type { QrDialogState } from "../types";

interface CertificatesLedgerM5Props {
  achievements: AchievementRecord[];
  verificationMap: Map<string, VerificationRecord>;
  locale: Locale;
  onOpenQr: (state: QrDialogState) => void;
}

export function CertificatesLedgerM5({
  achievements,
  verificationMap,
  locale,
  onOpenQr,
}: CertificatesLedgerM5Props) {
  return (
    <section
      id="m5-chung-chi"
      aria-labelledby="m5-heading"
      className="scroll-mt-24 scroll-reveal space-y-5"
    >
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
          <span className="font-mono-tech">{achievements.length}</span>{" "}
          {locale === "vi" ? "mục" : "items"}
        </span>
      </div>

      {achievements.length === 0 ? (
        <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
          {locale === "vi"
            ? "Chưa có thành tích hoặc chứng chỉ nào. Đăng nhập trang Quản trị (/admin) để bổ sung."
            : "No certificates recorded yet. Add entries via Admin (/admin)."}
        </div>
      ) : (
        <div className="dossier-panel overflow-hidden divide-y" style={{ borderColor: "var(--border-hairline)" }}>
          {achievements.map((ach) => {
            const ver = ach.verifyCode ? verificationMap.get(ach.verifyCode) : undefined;
            return (
              <div
                key={ach.id}
                className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 transition-colors duration-150 hover:bg-[var(--bg-canvas)]/65"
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
                    <p
                      className="font-mono-tech text-[11px] break-all pt-0.5"
                      style={{ color: "var(--ink-muted)" }}
                    >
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
                          onOpenQr({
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
  );
}
