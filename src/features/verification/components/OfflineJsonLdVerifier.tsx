"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { ShieldSealIcon } from "@/components/Icons";
import { VerificationBadge } from "@/components/VerificationBadge";
import {
  verifyOfflineJsonLdDocument,
  type DidPublicKeyJwk,
  type OfflineJsonLdVerifyReport,
} from "../utils/client-crypto";
import { emitSpatialEntropy } from "@/lib/spatial-events";
import { playTactileFeedback } from "@/lib/tactile-audio";

const MAX_JSONLD_BYTES = 2 * 1024 * 1024;

export function OfflineJsonLdVerifier() {
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState("");
  const [checking, setChecking] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [report, setReport] = useState<OfflineJsonLdVerifyReport | null>(null);

  const processFile = useCallback(async (file: File) => {
    setErrorMsg("");
    setReport(null);
    setFileName(file.name);

    if (file.size > MAX_JSONLD_BYTES) {
      setErrorMsg("Tệp vượt quá giới hạn 2 MB.");
      return;
    }

    setChecking(true);
    playTactileFeedback("pulse", 6);
    try {
      const [rawText, didRes] = await Promise.all([
        file.text(),
        fetch("/.well-known/did.json", { cache: "no-store" }),
      ]);
      if (!didRes.ok) {
        throw new Error("Không thể tải khóa công khai từ /.well-known/did.json.");
      }
      const didDoc = (await didRes.json()) as {
        verificationMethod?: Array<{ publicKeyJwk?: DidPublicKeyJwk }>;
      };
      const jwk = didDoc.verificationMethod?.[0]?.publicKeyJwk;
      if (!jwk) {
        throw new Error("Tài liệu did.json không chứa publicKeyJwk hợp lệ.");
      }

      const result = await verifyOfflineJsonLdDocument(rawText, jwk);
      setReport(result);
      emitSpatialEntropy({
        entropy: result.ok ? 0 : 0.49,
        tampered: !result.ok,
        source: "offline-jsonld-verifier",
      });
      playTactileFeedback(result.ok ? "sealLock" : "fracture", result.ok ? 10 : 18);
    } catch (err) {
      emitSpatialEntropy({ entropy: 0.42, tampered: true, source: "offline-jsonld-error" });
      playTactileFeedback("fracture", 14);
      setErrorMsg(
        err instanceof Error ? err.message : "Không thể kiểm chứng tệp JSON-LD."
      );
    } finally {
      setChecking(false);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  return (
    <section
      aria-labelledby="offline-jsonld-heading"
      className="dossier-panel p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
        <div className="space-y-1">
          <p className="label-eyebrow text-[11px]" style={{ color: "var(--accent-seal)" }}>
            Zero-Trust Offline Verifier (Web Crypto API)
          </p>
          <h2
            id="offline-jsonld-heading"
            className="heading-sub"
            style={{ color: "var(--ink-primary)" }}
          >
            Kéo-thả tệp chứng thực ngoại tuyến (.jsonld)
          </h2>
          <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            Tải gói <span className="font-mono-tech">.jsonld</span> từ{" "}
            <Link
              href="/verify/UTE-PRJ-2026-01"
              className="font-mono-tech underline underline-offset-4"
              style={{ color: "var(--accent-seal)" }}
            >
              /verify/UTE-PRJ-2026-01
            </Link>{" "}
            hoặc{" "}
            <Link
              href="/cv"
              className="font-mono-tech underline underline-offset-4"
              style={{ color: "var(--accent-seal)" }}
            >
              /cv
            </Link>
            , thử sửa 1 ký tự bằng Notepad rồi kéo thả vào đây. Trình duyệt tự băm SHA-256 và đối
            chiếu chữ ký Ed25519 với <span className="font-mono-tech">/.well-known/did.json</span>{" "}
            mà không gửi tệp lên máy chủ.
          </p>
        </div>
      </div>

      <div>
        <input
          id="offline-jsonld-input"
          type="file"
          accept=".jsonld,.json,application/ld+json,application/json"
          onChange={handleFileChange}
          className="sr-only"
        />
        <label
          htmlFor="offline-jsonld-input"
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className="relative overflow-hidden min-h-[92px] w-full px-4 py-4 rounded-xl border border-dashed flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition-all duration-200"
          style={{
            backgroundColor: dragging ? "var(--bg-seal)" : "var(--bg-canvas)",
            borderColor: dragging ? "var(--accent-seal)" : "var(--border-control)",
            color: "var(--ink-primary)",
            transform: dragging ? "scale(1.015)" : "scale(1)",
            boxShadow: dragging ? "0 0 0 4px rgba(96, 165, 250, 0.14)" : undefined,
          }}
        >
          {(dragging || checking) && <span aria-hidden="true" className="scan-beam" />}
          <div className="relative z-10 space-y-0.5 min-w-0">
            <p className="font-semibold">
              {fileName
                ? `Đang kiểm chứng: ${fileName}`
                : "Kéo thả tệp .jsonld vào đây hoặc bấm để chọn tệp..."}
            </p>
            <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
              Hỗ trợ: OfflineProof/v1 (.jsonld), DigitalCompetencyPassport (/cv) và W3C VerifiableCredential
            </p>
          </div>
          <span
            className="relative z-10 inline-flex items-center gap-1.5 font-semibold px-3 py-1.5 rounded-md border shrink-0 self-start sm:self-center"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-hairline)",
              color: "var(--accent-seal)",
            }}
          >
            <ShieldSealIcon className="w-3.5 h-3.5" />
            <span>Chọn tệp .jsonld</span>
          </span>
        </label>
      </div>

      {checking && (
        <p className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
          Đang tải khóa công khai did:web và xác minh Ed25519 trên trình duyệt...
        </p>
      )}

      {errorMsg && (
        <p role="alert" className="text-xs font-semibold" style={{ color: "var(--alert-crimson)" }}>
          {errorMsg}
        </p>
      )}

      {report && !checking && (
        <div
          className="rounded-lg border p-4 space-y-3"
          style={{
            backgroundColor: report.ok ? "var(--bg-seal)" : "var(--bg-alert)",
            borderColor: report.ok ? "var(--accent-seal)" : "var(--alert-crimson)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p
              className="text-xs font-bold"
              style={{ color: report.ok ? "var(--accent-seal)" : "var(--alert-crimson)" }}
            >
              {report.summary}
            </p>
            <span className="font-mono-tech text-[11px]" style={{ color: "var(--ink-muted)" }}>
              {report.kind}
            </span>
          </div>

          {report.items.length > 0 && (
            <div className="space-y-2">
              {report.items.map((item) => (
                <div
                  key={`${item.verifyCode}-${item.title}`}
                  className="rounded-md border p-3 space-y-1 text-xs"
                  style={{
                    backgroundColor: "var(--bg-canvas)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <code
                        className="font-mono-tech text-xs font-bold"
                        style={{ color: "var(--ink-primary)" }}
                      >
                        {item.verifyCode}
                      </code>
                      <span className="font-semibold truncate" style={{ color: "var(--ink-primary)" }}>
                        {item.title}
                      </span>
                    </div>
                    <VerificationBadge status={item.state} locale="vi" />
                  </div>
                  <p className="text-[11px] leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
