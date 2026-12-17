"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DocumentIcon, ShieldSealIcon } from "@/components/Icons";

interface BlueprintClientProps {
  domainName: string;
  didWeb: string;
}

export function BlueprintClient({ domainName, didWeb }: BlueprintClientProps) {
  const [selectedLayer, setSelectedLayer] = useState<"sitemap" | "erd" | "crypto">(
    "sitemap"
  );
  const router = useRouter();

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--border-subtle)" }}>
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
            Hồ sơ Vòng 1 (Sơ tuyển) | Tiêu chí K3 (Thể lệ e-Portfolio 2026)
          </p>
          <h1 className="heading-hero" style={{ color: "var(--ink-primary)" }}>
            Phác thảo cấu trúc e-Portfolio & Kiến trúc chứng thực mật mã
          </h1>
          <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
            Thí sinh: Phạm Nguyễn Hưng (MSSV: 26115053126321, Lớp 26T3, Bảng A Cá nhân) | phamnguyenhung.dev@gmail.com | https://{domainName} ({didWeb})
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-primary text-sm"
          >
            <DocumentIcon />
            <span>In / Lưu PDF 1 trang Vòng 1</span>
          </button>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="btn-secondary text-sm"
          >
            Xem Dashboard trực tiếp
          </button>
        </div>
      </div>

      {/* Interactive View Filter for screen (all sections visible on print) */}
      <div
        role="tablist"
        aria-label="Chọn lớp kiến trúc phác thảo"
        className="no-print flex flex-wrap gap-2"
      >
        {[
          { id: "sitemap", label: "1. Sơ đồ trang & Wireframe M1-M7" },
          { id: "crypto", label: "2. Phân quyền 3 vai trò & Chữ ký số Ed25519" },
          { id: "erd", label: "3. Sơ đồ CSDL (PostgreSQL) & Triển khai" },
        ].map((tab) => {
          const active = selectedLayer === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedLayer(tab.id as "sitemap" | "erd" | "crypto")}
              className="min-h-[44px] px-4 py-2 rounded-lg border text-sm font-semibold transition-colors"
              style={{
                backgroundColor: active ? "var(--btn-primary-bg)" : "var(--bg-canvas)",
                color: active ? "var(--btn-primary-fg)" : "var(--ink-primary)",
                borderColor: active ? "var(--btn-primary-bg)" : "var(--border-hairline)",
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Block 1: Sitemap + 1-Page Wireframe M1-M7 */}
      <section
        aria-labelledby="bp-sitemap-heading"
        className={`space-y-5 ${selectedLayer !== "sitemap" ? "hidden print:block" : ""}`}
      >
        <h2 id="bp-sitemap-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
          1. Sơ đồ trang (Sitemap) và Wireframe 01 trang Dashboard (M1 đến M7)
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sitemap tree */}
          <div className="dossier-panel p-5 lg:col-span-5 space-y-4">
            <h3 className="heading-sub" style={{ color: "var(--brand-primary)" }}>
              Sơ đồ tuyến đường (Routes)
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                {
                  route: "/",
                  role: "Khách (Public)",
                  desc: "Dashboard tổng quan M1-M7 sinh động từ PostgreSQL, biểu đồ 6 miền Thông tư 02/2025.",
                },
                {
                  route: "/blueprint",
                  role: "Khách (Public)",
                  desc: "Trang phác thảo cấu trúc & wireframe 1 trang nộp Vòng 1 (K3).",
                },
                {
                  route: "/verify/[code]",
                  role: "Khách / Doanh nghiệp",
                  desc: "Kiểm tra tính toàn vẹn SHA-256 + Ed25519, quét QR, tải JSON-LD, kiểm tra hash tệp PDF.",
                },
                {
                  route: "/.well-known/did.json",
                  role: "Công khai (W3C DID)",
                  desc: "Công bố khóa công khai Ed25519 gắn trực tiếp với tên miền .id.vn (did:web).",
                },
                {
                  route: "/cv",
                  role: "Khách / Tuyển dụng",
                  desc: "Xuất CV PDF chuẩn ATS tự động từ dữ liệu M1-M6 kèm mã QR trỏ về .id.vn.",
                },
                {
                  route: "/admin",
                  role: "Quản trị (Admin)",
                  desc: "Thêm/sửa/xóa toàn bộ M1-M7, gửi yêu cầu xác thực, xem Audit Log, khôi phục demo.",
                },
                {
                  route: "/verifier",
                  role: "Người xác thực (Verifier)",
                  desc: "Đối chiếu minh chứng chờ duyệt, ký số Ed25519 hoặc từ chối kèm ghi chú.",
                },
              ].map((item) => (
                <li
                  key={item.route}
                  className="p-3 rounded border space-y-1"
                  style={{
                    backgroundColor: "var(--bg-canvas)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <code className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
                      {item.route}
                    </code>
                    <span className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                      {item.role}
                    </span>
                  </div>
                  <p className="text-xs" style={{ color: "var(--ink-secondary)" }}>
                    {item.desc}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* 1-Page Structural Wireframe */}
          <div className="dossier-panel p-5 lg:col-span-7 space-y-4">
            <h3 className="heading-sub" style={{ color: "var(--brand-primary)" }}>
              Wireframe bố cục trang chủ Dashboard (M1 đến M7)
            </h3>
            <div className="space-y-2.5 text-xs">
              <div
                className="p-3 rounded border flex flex-wrap justify-between gap-2 font-semibold"
                style={{ backgroundColor: "var(--bg-subtle)", borderColor: "var(--border-control)" }}
              >
                <span>[HEADER] {domainName} (eKYC Verified)</span>
                <span>Hồ sơ | Phác thảo V1 | Xác thực | CV Quốc tế | EN/VI | Sáng/Tối | Đăng nhập</span>
              </div>

              <div
                className="p-3.5 rounded border space-y-1.5"
                style={{ backgroundColor: "var(--bg-seal)", borderColor: "var(--accent-seal)" }}
              >
                <p className="font-bold" style={{ color: "var(--accent-seal)" }}>
                  [M1] Thẻ hồ sơ đầu trang (Giới thiệu & Định danh .id.vn)
                </p>
                <p style={{ color: "var(--ink-secondary)" }}>
                  Ảnh chân dung thật của thí sinh (bo góc 10px, fallback monogram PNH), Họ tên (Phạm Nguyễn Hưng), MSSV (26115053126321), Lớp 26T3, Khoa Công nghệ số, Tóm tắt & Mục tiêu nghề nghiệp, Nút xuất CV PDF, Liên hệ, cùng khung thông số {didWeb} (Ed25519 + SHA-256).
                </p>
              </div>

              <div
                className="p-3.5 rounded border space-y-1"
                style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-control)" }}
              >
                <p className="font-bold" style={{ color: "var(--brand-primary)" }}>
                  [M2] Học vấn (Dòng thời gian / Timeline)
                </p>
                <p style={{ color: "var(--ink-secondary)" }}>
                  Khóa K26 (2026 - Nay), Trường ĐH SPKT Đà Nẵng, ngành CNTT, học phần trọng tâm và định hướng An toàn thông tin.
                </p>
              </div>

              <div
                className="p-3.5 rounded border space-y-1"
                style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-control)" }}
              >
                <p className="font-bold" style={{ color: "var(--brand-primary)" }}>
                  [M3] Biểu đồ Radar 6 miền năng lực số (Thông tư 02/2025/TT-BGDĐT) + Tab kỹ năng
                </p>
                <p style={{ color: "var(--ink-secondary)" }}>
                  Trái: Biểu đồ Radar thang 8 bậc (1-8). Phải: Chọn từng miền 1-6 để xem kỹ năng thành phần, thanh mức độ và liên kết dự án minh chứng.
                </p>
              </div>

              <div
                className="p-3.5 rounded border space-y-1"
                style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-control)" }}
              >
                <p className="font-bold" style={{ color: "var(--brand-primary)" }}>
                  [M4] Dự án và sản phẩm (Tối thiểu 02 dự án)
                </p>
                <p style={{ color: "var(--ink-secondary)" }}>
                  Cấu trúc bắt buộc: Vấn đề cần giải quyết, Vai trò, Công cụ, Kết quả & Minh chứng (GitHub, link trực tiếp), SHA-256, Mã QR và nút Kiểm tra toàn vẹn.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div
                  className="sm:col-span-6 p-3.5 rounded border space-y-1"
                  style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-control)" }}
                >
                  <p className="font-bold" style={{ color: "var(--brand-primary)" }}>
                    [M5] Sổ cái Thành tích & Chứng chỉ
                  </p>
                  <p style={{ color: "var(--ink-secondary)" }}>
                    Trạng thái (Đã ký số Ed25519 / Chờ xác thực), link nguồn gốc, mã QR và hash SHA-256.
                  </p>
                </div>
                <div
                  className="sm:col-span-6 p-3.5 rounded border space-y-1"
                  style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-control)" }}
                >
                  <p className="font-bold" style={{ color: "var(--brand-primary)" }}>
                    [M6] Hoạt động & Kinh nghiệm theo năm
                  </p>
                  <p style={{ color: "var(--ink-secondary)" }}>
                    Workshop e-Portfolio VNNIC, sinh hoạt học thuật Lớp 26T3, thực tập và CLB theo từng năm.
                  </p>
                </div>
              </div>

              <div
                className="p-3.5 rounded border space-y-1"
                style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-control)" }}
              >
                <p className="font-bold" style={{ color: "var(--brand-primary)" }}>
                  [M7] Nhật ký học tập (Khuyến khích) + Chân trang định danh .id.vn
                </p>
                <p style={{ color: "var(--ink-secondary)" }}>
                  Bài viết chia sẻ kỹ thuật (/posts/[slug]) về did:web, Ed25519 và Khung năng lực số Thông tư 02/2025.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Block 2: RBAC & Cryptographic Anti-Tampering Flow */}
      <section
        aria-labelledby="bp-crypto-heading"
        className={`space-y-5 ${selectedLayer !== "crypto" ? "hidden print:block" : ""}`}
      >
        <h2 id="bp-crypto-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
          2. Luồng chứng thực minh chứng & giải pháp chống làm giả (Ed25519 + did:web)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
          {[
            {
              step: "Bước 1: Khai báo (Admin)",
              detail:
                "Chủ hồ sơ đăng nhập /admin, thêm hoặc sửa minh chứng (M4, M5, M6) và gửi vào hàng đợi xác thực.",
            },
            {
              step: "Bước 2: Chuẩn hóa & Băm",
              detail:
                "Hệ thống chuẩn hóa dữ liệu minh chứng theo thứ tự khóa cố định và tính mã băm SHA-256.",
            },
            {
              step: "Bước 3: Ký số (Verifier)",
              detail:
                "Người xác thực (Giảng viên/BGK) đối chiếu nguồn gốc tại /verifier rồi ký số bằng khóa bí mật Ed25519.",
            },
            {
              step: "Bước 4: Kiểm chứng công khai",
              detail:
                "Khách quét QR mở /verify/[code]. Hệ thống tính lại SHA-256 hiện tại và kiểm tra chữ ký bằng /.well-known/did.json. Nếu bị sửa sau khi duyệt sẽ báo Tampered ngay lập tức.",
            },
          ].map((s) => (
            <div key={s.step} className="dossier-panel p-4 space-y-2">
              <p className="font-bold text-xs" style={{ color: "var(--accent-seal)" }}>
                {s.step}
              </p>
              <p className="text-xs" style={{ color: "var(--ink-secondary)" }}>
                {s.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Block 3: Database ERD & Deployment Architecture */}
      <section
        aria-labelledby="bp-erd-heading"
        className={`space-y-5 ${selectedLayer !== "erd" ? "hidden print:block" : ""}`}
      >
        <h2 id="bp-erd-heading" className="heading-section" style={{ color: "var(--ink-primary)" }}>
          3. Thiết kế Cơ sở dữ liệu (PostgreSQL / Prisma) và Hạ tầng triển khai
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="dossier-panel p-5 space-y-3">
            <h3 className="heading-sub" style={{ color: "var(--brand-primary)" }}>
              Các bảng dữ liệu chính (10 thực thể)
            </h3>
            <ul className="space-y-1.5 font-mono-tech" style={{ color: "var(--ink-secondary)" }}>
              <li>users (id, email, passwordHash[bcrypt], role[ADMIN|VERIFIER])</li>
              <li>profile (M1: định danh, mục tiêu, domainName, links)</li>
              <li>educations (M2: trường, ngành, khóa, highlights)</li>
              <li>skills (M3: domainCode 1..6, proficiency 1..8, evidenceNote)</li>
              <li>projects (M4: bài toán, vai trò, công cụ, kết quả, verifyCode)</li>
              <li>achievements (M5: chứng chỉ, issuer, fileHash, verifyCode)</li>
              <li>activities (M6: năm, tổ chức, vai trò, verifyCode)</li>
              <li>posts (M7: slug, nội dung VI/EN, tags)</li>
              <li>verifications (verifyCode, payloadHash, signature[Ed25519], verifierId)</li>
              <li>audit_logs (lịch sử mọi thao tác quản trị và ký xác thực)</li>
            </ul>
          </div>

          <div className="dossier-panel p-5 space-y-3">
            <h3 className="heading-sub" style={{ color: "var(--brand-primary)" }}>
              Kế hoạch triển khai Cloud & Docker (Đạt K1*, K2*, K11)
            </h3>
            <ul className="space-y-2" style={{ color: "var(--ink-secondary)" }}>
              <li>
                <strong style={{ color: "var(--ink-primary)" }}>Ứng dụng Public:</strong> Next.js 15 (App Router, TypeScript) triển khai trên Vercel/Cloud gắn trực tiếp tên miền https://{domainName} có chứng chỉ HTTPS tự động (thời gian tải dưới 2 giây).
              </li>
              <li>
                <strong style={{ color: "var(--ink-primary)" }}>Cơ sở dữ liệu Public:</strong> Neon PostgreSQL (gói Free) kết nối qua Prisma ORM, không lưu mật khẩu hay chuỗi kết nối trên GitHub (K9).
              </li>
              <li>
                <strong style={{ color: "var(--ink-primary)" }}>Container hóa tái lập (K11):</strong> Đóng gói Dockerfile (standalone) + docker-compose.yml (App + PostgreSQL 16) + .env.example + seed dữ liệu mẫu, khởi chạy bằng một lệnh <code className="font-mono-tech">docker compose up</code>.
              </li>
              <li>
                <strong style={{ color: "var(--ink-primary)" }}>An toàn thông tin:</strong> Mật khẩu băm bcryptjs, phiên đăng nhập JWT HttpOnly Cookie, tiêu đề bảo mật HTTP (X-Frame-Options, nosniff, Referrer-Policy), không lưu số CCCD hay địa chỉ nhà chi tiết (K13).
              </li>
            </ul>
          </div>
        </div>
      </section>

      <div className="no-print dossier-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldSealIcon className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-semibold" style={{ color: "var(--ink-primary)" }}>
              Kiểm tra trực tiếp cơ chế xác thực ngay bây giờ
            </p>
            <p style={{ color: "var(--ink-secondary)" }}>
              Mở Cổng xác thực để xem chữ ký số Ed25519 thật trên các bản ghi minh chứng và kiểm tra băm SHA-256 tệp PDF trực tiếp trên trình duyệt.
            </p>
          </div>
        </div>
        <Link href="/verify" className="btn-seal text-sm shrink-0">
          Mở Cổng xác thực
        </Link>
      </div>
    </div>
  );
}
