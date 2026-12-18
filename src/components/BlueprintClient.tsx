"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DocumentIcon, ShieldSealIcon } from "@/components/Icons";

interface BlueprintClientProps {
  domainName: string;
  didWeb: string;
}

type LayerFilter = "all" | "sitemap" | "crypto" | "erd";

const SITEMAP_ROUTES = [
  {
    route: "/",
    access: "Khách",
    purpose: "Trang chủ định danh và hồ sơ tuần tự M1 đến M7",
  },
  {
    route: "/blueprint",
    access: "Khách",
    purpose: "Phác thảo cấu trúc Vòng 1 và kiến trúc mật mã (in 1 trang A4)",
  },
  {
    route: "/verify/[code]",
    access: "Khách",
    purpose: "Cổng kiểm chứng toàn vẹn SHA-256 + Ed25519 và tải JSON-LD",
  },
  {
    route: "/.well-known/did.json",
    access: "W3C DID",
    purpose: "Tài liệu khóa công khai Ed25519VerificationKey2020 theo did:web",
  },
  {
    route: "/cv",
    access: "Khách",
    purpose: "Xuất CV 3 mẫu chuẩn A4 song ngữ VI/EN kèm mã QR xác thực",
  },
  {
    route: "/admin",
    access: "ADMIN",
    purpose: "Quản trị CRUD toàn bộ M1 đến M7 và kiểm tra chuỗi Audit Log",
  },
  {
    route: "/verifier",
    access: "VERIFIER",
    purpose: "Phê duyệt minh chứng và đóng dấu chữ ký số Ed25519",
  },
];

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Admin khai báo",
    actor: "Thí sinh (ADMIN)",
    detail:
      "Thêm hoặc cập nhật học vấn, dự án, thành tích trên /admin. Ghi nhật ký AuditLog nối chuỗi SHA-256 và đặt trạng thái PENDING.",
  },
  {
    step: "02",
    title: "Chuẩn hóa SHA-256",
    actor: "Canonical JSON",
    detail:
      "Sắp xếp từ điển khóa JSON bất biến (claimCode, type, title, issuer, issuedAt, artifactUrl) rồi băm SHA-256 tạo dấu vân tay duy nhất.",
  },
  {
    step: "03",
    title: "Verifier ký Ed25519",
    actor: "Hội đồng (VERIFIER)",
    detail:
      "Đối chiếu minh chứng gốc tại /verifier rồi ký khóa riêng Ed25519 trong biến môi trường server, phát hành gói W3C Credential.",
  },
  {
    step: "04",
    title: "Kiểm chứng /verify/[code]",
    actor: "Khách / Ban Giám khảo",
    detail:
      "Tái tính SHA-256 và xác minh chữ ký bằng did:web công khai theo thời gian thực; báo VALID hoặc cảnh báo TAMPERED tức thì.",
  },
];

const SCHEMA_PROFILE_TABLES = [
  { name: "profile", desc: "M1: Định danh, MSSV 26115053126321, lớp 26T3, avatar" },
  { name: "educations", desc: "M2: Quá trình học tập và mốc đào tạo K26" },
  { name: "skills", desc: "M3: 6 miền Thông tư 02/2025 (thang 8 bậc)" },
  { name: "projects", desc: "M4: Dự án công nghệ thật, vấn đề, giải pháp, kết quả" },
  { name: "achievements", desc: "M5: Thành tích học thuật và chứng nhận xác thực" },
  { name: "activities", desc: "M6: Hoạt động cộng đồng, câu lạc bộ, cuộc thi" },
  { name: "posts", desc: "M7: Nhật ký học tập và ghi chép kỹ thuật song ngữ" },
];

const SCHEMA_SECURITY_TABLES = [
  { name: "users", desc: "Tài khoản RBAC 2 vai trò ADMIN / VERIFIER (bcryptjs)" },
  { name: "verifications", desc: "Bản ghi SHA-256, chữ ký Ed25519 và trạng thái VERIFIED" },
  { name: "audit_logs", desc: "Nhật ký thao tác nối chuỗi băm chống sửa xóa ngược" },
  { name: "revoked_tokens", desc: "Danh sách jti bị thu hồi ngay khi gọi /api/auth/logout" },
];

const DEPLOY_LEDGER = [
  {
    key: "Vercel Hobby Free",
    val: "Next.js 15 App Router, Node.js 22, CSP chặt, COOP/CORP và __Host- cookie.",
  },
  {
    key: "Neon PostgreSQL Free (sin1)",
    val: "PostgreSQL 16 trên vùng Singapore qua Prisma ORM v6, không tự ngủ sau 7 ngày.",
  },
  {
    key: "Docker K11",
    val: "Đóng gói chuẩn multi-stage kèm PostgreSQL cục bộ cho docker compose up --build.",
  },
  {
    key: "An toàn thông tin K9/K13",
    val: "Chống CSRF theo Origin, rate limit đăng nhập 429, ẩn CCCD và thông tin nhạy cảm.",
  },
];

export function BlueprintClient({ domainName, didWeb }: BlueprintClientProps) {
  const [selectedLayer, setSelectedLayer] = useState<LayerFilter>("all");
  const router = useRouter();

  const showSitemap = selectedLayer === "all" || selectedLayer === "sitemap";
  const showCrypto = selectedLayer === "all" || selectedLayer === "crypto";
  const showErd = selectedLayer === "all" || selectedLayer === "erd";

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7 print:py-2 print:space-y-4">
      <header
        className="space-y-5 pb-6 border-b print:pb-3 print:space-y-3"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <p
              className="label-eyebrow tracking-[0.12em]"
              style={{ color: "var(--accent-seal)" }}
            >
              <span className="font-mono-tech">ROUND 1 BLUEPRINT (K3)</span> / HỒ SƠ SƠ TUYỂN
            </p>
            <h1
              className="text-2xl sm:text-[2rem] font-bold tracking-tight leading-[1.2] text-balance"
              style={{ color: "var(--ink-primary)" }}
            >
              Phác thảo cấu trúc{" "}
              <span className="whitespace-nowrap">e-Portfolio</span> và Kiến trúc
              chứng thực mật mã
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-medium min-h-[40px]"
            >
              <DocumentIcon className="w-3.5 h-3.5" />
              In / Lưu PDF Vòng 1
            </button>
            <button
              type="button"
              onClick={() => router.push("/")}
              className="btn-secondary inline-flex items-center px-4 py-2 text-xs font-medium min-h-[40px]"
            >
              Mở Dashboard
            </button>
          </div>
        </div>

        <dl
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 rounded-lg border divide-y sm:divide-y-0 sm:divide-x overflow-hidden print:grid-cols-4"
          style={{
            borderColor: "var(--border-hairline)",
            backgroundColor: "var(--bg-surface)",
          }}
        >
          <div
            className="px-4 py-3 space-y-0.5 min-w-0"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <dt
              className="label-eyebrow text-[10px]"
              style={{ color: "var(--ink-muted)" }}
            >
              Nhóm <span className="font-mono-tech">UTE-26T3</span> (Bảng A)
            </dt>
            <dd
              className="text-xs font-semibold tabular-nums"
              style={{ color: "var(--ink-primary)" }}
            >
              Phạm Nguyễn Hưng (<span className="font-mono-tech">26115053126321</span>)
            </dd>
            <dd
              className="text-[11px] font-medium tabular-nums"
              style={{ color: "var(--ink-secondary)" }}
            >
              Phạm Trường Kiên (<span className="font-mono-tech">26115053126326</span>)
            </dd>
          </div>

          <div
            className="px-4 py-3 space-y-0.5 min-w-0"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <dt
              className="label-eyebrow text-[10px]"
              style={{ color: "var(--ink-muted)" }}
            >
              Định hướng &amp; Đơn vị
            </dt>
            <dd
              className="text-xs font-semibold truncate"
              style={{ color: "var(--ink-primary)" }}
            >
              Phát triển An toàn thông tin
            </dd>
            <dd
              className="text-[11px] tabular-nums truncate"
              style={{ color: "var(--ink-secondary)" }}
            >
              Lớp <span className="font-mono-tech">26T3</span> | ĐH SPKT Đà Nẵng (<span className="font-mono-tech">K26</span>)
            </dd>
          </div>

          <div
            className="px-4 py-3 space-y-0.5 min-w-0"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <dt
              className="label-eyebrow text-[10px]"
              style={{ color: "var(--ink-muted)" }}
            >
              Tên miền .id.vn
            </dt>
            <dd
              className="font-mono-tech text-xs font-semibold truncate"
              style={{ color: "var(--accent-seal)" }}
            >
              https://{domainName}
            </dd>
            <dd
              className="font-mono-tech text-[11px] truncate"
              style={{ color: "var(--ink-secondary)" }}
            >
              phamnguyenhung.dev@gmail.com
            </dd>
          </div>

          <div
            className="px-4 py-3 space-y-0.5 min-w-0"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <dt
              className="label-eyebrow text-[10px]"
              style={{ color: "var(--ink-muted)" }}
            >
              Định danh W3C
            </dt>
            <dd
              className="font-mono-tech text-xs font-semibold truncate"
              style={{ color: "var(--ink-primary)" }}
            >
              {didWeb}
            </dd>
            <dd
              className="font-mono-tech text-[11px] truncate"
              style={{ color: "var(--ink-secondary)" }}
            >
              Ed25519 + SHA-256
            </dd>
          </div>
        </dl>
      </header>

      <div
        className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b no-print"
        style={{ borderColor: "var(--border-hairline)" }}
        role="tablist"
        aria-label="Chọn lớp kiến trúc hiển thị"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "all" as const, label: "Toàn bộ hồ sơ" },
            { id: "sitemap" as const, label: "1. Sitemap & Wireframe" },
            { id: "crypto" as const, label: "2. Chứng thực Ed25519" },
            { id: "erd" as const, label: "3. CSDL & Triển khai" },
          ].map((tab) => {
            const active = selectedLayer === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedLayer(tab.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] min-h-[40px] active:scale-[0.985] ${
                  active ? "" : "hover:border-[var(--border-control)] hover:bg-[var(--bg-surface)]"
                }`}
                style={{
                  backgroundColor: active
                    ? "var(--bg-seal)"
                    : "transparent",
                  color: active
                    ? "var(--accent-seal)"
                    : "var(--ink-secondary)",
                  borderColor: active
                    ? "var(--accent-seal)"
                    : "var(--border-hairline)",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <span
          className="text-[11px] font-medium tabular-nums"
          style={{ color: "var(--ink-muted)" }}
        >
          Khi in PDF tự động xuất đủ cả 3 lớp kiến trúc
        </span>
      </div>

      <div key={selectedLayer} className="tab-panel-enter space-y-7 print:space-y-4">
      {/* Block 1: Sitemap & Wireframe */}
      <section
        className={`${showSitemap ? "block" : "hidden print:block"} space-y-4 print:break-inside-avoid`}
        aria-labelledby="bp-section-1"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="bp-section-1" className="heading-section">
            1. Kiến trúc tuyến đường (Sitemap) và Bố cục 2 cột M1 đến M7
          </h2>
          <span
            className="text-[11px] font-medium tabular-nums"
            style={{ color: "var(--ink-muted)" }}
          >
            7 tuyến đường chính | Khung <span className="font-mono-tech">1240px</span>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className="lg:col-span-5 rounded-lg border overflow-hidden"
            style={{
              borderColor: "var(--border-hairline)",
              backgroundColor: "var(--bg-canvas)",
            }}
          >
            <div
              className="px-4 py-2.5 border-b flex items-center justify-between"
              style={{
                borderColor: "var(--border-hairline)",
                backgroundColor: "var(--bg-surface)",
              }}
            >
              <span
                className="label-eyebrow"
                style={{ color: "var(--ink-secondary)" }}
              >
                Sổ cái tuyến đường
              </span>
              <span
                className="font-mono-tech text-[10px]"
                style={{ color: "var(--ink-muted)" }}
              >
                RBAC
              </span>
            </div>

            <div
              className="divide-y"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              {SITEMAP_ROUTES.map((row) => (
                <div
                  key={row.route}
                  className="px-4 py-2.5 flex items-start justify-between gap-3"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div
                      className="font-mono-tech text-xs font-semibold break-all"
                      style={{ color: "var(--accent-seal)" }}
                    >
                      {row.route}
                    </div>
                    <p
                      className="text-xs leading-relaxed"
                      style={{ color: "var(--ink-secondary)" }}
                    >
                      {row.purpose}
                    </p>
                  </div>
                  <span
                    className="text-[10px] font-semibold shrink-0 px-2 py-0.5 rounded border"
                    style={{
                      borderColor: "var(--border-hairline)",
                      backgroundColor: "var(--bg-surface)",
                      color: "var(--ink-primary)",
                    }}
                  >
                    {row.access}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            className="lg:col-span-7 rounded-lg border p-4 sm:p-5 space-y-4"
            style={{
              borderColor: "var(--border-hairline)",
              backgroundColor: "var(--bg-surface)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="label-eyebrow"
                style={{ color: "var(--ink-secondary)" }}
              >
                Sơ đồ khung giao diện (Wireframe)
              </span>
              <span
                className="text-[11px] font-medium tabular-nums"
                style={{ color: "var(--ink-muted)" }}
              >
                Desktop <span className="font-mono-tech">1240px</span> / Mobile 1 cột
              </span>
            </div>

            <div
              className="rounded-md border overflow-hidden"
              style={{
                borderColor: "var(--border-hairline)",
                backgroundColor: "var(--bg-canvas)",
              }}
            >
              <div
                className="px-3.5 py-2 border-b flex items-center justify-between gap-2"
                style={{
                  borderColor: "var(--border-hairline)",
                  backgroundColor: "var(--bg-surface)",
                }}
              >
                <span
                  className="font-mono-tech text-[11px] font-semibold"
                  style={{ color: "var(--ink-primary)" }}
                >
                  {domainName}
                </span>
                <div
                  className="text-[10px] font-medium hidden sm:flex items-center gap-3 shrink-0"
                  style={{ color: "var(--ink-muted)" }}
                >
                  <span>Hồ sơ</span>
                  <span>Phác thảo</span>
                  <span>Xác thực</span>
                  <span>In CV</span>
                  <span className="font-mono-tech">Ctrl+K</span>
                </div>
              </div>

              <div className="p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                <div
                  className="sm:col-span-4 rounded border p-3 space-y-2.5"
                  style={{
                    borderColor: "var(--border-hairline)",
                    backgroundColor: "var(--bg-surface)",
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-8 h-8 rounded border flex items-center justify-center font-mono-tech text-[10px] font-bold shrink-0"
                      style={{
                        borderColor: "var(--accent-seal)",
                        color: "var(--accent-seal)",
                        backgroundColor: "var(--bg-seal)",
                      }}
                    >
                      PNH
                    </div>
                    <div className="min-w-0">
                      <div
                        className="text-[11px] font-semibold truncate"
                        style={{ color: "var(--ink-primary)" }}
                      >
                        Rail trái Sticky
                      </div>
                      <div
                        className="font-mono-tech text-[10px] truncate"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        26115053126321
                      </div>
                    </div>
                  </div>
                  <div
                    className="space-y-1 pt-2 border-t text-[10px] font-medium tabular-nums"
                    style={{
                      borderColor: "var(--border-hairline)",
                      color: "var(--ink-secondary)",
                    }}
                  >
                    <div style={{ color: "var(--accent-seal)" }}>
                      01 Định danh số
                    </div>
                    <div>02 Học vấn</div>
                    <div>03 Năng lực số</div>
                    <div>04 Dự án số</div>
                    <div>05 Thành tích</div>
                    <div>06 Hoạt động</div>
                    <div>07 Nhật ký</div>
                  </div>
                </div>

                <div className="sm:col-span-8 space-y-2">
                  <div
                    className="rounded border px-3 py-2 flex items-center justify-between gap-2"
                    style={{ borderColor: "var(--border-hairline)" }}
                  >
                    <span
                      className="text-[11px] font-semibold"
                      style={{ color: "var(--ink-primary)" }}
                    >
                      M1 và M2: Hồ sơ định danh & Học vấn K26
                    </span>
                    <span
                      className="font-mono-tech text-[10px] whitespace-nowrap shrink-0"
                      style={{ color: "var(--accent-seal)" }}
                    >
                      did:web
                    </span>
                  </div>

                  <div
                    className="rounded border px-3 py-2 flex items-center justify-between gap-2"
                    style={{ borderColor: "var(--border-hairline)" }}
                  >
                    <span
                      className="text-[11px] font-semibold"
                      style={{ color: "var(--ink-primary)" }}
                    >
                      M3: Biểu đồ Radar 6 miền (Thông tư 02/2025)
                    </span>
                    <span
                      className="font-mono-tech text-[10px] whitespace-nowrap shrink-0"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      3 / 4 / 6 / 6 / 6 / 7
                    </span>
                  </div>

                  <div
                    className="rounded border px-3 py-2 flex items-center justify-between gap-2"
                    style={{ borderColor: "var(--border-hairline)" }}
                  >
                    <span
                      className="text-[11px] font-semibold"
                      style={{ color: "var(--ink-primary)" }}
                    >
                      M4: 3 Dự án công nghệ thật kèm sơ đồ kiến trúc
                    </span>
                    <span
                      className="font-mono-tech text-[10px] whitespace-nowrap shrink-0"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      PRJ 01..03
                    </span>
                  </div>

                  <div
                    className="rounded border px-3 py-2 flex items-center justify-between gap-2"
                    style={{ borderColor: "var(--border-hairline)" }}
                  >
                    <span
                      className="text-[11px] font-semibold"
                      style={{ color: "var(--ink-primary)" }}
                    >
                      M5, M6 và M7: Chứng chỉ, Hoạt động & Nhật ký
                    </span>
                    <span
                      className="font-mono-tech text-[10px] whitespace-nowrap shrink-0"
                      style={{ color: "var(--accent-seal)" }}
                    >
                      /verify/[code]
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Block 2: Cryptographic Verification Pipeline */}
      <section
        className={`${showCrypto ? "block" : "hidden print:block"} space-y-4 print:break-inside-avoid`}
        aria-labelledby="bp-section-2"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-start sm:items-center gap-2">
            <ShieldSealIcon className="w-4 h-4 shrink-0 mt-1 sm:mt-0 text-[var(--accent-seal)]" />
            <h2 id="bp-section-2" className="heading-section">
              2. Quy trình chứng thực 3 vai trò và Phát hiện sửa đổi (TAMPERED)
            </h2>
          </div>
          <span
            className="font-mono-tech text-[11px]"
            style={{ color: "var(--ink-muted)" }}
          >
            SHA-256 + Ed25519 + did:web
          </span>
        </div>

        <div
          className="grid grid-cols-1 md:grid-cols-4 rounded-lg border divide-y md:divide-y-0 md:divide-x overflow-hidden print:grid-cols-4"
          style={{
            borderColor: "var(--border-hairline)",
            backgroundColor: "var(--bg-canvas)",
          }}
        >
          {PIPELINE_STEPS.map((item, idx) => (
            <div
              key={item.step}
              className="p-4 space-y-2 relative"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded tabular-nums"
                  style={{
                    backgroundColor: "var(--bg-seal)",
                    color: "var(--accent-seal)",
                  }}
                >
                  Bước <span className="font-mono-tech">{item.step}</span>
                </span>
                {idx < PIPELINE_STEPS.length - 1 && (
                  <svg
                    width="18"
                    height="12"
                    viewBox="0 0 18 12"
                    fill="none"
                    aria-hidden="true"
                    className="hidden md:block shrink-0"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    <path
                      d="M1 6H16M16 6L11.5 1.5M16 6L11.5 10.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>
              <h3
                className="text-sm font-semibold"
                style={{ color: "var(--ink-primary)" }}
              >
                {item.title}
              </h3>
              <p
                className="text-[11px] font-medium"
                style={{ color: "var(--accent-seal)" }}
              >
                {item.actor}
              </p>
              <p
                className="text-xs leading-relaxed"
                style={{ color: "var(--ink-secondary)" }}
              >
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Block 3: Database Schema (11 Tables) & Deployment */}
      <section
        className={`${showErd ? "block" : "hidden print:block"} space-y-4 print:break-inside-avoid`}
        aria-labelledby="bp-section-3"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="bp-section-3" className="heading-section">
            3. Cơ sở dữ liệu PostgreSQL 16 (11 thực thể) và Triển khai Cloud
          </h2>
          <span
            className="font-mono-tech text-[11px]"
            style={{ color: "var(--ink-muted)" }}
          >
            Prisma ORM v6 | Zero-Cost Production
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className="lg:col-span-6 rounded-lg border overflow-hidden"
            style={{
              borderColor: "var(--border-hairline)",
              backgroundColor: "var(--bg-canvas)",
            }}
          >
            <div
              className="px-4 py-2.5 border-b flex items-center justify-between"
              style={{
                borderColor: "var(--border-hairline)",
                backgroundColor: "var(--bg-surface)",
              }}
            >
              <span
                className="label-eyebrow"
                style={{ color: "var(--ink-secondary)" }}
              >
                Lược đồ PostgreSQL (prisma/schema.prisma)
              </span>
              <span
                className="text-[10px] font-medium tabular-nums"
                style={{ color: "var(--ink-muted)" }}
              >
                <span className="font-mono-tech">11</span> bảng
              </span>
            </div>

            <div className="p-4 space-y-4">
              <div className="space-y-2">
                <p
                  className="label-eyebrow text-[10px]"
                  style={{ color: "var(--accent-seal)" }}
                >
                  Hồ sơ M1 đến M7 (7 thực thể)
                </p>
                <div
                  className="divide-y rounded border"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  {SCHEMA_PROFILE_TABLES.map((tbl) => (
                    <div
                      key={tbl.name}
                      className="px-3 py-1.5 flex items-baseline justify-between gap-3 text-xs"
                      style={{ borderColor: "var(--border-hairline)" }}
                    >
                      <span
                        className="font-mono-tech font-semibold shrink-0"
                        style={{ color: "var(--ink-primary)" }}
                      >
                        {tbl.name}
                      </span>
                      <span
                        className="text-right"
                        style={{ color: "var(--ink-secondary)" }}
                      >
                        {tbl.desc}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p
                  className="label-eyebrow text-[10px]"
                  style={{ color: "var(--accent-seal)" }}
                >
                  RBAC, Mật mã & Bảo mật (4 thực thể)
                </p>
                <div
                  className="divide-y rounded border"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  {SCHEMA_SECURITY_TABLES.map((tbl) => (
                    <div
                      key={tbl.name}
                      className="px-3 py-1.5 flex items-baseline justify-between gap-3 text-xs"
                      style={{ borderColor: "var(--border-hairline)" }}
                    >
                      <span
                        className="font-mono-tech font-semibold shrink-0"
                        style={{ color: "var(--ink-primary)" }}
                      >
                        {tbl.name}
                      </span>
                      <span
                        className="text-right"
                        style={{ color: "var(--ink-secondary)" }}
                      >
                        {tbl.desc}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div
            className="lg:col-span-6 rounded-lg border overflow-hidden"
            style={{
              borderColor: "var(--border-hairline)",
              backgroundColor: "var(--bg-canvas)",
            }}
          >
            <div
              className="px-4 py-2.5 border-b flex items-center justify-between"
              style={{
                borderColor: "var(--border-hairline)",
                backgroundColor: "var(--bg-surface)",
              }}
            >
              <span
                className="label-eyebrow"
                style={{ color: "var(--ink-secondary)" }}
              >
                Hạ tầng triển khai và Kỷ luật bảo mật
              </span>
              <span
                className="font-mono-tech text-[10px] whitespace-nowrap shrink-0"
                style={{ color: "var(--ink-muted)" }}
              >
                K9 / K10 / K11 / K13
              </span>
            </div>

            <div
              className="divide-y"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              {DEPLOY_LEDGER.map((row) => (
                <div
                  key={row.key}
                  className="p-4 space-y-1"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <div
                    className="text-xs font-semibold"
                    style={{ color: "var(--ink-primary)" }}
                  >
                    {row.key}
                  </div>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: "var(--ink-secondary)" }}
                  >
                    {row.val}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div
        className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t no-print"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <p className="text-xs" style={{ color: "var(--ink-secondary)" }}>
          Hồ sơ kiểm chứng trực tiếp bằng mã QR và khóa công khai Ed25519 trên{" "}
          <span className="font-mono-tech font-semibold">{domainName}</span>.
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/verify"
            className="btn-seal px-3.5 py-2 text-xs font-medium min-h-[40px] inline-flex items-center"
          >
            Cổng xác thực Ed25519
          </Link>
          <Link
            href="/cv"
            className="btn-secondary px-3.5 py-2 text-xs font-medium min-h-[40px] inline-flex items-center"
          >
            Xuất CV chuẩn A4
          </Link>
        </div>
      </div>
      </div>
    </div>
  );
}
