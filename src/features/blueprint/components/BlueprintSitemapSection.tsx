import React from "react";
import { SITEMAP_ROUTES } from "../blueprint-data";

export function BlueprintSitemapSection({
  visible,
  domainName,
}: {
  visible: boolean;
  domainName: string;
}) {
  return (
    <section
      className={`${visible ? "block" : "hidden print:block"} space-y-4 print:break-inside-avoid`}
      aria-labelledby="bp-section-1"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="bp-section-1" className="heading-section">
          1. Kiến trúc tuyến đường (Sitemap) và Bố cục Hướng A+ (M1 đến M7)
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
            <span className="label-eyebrow" style={{ color: "var(--ink-secondary)" }}>
              Sổ cái tuyến đường
            </span>
            <span className="font-mono-tech text-[10px]" style={{ color: "var(--ink-muted)" }}>
              RBAC
            </span>
          </div>

          <div className="divide-y" style={{ borderColor: "var(--border-hairline)" }}>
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
                  <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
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
            <span className="label-eyebrow" style={{ color: "var(--ink-secondary)" }}>
              Sơ đồ khung giao diện (Wireframe Hướng A+)
            </span>
            <span
              className="text-[11px] font-medium tabular-nums"
              style={{ color: "var(--ink-muted)" }}
            >
              1 cột <span className="font-mono-tech">1240px</span> / Floating Glass Dock
            </span>
          </div>

          <div
            className="rounded-md border overflow-hidden"
            style={{
              borderColor: "var(--border-hairline)",
              backgroundColor: "var(--bg-canvas)",
            }}
          >
            {/* Top Minimal Header */}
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

            {/* M1 Split Hero Wireframe + Single-Column M2..M7 + Bottom Floating Dock */}
            <div className="p-3.5 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div
                  className="sm:col-span-7 rounded border p-3 space-y-1.5"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <div className="font-mono-tech text-[10px] font-semibold" style={{ color: "var(--accent-seal)" }}>
                    M1 / ĐỊNH DANH SỐ QUỐC GIA
                  </div>
                  <div className="text-xs font-bold" style={{ color: "var(--ink-primary)" }}>
                    Phạm Nguyễn Hưng (26T3 / 26115053126321)
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span
                      className="text-[10px] px-2 py-0.5 rounded font-semibold"
                      style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-fg)" }}
                    >
                      Magnetic CV PDF
                    </span>
                    <span
                      className="text-[10px] px-2 py-0.5 rounded font-semibold"
                      style={{ backgroundColor: "var(--bg-seal)", color: "var(--accent-seal)" }}
                    >
                      Magnetic Xác thực
                    </span>
                  </div>
                </div>

                <div
                  className="sm:col-span-5 rounded border p-3 space-y-1"
                  style={{
                    borderColor: "var(--accent-seal)",
                    backgroundColor: "var(--bg-seal)",
                  }}
                >
                  <div className="font-mono-tech text-[10px] font-bold" style={{ color: "var(--accent-seal)" }}>
                    3D FLIP PASS (180 DEG)
                  </div>
                  <div className="text-[10.5px] font-medium" style={{ color: "var(--ink-primary)" }}>
                    Mặt trước: Avatar + .id.vn
                  </div>
                  <div className="font-mono-tech text-[10px]" style={{ color: "var(--ink-secondary)" }}>
                    Mặt sau: did:web + SHA-256 Avalanche
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                {[
                  {
                    label: "M2: Học vấn K26 (ĐH SPKT Đà Nẵng, Khoa Công nghệ số)",
                    tag: "2026 - Nay",
                    accent: false,
                  },
                  {
                    label: "M3: Biểu đồ Radar 6 miền TT 02/2025 liên thông bộ lọc M4",
                    tag: "4 / 4 / 5 / 6 / 5 / 5",
                    accent: true,
                  },
                  {
                    label: "M4: 3 Dự án thật + Thanh kéo X-Ray UI/JSON-LD + Bộ lọc miền",
                    tag: "PRJ 01..03",
                    accent: false,
                  },
                  {
                    label: "M5, M6 và M7: Chứng thực eKYC, Hoạt động, Nhật ký & Lộ trình 2030",
                    tag: "/verify/[code]",
                    accent: true,
                  },
                ].map((block) => (
                  <div
                    key={block.label}
                    className="rounded border px-3 py-1.5 flex items-center justify-between gap-2"
                    style={{ borderColor: "var(--border-hairline)" }}
                  >
                    <span
                      className="text-[11px] font-semibold"
                      style={{ color: "var(--ink-primary)" }}
                    >
                      {block.label}
                    </span>
                    <span
                      className="font-mono-tech text-[10px] whitespace-nowrap shrink-0"
                      style={{ color: block.accent ? "var(--accent-seal)" : "var(--ink-muted)" }}
                    >
                      {block.tag}
                    </span>
                  </div>
                ))}
              </div>

              {/* Bottom Floating Glass Dock representation */}
              <div className="pt-1 flex justify-center">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border font-mono-tech text-[10px]"
                  style={{
                    borderColor: "var(--border-hairline)",
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--ink-secondary)",
                  }}
                >
                  <span style={{ color: "var(--accent-seal)", fontWeight: 700 }}>M1</span>
                  <span>M2</span>
                  <span>M3</span>
                  <span>M4</span>
                  <span>M5</span>
                  <span>M6</span>
                  <span>M7</span>
                  <span>|</span>
                  <span style={{ color: "var(--ink-primary)", fontWeight: 600 }}>⌘K / CV / Verify</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
