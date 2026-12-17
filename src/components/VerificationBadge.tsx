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
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border shrink-0 whitespace-nowrap"
        style={{
          backgroundColor: "var(--bg-seal)",
          color: "var(--accent-seal)",
          borderColor: "color-mix(in srgb, var(--accent-seal) 30%, transparent)",
        }}
      >
        <ShieldSealIcon className="w-3.5 h-3.5 shrink-0" />
        <span>
          {locale === "vi" ? "Đã xác thực Ed25519" : "Ed25519 Verified"}
        </span>
      </span>
    );
  }

  if (status === "TAMPERED" || status === "REJECTED") {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border shrink-0 whitespace-nowrap"
        style={{
          backgroundColor: "var(--bg-alert)",
          color: "var(--alert-crimson)",
          borderColor: "color-mix(in srgb, var(--alert-crimson) 32%, transparent)",
        }}
      >
        <AlertStatusIcon className="w-3.5 h-3.5 shrink-0" />
        <span>
          {status === "TAMPERED"
            ? locale === "vi"
              ? "Cảnh báo: Dữ liệu bị thay đổi"
              : "Warning: Tampered data"
            : locale === "vi"
              ? "Bị từ chối xác thực"
              : "Verification rejected"}
        </span>
      </span>
    );
  }

  if (status === "PENDING") {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border shrink-0 whitespace-nowrap"
        style={{
          backgroundColor: "var(--bg-warn)",
          color: "var(--warn-amber)",
          borderColor: "color-mix(in srgb, var(--warn-amber) 32%, transparent)",
        }}
      >
        <ClockStatusIcon className="w-3.5 h-3.5 shrink-0" />
        <span>{locale === "vi" ? "Chờ xác thực" : "Pending review"}</span>
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border shrink-0 whitespace-nowrap"
      style={{
        backgroundColor: "var(--bg-subtle)",
        color: "var(--ink-secondary)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <span>{locale === "vi" ? "Chưa gửi xác thực" : "Unverified"}</span>
    </span>
  );
}
