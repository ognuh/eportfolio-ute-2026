# DESIGN.md - e-Portfolio 2026 (Pham Nguyen Hung / phamhung08.id.vn)

## Design Read
Swiss-Editorial Design-Engineer Monograph & Verifiable CV (`phamhung08.id.vn`), combining crisp editorial restraint (Linear, Vercel, Read.cv, Stripe Press, Rauno Freiberg) with academic cryptographic precision (`did:web`, SHA-256, Ed25519), structured sequentially `M1 -> M7` per UTE x VNNIC 2026 rubric.

## Identity & Character
- **Owner:** Phạm Nguyễn Hưng, MSSV `26115053126321`, Lớp `26T3`, Khoa Công nghệ số, Trường ĐH Sư phạm Kỹ thuật, ĐH Đà Nẵng.
- **Track:** Bảng A (Tự phát triển Full-stack), định hướng Phát triển An toàn thông tin.
- **Unified Grid Width:** `max-w-[1240px]` across `SiteHeader`, `SiteFooter`, Dashboard (`272px–300px` sticky identity/scrollspy rail + main monograph stream), `/verify`, `/blueprint`, `/admin`, `/verifier`, `/login`; `/cv` uses `max-w-[900px]` studio bar + A4 `#FFFFFF` paper sheet; `/posts/[slug]` uses `max-w-3xl` editorial reading measure (`max-w-[66ch]`).

## Color Palette (WCAG AA Verified, Light & Dark)
### Light Mode (Crisp Editorial Paper + Carbon Ink + Institutional Cobalt)
- Canvas (`--bg-canvas`): `#FCFCFB`
- Surface (`--bg-surface`): `#F4F5F7`
- Subtle (`--bg-subtle`): `#EAECEF`
- Seal Tint (`--bg-seal`): `#EDF4FC`
- Primary Ink (`--ink-primary`): `#0E1116`
- Secondary Ink (`--ink-secondary`): `#333B48`
- Muted Ink (`--ink-muted`): `#555F6E`
- Cobalt Accent (`--accent-seal`): `#0F4C81` (hover `#0B3A63`)
- Hairline Divider (`--border-hairline`): `#E4E7EC`
- Control Border (`--border-control`): `#737C8A`

### Dark Mode (Matte Studio Obsidian + Crisp Silver + Luminous Cobalt)
- Canvas (`--bg-canvas`): `#0E0E10`
- Surface (`--bg-surface`): `#16161A`
- Subtle (`--bg-subtle`): `#222228`
- Seal Tint (`--bg-seal`): `#15223B`
- Primary Ink (`--ink-primary`): `#F4F4F6`
- Secondary Ink (`--ink-secondary`): `#C9CED6`
- Muted Ink (`--ink-muted`): `#8E95A2`
- Cobalt Accent (`--accent-seal`): `#60A5FA` (hover `#93C5FD`)
- Hairline Divider (`--border-hairline`): `#25252C`
- Control Border (`--border-control`): `#6B7280`

## Typography & Tactile Motion
- **Unified Sans (`--font-sans`):** `Be Vietnam Pro` (`clamp(2.2rem, 3.8vw, 3.15rem)` hero display, `1.3rem–1.6rem` section headings, `15px` body with `line-height: 1.65`, plus `.label-eyebrow` uppercase tracked labels for all Vietnamese eyebrows/subheadings).
- **Tabular & Cryptographic Mono (`--font-mono`):** `JetBrains Mono` (`subsets: ["latin"]`, `font-variant-numeric: tabular-nums`, ligatures disabled) strictly reserved for ASCII identifiers, dates, M-codes, `x/8` competency levels, `did:web`, `UTE-*` verification codes, SHA-256 digests, routes, and database table names; Vietnamese labels and tags render exclusively in `Be Vietnam Pro`.
- **Tactile Motion & Performance:** GPU compositor-only (`opacity`, `transform`) with `--ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1)` (`140ms–360ms`), staggered M1 hero entrance (`stagger-1..5`), native CSS scroll reading progress (`animation-timeline: scroll()`), `view()` timeline section reveals for M2–M7, native View Transitions (`@view-transition { navigation: auto }`), `IntersectionObserver` Scrollspy with sliding vertical indicator (`01 / 07` counter) and mobile auto-centering, M3 segmented bar step reveals (`bar-step-enter`), M4 dual-view gallery cross-fade (`media-fade-enter`) + accessible Lightbox modal, `toast-enter` feedback, `cv-sheet-enter` template transitions in `/cv`, `template.tsx` route transitions + `loading.tsx` skeleton, and FOUC-free theme initialization + controlled `220ms` theme transition, strictly scoped under `prefers-reduced-motion: no-preference` and cleanly disabled in `@media print`.
- **Visual Diagrams (`ProjectArchitectureVisual`):** Inline vector SVG/HTML flow schematics in M4 adapting automatically to Light/Dark CSS tokens with zero external assets or CSP violations.

## Modular Stylesheets & Interactive Workbench Components
- **CSS Layers (`src/styles/`):** `tokens.css` (Light/Dark WCAG AA tokens, `--spotlight-glow`, multi-layer soft elevation shadows, selection/caret theming, `text-wrap: balance`), `components.css` (soft `16px` rounded-2xl panels & cards, `.spotlight-card` GPU pointer-following radial sheen, `10px` tactile buttons & inputs), `motion.css` (View Transitions, compositor animations, reduced-motion guard), and `print.css` (A4 layout isolation with `cv-avoid-break` and spotlight suppression), imported cleanly via `src/app/globals.css`.
- **Interactive Spotlight & Ambient Polish (`SpotlightCard`, `TeddyLoginMascot`):** Lightweight pointer-tracking radial highlight on Hero `M1`, Projects `M4`, and Engineering Notes `M7` cards (`prefers-reduced-motion: reduce` safe), paired with a subtle top cobalt ambient wash and a centered modern `/login` card featuring an interactive Rive mascot (`public/rive/teddy-login.riv` + self-hosted `rive.wasm`).
- **Cryptographic Trust Chain Ribbon (`TrustChainRibbon`):** 4-node inline expandable strip below the M1 hero (`01 eKYC .id.vn` -> `02 TLS 1.3 HTTPS` -> `03 W3C did:web` -> `04 Ed25519`) linking directly to `/.well-known/did.json`, `/api/health`, `/blueprint`, and `/verify/UTE-PRJ-2026-01`.
- **Interactive M3 Evidence Traceability (`CompetencyMatrixM3`):** Custom pure-SVG interactive 6-domain Radar (`CompetencyRadarChart`, zero external chart dependency, clickable vertices) paired with a deterministic competency-to-evidence ledger linking each Circular `02/2025/TT-BGDĐT` domain (including explicit Soft Skills & Foreign Language) to its supporting M4 projects, M5 certificates, M6 activities, and Ed25519 verification links.
- **M4 Architecture & Dual-Mode Specimen (`ProjectArchitectureVisual`, `DualModeSpecimenPreview`):** Flagship project switches between a clean 3-step cryptographic verification flow and an interactive Light/Dark theme preview card that toggles the live site theme on click.
- **Zero-Trust Browser Verification (`TamperSandbox`, `OfflineJsonLdVerifier`, `LiveSystemSelfCheck`):** Client-side Web Crypto API SHA-256 + Ed25519 verifiers on `/verify` and `/verify/[code]` supporting live 1-character tamper simulation, drag-and-drop offline `.jsonld` proof/passport verification against `/.well-known/did.json`, real-time `/api/health` latency + JWK thumbprint telemetry, and a sanitized 1-line Node.js CLI check.
- **A4 CV Print Studio (`/cv`):** Three print-hardened templates (`Swiss`, `ATS`, `Architectural` with `print:grid-cols-12`) offering clickable PDF hyperlinks, 1-page compact fit vs. detailed toggle, portrait toggle, Core Tech Stack & Soft Skills summaries, W3C `.jsonld` passport export, and shareable `.id.vn` Digital Identity Card `.svg` and 2x Retina `.png` (`1920x1080`) exports.

