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
                  <div style={{ color: "var(--accent-seal)" }}>01 Định danh số</div>
                  <div>02 Học vấn</div>
                  <div>03 Năng lực số</div>
                  <div>04 Dự án số</div>
                  <div>05 Thành tích</div>
                  <div>06 Hoạt động</div>
                  <div>07 Nhật ký</div>
                </div>
              </div>

              <div className="sm:col-span-8 space-y-2">
                {[
                  {
                    label: "M1 và M2: Hồ sơ định danh & Học vấn K26",
                    tag: "did:web",
                    accent: true,
                  },
                  {
                    label: "M3: Biểu đồ Radar 6 miền & Ma trận minh chứng",
                    tag: "3 / 4 / 6 / 6 / 6 / 7",
                    accent: false,
                  },
                  {
                    label: "M4: 3 Dự án công nghệ thật kèm sơ đồ kiến trúc",
                    tag: "PRJ 01..03",
                    accent: false,
                  },
                  {
                    label: "M5, M6 và M7: Chứng chỉ, Hoạt động & Nhật ký",
                    tag: "/verify/[code]",
                    accent: true,
                  },
                ].map((block) => (
                  <div
                    key={block.label}
                    className="rounded border px-3 py-2 flex items-center justify-between gap-2"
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
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
