"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { VerificationBadge } from "@/components/VerificationBadge";
import { ShieldSealIcon } from "@/components/Icons";
import type { VerificationRecord } from "@/types/portfolio";

interface EnrichedVerification extends VerificationRecord {
  integrityState: "VALID" | "TAMPERED" | "PENDING" | "REJECTED" | "UNVERIFIED";
}

export function VerifierClient({
  initialItems,
  verifierName,
}: {
  initialItems: EnrichedVerification[];
  verifierName: string;
}) {
  const router = useRouter();
  const [items, setItems] = useState<EnrichedVerification[]>(initialItems);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const handleDecision = async (
    verifyCode: string,
    decision: "VERIFIED" | "REJECTED"
  ) => {
    setBusyCode(verifyCode);
    setFeedback("");
    setError("");
    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          verifyCode,
          decision,
          note: notes[verifyCode] || "",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Không thể xử lý yêu cầu xác thực.");
        return;
      }

      const listRes = await fetch("/api/verify", { cache: "no-store" });
      if (listRes.ok) {
        const listJson = await listRes.json();
        setItems(listJson.verifications || []);
      }
      setFeedback(
        decision === "VERIFIED"
          ? `Đã ký số Ed25519 thành công cho ${verifyCode}.`
          : `Đã đánh dấu từ chối xác thực cho ${verifyCode}.`
      );
      router.refresh();
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setBusyCode(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <header className="space-y-1.5 border-b pb-5" style={{ borderColor: "var(--border-subtle)" }}>
        <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
          Cổng Người xác thực (Vai trò: VERIFIER)
        </p>
        <h1 className="heading-section" style={{ color: "var(--ink-primary)" }}>
          Duyệt và ký số minh chứng bằng Ed25519
        </h1>
        <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
          Đang đăng nhập với tư cách: <strong>{verifierName}</strong>. Khi bấm &quot;Ký xác thực Ed25519&quot;, hệ thống tính mã băm SHA-256 mới nhất của bản ghi và ký số bằng khóa định danh .id.vn.
        </p>
      </header>

      {feedback && (
        <div
          role="status"
          className="p-3 rounded border text-xs font-semibold"
          style={{
            backgroundColor: "var(--bg-seal)",
            borderColor: "var(--accent-seal)",
            color: "var(--accent-seal)",
          }}
        >
          {feedback}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-3 rounded border text-xs font-semibold"
          style={{
            backgroundColor: "var(--bg-alert)",
            borderColor: "var(--alert-crimson)",
            color: "var(--alert-crimson)",
          }}
        >
          {error}
        </div>
      )}

      {items.length === 0 ? (
        <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
          Hiện chưa có minh chứng nào trong hàng đợi xác thực.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <article key={item.id} className="dossier-panel p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="font-mono-tech text-xs font-bold" style={{ color: "var(--brand-primary)" }}>
                      {item.verifyCode}
                    </code>
                    <span className="text-xs" style={{ color: "var(--ink-muted)" }}>
                      {item.targetType}
                    </span>
                    <VerificationBadge status={item.integrityState} locale="vi" />
                  </div>
                  <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                    {item.targetTitle}
                  </h2>
                  <p className="font-mono-tech text-xs break-all" style={{ color: "var(--ink-muted)" }}>
                    SHA-256: {item.payloadHash}
                  </p>
                </div>

                <Link
                  href={`/verify/${encodeURIComponent(item.verifyCode)}`}
                  className="btn-secondary text-xs shrink-0"
                >
                  Xem biên bản
                </Link>
              </div>

              <div className="space-y-2 pt-2 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                <label
                  htmlFor={`note-${item.verifyCode}`}
                  className="block text-xs font-medium"
                  style={{ color: "var(--ink-secondary)" }}
                >
                  Ghi chú đối chiếu của Người xác thực
                </label>
                <input
                  id={`note-${item.verifyCode}`}
                  type="text"
                  className="input-field text-xs"
                  placeholder="Ví dụ: Đã kiểm tra chứng chỉ gốc và repo mã nguồn hợp lệ."
                  value={notes[item.verifyCode] ?? item.note ?? ""}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [item.verifyCode]: e.target.value }))
                  }
                />
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busyCode === item.verifyCode}
                    onClick={() => handleDecision(item.verifyCode, "VERIFIED")}
                    className="btn-seal text-xs"
                  >
                    <ShieldSealIcon />
                    <span>
                      {busyCode === item.verifyCode
                        ? "Đang ký số..."
                        : "Ký xác thực Ed25519"}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={busyCode === item.verifyCode}
                    onClick={() => handleDecision(item.verifyCode, "REJECTED")}
                    className="btn-secondary text-xs"
                  >
                    Từ chối xác thực
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
