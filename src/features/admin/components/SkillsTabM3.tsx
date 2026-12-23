"use client";

import React, { useState } from "react";
import type { SkillRecord } from "@/types/portfolio";
import { LEVEL_LABELS, type AdminTabSharedProps } from "../types";

export function SkillsTabM3({
  snapshot,
  busy,
  saveEntity,
  deleteEntity,
  clearFeedback,
}: AdminTabSharedProps) {
  const [skillEditId, setSkillEditId] = useState<string | null>(null);
  const [skillName, setSkillName] = useState("");
  const [skillCategory, setSkillCategory] = useState("An toàn thông tin");
  const [skillDomain, setSkillDomain] = useState(4);
  const [skillLevel, setSkillLevel] = useState(6);
  const [skillEvidence, setSkillEvidence] = useState("");

  const clearForm = () => {
    setSkillEditId(null);
    setSkillName("");
    setSkillCategory("An toàn thông tin");
    setSkillDomain(4);
    setSkillLevel(6);
    setSkillEvidence("");
  };

  const startEdit = (item: SkillRecord) => {
    setSkillEditId(item.id);
    setSkillName(item.name);
    setSkillCategory(item.category);
    setSkillDomain(item.domainCode);
    setSkillLevel(item.proficiency);
    setSkillEvidence(item.evidenceNote);
    clearFeedback();
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const existing = snapshot.skills.find((item) => item.id === skillEditId);
          const ok = await saveEntity(
            "SKILL",
            {
              ...(skillEditId ? { id: skillEditId } : {}),
              name: skillName,
              category: skillCategory,
              domainCode: skillDomain,
              proficiency: skillLevel,
              levelLabel: LEVEL_LABELS[skillLevel] || `Bậc ${skillLevel}`,
              evidenceNote: skillEvidence,
              evidenceRef: existing ? existing.evidenceRef : null,
              sortOrder: existing ? existing.sortOrder : snapshot.skills.length + 1,
            },
            skillEditId ? "Đã cập nhật kỹ năng M3." : "Đã thêm kỹ năng M3."
          );
          if (ok) clearForm();
        }}
        className="dossier-panel p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <div className="md:col-span-2 flex items-center justify-between gap-2">
          <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
            {skillEditId ? "Chỉnh sửa kỹ năng M3" : "Thêm kỹ năng M3 (Thông tư 02/2025)"}
          </h2>
          {skillEditId && (
            <button type="button" onClick={clearForm} className="btn-ghost text-xs">
              Hủy sửa
            </button>
          )}
        </div>
        <div>
          <label htmlFor="m3-name" className="block text-xs font-semibold mb-1">
            Tên kỹ năng
          </label>
          <input
            id="m3-name"
            required
            className="input-field"
            value={skillName}
            onChange={(e) => setSkillName(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m3-cat" className="block text-xs font-semibold mb-1">
            Nhóm kỹ năng
          </label>
          <input
            id="m3-cat"
            required
            className="input-field"
            value={skillCategory}
            onChange={(e) => setSkillCategory(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m3-domain" className="block text-xs font-semibold mb-1">
            Miền năng lực số (1-6, TT 02/2025)
          </label>
          <select
            id="m3-domain"
            className="input-field"
            value={skillDomain}
            onChange={(e) => setSkillDomain(Number(e.target.value))}
          >
            <option value={1}>Miền 1: Khai thác dữ liệu và thông tin</option>
            <option value={2}>Miền 2: Giao tiếp và hợp tác</option>
            <option value={3}>Miền 3: Sáng tạo nội dung số</option>
            <option value={4}>Miền 4: An toàn</option>
            <option value={5}>Miền 5: Giải quyết vấn đề</option>
            <option value={6}>Miền 6: Ứng dụng AI</option>
          </select>
        </div>
        <div>
          <label htmlFor="m3-level" className="block text-xs font-semibold mb-1">
            Bậc năng lực (1 đến 8)
          </label>
          <input
            id="m3-level"
            type="number"
            min={1}
            max={8}
            className="input-field"
            value={skillLevel}
            onChange={(e) => setSkillLevel(Number(e.target.value))}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="m3-ev" className="block text-xs font-semibold mb-1">
            Minh chứng áp dụng kỹ năng
          </label>
          <input
            id="m3-ev"
            required
            className="input-field"
            value={skillEvidence}
            onChange={(e) => setSkillEvidence(e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <button type="submit" disabled={busy} className="btn-primary text-sm">
            {busy ? "Đang lưu..." : skillEditId ? "Lưu cập nhật M3" : "Thêm kỹ năng M3"}
          </button>
        </div>
      </form>

      <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-hairline)" }}>
        {snapshot.skills.length === 0 ? (
          <p className="p-6 text-sm" style={{ color: "var(--ink-muted)" }}>
            Chưa có kỹ năng nào trong khung năng lực số.
          </p>
        ) : (
          snapshot.skills.map((s) => (
            <div
              key={s.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <div className="text-sm space-y-0.5">
                <p className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                  Miền {s.domainCode}: {s.name} ({s.proficiency}/8)
                </p>
                <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                  {s.evidenceNote}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => startEdit(s)}
                  className="btn-secondary text-xs"
                >
                  Sửa
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => deleteEntity("SKILL", s.id)}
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
