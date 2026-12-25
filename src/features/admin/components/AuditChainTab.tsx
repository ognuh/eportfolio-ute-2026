"use client";

import React, { useState } from "react";
import type { AuditLogRecord } from "@/types/portfolio";
import { ShieldSealIcon } from "@/components/Icons";
import { playTactileFeedback } from "@/lib/tactile-audio";

interface ChainReport {
  valid: boolean;
  totalEntries: number;
  headHash: string | null;
  brokenIds: string[];
}

export function AuditChainTab({ auditLogs }: { auditLogs: AuditLogRecord[] }) {
  const [verifying, setVerifying] = useState(false);
  const [report, setReport] = useState<ChainReport | null>(null);
  const [error, setError] = useState("");
  const [pulseKey, setPulseKey] = useState(0);

  const handleVerifyChain = async () => {
    setVerifying(true);
    setError("");
    playTactileFeedback("pulse", 6);
    try {
      const res = await fetch("/api/admin/audit-verify", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể kiểm tra chuỗi AuditLog.");
        playTactileFeedback("fracture", 14);
        return;
      }
      const parsed = data as ChainReport;
      setReport(parsed);
      setPulseKey((k) => k + 1);
      playTactileFeedback(parsed.valid ? "sealLock" : "fracture", parsed.valid ? 10 : 18);
    } catch {
      setError("Lỗi kết nối khi kiểm tra chuỗi AuditLog.");
      playTactileFeedback("fracture", 14);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="dossier-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="label-eyebrow text-[10px]" style={{ color: "var(--accent-seal)" }}>
            SHA-256 HASH-CHAINED AUDIT LOG
          </p>
          <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
            Kiểm chứng tính toàn vẹn chuỗi nhật ký kiểm toán
          </h2>
          <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
            Mỗi bản ghi nối băm với bản ghi trước đó từ GENESIS. Nếu lịch sử bị sửa hoặc xóa ngược,
            kiểm tra chuỗi sẽ phát hiện ngay vị trí gãy.
          </p>
        </div>
        <button
          type="button"
          disabled={verifying}
          onClick={handleVerifyChain}
          className="btn-seal text-xs shrink-0"
        >
          <ShieldSealIcon className="w-4 h-4" />
          <span>{verifying ? "Đang đối chiếu..." : "Kiểm tra chuỗi SHA-256"}</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-lg border text-xs font-semibold"
          style={{
            backgroundColor: "var(--bg-alert)",
            borderColor: "var(--alert-crimson)",
            color: "var(--alert-crimson)",
          }}
        >
          {error}
        </div>
      )}

      {report && (
        <div
          role="status"
          className="p-4 rounded-lg border space-y-1.5 text-xs"
          style={{
            backgroundColor: report.valid ? "var(--bg-seal)" : "var(--bg-alert)",
            borderColor: report.valid ? "var(--accent-seal)" : "var(--alert-crimson)",
            color: report.valid ? "var(--accent-seal)" : "var(--alert-crimson)",
          }}
        >
          <p className="font-semibold">
            {report.valid
              ? `TOÀN VẸN 100%: Chuỗi AuditLog hợp lệ (${report.totalEntries} bản ghi liên kết liên tục).`
              : `CẢNH BÁO GÃY CHUỖI: Phát hiện ${report.brokenIds.length} bản ghi sai lệch mã băm.`}
          </p>
          {report.headHash && (
            <p className="font-mono-tech break-all opacity-90">HEAD SHA-256: {report.headHash}</p>
          )}
        </div>
      )}

      <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-hairline)" }}>
        {auditLogs.length === 0 ? (
          <p className="p-6 text-sm" style={{ color: "var(--ink-muted)" }}>
            Chưa có nhật ký kiểm toán nào.
          </p>
        ) : (
          auditLogs.map((log, idx) => {
            const broken = report?.brokenIds?.includes(log.id) ?? false;
            return (
              <div
                key={`${log.id}-${pulseKey}`}
                className={`p-4 sm:p-5 space-y-1.5 text-xs relative ${
                  report && !broken && report.valid ? "audit-node-verified" : ""
                }`}
                style={{
                  borderColor: broken ? "var(--alert-crimson)" : "var(--border-hairline)",
                  animationDelay: report ? `${Math.min(idx, 10) * 65}ms` : undefined,
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="font-mono-tech font-semibold inline-flex items-center gap-2"
                    style={{ color: broken ? "var(--alert-crimson)" : "var(--accent-seal)" }}
                  >
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: broken
                          ? "var(--alert-crimson)"
                          : report?.valid
                            ? "var(--accent-seal)"
                            : "var(--border-control)",
                      }}
                    />
                    {log.action} ({log.actorRole})
                  </span>
                  <span className="font-mono-tech tabular-nums" style={{ color: "var(--ink-muted)" }}>
                    {log.createdAt}
                  </span>
                </div>
                <p className="font-medium" style={{ color: "var(--ink-primary)" }}>
                  {log.actorName} | {log.target}
                </p>
                <p style={{ color: "var(--ink-secondary)" }}>{log.detail}</p>
                {log.entryHash && (
                  <p className="font-mono-tech text-[11px] break-all" style={{ color: "var(--ink-muted)" }}>
                    hash: {log.entryHash.slice(0, 24)}... | prev: {(log.prevHash || "GENESIS").slice(0, 16)}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
