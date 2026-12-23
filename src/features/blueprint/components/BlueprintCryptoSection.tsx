import React from "react";
import { ShieldSealIcon } from "@/components/Icons";
import { PIPELINE_STEPS } from "../blueprint-data";

export function BlueprintCryptoSection({ visible }: { visible: boolean }) {
  return (
    <section
      className={`${visible ? "block" : "hidden print:block"} space-y-4 print:break-inside-avoid`}
      aria-labelledby="bp-section-2"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-start sm:items-center gap-2">
          <ShieldSealIcon className="w-4 h-4 shrink-0 mt-1 sm:mt-0 text-[var(--accent-seal)]" />
          <h2 id="bp-section-2" className="heading-section">
            2. Quy trình chứng thực 3 vai trò và Phát hiện sửa đổi (TAMPERED)
          </h2>
        </div>
        <span className="font-mono-tech text-[11px]" style={{ color: "var(--ink-muted)" }}>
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
            <h3 className="text-sm font-semibold" style={{ color: "var(--ink-primary)" }}>
              {item.title}
            </h3>
            <p className="text-[11px] font-medium" style={{ color: "var(--accent-seal)" }}>
              {item.actor}
            </p>
            <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
