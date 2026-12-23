import React from "react";
import {
  DEPLOY_LEDGER,
  SCHEMA_PROFILE_TABLES,
  SCHEMA_SECURITY_TABLES,
} from "../blueprint-data";

export function BlueprintSchemaSection({ visible }: { visible: boolean }) {
  return (
    <section
      className={`${visible ? "block" : "hidden print:block"} space-y-4 print:break-inside-avoid`}
      aria-labelledby="bp-section-3"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="bp-section-3" className="heading-section">
          3. Cơ sở dữ liệu PostgreSQL 16 (11 thực thể) và Triển khai Cloud
        </h2>
        <span className="font-mono-tech text-[11px]" style={{ color: "var(--ink-muted)" }}>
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
            <span className="label-eyebrow" style={{ color: "var(--ink-secondary)" }}>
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
              <p className="label-eyebrow text-[10px]" style={{ color: "var(--accent-seal)" }}>
                Hồ sơ M1 đến M7 (7 thực thể)
              </p>
              <div className="divide-y rounded border" style={{ borderColor: "var(--border-hairline)" }}>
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
                    <span className="text-right" style={{ color: "var(--ink-secondary)" }}>
                      {tbl.desc}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="label-eyebrow text-[10px]" style={{ color: "var(--accent-seal)" }}>
                RBAC, Mật mã &amp; Bảo mật (4 thực thể)
              </p>
              <div className="divide-y rounded border" style={{ borderColor: "var(--border-hairline)" }}>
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
                    <span className="text-right" style={{ color: "var(--ink-secondary)" }}>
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
            <span className="label-eyebrow" style={{ color: "var(--ink-secondary)" }}>
              Hạ tầng triển khai và Kỷ luật bảo mật
            </span>
            <span
              className="font-mono-tech text-[10px] whitespace-nowrap shrink-0"
              style={{ color: "var(--ink-muted)" }}
            >
              K9 / K10 / K11 / K13
            </span>
          </div>

          <div className="divide-y" style={{ borderColor: "var(--border-hairline)" }}>
            {DEPLOY_LEDGER.map((row) => (
              <div
                key={row.key}
                className="p-4 space-y-1"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <div className="text-xs font-semibold" style={{ color: "var(--ink-primary)" }}>
                  {row.key}
                </div>
                <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                  {row.val}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
