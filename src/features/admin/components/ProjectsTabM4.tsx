"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { ProjectRecord } from "@/types/portfolio";
import { VerificationBadge } from "@/components/VerificationBadge";
import type { AdminTabSharedProps } from "../types";

export function ProjectsTabM4({
  snapshot,
  busy,
  saveEntity,
  deleteEntity,
  clearFeedback,
}: AdminTabSharedProps) {
  const [projEditId, setProjEditId] = useState<string | null>(null);
  const [projSlug, setProjSlug] = useState("");
  const [projFeatured, setProjFeatured] = useState(false);
  const [projTitleVi, setProjTitleVi] = useState("");
  const [projPeriod, setProjPeriod] = useState("12/2026 - 01/2027");
  const [projProblemVi, setProjProblemVi] = useState("");
  const [projRoleVi, setProjRoleVi] = useState("");
  const [projTools, setProjTools] = useState("Next.js, PostgreSQL, Docker");
  const [projResultVi, setProjResultVi] = useState("");
  const [projRepoUrl, setProjRepoUrl] = useState("");
  const [projDemoUrl, setProjDemoUrl] = useState("");
  const [projEvidenceUrl, setProjEvidenceUrl] = useState("");
  const [projDomainCodes, setProjDomainCodes] = useState("3, 4");
  const [projRequestVerify, setProjRequestVerify] = useState(true);

  const clearForm = () => {
    setProjEditId(null);
    setProjSlug("");
    setProjFeatured(false);
    setProjTitleVi("");
    setProjPeriod("12/2026 - 01/2027");
    setProjProblemVi("");
    setProjRoleVi("");
    setProjTools("Next.js, PostgreSQL, Docker");
    setProjResultVi("");
    setProjRepoUrl("");
    setProjDemoUrl("");
    setProjEvidenceUrl("");
    setProjDomainCodes("3, 4");
    setProjRequestVerify(true);
  };

  const startEdit = (item: ProjectRecord) => {
    setProjEditId(item.id);
    setProjSlug(item.slug);
    setProjFeatured(item.featured);
    setProjTitleVi(item.titleVi);
    setProjPeriod(item.period);
    setProjProblemVi(item.problemVi);
    setProjRoleVi(item.roleVi);
    setProjTools(item.tools.join(", "));
    setProjResultVi(item.resultVi);
    setProjRepoUrl(item.repoUrl || "");
    setProjDemoUrl(item.demoUrl || "");
    setProjEvidenceUrl(item.evidenceUrl || "");
    setProjDomainCodes(item.domainCodes.join(", "));
    setProjRequestVerify(item.verifyStatus !== "VERIFIED");
    clearFeedback();
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const existing = snapshot.projects.find((item) => item.id === projEditId);
          const parsedDomains = projDomainCodes
            .split(",")
            .map((n) => Number(n.trim()))
            .filter((n) => Number.isInteger(n) && n >= 1 && n <= 6);
          const ok = await saveEntity(
            "PROJECT",
            {
              ...(projEditId ? { id: projEditId } : {}),
              ...(projSlug ? { slug: projSlug } : {}),
              titleVi: projTitleVi,
              titleEn: existing ? existing.titleEn : projTitleVi,
              featured: projFeatured,
              period: projPeriod,
              problemVi: projProblemVi,
              problemEn: existing ? existing.problemEn : projProblemVi,
              roleVi: projRoleVi,
              roleEn: existing ? existing.roleEn : projRoleVi,
              tools: projTools
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean),
              resultVi: projResultVi,
              resultEn: existing ? existing.resultEn : projResultVi,
              repoUrl: projRepoUrl || null,
              demoUrl: projDemoUrl || null,
              evidenceUrl: projEvidenceUrl || projRepoUrl || null,
              domainCodes: parsedDomains.length ? parsedDomains : [3, 4],
              isPlaceholder: false,
              requestVerification: projRequestVerify,
            },
            projEditId
              ? "Đã cập nhật dự án M4 và đồng bộ ra Dashboard."
              : "Đã thêm dự án M4 thành công và đồng bộ ra Dashboard."
          );
          if (ok) clearForm();
        }}
        className="dossier-panel p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <div className="md:col-span-2 flex items-center justify-between gap-2">
          <h2 className="heading-sub" style={{ color: "var(--ink-primary)" }}>
            {projEditId ? "Chỉnh sửa dự án M4" : "Thêm dự án mới (M4)"}
          </h2>
          {projEditId && (
            <button type="button" onClick={clearForm} className="btn-ghost text-xs">
              Hủy sửa
            </button>
          )}
        </div>
        <div>
          <label htmlFor="m4-title" className="block text-xs font-semibold mb-1">
            Tên dự án
          </label>
          <input
            id="m4-title"
            required
            className="input-field"
            value={projTitleVi}
            onChange={(e) => setProjTitleVi(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m4-period" className="block text-xs font-semibold mb-1">
            Thời gian thực hiện
          </label>
          <input
            id="m4-period"
            required
            className="input-field"
            value={projPeriod}
            onChange={(e) => setProjPeriod(e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="m4-problem" className="block text-xs font-semibold mb-1">
            Vấn đề cần giải quyết
          </label>
          <textarea
            id="m4-problem"
            required
            rows={2}
            className="input-field"
            value={projProblemVi}
            onChange={(e) => setProjProblemVi(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m4-role" className="block text-xs font-semibold mb-1">
            Vai trò thực hiện
          </label>
          <input
            id="m4-role"
            required
            className="input-field"
            value={projRoleVi}
            onChange={(e) => setProjRoleVi(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m4-tools" className="block text-xs font-semibold mb-1">
            Công cụ / Công nghệ (phân cách dấu phẩy)
          </label>
          <input
            id="m4-tools"
            required
            className="input-field"
            value={projTools}
            onChange={(e) => setProjTools(e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="m4-result" className="block text-xs font-semibold mb-1">
            Kết quả đạt được
          </label>
          <textarea
            id="m4-result"
            required
            rows={2}
            className="input-field"
            value={projResultVi}
            onChange={(e) => setProjResultVi(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m4-repo" className="block text-xs font-semibold mb-1">
            Link GitHub (tùy chọn)
          </label>
          <input
            id="m4-repo"
            type="url"
            className="input-field"
            placeholder="https://github.com/..."
            value={projRepoUrl}
            onChange={(e) => setProjRepoUrl(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="m4-evidence" className="block text-xs font-semibold mb-1">
            Link Minh chứng trực tiếp (tùy chọn)
          </label>
          <input
            id="m4-evidence"
            type="url"
            className="input-field"
            placeholder="https://..."
            value={projEvidenceUrl}
            onChange={(e) => setProjEvidenceUrl(e.target.value)}
          />
        </div>
        <div className="md:col-span-2 flex items-start gap-2 pt-1">
          <input
            id="m4-verify"
            type="checkbox"
            checked={projRequestVerify}
            onChange={(e) => setProjRequestVerify(e.target.checked)}
            className="mt-0.5"
          />
          <label
            htmlFor="m4-verify"
            className="text-xs leading-relaxed"
            style={{ color: "var(--ink-secondary)" }}
          >
            Gửi vào hàng đợi Người xác thực (Verifier) để ký Ed25519 (bỏ chọn khi sửa bản ghi đã ký
            để kiểm chứng phát hiện TAMPERED trên /verify/[code]).
          </label>
        </div>
        <div className="md:col-span-2">
          <button type="submit" disabled={busy} className="btn-primary text-sm">
            {busy ? "Đang lưu..." : projEditId ? "Lưu cập nhật M4" : "Thêm dự án M4"}
          </button>
        </div>
      </form>

      <div className="dossier-panel divide-y" style={{ borderColor: "var(--border-hairline)" }}>
        {snapshot.projects.length === 0 ? (
          <p className="p-6 text-sm" style={{ color: "var(--ink-muted)" }}>
            Chưa có dự án nào trong M4.
          </p>
        ) : (
          snapshot.projects.map((p) => (
            <div
              key={p.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold" style={{ color: "var(--ink-primary)" }}>
                    {p.titleVi}
                  </span>
                  <VerificationBadge status={p.verifyStatus} locale="vi" />
                </div>
                <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                  {p.period} | {p.tools.join(", ")} {p.verifyCode ? `| ${p.verifyCode}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {p.verifyCode && (
                  <Link
                    href={`/verify/${encodeURIComponent(p.verifyCode)}`}
                    className="btn-ghost text-xs"
                  >
                    Kiểm tra
                  </Link>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => startEdit(p)}
                  className="btn-secondary text-xs"
                >
                  Sửa
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => deleteEntity("PROJECT", p.id)}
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
