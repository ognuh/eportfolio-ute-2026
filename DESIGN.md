# DESIGN.md - e-Portfolio 2026 (Pham Nguyen Hung / phamhung08.id.vn)

## Design Read
Swiss-Editorial Design-Engineer Monograph & Verifiable CV (`phamhung08.id.vn`), combining crisp editorial restraint (Linear, Vercel, Read.cv, Stripe Press, Rauno Freiberg) with academic cryptographic precision (`did:web`, SHA-256, Ed25519), structured sequentially `M1 -> M7` per UTE x VNNIC 2026 rubric.

## Identity & Character
- **Owner:** Phạm Nguyễn Hưng, MSSV `26115053126321`, Lớp `26T3`, Khoa Công nghệ số, Trường ĐH Sư phạm Kỹ thuật, ĐH Đà Nẵng.
- **Track:** Bảng A (Tự phát triển Full-stack), định hướng Phát triển An toàn thông tin.
- **Unified Grid Width:** `max-w-[1240px]` across `SiteHeader`, `SiteFooter`, Dashboard (single-column editorial monograph stream anchored by a bottom `FloatingGlassDock` with sliding active capsule and mobile `⌘K` trigger), `/verify`, `/blueprint`, `/admin`, `/verifier`, `/login`; `/cv` uses `max-w-[900px]` studio bar + A4 `#FFFFFF` paper sheet; `/posts/[slug]` uses `max-w-3xl` editorial reading measure (`max-w-[66ch]`).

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
- **Interactive Spotlight, Magnetic CTAs & Ambient Polish (`SpotlightCard`, `MagneticAction`, `TeddyLoginMascot`):** Lightweight pointer-tracking radial highlight on Hero `M1`, Projects `M4`, and Engineering Notes `M7` cards (`prefers-reduced-motion: reduce` safe), stationary-outer/rAF-inner jitter-free `MagneticAction` buttons, subtle top cobalt ambient wash, and a centered modern `/login` card featuring an interactive Rive mascot (`public/rive/teddy-login.riv` + self-hosted `rive.wasm`).
- **3D Flip Identity Pass & Live Avalanche Matrix (`IdentityPass3D`):** Spring-tilt holographic `.id.vn` card flipping 180 deg to reveal the W3C `did:web` controller, 4-node interactive Trust Chain (`01 eKYC` -> `02 TLS 1.3` -> `03 did:web` -> `04 Ed25519`), and a live WebCrypto SHA-256 32-nibble Avalanche Bit Matrix toggling `VALID` <-> `TAMPER DETECTED` with real flipped-bit percentage readout.
- **Floating Glass Dock & Command Palette (`FloatingGlassDock`, `CommandPalette`):** Viewport-anchored bottom dock portaled to `document.body` featuring a sliding active capsule (`M1`-`M7`), gentle transform-invariant hover magnification, quick `⌘K` button (mobile + desktop), and live commands to flip the 3D pass, toggle SHA-256 tamper test, switch Light/Dark, or toggle VI/EN.
- **Interactive M3 Evidence Traceability Linked to M4 (`CompetencyMatrixM3`, `ProjectsShowcaseM4`):** Pure-SVG 6-domain Radar (`CompetencyRadarChart`, clickable vertices) paired with a traceability ledger featuring a direct `"Soi dự án miền này ->"` link that smoothly scrolls to `M4`, slides the domain filter pill, and pulses the target project ring.
- **M4 Architecture & X-Ray Drag Split-Slider (`ProjectArchitectureVisual`, `DualModeSpecimenPreview`):** Decluttered `M4` cards with sliding domain filter pills and concise `Outcome / Problem / Build` tabs (`Outcome` open by default). Flagship `#01` switches between a 3-step cryptographic schematic and a Pointer-Capture X-Ray drag split-slider comparing Public Light UI against the underlying Dark W3C JSON-LD Proof layer.
- **Zero-Trust Browser Verification (`TamperSandbox`, `OfflineJsonLdVerifier`, `LiveSystemSelfCheck`):** Client-side Web Crypto API SHA-256 + Ed25519 verifiers on `/verify` and `/verify/[code]` supporting live 1-character tamper simulation, drag-and-drop offline `.jsonld` proof/passport verification against `/.well-known/did.json`, real-time `/api/health` latency + JWK thumbprint telemetry, and a sanitized 1-line Node.js CLI check.
- **A4 CV Print Studio (`/cv`):** Three print-hardened templates (`Swiss`, `ATS`, `Architectural` with `print:grid-cols-12`) offering clickable PDF hyperlinks, 1-page compact fit vs. detailed toggle, portrait toggle, Core Tech Stack & Soft Skills summaries, W3C `.jsonld` passport export, and shareable `.id.vn` Digital Identity Card `.svg` and 2x Retina `.png` (`1920x1080`) exports.

