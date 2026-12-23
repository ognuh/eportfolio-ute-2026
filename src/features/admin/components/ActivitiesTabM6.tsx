"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { ActivityRecord } from "@/types/portfolio";
import { VerificationBadge } from "@/components/VerificationBadge";
import type { AdminTabSharedProps } from "../types";

export function ActivitiesTabM6({
  snapshot,
  busy,
  saveEntity,
  deleteEntity,
  clearFeedback,
}: AdminTabSharedProps) {
  const [actEditId, setActEditId] = useState<string | null>(null);
  const [actYear, setActYear] = useState(2026);
  const [actCategory, setActCategory] = useState("Học thuật");
  const [actTitle, setActTitle] = useState("");
  const [actOrg, setActOrg] = useState("");
  const [actRole, setActRole] = useState("");
  const [actSummary, setActSummary] = useState("");
  const [actRequestVerify, setActRequestVerify] = useState(true);

  const clearForm = () => {
    setActEditId(null);
    setActYear(2026);
    setActCategory("Học thuật");
    setActTitle("");
    setActOrg("");
    setActRole("");
    setActSummary("");
    setActRequestVerify(true);
  };

  const startEdit = (item: ActivityRecord) => {
    setActEditId(item.id);
    setActYear(item.year);
    setActCategory(item.category);
    setActTitle(item.titleVi);
    setActOrg(item.organization);
    setActRole(item.roleVi);
    setActSummary(item.summaryVi);
    setActRequestVerify(item.verifyStatus !== "VERIFIED");
    clearFeedback();
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const existing = snapshot.activities.find((item) => item.id === actEditId);
          const ok = await saveEntity(
            "ACTIVITY",
            {
              ...(actEditId ? { id: actEditId } : {}),
              year: actYear,
              category: actCategory,
              titleVi: actTitle,
              titleEn: existing ? existing.titleEn : actTitle,
              organization: actOrg,
              roleVi: actRole,
              roleEn: existing ? existing.roleEn : actRole,
              summaryVi: actSummary,
              summaryEn: existing ? existing.summaryEn : actSummary,
              evidenceUrl: existing ? existing.evidenceUrl : null,
              isPlaceholder: false,
              requestVerification: actRequestVerify,
            },
            actEditId ? "Đã cập nhật hoạt động M6." : "Đã thêm hoạt động M6."
          );
          if (ok) clearForm();
        }}
        className="dossier-panel p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <div className="md:col-span-2 flex items-center justify-between gap-2">
          <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
            {actEditId ? "Chỉnh sửa hoạt động M6" : "Thêm hoạt động mới (M6)"}
          </h2>
          {actEditId && (
            <button type="button" onClick={clearForm} className="btn-ghost text-xs">
              Hủy sửa
            </button>
          )}
        </div>
        <div>
          <label htmlFor="m6-year" className="block text-xs font-semibold mb-1">
            Năm
          </label>
          <input
            id="m6-year"
            type="number"
            className="input-field font-mono-tech"
            value={actYear}
            onChange={(e) => setActYear(Number(e.target.value))}
          />
        </div>
        <div>
          <label htmlFor="m6-cat" className="block text-xs font-semibold mb-1">
            Nhóm hoạt động
          </label>
          <input
            id="m6-cat"
            required
            className="input-field"
            value={actCategory}
            onChange={(e) => setActCategory(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m6-title" className="block text-xs font-semibold mb-1">
            Tên hoạt động / Kinh nghiệm
          </label>
          <input
            id="m6-title"
            required
            className="input-field"
            value={actTitle}
            onChange={(e) => setActTitle(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m6-org" className="block text-xs font-semibold mb-1">
            Đơn vị / Tổ chức
          </label>
          <input
            id="m6-org"
            required
            className="input-field"
            value={actOrg}
            onChange={(e) => setActOrg(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m6-role" className="block text-xs font-semibold mb-1">
            Vai trò
          </label>
          <input
            id="m6-role"
            required
            className="input-field"
            value={actRole}
            onChange={(e) => setActRole(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m6-sum" className="block text-xs font-semibold mb-1">
            Tóm tắt kết quả
          </label>
          <input
            id="m6-sum"
            required
            className="input-field"
            value={actSummary}
            onChange={(e) => setActSummary(e.target.value)}
          />
        </div>
        <div className="md:col-span-2 flex items-center gap-2">
          <input
            id="m6-verify"
            type="checkbox"
            checked={actRequestVerify}
            onChange={(e) => setActRequestVerify(e.target.checked)}
          />
          <label htmlFor="m6-verify" className="text-xs" style={{ color: "var(--ink-secondary)" }}>
            Gửi vào hàng đợi Người xác thực để ký Ed25519
          </label>
        </div>
        <div className="md:col-span-2">
          <button type="submit" disabled={busy} className="btn-primary text-sm">
            {busy ? "Đang lưu..." : actEditId ? "Lưu cập nhật M6" : "Thêm hoạt động M6"}
          </button>
        </div>
      </form>

      <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-hairline)" }}>
        {snapshot.activities.length === 0 ? (
          <p className="p-6 text-sm" style={{ color: "var(--ink-muted)" }}>
            Chưa có hoạt động nào trong M6.
          </p>
        ) : (
          snapshot.activities.map((act) => (
            <div
              key={act.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <div className="text-sm space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                    [{act.year}] {act.titleVi}
                  </span>
                  <VerificationBadge status={act.verifyStatus} locale="vi" />
                </div>
                <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                  {act.organization} | {act.roleVi} {act.verifyCode ? `| ${act.verifyCode}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {act.verifyCode && (
                  <Link
                    href={`/verify/${encodeURIComponent(act.verifyCode)}`}
                    className="btn-ghost text-xs"
                  >
                    Kiểm tra
                  </Link>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => startEdit(act)}
                  className="btn-secondary text-xs"
                >
                  Sửa
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => deleteEntity("ACTIVITY", act.id)}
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
