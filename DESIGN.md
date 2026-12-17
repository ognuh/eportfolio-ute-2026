# DESIGN.md - e-Portfolio 2026 (Pham Nguyen Hung / phamhung08.id.vn)

## Design Read
Reading this as: Clean International Engineering CV & e-Portfolio Dashboard (`phamhung08.id.vn`) structured in the exact **M1 -> M2 -> M3 -> M4 -> M5 -> M6 -> M7** sequence required by the UTE Danang x VNNIC 2026 Competition Rubric (Page 2 & Appendix 3 UX/UI criteria: clear visual hierarchy, unified typography & palette, scannable layout), dial **ENERGY 2 / RHYTHM 3 / MOTION 2**.

## Identity & Character
- **Owner:** Phạm Nguyễn Hưng, lớp `26T3`, Khoa Công nghệ số, Trường ĐH Sư phạm Kỹ thuật - ĐH Đà Nẵng.
- **Track:** Bảng A (Tự phát triển Full-stack), định hướng An toàn thông tin.
- **Core Structure:** Clean single-axis vertical flow matching the official Dashboard table (`M1` Profile Card -> `M2` Education Timeline -> `M3` 6-Domain Circular 02/2025 Competency Radar & Tabs -> `M4` Projects [Problem / Role / Tools / Outcome / Evidence] -> `M5` Verified Credentials Ledger -> `M6` Yearly Experience List -> `M7` Technical Notes).
- **Unified Visual Restraint:** One harmonious light-mode surface hierarchy (warm paper `#F9F8F5` + crisp `#FFFFFF` cards + single `#0B6E5D` cryptographic seal accent) with full Dark Mode parity (`#0B0E14` + `#121721` + `#34D399`). Zero competing dark boxes, zero cramped columns, zero truncated titles, zero em/en dashes.

## Color Palette (2 Core Neutrals + 1 Deliberate Verdigris Seal Accent, WCAG AA Verified)
### Light Mode (Default)
- Canvas: `#F9F8F5`
- Card Surface: `#FFFFFF`
- Subtle Surface: `#EFECE6`
- Seal Tint: `#EBF7F4`
- Primary Ink: `#111315` (`17.53:1`)
- Secondary Ink: `#3A4149` (`9.73:1`)
- Muted Ink: `#555E68` (`6.20:1`)
- Primary CTA: `#111315` with `#FFFFFF` ink (`18.62:1`)
- Seal Accent: `#0B6E5D` (`5.81:1` on canvas, `6.17:1` white ink on seal CTA)
- Hairline Divider: `#E2DFD7`
- Control Border: `#737B84` (`4.04:1` non-text contrast)

### Dark Mode (Warm Charcoal Ink)
- Canvas: `#141413`
- Card Surface: `#1C1C1A`
- Subtle Surface: `#262522`
- Seal Tint: `#152823`
- Primary Ink: `#ECEAE4` (`15.32:1`)
- Secondary Ink: `#C5C1B8` (`10.27:1`)
- Muted Ink: `#969288` (`5.94:1`)
- Primary CTA: `#ECEAE4` with `#141413` ink (`15.32:1`)
- Seal Accent: `#5BB89D` (`7.71:1` on canvas, `7.14:1` on surface)
- Hairline Divider: `#2A2925`
- Control Border: `#76736B` (`3.89:1` non-text contrast)

## Typography
- **Unified Sans (`--font-sans`):** `Be Vietnam Pro` across all headings, UI controls, and body copy to guarantee the typographic consistency specified in Appendix 3.
- **Tabular & Cryptographic Mono (`--font-mono`):** `IBM Plex Mono` strictly for dates, M-codes (`M1`-`M7`), `did:web`, SHA-256 digests, and `.id.vn` identifiers.
