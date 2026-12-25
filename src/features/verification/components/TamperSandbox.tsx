"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { VerificationRecord } from "@/types/portfolio";
import { ShieldSealIcon } from "@/components/Icons";
import {
  buildCliVerifyCommand,
  computeCanonicalHashBrowser,
  computeHashAvalanche,
  stableStringify,
  verifyEd25519WithWebCrypto,
  type DidPublicKeyJwk,
  type HashAvalancheDiff,
} from "../utils/client-crypto";
import { emitSpatialEntropy } from "@/lib/spatial-events";
import { playTactileFeedback } from "@/lib/tactile-audio";

interface TamperSandboxProps {
  verification: VerificationRecord;
  canonicalPayload: Record<string, unknown> | null;
  domainName: string;
}

type SandboxTab = "sandbox" | "cli";

export function TamperSandbox({
  verification,
  canonicalPayload,
  domainName,
}: TamperSandboxProps) {
  const initialJson = useMemo(
    () => (canonicalPayload ? JSON.stringify(canonicalPayload, null, 2) : ""),
    [canonicalPayload]
  );
  const [activeTab, setActiveTab] = useState<SandboxTab>("sandbox");
  const [draftJson, setDraftJson] = useState<string>(initialJson);
  const [parseError, setParseError] = useState<string>("");
  const [liveHash, setLiveHash] = useState<string>(verification.payloadHash);
  const [didKeyJwk, setDidKeyJwk] = useState<DidPublicKeyJwk | null>(null);
  const [didKeyId, setDidKeyId] = useState<string>("");
  const [didFetchState, setDidFetchState] = useState<"loading" | "ready" | "error">("loading");
  const [sigCheck, setSigCheck] = useState<{
    checked: boolean;
    supported: boolean;
    valid: boolean | null;
  }>({ checked: false, supported: true, valid: null });
  const [copiedCli, setCopiedCli] = useState(false);

  // Fetch public key directly from /.well-known/did.json in the browser (Zero-Trust)
  useEffect(() => {
    let active = true;
    fetch("/.well-known/did.json", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("DID fetch failed"))))
      .then((doc) => {
        if (!active) return;
        const vm = Array.isArray(doc?.verificationMethod) ? doc.verificationMethod[0] : null;
        if (vm?.publicKeyJwk?.x) {
          setDidKeyJwk(vm.publicKeyJwk as DidPublicKeyJwk);
          setDidKeyId(String(vm.id || ""));
          setDidFetchState("ready");
        } else {
          setDidFetchState("error");
        }
      })
      .catch(() => {
        if (active) setDidFetchState("error");
      });
    return () => {
      active = false;
    };
  }, []);

  // Recompute SHA-256 and verify Ed25519 locally in browser on every draft change
  useEffect(() => {
    if (!draftJson) return;
    let active = true;
    let parsed: Record<string, unknown>;
    try {
      const raw = JSON.parse(draftJson);
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        setParseError("JSON phải là một object hợp lệ.");
        return;
      }
      parsed = raw as Record<string, unknown>;
      setParseError("");
    } catch {
      setParseError("Cú pháp JSON chưa hợp lệ. Khôi phục hoặc đóng ngoặc đầy đủ.");
      return;
    }

    computeCanonicalHashBrowser(parsed)
      .then(async (digest) => {
        if (!active) return;
        setLiveHash(digest);

        if (verification.signature && verification.verifiedAt && didKeyJwk) {
          const message = `${verification.verifyCode}|${digest}|${verification.verifierName || ""}|${verification.verifiedAt}`;
          const outcome = await verifyEd25519WithWebCrypto({
            message,
            signatureB64Url: verification.signature,
            publicKeyJwk: didKeyJwk,
          });
          if (!active) return;
          setSigCheck({
            checked: true,
            supported: outcome.supported,
            valid: outcome.valid,
          });
        } else {
          setSigCheck({ checked: false, supported: true, valid: null });
        }
      })
      .catch(() => {
        if (active) setParseError("Không thể tính SHA-256 trên trình duyệt.");
      });

    return () => {
      active = false;
    };
  }, [draftJson, didKeyJwk, verification]);

  const avalanche: HashAvalancheDiff = useMemo(
    () => computeHashAvalanche(verification.payloadHash, liveHash),
    [verification.payloadHash, liveHash]
  );

  const hashMatches = !parseError && liveHash === verification.payloadHash;
  const isMutated = draftJson !== initialJson;
  const hasSignedProof = Boolean(verification.signature && verification.verifiedAt);

  useEffect(() => {
    const ratio = hashMatches ? 0 : avalanche.changedBits / Math.max(1, avalanche.totalBits);
    emitSpatialEntropy({
      entropy: ratio,
      tampered: !hashMatches && !parseError,
      source: "tamper-sandbox",
    });
    return () => {
      emitSpatialEntropy({ entropy: 0, tampered: false, source: "tamper-sandbox-unmount" });
    };
  }, [avalanche.changedBits, avalanche.totalBits, hashMatches, parseError]);

  const handleSimulateOneCharTamper = () => {
    if (!canonicalPayload) return;
    const mutated = { ...canonicalPayload };
    if (typeof mutated.resultVi === "string") {
      mutated.resultVi = `${mutated.resultVi}!`;
    } else if (typeof mutated.descriptionVi === "string") {
      mutated.descriptionVi = `${mutated.descriptionVi}!`;
    } else if (typeof mutated.summaryVi === "string") {
      mutated.summaryVi = `${mutated.summaryVi}!`;
    } else if (typeof mutated.titleVi === "string") {
      mutated.titleVi = `${mutated.titleVi}!`;
    }
    playTactileFeedback("fracture", 16);
    setDraftJson(JSON.stringify(mutated, null, 2));
  };

  const handleRestoreOriginal = () => {
    playTactileFeedback("sealLock", 8);
    setDraftJson(initialJson);
    setParseError("");
  };

  const cliCommand = useMemo(
    () => buildCliVerifyCommand(domainName, verification.verifyCode),
    [domainName, verification.verifyCode]
  );

  const handleCopyCli = async () => {
    try {
      await navigator.clipboard.writeText(cliCommand);
      setCopiedCli(true);
      setTimeout(() => setCopiedCli(false), 1800);
    } catch {
      setCopiedCli(false);
    }
  };

  if (!canonicalPayload) return null;

  return (
    <section
      aria-labelledby="tamper-sandbox-heading"
      className="dossier-panel p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="label-eyebrow text-[10px]" style={{ color: "var(--accent-seal)" }}>
            ZERO-TRUST BROWSER WORKBENCH / WEB CRYPTO API
          </p>
          <h2 id="tamper-sandbox-heading" className="heading-sub" style={{ color: "var(--ink-primary)" }}>
            Kiểm chứng độc lập trên trình duyệt &amp; Mô phỏng giả mạo (Tamper Sandbox)
          </h2>
          <p className="text-xs leading-relaxed max-w-2xl" style={{ color: "var(--ink-secondary)" }}>
            Trình duyệt tự tải khóa công khai từ{" "}
            <code className="font-mono-tech">/.well-known/did.json</code> và tự chạy SHA-256 +
            Ed25519 trong bộ nhớ (không cần đăng nhập, không thay đổi CSDL).
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chế độ kiểm chứng độc lập"
          className="inline-flex items-center gap-1 p-1 rounded-lg border shrink-0 self-start"
          style={{
            backgroundColor: "var(--bg-canvas)",
            borderColor: "var(--border-hairline)",
          }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "sandbox"}
            onClick={() => setActiveTab("sandbox")}
            className="min-h-[36px] px-3 rounded-md text-xs font-semibold transition-colors"
            style={{
              backgroundColor: activeTab === "sandbox" ? "var(--btn-primary-bg)" : "transparent",
              color: activeTab === "sandbox" ? "var(--btn-primary-fg)" : "var(--ink-secondary)",
            }}
          >
            Tamper Sandbox
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "cli"}
            onClick={() => setActiveTab("cli")}
            className="min-h-[36px] px-3 rounded-md text-xs font-semibold transition-colors"
            style={{
              backgroundColor: activeTab === "cli" ? "var(--btn-primary-bg)" : "transparent",
              color: activeTab === "cli" ? "var(--btn-primary-fg)" : "var(--ink-secondary)",
            }}
          >
            Kiểm chứng CLI
          </button>
        </div>
      </div>

      {activeTab === "sandbox" ? (
        <div className="space-y-4">
          {/* Live Zero-Trust Browser Verdict Strip */}
          <div
            className="rounded-lg border p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs"
            style={{
              backgroundColor: hashMatches ? "var(--bg-seal)" : "var(--bg-alert)",
              borderColor: hashMatches ? "var(--accent-seal)" : "var(--alert-crimson)",
            }}
          >
            <div className="space-y-0.5">
              <p className="label-eyebrow text-[10px]" style={{ color: "var(--ink-muted)" }}>
                1. Khóa công khai did:web
              </p>
              <p className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                {didFetchState === "ready"
                  ? "Đã nạp trực tiếp từ did.json"
                  : didFetchState === "loading"
                    ? "Đang tải did.json..."
                    : "Không tải được did.json"}
              </p>
              {didKeyId && (
                <p className="font-mono-tech text-[10px] truncate" style={{ color: "var(--ink-muted)" }}>
                  {didKeyId}
                </p>
              )}
            </div>

            <div className="space-y-0.5">
              <p className="label-eyebrow text-[10px]" style={{ color: "var(--ink-muted)" }}>
                2. Hiệu ứng tuyết lở SHA-256
              </p>
              <p
                className="font-semibold"
                style={{ color: hashMatches ? "var(--accent-seal)" : "var(--alert-crimson)" }}
              >
                {hashMatches
                  ? "0 / 256 bit thay đổi (Khớp 100%)"
                  : `${avalanche.changedBits} / 256 bit đảo ngược (${avalanche.avalanchePercent}%)`}
              </p>
              <p className="font-mono-tech text-[10px]" style={{ color: "var(--ink-muted)" }}>
                {avalanche.changedNibbles}/64 ký tự hex lệch
              </p>
            </div>

            <div className="space-y-0.5">
              <p className="label-eyebrow text-[10px]" style={{ color: "var(--ink-muted)" }}>
                3. Xác minh Ed25519 (WebCrypto)
              </p>
              <p
                className="font-semibold"
                style={{
                  color: !hasSignedProof
                    ? "var(--warn-amber)"
                    : sigCheck.valid && hashMatches
                      ? "var(--accent-seal)"
                      : "var(--alert-crimson)",
                }}
              >
                {!hasSignedProof
                  ? "PENDING (Chưa có chữ ký Ed25519)"
                  : !sigCheck.supported
                    ? "Trình duyệt chưa hỗ trợ Ed25519 WebCrypto"
                    : sigCheck.valid && hashMatches
                      ? "VALID (Chữ ký hợp lệ tại trình duyệt)"
                      : "TAMPERED (Chữ ký không khớp payload)"}
              </p>
              <p className="text-[10px]" style={{ color: "var(--ink-muted)" }}>
                {isMutated ? "Đang ở chế độ mô phỏng giả mạo cục bộ" : "Đang đối chiếu payload gốc"}
              </p>
            </div>
          </div>

          {/* Interactive Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSimulateOneCharTamper}
                className="btn-seal text-xs min-h-[40px]"
              >
                <ShieldSealIcon className="w-3.5 h-3.5" />
                <span>Thử sửa 1 ký tự (Simulate Tamper)</span>
              </button>
              <button
                type="button"
                disabled={!isMutated}
                onClick={handleRestoreOriginal}
                className="btn-secondary text-xs min-h-[40px]"
              >
                Khôi phục bản gốc
              </button>
            </div>
            <span className="font-mono-tech text-[11px]" style={{ color: "var(--ink-muted)" }}>
              Canonical length: {stableStringify(canonicalPayload).length} bytes
            </span>
          </div>

          {/* Side-by-Side JSON Editor & SHA-256 Avalanche Visualizer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 space-y-1.5">
              <label
                htmlFor="tamper-payload-editor"
                className="block text-xs font-semibold"
                style={{ color: "var(--ink-primary)" }}
              >
                Payload chuẩn hóa (Chỉnh sửa trực tiếp để thử bẻ khóa)
              </label>
              <textarea
                id="tamper-payload-editor"
                rows={11}
                spellCheck={false}
                value={draftJson}
                onChange={(e) => setDraftJson(e.target.value)}
                className="input-field font-mono-tech text-xs leading-relaxed"
              />
              {parseError && (
                <p role="alert" className="text-xs font-semibold" style={{ color: "var(--alert-crimson)" }}>
                  {parseError}
                </p>
              )}
            </div>

            <div className="lg:col-span-5 space-y-3">
              <div
                className="rounded-lg border p-4 space-y-3"
                style={{
                  backgroundColor: "var(--bg-canvas)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                <div className="space-y-1">
                  <p className="label-eyebrow text-[10px]" style={{ color: "var(--ink-muted)" }}>
                    SHA-256 đã ký (Signed Digest)
                  </p>
                  <p
                    className="font-mono-tech text-[11px] break-all leading-relaxed"
                    style={{ color: "var(--ink-secondary)" }}
                  >
                    {verification.payloadHash}
                  </p>
                </div>

                <div
                  className="space-y-1 pt-2.5 border-t"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <p className="label-eyebrow text-[10px]" style={{ color: "var(--ink-muted)" }}>
                    SHA-256 trực tiếp trên trình duyệt (Avalanche Diff)
                  </p>
                  <p
                    className="font-mono-tech text-[11px] break-all leading-relaxed"
                    aria-label="Mã băm SHA-256 sau mô phỏng"
                  >
                    {avalanche.segments.map((seg, i) => (
                      <span
                        key={i}
                        style={{
                          color: seg.changed ? "var(--alert-crimson)" : "var(--accent-seal)",
                          backgroundColor: seg.changed ? "var(--bg-alert)" : "transparent",
                          fontWeight: seg.changed ? 700 : 500,
                        }}
                      >
                        {seg.char}
                      </span>
                    ))}
                  </p>
                </div>

                <p className="text-[11px] leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                  Chỉ cần thêm 1 dấu chấm than hoặc đổi 1 chữ số trong minh chứng, trung bình ~50%
                  trong tổng số 256 bit đầu ra SHA-256 bị đảo ngược, khiến chữ ký Ed25519 mất hiệu
                  lực lập tức.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            Ban Giám khảo có thể chạy trực tiếp lệnh Node.js dưới đây trên máy cá nhân để tự tải khóa
            công khai từ <code className="font-mono-tech">/.well-known/did.json</code> và kiểm
            chứng chữ ký Ed25519 độc lập với giao diện web:
          </p>
          <pre
            className="font-mono-tech text-[11px] p-4 rounded-lg border overflow-x-auto leading-relaxed"
            style={{
              backgroundColor: "var(--bg-canvas)",
              borderColor: "var(--border-hairline)",
              color: "var(--ink-primary)",
            }}
          >
            {cliCommand}
          </pre>
          <div className="flex items-center gap-2">
            <button type="button" onClick={handleCopyCli} className="btn-secondary text-xs">
              {copiedCli ? "Đã sao chép lệnh CLI" : "Sao chép lệnh kiểm chứng CLI"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
