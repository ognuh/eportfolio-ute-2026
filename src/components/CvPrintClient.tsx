"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import type { PortfolioSnapshot } from "@/types/portfolio";
import { DocumentIcon } from "@/components/Icons";

export function CvPrintClient({ snapshot }: { snapshot: PortfolioSnapshot }) {
  const [qrUrl, setQrUrl] = useState<string>("");
  const { profile } = snapshot;

  useEffect(() => {
    const target = `https://${profile.domainName}`;
    QRCode.toDataURL(target, {
      width: 140,
      margin: 1,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then(setQrUrl)
      .catch(() => setQrUrl(""));
  }, [profile.domainName]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="heading-section" style={{ color: "var(--ink-primary)" }}>
            Bản xem trước CV (Chuẩn ATS, sinh động từ dữ liệu M1-M6)
          </h1>
          <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
            Bấm nút bên cạnh và chọn &quot;Lưu dưới dạng PDF&quot; để tải tệp CV gắn kèm mã QR định danh .id.vn.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/" className="btn-secondary text-sm">
            Về Dashboard
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-primary text-sm"
          >
            <DocumentIcon />
            <span>In / Lưu CV PDF</span>
          </button>
        </div>
      </div>

      {/* Printable ATS CV Sheet */}
      <article className="dossier-panel p-6 sm:p-10 space-y-6">
        <header
          className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b pb-5"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold" style={{ color: "var(--ink-primary)" }}>
              {profile.fullName}
            </h2>
            <p className="text-sm font-semibold" style={{ color: "var(--brand-primary)" }}>
              {profile.specialization}
            </p>
            <p className="text-xs" style={{ color: "var(--ink-secondary)" }}>
              {profile.faculty}, {profile.university} ({profile.className})
            </p>
            <p className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
              Web: https://{profile.domainName} | Email: {profile.email} | {profile.location}
            </p>
          </div>
          {qrUrl && (
            <div className="flex flex-col items-center gap-1 shrink-0">
              <img
                src={qrUrl}
                alt={`Mã QR e-Portfolio ${profile.domainName}`}
                width={96}
                height={96}
                className="border rounded bg-white p-1"
                style={{ borderColor: "var(--border-subtle)" }}
              />
              <span className="font-mono-tech text-[10px]" style={{ color: "var(--ink-muted)" }}>
                {profile.domainName}
              </span>
            </div>
          )}
        </header>

        <section className="space-y-1.5">
          <h3 className="text-sm font-bold" style={{ color: "var(--brand-primary)" }}>
            Mục tiêu nghề nghiệp
          </h3>
          <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
            {profile.careerGoalVi}
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm font-bold" style={{ color: "var(--brand-primary)" }}>
            Học vấn (M2)
          </h3>
          {snapshot.educations.map((e) => (
            <div key={e.id} className="space-y-1">
              <div className="flex flex-wrap justify-between text-sm font-semibold">
                <span>{e.school}</span>
                <span className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                  {e.period}
                </span>
              </div>
              <p className="text-xs" style={{ color: "var(--ink-secondary)" }}>
                {e.program}
              </p>
            </div>
          ))}
        </section>

        <section className="space-y-2">
          <h3 className="text-sm font-bold" style={{ color: "var(--brand-primary)" }}>
            Năng lực số theo 6 miền Thông tư 02/2025/TT-BGDĐT (M3)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {snapshot.skills.map((sk) => (
              <div key={sk.id} className="p-2 rounded border" style={{ borderColor: "var(--border-subtle)" }}>
                <span className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                  Miền {sk.domainCode}: {sk.name}
                </span>
                <span className="block font-mono-tech" style={{ color: "var(--accent-seal)" }}>
                  {sk.levelLabel} ({sk.proficiency}/8)
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-bold" style={{ color: "var(--brand-primary)" }}>
            Dự án tiêu biểu (M4)
          </h3>
          {snapshot.projects.map((p) => (
            <div key={p.id} className="space-y-1 text-xs">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-sm font-semibold" style={{ color: "var(--ink-primary)" }}>
                  {p.titleVi}
                </span>
                <span className="font-mono-tech" style={{ color: "var(--ink-muted)" }}>
                  {p.period}
                </span>
              </div>
              <p style={{ color: "var(--ink-secondary)" }}>Vai trò: {p.roleVi}</p>
              <p style={{ color: "var(--ink-secondary)" }}>Kết quả: {p.resultVi}</p>
              <p className="font-mono-tech" style={{ color: "var(--ink-muted)" }}>
                Công cụ: {p.tools.join(", ")}
                {p.verifyCode ? ` | Mã xác thực: ${p.verifyCode}` : ""}
              </p>
            </div>
          ))}
        </section>

        <section className="space-y-2">
          <h3 className="text-sm font-bold" style={{ color: "var(--brand-primary)" }}>
            Thành tích, Chứng chỉ (M5) và Hoạt động (M6)
          </h3>
          <ul className="space-y-1 text-xs" style={{ color: "var(--ink-secondary)" }}>
            {snapshot.achievements.map((a) => (
              <li key={a.id}>
                [{a.issuedDate}] {a.titleVi} ({a.issuer})
                {a.verifyCode ? ` - Mã xác thực: ${a.verifyCode}` : ""}
              </li>
            ))}
            {snapshot.activities.map((act) => (
              <li key={act.id}>
                [{act.year}] {act.titleVi} ({act.organization} - {act.roleVi})
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}
