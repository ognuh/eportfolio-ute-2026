"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { VerificationBadge } from "@/components/VerificationBadge";
import { ShieldSealIcon } from "@/components/Icons";
import type { VerificationRecord } from "@/types/portfolio";
import { LiveSystemSelfCheck } from "@/features/verification/components/LiveSystemSelfCheck";
import { OfflineJsonLdVerifier } from "@/features/verification/components/OfflineJsonLdVerifier";

interface EnrichedVerification extends VerificationRecord {
  integrityState: "VALID" | "TAMPERED" | "PENDING" | "REJECTED" | "UNVERIFIED";
}

export function VerifyIndexClient({
  verifications,
  didWeb,
}: {
  verifications: EnrichedVerification[];
  didWeb: string;
}) {
  const router = useRouter();
  const [codeInput, setCodeInput] = useState("");
  const [lookupError, setLookupError] = useState("");
  const [fileHash, setFileHash] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [hashComputing, setHashComputing] = useState(false);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim();
    if (!cleaned) {
      setLookupError("Vui lòng nhập mã xác thực (ví dụ: UTE-PRJ-2026-01).");
      return;
    }
    setLookupError("");
    router.push(`/verify/${encodeURIComponent(cleaned)}`);
  };

  const handleFileCheck = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setHashComputing(true);
    setFileName(file.name);
    try {
      const buffer = await file.arrayBuffer();
      const digest = await crypto.subtle.digest("SHA-256", buffer);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      setFileHash(hex);
    } catch {
      setFileHash("Không thể tính SHA-256 trong trình duyệt này.");
    } finally {
      setHashComputing(false);
    }
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <header className="space-y-2.5 max-w-4xl">
        <div className="flex flex-wrap items-center gap-2.5">
          <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
            Cổng xác thực mật mã học (<span className="font-mono-tech">W3C Verifiable Credentials &amp; did:web</span>)
          </p>
          <span className="archival-chip font-mono-tech" style={{ color: "var(--ink-muted)" }}>
            <span className="archival-dot" aria-hidden="true" />
            <span>FORENSIC ARCHIVE · ED25519</span>
          </span>
        </div>
        <h1 className="heading-hero text-balance" style={{ color: "var(--ink-primary)" }}>
          Kiểm tra tính toàn vẹn minh chứng
        </h1>
        <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
          Mỗi dự án, chứng chỉ hoặc hoạt động được Người xác thực duyệt đều gắn mã băm SHA-256 và chữ ký số Ed25519 đối chiếu qua khóa công khai tại{" "}
          <a
            href="/.well-known/did.json"
            className="font-mono-tech underline underline-offset-4"
            style={{ color: "var(--accent-seal)" }}
          >
            {didWeb}
          </a>
          .
        </p>
      </header>

      <LiveSystemSelfCheck />

      <OfflineJsonLdVerifier />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Lookup by Verify Code */}
        <form onSubmit={handleLookup} className="dossier-panel archival-frame p-5 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
              Tra cứu theo mã xác thực
            </h2>
            <span className="font-mono-tech text-[10px]" style={{ color: "var(--ink-muted)" }}>
              LOOKUP // 01
            </span>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="verify-code-input" className="block text-sm font-medium" style={{ color: "var(--ink-secondary)" }}>
              Mã xác thực minh chứng
            </label>
            <input
              id="verify-code-input"
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Ví dụ: UTE-PRJ-2026-01"
              className="input-field font-mono-tech"
            />
            {lookupError && (
              <p role="alert" className="text-xs font-medium" style={{ color: "var(--alert-crimson)" }}>
                {lookupError}
              </p>
            )}
          </div>
          <button type="submit" className="btn-seal text-sm">
            <ShieldSealIcon />
            <span>Kiểm tra chữ ký số</span>
          </button>
        </form>

        {/* Client-side SHA-256 File Verifier */}
        <div className="dossier-panel archival-frame p-5 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
              Tính mã băm SHA-256 tệp minh chứng (PDF/Ảnh)
            </h2>
            <span className="font-mono-tech text-[10px] shrink-0" style={{ color: "var(--ink-muted)" }}>
              DIGEST // 02
            </span>
          </div>
          <p className="text-xs" style={{ color: "var(--ink-secondary)" }}>
            Tệp được tính băm hoàn toàn cục bộ trên trình duyệt bằng Web Crypto API, không tải lên máy chủ.
          </p>
          <div className="space-y-2">
            <span className="block text-sm font-medium" style={{ color: "var(--ink-secondary)" }}>
              Chọn tệp cần kiểm tra toàn vẹn
            </span>
            <input
              id="sha256-file-input"
              type="file"
              onChange={handleFileCheck}
              className="sr-only"
            />
            <label
              htmlFor="sha256-file-input"
              className="min-h-[44px] w-full px-3.5 py-2.5 rounded-lg border border-dashed flex items-center justify-between gap-3 text-xs transition-colors hover:bg-[var(--bg-subtle)]"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-control)",
                color: "var(--ink-primary)",
              }}
            >
              <span className="font-medium leading-snug min-w-0">
                {fileName || "Chọn tệp PDF hoặc ảnh từ máy để tính mã băm..."}
              </span>
              <span
                className="text-[11px] font-semibold shrink-0"
                style={{ color: "var(--accent-seal)" }}
              >
                Chọn tệp
              </span>
            </label>
          </div>
          {hashComputing && (
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              Đang tính mã băm SHA-256...
            </p>
          )}
          {fileHash && !hashComputing && (
            <div
              className="p-3 rounded border space-y-1"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <p className="text-xs font-semibold" style={{ color: "var(--ink-primary)" }}>
                Tệp: {fileName}
              </p>
              <p className="font-mono-tech text-xs break-all" style={{ color: "var(--accent-seal)" }}>
                SHA-256: {fileHash}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Registry of all verifications */}
      <section aria-labelledby="registry-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="registry-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
            Danh sách minh chứng trong sổ cái xác thực ({verifications.length})
          </h2>
          <span className="font-mono-tech text-[11px]" style={{ color: "var(--ink-muted)" }}>
            LEDGER // SHA-256 + ED25519
          </span>
        </div>

        {verifications.length === 0 ? (
          <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
            Chưa có bản ghi xác thực nào. Quản trị viên có thể gửi yêu cầu xác thực tại trang /admin.
          </div>
        ) : (
          <div
            className="dossier-panel archival-frame overflow-hidden"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <div className="archival-bar">
              <div className="flex items-center gap-2">
                <span className="archival-dot" aria-hidden="true" />
                <span className="label-eyebrow text-[10px]" style={{ color: "var(--ink-secondary)" }}>
                  Kho lưu trữ biên bản xác thực
                </span>
              </div>
              <span className="font-mono-tech text-[10px]" style={{ color: "var(--ink-muted)" }}>
                TOTAL: {String(verifications.length).padStart(2, "0")} RECORDS
              </span>
            </div>

            <div className="divide-y" style={{ borderColor: "var(--border-subtle)" }}>
              {verifications.map((v, idx) => (
                <div
                  key={v.id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors duration-150 hover:bg-[var(--bg-canvas)]/70"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span
                      className="font-mono-tech text-xs font-bold pt-0.5 shrink-0"
                      style={{ color: "var(--accent-seal)" }}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="font-mono-tech text-xs font-bold" style={{ color: "var(--brand-primary)" }}>
                          {v.verifyCode}
                        </code>
                        <span className="archival-chip font-mono-tech text-[10px]" style={{ color: "var(--ink-muted)" }}>
                          {v.targetType}
                        </span>
                        <VerificationBadge status={v.integrityState} locale="vi" />
                      </div>
                      <p className="text-sm font-semibold" style={{ color: "var(--ink-primary)" }}>
                        {v.targetTitle}
                      </p>
                      <p className="font-mono-tech text-xs break-all" style={{ color: "var(--ink-muted)" }}>
                        SHA-256: {v.payloadHash}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/verify/${encodeURIComponent(v.verifyCode)}`}
                    className="btn-secondary text-xs shrink-0"
                  >
                    Xem biên bản xác thực
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
