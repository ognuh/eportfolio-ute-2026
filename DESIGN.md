# DESIGN.md — e-Portfolio 2026 (Phạm Hưng / An toàn thông tin)

## Design Read
Reading this as: Verifiable Cybersecurity e-Portfolio and Vòng 1 Architecture Blueprint for university competition judges (UTE lecturers, VNNIC representatives) and security recruiters, in an editorial cryptographic-dossier style (crisp mineral-paper light mode with a deliberate high-contrast security-ops dark mode toggle), dial **ENERGY 2 / RHYTHM 3 / MOTION 1**.

## Identity & Character
- **Owner:** Phạm Hưng, sinh viên CNTT Khóa 26_2, Trường Đại học Sư phạm Kỹ thuật, Đại học Đà Nẵng.
- **Track:** Bảng A (Tự phát triển Full-stack), định hướng An toàn thông tin (Information Security).
- **Identity Motif:** The Cryptographic Seal and Hash Bar. Every verified record (M4, M5, M6) pairs a plain-language status seal (icon + text) with a real truncated SHA-256 digest and a working integrity verification action.
- **No Slop Boundaries:** No blue-to-purple gradients, no decorative glowing orbs, no fake terminal windows, no bento-grid mosaics, no em dashes (`—`), no emojis in UI copy, no generic AI buzzwords, no fabricated statistics or testimonials.

## Color Palette (2 Core Colors + 1 Deliberate Accent, All WCAG AA Verified)
### Light Mode (Default: Archival Security Dossier)
- Canvas: `#F7F9FC` (cool mineral slate paper, clean daytime readability)
- Surface: `#FFFFFF` (structured content blocks)
- Primary Ink: `#0F172A` (16.93:1 on canvas)
- Secondary Ink: `#334155` (9.82:1 on canvas)
- Muted Ink: `#475569` (7.18:1 on canvas, 7.58:1 on surface)
- Core Brand Navy: `#0B3B60` (11.61:1 with white text; technical authority & VNNIC/UTE trust)
- Deliberate Accent Teal: `#0F766E` (5.47:1 with white text; reserved exclusively for verified cryptographic states, active focus indicators, and key verification actions)
- Alert Crimson: `#B91C1C` (5.91:1 on `#FEF2F2`; tampered/error states only)
- Control Border: `#64748B` (4.76:1 non-text contrast on surface)

### Dark Mode (Deliberate Security Ops Toggle)
- Canvas: `#0C1322` (deep midnight navy, never flat `#111`)
- Surface: `#141F35`
- Primary Ink: `#F1F5F9` (16.94:1 on canvas)
- Secondary Ink: `#CBD5E1` (11.07:1 on surface)
- Muted Ink: `#94A3B8` (6.41:1 on surface)
- Core Brand Sky: `#7DD3FC` (9.86:1 on surface)
- Deliberate Accent Teal: `#2DD4BF` (8.83:1 on surface; `#042F2E` ink on teal buttons = 7.77:1)
- Alert Crimson: `#FCA5A5` (8.66:1 on surface)
- Control Border: `#7C8FA8` (4.97:1 on surface)

## Typography
- **Display & UI Sans:** `Be Vietnam Pro` — deliberately designed for Vietnamese diacritics with clear geometric proportions and strong legibility across light and dark modes (not default Inter/Geist/Space Grotesk).
- **Cryptographic Mono:** `IBM Plex Mono` — used strictly for real SHA-256 digests, DID strings (`did:web:...`), Ed25519 fingerprints, and commit SHAs; never used for decorative headlines.
- **Scale:** Fluid `clamp()` headings for responsive reflow across mobile, tablet, and desktop; body line-length constrained under 75 characters for prose.

## Radius, Elevation & Motion
- **Radius:** Sharp technical hierarchy: `4px` for inputs/tags/code digests, `8px` for primary cards and panels, `6px` for buttons (never all-pill uniformity).
- **Elevation:** Flat structural 1px borders by default; subtle shadow reserved only for open modals/drawers and sticky navigation surface separation.
- **Motion (Dial 1):** Crisp 150ms hover/focus/active transitions and modal/drawer reveal only; zero looping animations, zero scroll-jacking, full `prefers-reduced-motion` support.

## Section Rhythm (Dial 3 — Content-Driven, Varied Composition)
1. **M1 Identity Dossier:** Asymmetric 7/5 split (editorial identity + actions on left; live DID & real record ledger summary on right).
2. **M3 Digital Competency (TT 02/2025/TT-BGDĐT):** Interactive split (Recharts Radar Chart answering 6-domain proficiency on left; selectable 6-domain breakdown with linked real evidence on right).
3. **M4 Projects & Products:** Full-width flagship security case study followed by asymmetric two-column supporting project dossiers.
4. **M2 Education & M6 Activities:** Side-by-side paired ledgers (vertical chronological timeline for M2 on left; year-grouped activity log for M6 on right).
5. **M5 Achievements & Certificates:** Structured verification table/list with real SHA-256 fingerprint, QR modal, and `/verify/[code]` action.
6. **M7 Security Notes / Blog:** Two-column reading list linking to full article pages (`/posts/[slug]`).
