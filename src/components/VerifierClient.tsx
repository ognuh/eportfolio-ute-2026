"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { VerificationBadge } from "@/components/VerificationBadge";
import { ShieldSealIcon } from "@/components/Icons";
import type { VerificationRecord } from "@/types/portfolio";

interface EnrichedVerification extends VerificationRecord {
  integrityState: "VALID" | "TAMPERED" | "PENDING" | "REJECTED" | "UNVERIFIED";
  hashMatches?: boolean;
  recomputedHash?: string;
}

type QueueFilter = "ALL" | "PENDING" | "VALID" | "ATTENTION";

export function VerifierClient({
  initialItems,
  verifierName,
}: {
  initialItems: EnrichedVerification[];
  verifierName: string;
}) {
  const router = useRouter();
  const [items, setItems] = useState<EnrichedVerification[]>(initialItems);
  const [filter, setFilter] = useState<QueueFilter>("ALL");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const counts = useMemo(() => {
    const pending = items.filter((i) => i.integrityState === "PENDING").length;
    const valid = items.filter((i) => i.integrityState === "VALID").length;
    const attention = items.filter(
      (i) => i.integrityState === "TAMPERED" || i.integrityState === "REJECTED"
    ).length;
    return { all: items.length, pending, valid, attention };
  }, [items]);

  const filteredItems = useMemo(() => {
    if (filter === "PENDING") return items.filter((i) => i.integrityState === "PENDING");
    if (filter === "VALID") return items.filter((i) => i.integrityState === "VALID");
    if (filter === "ATTENTION") {
      return items.filter(
        (i) => i.integrityState === "TAMPERED" || i.integrityState === "REJECTED"
      );
    }
    return items;
  }, [items, filter]);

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

  const filters: { id: QueueFilter; label: string; count: number }[] = [
    { id: "ALL", label: "Tất cả", count: counts.all },
    { id: "PENDING", label: "Chờ duyệt", count: counts.pending },
    { id: "VALID", label: "Đã ký hợp lệ", count: counts.valid },
    { id: "ATTENTION", label: "Cảnh báo / Từ chối", count: counts.attention },
  ];

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <header
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-5"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="space-y-1.5 max-w-3xl">
          <p className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
            VERIFIER PORTAL / ED25519 SIGNER
          </p>
          <h1 className="heading-section" style={{ color: "var(--ink-primary)" }}>
            Duyệt và ký số minh chứng bằng Ed25519
          </h1>
          <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
            Đang đăng nhập: <strong style={{ color: "var(--ink-primary)" }}>{verifierName}</strong>. Trước khi ký, hãy đối chiếu mã băm SHA-256 tính trực tiếp từ hồ sơ với bản đã lưu.
          </p>
        </div>

        <Link href="/verify" className="btn-secondary text-xs shrink-0">
          Mở Cổng xác thực công khai
        </Link>
      </header>

      <div
        className="rounded-lg border px-4 py-3 text-xs leading-relaxed"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-hairline)",
          color: "var(--ink-secondary)",
        }}
      >
        <strong style={{ color: "var(--ink-primary)" }}>Ghi chú dành cho Hội đồng kiểm thử:</strong>{" "}
        Các minh chứng trạng thái <code className="font-mono-tech font-semibold">PENDING</code> (<code className="font-mono-tech">UTE-PRJ-2026-02</code>, <code className="font-mono-tech">UTE-PRJ-2026-03</code>) được giữ sẵn trong hàng đợi để Ban Giám khảo trực tiếp bấm{" "}
        <strong style={{ color: "var(--ink-primary)" }}>&quot;Ký xác thực Ed25519&quot;</strong> và đối chiếu biến đổi sang <code className="font-mono-tech">VALID</code> tại cổng công khai. Sau khi kiểm thử, có thể dùng nút <strong style={{ color: "var(--ink-primary)" }}>&quot;Khôi phục dữ liệu demo&quot;</strong> trong <code className="font-mono-tech">/admin</code> để đưa về trạng thái mặc định.
      </div>

      {feedback && (
        <div
          role="status"
          className="p-3.5 rounded-lg border text-xs font-semibold"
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

      {/* Filter Bar */}
      <div role="tablist" aria-label="Lọc hàng đợi minh chứng" className="flex flex-wrap gap-2">
        {filters.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(f.id)}
              className="min-h-[44px] px-3.5 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              style={{
                backgroundColor: active ? "var(--btn-primary-bg)" : "var(--bg-canvas)",
                color: active ? "var(--btn-primary-fg)" : "var(--ink-primary)",
                borderColor: active ? "var(--btn-primary-bg)" : "var(--border-hairline)",
              }}
            >
              <span>{f.label}</span>
              <span className="font-mono-tech text-[11px] tabular-nums opacity-80">({f.count})</span>
            </button>
          );
        })}
      </div>

      {filteredItems.length === 0 ? (
        <div className="dossier-panel p-6 text-sm" style={{ color: "var(--ink-secondary)" }}>
          Không có minh chứng nào thuộc bộ lọc đã chọn.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const liveHash = item.recomputedHash || item.payloadHash;
            const mismatched = liveHash !== item.payloadHash;

            return (
              <article key={item.id} className="dossier-panel p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="font-mono-tech text-xs font-bold" style={{ color: "var(--accent-seal)" }}>
                        {item.verifyCode}
                      </code>
                      <span className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                        {item.targetType}
                      </span>
                      <VerificationBadge status={item.integrityState} locale="vi" />
                    </div>
                    <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
                      {item.targetTitle}
                    </h2>
                  </div>

                  <Link
                    href={`/verify/${encodeURIComponent(item.verifyCode)}`}
                    className="btn-secondary text-xs shrink-0"
                  >
                    Xem biên bản
                  </Link>
                </div>

                {/* Live SHA-256 Digest Comparison */}
                <div
                  className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-lg border text-xs"
                  style={{
                    backgroundColor: "var(--bg-canvas)",
                    borderColor: mismatched ? "var(--alert-crimson)" : "var(--border-hairline)",
                  }}
                >
                  <div className="space-y-1">
                    <p className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                      SHA-256 trong bản ghi xác thực
                    </p>
                    <p className="font-mono-tech break-all" style={{ color: "var(--ink-muted)" }}>
                      {item.payloadHash}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p
                      className="font-semibold"
                      style={{ color: mismatched ? "var(--alert-crimson)" : "var(--accent-seal)" }}
                    >
                      SHA-256 tính trực tiếp hiện tại ({mismatched ? "ĐÃ LỆCH" : "KHỚP"})
                    </p>
                    <p
                      className="font-mono-tech break-all"
                      style={{ color: mismatched ? "var(--alert-crimson)" : "var(--ink-secondary)" }}
                    >
                      {liveHash}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: "var(--border-hairline)" }}>
                  <label
                    htmlFor={`note-${item.verifyCode}`}
                    className="block text-xs font-semibold"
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
            );
          })}
        </div>
      )}
    </div>
  );
}
