"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { VerificationBadge } from "@/components/VerificationBadge";
import type { VerificationRecord } from "@/types/portfolio";
import { buildOfflineProofBundle } from "../utils/client-crypto";

const TamperSandbox = dynamic(
  () => import("./TamperSandbox").then((mod) => mod.TamperSandbox),
  {
    ssr: false,
    loading: () => (
      <div
        className="dossier-panel p-6 text-xs"
        style={{ color: "var(--ink-muted)" }}
      >
        Đang khởi tạo Web Crypto Sandbox...
      </div>
    ),
  }
);

export interface VerifyDetailWorkspaceProps {
  verification: VerificationRecord;
  canonicalPayload: Record<string, unknown> | null;
  domainName: string;
  integrityState: "VALID" | "TAMPERED" | "PENDING" | "REJECTED" | "UNVERIFIED";
  hashMatches: boolean;
  signatureValid: boolean;
  recomputedHash: string;
  credentialJsonLd: Record<string, unknown>;
}

export function VerifyDetailWorkspace({
  verification,
  canonicalPayload,
  domainName,
  integrityState,
  hashMatches,
  signatureValid,
  recomputedHash,
  credentialJsonLd,
}: VerifyDetailWorkspaceProps) {
  const [qrUrl, setQrUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const fullUrl =
      typeof window !== "undefined"
        ? window.location.href
        : `https://${domainName}/verify/${verification.verifyCode}`;
    import("qrcode")
      .then((QRCode) =>
        QRCode.toDataURL(fullUrl, {
          width: 180,
          margin: 1,
          color: { dark: "#0f172a", light: "#ffffff" },
        })
      )
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {
        if (active) setQrUrl("");
      });
    return () => {
      active = false;
    };
  }, [verification.verifyCode, domainName]);

  const triggerJsonDownload = (data: unknown, filename: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/ld+json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJsonLd = () => {
    triggerJsonDownload(credentialJsonLd, `${verification.verifyCode}-credential.jsonld`);
  };

  const handleDownloadOfflineBundle = () => {
    const bundle = buildOfflineProofBundle({
      domainName,
      verifyCode: verification.verifyCode,
      credentialJsonLd,
      canonicalPayload,
    });
    triggerJsonDownload(bundle, `${verification.verifyCode}-offline-proof.jsonld`);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(credentialJsonLd, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/verify"
          className="min-h-[44px] inline-flex items-center text-sm font-semibold underline underline-offset-4"
          style={{ color: "var(--brand-primary)" }}
        >
          Quay lại Cổng xác thực
        </Link>
        <code className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
          {verification.verifyCode}
        </code>
      </div>

      {/* Primary Integrity Verdict */}
      <section
        className="dossier-panel archival-frame blueprint-canvas overflow-hidden"
        style={{
          borderColor:
            integrityState === "TAMPERED"
              ? "var(--alert-crimson)"
              : integrityState === "VALID"
                ? "var(--accent-seal)"
                : "var(--border-subtle)",
        }}
      >
        <div className="archival-bar">
          <div className="flex items-center gap-2">
            <span className="archival-dot" aria-hidden="true" />
            <span className="label-eyebrow text-[10px]" style={{ color: "var(--ink-secondary)" }}>
              Biên bản đối chiếu toàn vẹn mật mã
            </span>
          </div>
          <span className="font-mono-tech text-[10px]" style={{ color: "var(--ink-muted)" }}>
            {verification.verifyCode} · STATE: {integrityState}
          </span>
        </div>

        <div className="p-6 space-y-5">
          {integrityState === "TAMPERED" && (
            <div
              role="alert"
              className="p-4 rounded-lg border text-xs sm:text-sm font-semibold"
              style={{
                backgroundColor: "var(--bg-alert)",
                borderColor: "var(--alert-crimson)",
                color: "var(--alert-crimson)",
              }}
            >
              CẢNH BÁO TOÀN VẸN (TAMPERED): Dữ liệu hiện tại trong CSDL không khớp với mã băm SHA-256
              đã được ký số Ed25519. Minh chứng này đã bị chỉnh sửa sau khi ký duyệt.
            </div>
          )}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2">
              <VerificationBadge status={integrityState} locale="vi" />
              <h1 className="heading-section" style={{ color: "var(--ink-primary)" }}>
                {verification.targetTitle}
              </h1>
              <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                {integrityState === "VALID"
                  ? "Dữ liệu hiện tại khớp tuyệt đối với mã băm SHA-256 đã ký và chữ ký số Ed25519 hợp lệ theo tài liệu /.well-known/did.json."
                  : integrityState === "TAMPERED"
                  ? "Cảnh báo: Nội dung bản ghi trong cơ sở dữ liệu đã bị thay đổi sau thời điểm Người xác thực ký số. Mã băm SHA-256 hiện tại không khớp với chữ ký lưu trữ."
                  : integrityState === "PENDING"
                    ? "Minh chứng đang chờ Người xác thực (Verifier) kiểm tra và ký xác nhận."
                    : "Minh chứng chưa được ký xác thực hoặc đã bị từ chối."}
            </p>
          </div>
          {qrUrl && (
            /* eslint-disable-next-line @next/next/no-img-element -- Local QR data URL for print/modal */
            <img
              src={qrUrl}
              alt={`Mã QR xác thực ${verification.verifyCode}`}
              width={132}
              height={132}
              className="rounded border bg-white p-1.5 shrink-0"
              style={{ borderColor: "var(--border-subtle)" }}
            />
          )}
        </div>

        {/* Cryptographic Verification Matrix */}
        <dl
          className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t text-xs"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div
            className="p-3.5 rounded-lg border space-y-1.5"
            style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-subtle)" }}
          >
            <dt className="font-semibold" style={{ color: "var(--ink-primary)" }}>
              1. Đối chiếu SHA-256 (Đã ký vs Hiện tại)
            </dt>
            <dd
              className="font-semibold"
              style={{ color: hashMatches ? "var(--accent-seal)" : "var(--alert-crimson)" }}
            >
              {hashMatches ? "KHỚP (Nguyên vẹn)" : "KHÔNG KHỚP (Đã thay đổi)"}
            </dd>
            <dd className="text-[11px] break-all leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              <span className="font-semibold" style={{ color: "var(--ink-secondary)" }}>
                Đã ký:
              </span>{" "}
              <span className="font-mono-tech">{verification.payloadHash}</span>
            </dd>
            <dd className="text-[11px] break-all leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              <span className="font-semibold" style={{ color: "var(--ink-secondary)" }}>
                Hiện tại:
              </span>{" "}
              <span className="font-mono-tech">{recomputedHash}</span>
            </dd>
          </div>

          <div
            className="p-3.5 rounded-lg border space-y-1.5"
            style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-subtle)" }}
          >
            <dt className="font-semibold" style={{ color: "var(--ink-primary)" }}>
              2. Xác minh chữ ký số Ed25519
            </dt>
            <dd
              className="font-semibold"
              style={{ color: signatureValid ? "var(--accent-seal)" : "var(--ink-muted)" }}
            >
              {signatureValid ? "HỢP LỆ (Ed25519 Verified)" : "Chưa có chữ ký hợp lệ"}
            </dd>
            <dd className="text-[11px] break-all leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              <span className="font-semibold" style={{ color: "var(--ink-secondary)" }}>
                Người ký:
              </span>{" "}
              {verification.verifierName || "Chưa ký"}
            </dd>
            <dd className="text-[11px] break-all leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              <span className="font-semibold" style={{ color: "var(--ink-secondary)" }}>
                Thời điểm:
              </span>{" "}
              {verification.verifiedAt ? (
                <span className="font-mono-tech">{verification.verifiedAt}</span>
              ) : (
                "Chưa có"
              )}
            </dd>
            {verification.publicKeyId && (
              <dd className="text-[11px] break-all leading-relaxed" style={{ color: "var(--accent-seal)" }}>
                <span className="font-semibold">Khóa:</span>{" "}
                <span className="font-mono-tech">{verification.publicKeyId}</span>
              </dd>
            )}
          </div>
        </dl>

          {verification.note && (
            <div
              className="p-3.5 rounded border text-xs"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-subtle)",
                color: "var(--ink-secondary)",
              }}
            >
              <strong style={{ color: "var(--ink-primary)" }}>Ghi chú xác thực: </strong>
              {verification.note}
            </div>
          )}
        </div>
      </section>

      {/* Zero-Trust Browser Verifier & Tamper Sandbox */}
      <TamperSandbox
        verification={verification}
        canonicalPayload={canonicalPayload}
        domainName={domainName}
      />

      {/* W3C Verifiable Credential JSON-LD & Offline Bundle Export */}
      <section className="dossier-panel archival-frame p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
              Chứng chỉ số W3C Verifiable Credential (Open Badges 3.0 JSON-LD)
            </h2>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              Tải xuống gói chứng chỉ hoặc bộ đối chiếu ngoại tuyến để kiểm chứng độc lập bằng khóa
              công khai tại /.well-known/did.json.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={handleCopyJson} className="btn-secondary text-xs">
              {copied ? "Đã sao chép JSON" : "Sao chép JSON"}
            </button>
            <button type="button" onClick={handleDownloadOfflineBundle} className="btn-seal text-xs">
              Tải Gói đối chiếu ngoại tuyến
            </button>
            <button type="button" onClick={handleDownloadJsonLd} className="btn-primary text-xs">
              Tải tệp .jsonld
            </button>
          </div>
        </div>

        <pre
          className="font-mono-tech text-xs p-4 rounded border overflow-x-auto max-h-80"
          style={{
            backgroundColor: "var(--bg-canvas)",
            borderColor: "var(--border-subtle)",
            color: "var(--ink-primary)",
          }}
        >
          {JSON.stringify(credentialJsonLd, null, 2)}
        </pre>
      </section>
    </div>
  );
}
