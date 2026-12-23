"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CloseMarkIcon, ShieldSealIcon } from "@/components/Icons";

interface QrModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  verifyCode: string;
  payloadHash?: string;
}

export function QrModal({
  open,
  onClose,
  title,
  verifyCode,
  payloadHash,
}: QrModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [verifyUrl, setVerifyUrl] = useState<string>("");

  useEffect(() => {
    if (!open) return;
    let active = true;
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://phamhung08.id.vn";
    const fullUrl = `${origin}/verify/${encodeURIComponent(verifyCode)}`;
    setVerifyUrl(fullUrl);
    import("qrcode")
      .then((QRCode) =>
        QRCode.toDataURL(fullUrl, {
          width: 240,
          margin: 2,
          color: { dark: "#0f172a", light: "#ffffff" },
        })
      )
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      active = false;
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, verifyCode, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="overlay-enter fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(15, 23, 42, 0.68)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="dialog-enter w-full max-w-md rounded-lg border p-6 space-y-4"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
          boxShadow: "var(--shadow-overlay)",
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="qr-modal-title"
              className="text-base font-bold flex items-center gap-2"
              style={{ color: "var(--ink-primary)" }}
            >
              <ShieldSealIcon className="w-5 h-5" />
              <span>Mã QR đối chiếu minh chứng</span>
            </h2>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              {title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại mã QR"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-md border"
            style={{
              borderColor: "var(--border-control)",
              color: "var(--ink-primary)",
            }}
          >
            <CloseMarkIcon />
          </button>
        </div>

        <div className="flex flex-col items-center gap-3 py-2">
          {qrDataUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element -- Local QR data URL for print/modal */
            <img
              src={qrDataUrl}
              alt={`Mã QR xác thực ${verifyCode}`}
              width={220}
              height={220}
              className="rounded border bg-white p-2"
              style={{ borderColor: "var(--border-subtle)" }}
            />
          ) : (
            <div
              className="w-[220px] h-[220px] flex items-center justify-center text-sm rounded border"
              style={{ borderColor: "var(--border-subtle)", color: "var(--ink-muted)" }}
            >
              Đang tạo mã QR...
            </div>
          )}

          <div className="w-full space-y-1 text-xs">
            <p className="break-all" style={{ color: "var(--ink-secondary)" }}>
              Mã: <span className="font-mono-tech font-semibold">{verifyCode}</span>
            </p>
            {payloadHash && (
              <p className="font-mono-tech break-all" style={{ color: "var(--ink-muted)" }}>
                SHA-256: {payloadHash.slice(0, 32)}...
              </p>
            )}
            <p className="font-mono-tech break-all" style={{ color: "var(--accent-seal)" }}>
              {verifyUrl}
            </p>
          </div>
        </div>

        <div
          className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <button type="button" onClick={onClose} className="btn-secondary text-sm">
            Đóng
          </button>
          <Link
            href={`/verify/${encodeURIComponent(verifyCode)}`}
            onClick={onClose}
            className="btn-seal text-sm"
          >
            Mở trang xác thực
          </Link>
        </div>
      </div>
    </div>
  );
}
