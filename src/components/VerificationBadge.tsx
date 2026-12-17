"use client";

import React from "react";
import type { Locale, VerificationStatus } from "@/types/portfolio";
import {
  AlertStatusIcon,
  ClockStatusIcon,
  ShieldSealIcon,
} from "@/components/Icons";

interface VerificationBadgeProps {
  status: VerificationStatus | "VALID" | "TAMPERED";
  locale: Locale;
}

export function VerificationBadge({ status, locale }: VerificationBadgeProps) {
  if (status === "VERIFIED" || status === "VALID") {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 whitespace-nowrap"
        style={{
          backgroundColor: "var(--bg-seal)",
          color: "var(--accent-seal)",
        }}
      >
        <ShieldSealIcon className="w-3.5 h-3.5 shrink-0" />
        <span>
          {locale === "vi" ? "Đã ký số Ed25519" : "Ed25519 Signed"}
        </span>
      </span>
    );
  }

  if (status === "TAMPERED" || status === "REJECTED") {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 whitespace-nowrap"
        style={{
          backgroundColor: "var(--bg-alert)",
          color: "var(--alert-crimson)",
        }}
      >
        <AlertStatusIcon className="w-3.5 h-3.5 shrink-0" />
        <span>
          {status === "TAMPERED"
            ? locale === "vi"
              ? "Cảnh báo: Bị chỉnh sửa"
              : "Warning: Tampered"
            : locale === "vi"
              ? "Bị từ chối"
              : "Rejected"}
        </span>
      </span>
    );
  }

  if (status === "PENDING") {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 whitespace-nowrap"
        style={{
          backgroundColor: "var(--bg-warn)",
          color: "var(--warn-amber)",
        }}
      >
        <ClockStatusIcon className="w-3.5 h-3.5 shrink-0" />
        <span>{locale === "vi" ? "Chờ xác thực" : "Pending"}</span>
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0 whitespace-nowrap"
      style={{
        backgroundColor: "var(--bg-subtle)",
        color: "var(--ink-muted)",
      }}
    >
      <span>{locale === "vi" ? "Chưa xác thực" : "Unverified"}</span>
    </span>
  );
}
