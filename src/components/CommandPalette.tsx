"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CloseMarkIcon } from "@/components/Icons";
import { useAppContext } from "@/components/AppProviders";
import type { Locale } from "@/types/portfolio";
import { emitSpatialHudToggle } from "@/lib/spatial-events";
import { playTactileFeedback } from "@/lib/tactile-audio";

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
  const { toggleTheme, toggleLocale, soundEnabled, toggleSound, lens, setLensOverride } =
    useAppContext();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedMsg, setCopiedMsg] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isEn = locale === "en";

  useEffect(() => {
    if (!open) {
      document.documentElement.removeAttribute("data-overlay-open");
      setQuery("");
      setActiveIndex(0);
      setCopiedMsg("");
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.setAttribute("data-overlay-open", "true");
    const t = setTimeout(() => inputRef.current?.focus(), 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.documentElement.removeAttribute("data-overlay-open");
      clearTimeout(t);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const actions = useMemo<CommandAction[]>(() => {
    const go = (href: string) => {
      playTactileFeedback("tick", 4);
      onClose();
      router.push(href);
    };
    const copy = async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        playTactileFeedback("detent", 6);
        setCopiedMsg(label);
        setTimeout(() => {
          setCopiedMsg("");
          onClose();
        }, 700);
      } catch {
        setCopiedMsg(text);
      }
    };
    const firePass = (action: "flip" | "tamper") => {
      playTactileFeedback(action === "tamper" ? "fracture" : "flip", 8);
      onClose();
      if (window.location.pathname !== "/") {
        router.push("/");
        window.setTimeout(() => {
          window.dispatchEvent(new CustomEvent("ep:pass-action", { detail: { action } }));
        }, 280);
      } else {
        window.dispatchEvent(new CustomEvent("ep:pass-action", { detail: { action } }));
      }
    };

    const baseActions: CommandAction[] = [
      {
        id: "stage-lab",
        group: isEn ? "Spatial 2026" : "Không gian 2026",
        label: isEn ? "Open WebGL2 Stage Lab (Material & Quaternion)" : "Mở Stage Lab WebGL2 (Vật liệu & Quaternion)",
        hint: "WebGL2",
        run: () => {
          playTactileFeedback("detent", 6);
          emitSpatialHudToggle(true);
          onClose();
        },
      },
      {
        id: "toggle-sound",
        group: isEn ? "Spatial 2026" : "Không gian 2026",
        label: soundEnabled
          ? isEn
            ? "Mute tactile sound feedback"
            : "Tắt âm thanh tương tác (Web Audio)"
          : isEn
            ? "Enable tactile sound feedback"
            : "Bật âm thanh tương tác (Web Audio)",
        hint: soundEnabled ? "ON" : "OFF",
        run: () => {
          toggleSound();
          onClose();
        },
      },
      {
        id: "lens-judge",
        group: isEn ? "Adaptive Lens" : "Thấu kính sống",
        label: isEn ? "Switch Lens: Judge / Rubric (Ed25519)" : "Chuyển thấu kính: Giám khảo (Ed25519 & K3)",
        hint: lens === "JUDGE" ? "Active" : "JUDGE",
        run: () => {
          setLensOverride("JUDGE");
          playTactileFeedback("detent", 6);
          onClose();
        },
      },
      {
        id: "lens-recruiter",
        group: isEn ? "Adaptive Lens" : "Thấu kính sống",
        label: isEn ? "Switch Lens: Recruiter (1-page CV & Impact)" : "Chuyển thấu kính: Tuyển dụng (CV 1 trang)",
        hint: lens === "RECRUITER" ? "Active" : "HR",
        run: () => {
          setLensOverride("RECRUITER");
          playTactileFeedback("detent", 6);
          onClose();
        },
      },
      {
        id: "lens-engineer",
        group: isEn ? "Adaptive Lens" : "Thấu kính sống",
        label: isEn ? "Switch Lens: Engineer (2.5D Stack & Notes)" : "Chuyển thấu kính: Kỹ sư (Kiến trúc 2.5D)",
        hint: lens === "ENGINEER" ? "Active" : "DEV",
        run: () => {
          setLensOverride("ENGINEER");
          playTactileFeedback("detent", 6);
          onClose();
        },
      },
      {
        id: "flip-3d-pass",
        group: isEn ? "Interactive" : "Tương tác sống",
        label: isEn ? "Flip 3D Identity Pass (180 deg)" : "Lật thẻ định danh 3D (180 độ)",
        hint: "M1",
        run: () => firePass("flip"),
      },
      {
        id: "tamper-3d-pass",
        group: isEn ? "Interactive" : "Tương tác sống",
        label: isEn
          ? "Toggle live SHA-256 Avalanche tamper test on 3D pass"
          : "Chạy thử giả mạo SHA-256 Avalanche trên thẻ 3D",
        hint: "WebCrypto",
        run: () => firePass("tamper"),
      },
      {
        id: "toggle-theme",
        group: isEn ? "Interactive" : "Tương tác sống",
        label: isEn ? "Toggle Dark Stage / Light Editorial" : "Đổi Sân khấu tối / Giấy sáng",
        hint: "Theme",
        run: () => {
          toggleTheme();
          onClose();
        },
      },
      {
        id: "toggle-locale",
        group: isEn ? "Interactive" : "Tương tác sống",
        label: isEn ? "Switch language (VI / EN)" : "Đổi ngôn ngữ (Việt / Anh)",
        hint: "VI / EN",
        run: () => {
          toggleLocale();
          onClose();
        },
      },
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
        id: "tamper-sandbox",
        group: isEn ? "Pages" : "Trang",
        label: isEn
          ? "Open Zero-Trust Tamper Sandbox (UTE-PRJ-2026-01)"
          : "Mở Sandbox Mô phỏng Giả mạo Ed25519 (UTE-PRJ-2026-01)",
        hint: "/verify/UTE-PRJ-2026-01",
        run: () => go("/verify/UTE-PRJ-2026-01"),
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

    const priorityByLens: Record<typeof lens, string[]> = {
      JUDGE: ["tamper-sandbox", "verify", "tamper-3d-pass", "blueprint", "flip-3d-pass"],
      RECRUITER: ["cv", "copy-email", "m4", "lens-recruiter", "toggle-locale"],
      ENGINEER: ["stage-lab", "m4", "m7", "copy-did", "toggle-sound"],
    };
    const topIds = priorityByLens[lens] || [];
    return [...baseActions].sort((a, b) => {
      const ia = topIds.indexOf(a.id);
      const ib = topIds.indexOf(b.id);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return 0;
    });
  }, [domainName, isEn, lens, onClose, router, setLensOverride, soundEnabled, toggleLocale, toggleSound, toggleTheme]);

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

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const safeIndex = filtered.length
    ? Math.min(activeIndex, filtered.length - 1)
    : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? "Quick navigation palette" : "Bảng điều hướng nhanh"}
      className="overlay-enter fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 backdrop-blur-[2px]"
      style={{ backgroundColor: "rgba(14, 17, 22, 0.56)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="dialog-enter w-full max-w-lg rounded-xl border overflow-hidden"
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
              if (e.key === "ArrowDown" && filtered.length) {
                e.preventDefault();
                setActiveIndex((prev) => (prev + 1) % filtered.length);
              } else if (e.key === "ArrowUp" && filtered.length) {
                e.preventDefault();
                setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
              } else if (e.key === "Enter" && filtered[safeIndex]) {
                e.preventDefault();
                filtered[safeIndex].run();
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
            className="min-h-[40px] min-w-[40px] rounded-md inline-flex items-center justify-center transition-colors hover:bg-[var(--bg-subtle)]"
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
            filtered.map((item, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.run}
                  className="relative w-full min-h-[44px] px-3 py-2 rounded-lg text-left flex items-center justify-between gap-3 transition-colors"
                  style={{
                    backgroundColor: isSelected ? "var(--bg-seal)" : "transparent",
                  }}
                >
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-full"
                      style={{ backgroundColor: "var(--accent-seal)" }}
                    />
                  )}
                  <div className="min-w-0 flex items-center gap-2.5 pl-1">
                    <span
                      className="label-eyebrow text-[10px] shrink-0"
                      style={{ color: isSelected ? "var(--accent-seal)" : "var(--ink-muted)" }}
                    >
                      {item.group}
                    </span>
                    <span
                      className="block text-sm font-medium truncate"
                      style={{ color: "var(--ink-primary)" }}
                    >
                      {item.label}
                    </span>
                  </div>
                  <span
                    className="font-mono-tech text-[11px] shrink-0"
                    style={{ color: isSelected ? "var(--accent-seal)" : "var(--ink-muted)" }}
                  >
                    {item.hint}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div
          className="px-4 py-2 border-t flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-hairline)",
            color: "var(--ink-muted)",
          }}
        >
          <span>
            <span className="font-mono-tech">Up/Down</span>: {isEn ? "Navigate" : "Di chuyển"}
          </span>
          <span>
            <span className="font-mono-tech">Enter</span>: {isEn ? "Open" : "Chọn"} |{" "}
            <span className="font-mono-tech">Esc</span>: {isEn ? "Close" : "Đóng"}
          </span>
        </div>
      </div>
    </div>
  );
}
