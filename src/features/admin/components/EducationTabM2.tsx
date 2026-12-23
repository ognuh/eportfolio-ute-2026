"use client";

import React, { useState } from "react";
import type { EducationRecord } from "@/types/portfolio";
import type { AdminTabSharedProps } from "../types";

export function EducationTabM2({
  snapshot,
  busy,
  saveEntity,
  deleteEntity,
  clearFeedback,
}: AdminTabSharedProps) {
  const [eduEditId, setEduEditId] = useState<string | null>(null);
  const [eduSchool, setEduSchool] = useState("");
  const [eduProgram, setEduProgram] = useState("");
  const [eduPeriod, setEduPeriod] = useState("");
  const [eduGpaNote, setEduGpaNote] = useState("");
  const [eduHighlight, setEduHighlight] = useState("");

  const clearForm = () => {
    setEduEditId(null);
    setEduSchool("");
    setEduProgram("");
    setEduPeriod("");
    setEduGpaNote("");
    setEduHighlight("");
  };

  const startEdit = (item: EducationRecord) => {
    setEduEditId(item.id);
    setEduSchool(item.school);
    setEduProgram(item.program);
    setEduPeriod(item.period);
    setEduGpaNote(item.gpaNote || "");
    setEduHighlight(item.highlightsVi.join("\n"));
    clearFeedback();
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const highlights = eduHighlight
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean);
          const existing = snapshot.educations.find((item) => item.id === eduEditId);
          const ok = await saveEntity(
            "EDUCATION",
            {
              ...(eduEditId ? { id: eduEditId } : {}),
              school: eduSchool,
              program: eduProgram,
              period: eduPeriod,
              gpaNote: eduGpaNote || null,
              highlightsVi: highlights,
              highlightsEn: existing ? existing.highlightsEn : highlights,
              sortOrder: existing ? existing.sortOrder : snapshot.educations.length + 1,
            },
            eduEditId ? "Đã cập nhật mục học vấn M2." : "Đã thêm mục học vấn M2."
          );
          if (ok) clearForm();
        }}
        className="dossier-panel p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <div className="md:col-span-2 flex items-center justify-between gap-2">
          <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
            {eduEditId ? "Chỉnh sửa mục Học vấn (M2)" : "Thêm mục Học vấn mới (M2)"}
          </h2>
          {eduEditId && (
            <button type="button" onClick={clearForm} className="btn-ghost text-xs">
              Hủy sửa
            </button>
          )}
        </div>
        <div>
          <label htmlFor="m2-school" className="block text-xs font-semibold mb-1">
            Trường / Cơ sở đào tạo
          </label>
          <input
            id="m2-school"
            required
            className="input-field"
            value={eduSchool}
            onChange={(e) => setEduSchool(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m2-program" className="block text-xs font-semibold mb-1">
            Ngành / Chương trình
          </label>
          <input
            id="m2-program"
            required
            className="input-field"
            value={eduProgram}
            onChange={(e) => setEduProgram(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m2-period" className="block text-xs font-semibold mb-1">
            Thời gian
          </label>
          <input
            id="m2-period"
            required
            className="input-field"
            placeholder="2026 - Nay"
            value={eduPeriod}
            onChange={(e) => setEduPeriod(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m2-gpa" className="block text-xs font-semibold mb-1">
            Ghi chú khóa / lớp (tùy chọn)
          </label>
          <input
            id="m2-gpa"
            className="input-field"
            value={eduGpaNote}
            onChange={(e) => setEduGpaNote(e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="m2-hl" className="block text-xs font-semibold mb-1">
            Học phần / Đồ án tiêu biểu (mỗi dòng 1 ý)
          </label>
          <textarea
            id="m2-hl"
            required
            rows={2}
            className="input-field"
            value={eduHighlight}
            onChange={(e) => setEduHighlight(e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <button type="submit" disabled={busy} className="btn-primary text-sm">
            {busy ? "Đang lưu..." : eduEditId ? "Lưu cập nhật M2" : "Thêm học vấn M2"}
          </button>
        </div>
      </form>

      <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-hairline)" }}>
        {snapshot.educations.length === 0 ? (
          <p className="p-6 text-sm" style={{ color: "var(--ink-muted)" }}>
            Chưa có mục học vấn nào trong cơ sở dữ liệu.
          </p>
        ) : (
          snapshot.educations.map((e) => (
            <div
              key={e.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <div className="text-sm space-y-0.5">
                <p className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                  {e.school}
                </p>
                <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                  {e.program} ({e.period})
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => startEdit(e)}
                  className="btn-secondary text-xs"
                >
                  Sửa
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => deleteEntity("EDUCATION", e.id)}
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
