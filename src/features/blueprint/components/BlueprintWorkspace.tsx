"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DocumentIcon } from "@/components/Icons";
import type { LayerFilter } from "../blueprint-data";
import { BlueprintSitemapSection } from "./BlueprintSitemapSection";
import { BlueprintCryptoSection } from "./BlueprintCryptoSection";
import { BlueprintSchemaSection } from "./BlueprintSchemaSection";

interface BlueprintWorkspaceProps {
  domainName: string;
  didWeb: string;
}

export function BlueprintWorkspace({ domainName, didWeb }: BlueprintWorkspaceProps) {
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
            <p className="label-eyebrow tracking-[0.12em]" style={{ color: "var(--accent-seal)" }}>
              <span className="font-mono-tech">ROUND 1 BLUEPRINT (K3)</span> / HỒ SƠ SƠ TUYỂN
            </p>
            <h1
              className="text-2xl sm:text-[2rem] font-bold tracking-tight leading-[1.2] text-balance"
              style={{ color: "var(--ink-primary)" }}
            >
              Phác thảo cấu trúc <span className="whitespace-nowrap">e-Portfolio</span> và Kiến trúc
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
          <div className="px-4 py-3 space-y-0.5 min-w-0" style={{ borderColor: "var(--border-hairline)" }}>
            <dt className="label-eyebrow text-[10px]" style={{ color: "var(--ink-muted)" }}>
              Nhóm <span className="font-mono-tech">UTE-26T3</span> (Bảng A)
            </dt>
            <dd className="text-xs font-semibold tabular-nums" style={{ color: "var(--ink-primary)" }}>
              Phạm Nguyễn Hưng (<span className="font-mono-tech">26115053126321</span>)
            </dd>
            <dd className="text-[11px] font-medium tabular-nums" style={{ color: "var(--ink-secondary)" }}>
              Phạm Trường Kiên (<span className="font-mono-tech">26115053126326</span>)
            </dd>
          </div>

          <div className="px-4 py-3 space-y-0.5 min-w-0" style={{ borderColor: "var(--border-hairline)" }}>
            <dt className="label-eyebrow text-[10px]" style={{ color: "var(--ink-muted)" }}>
              Định hướng &amp; Đơn vị
            </dt>
            <dd className="text-xs font-semibold truncate" style={{ color: "var(--ink-primary)" }}>
              Phát triển An toàn thông tin
            </dd>
            <dd className="text-[11px] tabular-nums truncate" style={{ color: "var(--ink-secondary)" }}>
              Lớp <span className="font-mono-tech">26T3</span> | ĐH SPKT Đà Nẵng (<span className="font-mono-tech">K26</span>)
            </dd>
          </div>

          <div className="px-4 py-3 space-y-0.5 min-w-0" style={{ borderColor: "var(--border-hairline)" }}>
            <dt className="label-eyebrow text-[10px]" style={{ color: "var(--ink-muted)" }}>
              Tên miền .id.vn
            </dt>
            <dd className="font-mono-tech text-xs font-semibold truncate" style={{ color: "var(--accent-seal)" }}>
              https://{domainName}
            </dd>
            <dd className="font-mono-tech text-[11px] truncate" style={{ color: "var(--ink-secondary)" }}>
              phamnguyenhung.dev@gmail.com
            </dd>
          </div>

          <div className="px-4 py-3 space-y-0.5 min-w-0" style={{ borderColor: "var(--border-hairline)" }}>
            <dt className="label-eyebrow text-[10px]" style={{ color: "var(--ink-muted)" }}>
              Định danh W3C
            </dt>
            <dd className="font-mono-tech text-xs font-semibold truncate" style={{ color: "var(--ink-primary)" }}>
              {didWeb}
            </dd>
            <dd className="font-mono-tech text-[11px] truncate" style={{ color: "var(--ink-secondary)" }}>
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
                  backgroundColor: active ? "var(--bg-seal)" : "transparent",
                  color: active ? "var(--accent-seal)" : "var(--ink-secondary)",
                  borderColor: active ? "var(--accent-seal)" : "var(--border-hairline)",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] font-medium tabular-nums" style={{ color: "var(--ink-muted)" }}>
          Khi in PDF tự động xuất đủ cả 3 lớp kiến trúc
        </span>
      </div>

      <div key={selectedLayer} className="tab-panel-enter space-y-7 print:space-y-4">
        <BlueprintSitemapSection visible={showSitemap} domainName={domainName} />
        <BlueprintCryptoSection visible={showCrypto} />
        <BlueprintSchemaSection visible={showErd} />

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
