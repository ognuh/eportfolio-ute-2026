"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CloseMarkIcon } from "@/components/Icons";
import type { Locale } from "@/types/portfolio";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  domainName: string;
  locale: Locale;
}

interface CommandAction {
  id: string;
  group: string;
  label: string;
  hint: string;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  domainName,
  locale,
}: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [copiedMsg, setCopiedMsg] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isEn = locale === "en";

  useEffect(() => {
    if (!open) {
      setQuery("");
      setCopiedMsg("");
      return;
    }
    const t = setTimeout(() => inputRef.current?.focus(), 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const actions = useMemo<CommandAction[]>(() => {
    const go = (href: string) => {
      onClose();
      router.push(href);
    };
    const copy = async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedMsg(label);
        setTimeout(() => {
          setCopiedMsg("");
          onClose();
        }, 700);
      } catch {
        setCopiedMsg(text);
      }
    };

    return [
      {
        id: "m1",
        group: isEn ? "Sections" : "Mục hồ sơ",
        label: isEn ? "M1. Profile & Identity" : "M1. Giới thiệu & Định danh",
        hint: "/#m1-dinh-danh",
        run: () => go("/#m1-dinh-danh"),
      },
      {
        id: "m2",
        group: isEn ? "Sections" : "Mục hồ sơ",
        label: isEn ? "M2. Academic Timeline" : "M2. Học vấn (Timeline)",
        hint: "/#m2-hoc-van",
        run: () => go("/#m2-hoc-van"),
      },
      {
        id: "m3",
        group: isEn ? "Sections" : "Mục hồ sơ",
        label: isEn ? "M3. 6 Digital Competency Domains" : "M3. Năng lực số (TT 02/2025)",
        hint: "/#m3-nang-luc",
        run: () => go("/#m3-nang-luc"),
      },
      {
        id: "m4",
        group: isEn ? "Sections" : "Mục hồ sơ",
        label: isEn ? "M4. Projects & Products" : "M4. Dự án & Sản phẩm",
        hint: "/#m4-du-an",
        run: () => go("/#m4-du-an"),
      },
      {
        id: "m5",
        group: isEn ? "Sections" : "Mục hồ sơ",
        label: isEn ? "M5. Verified Credentials" : "M5. Chứng chỉ xác thực",
        hint: "/#m5-chung-chi",
        run: () => go("/#m5-chung-chi"),
      },
      {
        id: "m6",
        group: isEn ? "Sections" : "Mục hồ sơ",
        label: isEn ? "M6. Activities by Year" : "M6. Hoạt động theo năm",
        hint: "/#m6-hoat-dong",
        run: () => go("/#m6-hoat-dong"),
      },
      {
        id: "m7",
        group: isEn ? "Sections" : "Mục hồ sơ",
        label: isEn ? "M7. Technical Notes" : "M7. Nhật ký kỹ thuật",
        hint: "/#m7-nhat-ky",
        run: () => go("/#m7-nhat-ky"),
      },
      {
        id: "cv",
        group: isEn ? "Pages" : "Trang",
        label: isEn ? "Open Printable Resume (PDF)" : "Mở Bản in Hồ sơ (CV / PDF)",
        hint: "/cv",
        run: () => go("/cv"),
      },
      {
        id: "verify",
        group: isEn ? "Pages" : "Trang",
        label: isEn ? "Open Evidence Verification Portal" : "Mở Cổng kiểm tra minh chứng",
        hint: "/verify",
        run: () => go("/verify"),
      },
      {
        id: "blueprint",
        group: isEn ? "Pages" : "Trang",
        label: isEn ? "Round 1 Blueprint (K3)" : "Phác thảo cấu trúc Vòng 1",
        hint: "/blueprint",
        run: () => go("/blueprint"),
      },
      {
        id: "copy-email",
        group: isEn ? "Actions" : "Thao tác nhanh",
        label: isEn
          ? "Copy email (phamnguyenhung.dev@gmail.com)"
          : "Sao chép email (phamnguyenhung.dev@gmail.com)",
        hint: "Clipboard",
        run: () => copy("phamnguyenhung.dev@gmail.com", "Đã sao chép email"),
      },
      {
        id: "copy-did",
        group: isEn ? "Actions" : "Thao tác nhanh",
        label: isEn
          ? `Copy W3C DID (did:web:${domainName})`
          : `Sao chép W3C DID (did:web:${domainName})`,
        hint: "Clipboard",
        run: () => copy(`did:web:${domainName}`, "Đã sao chép DID"),
      },
    ];
  }, [domainName, isEn, onClose, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.hint.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? "Quick navigation palette" : "Bảng điều hướng nhanh"}
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
      style={{ backgroundColor: "rgba(15, 20, 25, 0.52)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-lg rounded-xl border overflow-hidden"
        style={{
          backgroundColor: "var(--bg-canvas)",
          borderColor: "var(--border-subtle)",
          boxShadow: "var(--shadow-overlay)",
        }}
      >
        <div
          className="flex items-center gap-2 px-4 py-2.5 border-b"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <label htmlFor="cmd-palette-input" className="sr-only">
            {isEn ? "Search sections, pages, or actions" : "Tìm mục, trang hoặc thao tác"}
          </label>
          <input
            ref={inputRef}
            id="cmd-palette-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && filtered[0]) {
                e.preventDefault();
                filtered[0].run();
              }
            }}
            placeholder={
              isEn
                ? "Jump to M1-M7, /cv, /verify, or copy..."
                : "Đi tới M1-M7, mở CV PDF, xác thực hoặc sao chép..."
            }
            className="w-full min-h-[40px] bg-transparent text-sm outline-none"
            style={{ color: "var(--ink-primary)" }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? "Close palette" : "Đóng bảng lệnh"}
            className="min-h-[40px] min-w-[40px] rounded-md inline-flex items-center justify-center hover:bg-[var(--bg-subtle)]"
            style={{ color: "var(--ink-muted)" }}
          >
            <CloseMarkIcon />
          </button>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-2 space-y-1">
          {copiedMsg ? (
            <div className="p-4 text-center text-sm font-semibold" style={{ color: "var(--accent-seal)" }}>
              {copiedMsg}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-5 text-center text-xs" style={{ color: "var(--ink-muted)" }}>
              {isEn ? "No matching action found." : "Không tìm thấy mục phù hợp."}
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.run}
                className="w-full min-h-[44px] px-3 py-2 rounded-lg text-left flex items-center justify-between gap-3 transition-colors hover:bg-[var(--bg-subtle)]"
              >
                <div className="min-w-0">
                  <span className="block text-sm font-medium truncate" style={{ color: "var(--ink-primary)" }}>
                    {item.label}
                  </span>
                </div>
                <span className="font-mono-tech text-[11px] shrink-0" style={{ color: "var(--ink-muted)" }}>
                  {item.hint}
                </span>
              </button>
            ))
          )}
        </div>

        <div
          className="px-4 py-2 border-t flex items-center justify-between text-[11px] font-mono-tech"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-hairline)",
            color: "var(--ink-muted)",
          }}
        >
          <span>Enter: {isEn ? "Run first" : "Mở mục đầu"}</span>
          <span>Esc: {isEn ? "Close" : "Đóng"}</span>
        </div>
      </div>
    </div>
  );
}
