"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { AchievementRecord } from "@/types/portfolio";
import { VerificationBadge } from "@/components/VerificationBadge";
import type { AdminTabSharedProps } from "../types";

export function AchievementsTabM5({
  snapshot,
  busy,
  saveEntity,
  deleteEntity,
  clearFeedback,
}: AdminTabSharedProps) {
  const [achEditId, setAchEditId] = useState<string | null>(null);
  const [achTitleVi, setAchTitleVi] = useState("");
  const [achIssuer, setAchIssuer] = useState("");
  const [achDate, setAchDate] = useState("2026-12");
  const [achUrl, setAchUrl] = useState("");
  const [achDesc, setAchDesc] = useState("");
  const [achDomainCode, setAchDomainCode] = useState(4);
  const [achRequestVerify, setAchRequestVerify] = useState(true);

  const clearForm = () => {
    setAchEditId(null);
    setAchTitleVi("");
    setAchIssuer("");
    setAchDate("2026-12");
    setAchUrl("");
    setAchDesc("");
    setAchDomainCode(4);
    setAchRequestVerify(true);
  };

  const startEdit = (item: AchievementRecord) => {
    setAchEditId(item.id);
    setAchTitleVi(item.titleVi);
    setAchIssuer(item.issuer);
    setAchDate(item.issuedDate);
    setAchUrl(item.credentialUrl || "");
    setAchDesc(item.descriptionVi);
    setAchDomainCode(item.domainCode);
    setAchRequestVerify(item.verifyStatus !== "VERIFIED");
    clearFeedback();
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const existing = snapshot.achievements.find((item) => item.id === achEditId);
          const ok = await saveEntity(
            "ACHIEVEMENT",
            {
              ...(achEditId ? { id: achEditId } : {}),
              titleVi: achTitleVi,
              titleEn: existing ? existing.titleEn : achTitleVi,
              issuer: achIssuer,
              issuedDate: achDate,
              credentialUrl: achUrl || null,
              fileHash: existing ? existing.fileHash : null,
              descriptionVi: achDesc,
              descriptionEn: existing ? existing.descriptionEn : achDesc,
              domainCode: achDomainCode,
              isPlaceholder: false,
              requestVerification: achRequestVerify,
            },
            achEditId ? "Đã cập nhật chứng chỉ/thành tích M5." : "Đã thêm chứng chỉ/thành tích M5."
          );
          if (ok) clearForm();
        }}
        className="dossier-panel p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <div className="md:col-span-2 flex items-center justify-between gap-2">
          <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
            {achEditId ? "Chỉnh sửa chứng chỉ M5" : "Thêm chứng chỉ / thành tích M5"}
          </h2>
          {achEditId && (
            <button type="button" onClick={clearForm} className="btn-ghost text-xs">
              Hủy sửa
            </button>
          )}
        </div>
        <div>
          <label htmlFor="m5-title" className="block text-xs font-semibold mb-1">
            Tên chứng chỉ / Giải thưởng
          </label>
          <input
            id="m5-title"
            required
            className="input-field"
            value={achTitleVi}
            onChange={(e) => setAchTitleVi(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m5-issuer" className="block text-xs font-semibold mb-1">
            Đơn vị cấp
          </label>
          <input
            id="m5-issuer"
            required
            className="input-field"
            value={achIssuer}
            onChange={(e) => setAchIssuer(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m5-date" className="block text-xs font-semibold mb-1">
            Thời gian cấp (YYYY-MM)
          </label>
          <input
            id="m5-date"
            required
            className="input-field font-mono-tech"
            value={achDate}
            onChange={(e) => setAchDate(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m5-url" className="block text-xs font-semibold mb-1">
            Link đối chiếu nguồn cấp chính thức
          </label>
          <input
            id="m5-url"
            type="url"
            className="input-field"
            placeholder="https://..."
            value={achUrl}
            onChange={(e) => setAchUrl(e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="m5-desc" className="block text-xs font-semibold mb-1">
            Mô tả chi tiết
          </label>
          <input
            id="m5-desc"
            required
            className="input-field"
            value={achDesc}
            onChange={(e) => setAchDesc(e.target.value)}
          />
        </div>
        <div className="md:col-span-2 flex items-center gap-2">
          <input
            id="m5-verify"
            type="checkbox"
            checked={achRequestVerify}
            onChange={(e) => setAchRequestVerify(e.target.checked)}
          />
          <label htmlFor="m5-verify" className="text-xs" style={{ color: "var(--ink-secondary)" }}>
            Gửi vào hàng đợi Người xác thực để ký Ed25519
          </label>
        </div>
        <div className="md:col-span-2">
          <button type="submit" disabled={busy} className="btn-primary text-sm">
            {busy ? "Đang lưu..." : achEditId ? "Lưu cập nhật M5" : "Thêm chứng chỉ M5"}
          </button>
        </div>
      </form>

      <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-hairline)" }}>
        {snapshot.achievements.length === 0 ? (
          <p className="p-6 text-sm" style={{ color: "var(--ink-muted)" }}>
            Chưa có chứng chỉ hoặc thành tích nào trong M5.
          </p>
        ) : (
          snapshot.achievements.map((a) => (
            <div
              key={a.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <div className="text-sm space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                    {a.titleVi}
                  </span>
                  <VerificationBadge status={a.verifyStatus} locale="vi" />
                </div>
                <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                  {a.issuer} ({a.issuedDate}) {a.verifyCode ? `| ${a.verifyCode}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {a.verifyCode && (
                  <Link
                    href={`/verify/${encodeURIComponent(a.verifyCode)}`}
                    className="btn-ghost text-xs"
                  >
                    Kiểm tra
                  </Link>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => startEdit(a)}
                  className="btn-secondary text-xs"
                >
                  Sửa
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => deleteEntity("ACHIEVEMENT", a.id)}
                  className="btn-secondary text-xs"
                >
                  Xóa
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
