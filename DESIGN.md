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

### Dark Mode (Default Spatial Stage: Obsidian `#08090C` + Crisp Silver + Luminous Cobalt)
- Canvas (`--bg-canvas`): `#08090C`
- Surface (`--bg-surface`): `#111318`
- Subtle (`--bg-subtle`): `#1B1F27`
- Seal Tint (`--bg-seal`): `#112341`
- Primary Ink (`--ink-primary`): `#F4F6FA`
- Secondary Ink (`--ink-secondary`): `#CCD3DE`
- Muted Ink (`--ink-muted`): `#939CAD`
- Cobalt Accent (`--accent-seal`): `#60A5FA` (hover `#93C5FD`)
- Hairline Divider (`--border-hairline`): `rgba(255, 255, 255, 0.085)`
- Control Border (`--border-control`): `#6B7688`

## Typography & Tactile Motion
- **Unified Sans (`--font-sans`):** `Be Vietnam Pro` (`clamp(2.2rem, 3.8vw, 3.15rem)` hero display, `1.3rem–1.6rem` section headings, `15px` body with `line-height: 1.65`, plus `.label-eyebrow` uppercase tracked labels for all Vietnamese eyebrows/subheadings).
- **Tabular & Cryptographic Mono (`--font-mono`):** `JetBrains Mono` (`subsets: ["latin"]`, `font-variant-numeric: tabular-nums`, ligatures disabled) strictly reserved for ASCII identifiers, dates, M-codes, `x/8` competency levels, `did:web`, `UTE-*` verification codes, SHA-256 digests, routes, and database table names; Vietnamese labels and tags render exclusively in `Be Vietnam Pro`.
- **Tactile Motion & Performance:** GPU compositor-only (`opacity`, `transform`) with `--ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1)` (`140ms–360ms`), staggered M1 hero entrance (`stagger-1..5`), native CSS scroll reading progress (`animation-timeline: scroll()`), `view()` timeline section reveals for M2–M7, native View Transitions (`@view-transition { navigation: auto }`), Shared-Element `view-transition-name` links from M7 notes to `/posts/[slug]`, `IntersectionObserver` Scrollspy synced to `[data-current-section]` and WebGL2 morph targets, M3 segmented bar step reveals (`bar-step-enter`), M4 dual-view gallery cross-fade (`media-fade-enter`) + accessible Lightbox modal, `toast-enter` feedback, `cv-sheet-enter` template transitions in `/cv`, `template.tsx` route transitions + `loading.tsx` skeleton, and FOUC-free theme initialization defaulting to Dark Spatial Stage with controlled `240ms` theme transition, strictly scoped under `prefers-reduced-motion: no-preference` and cleanly disabled in `@media print`.
- **Visual Diagrams (`ProjectArchitectureVisual`):** Inline vector SVG/HTML flow schematics in M4 adapting automatically to Light/Dark CSS tokens with zero external assets or CSP violations, plus an interactive **2.5D Exploded Isometric Stack** toggle on the flagship 3-step pipeline.

## Modular Stylesheets & Interactive Workbench Components
- **CSS Layers (`src/styles/`):** `tokens.css` (Light/Dark WCAG AA tokens, `--spotlight-glow`, multi-layer soft elevation shadows, selection/caret theming, `text-wrap: balance`), `components.css` (soft `16px` rounded-2xl panels & cards, `.spotlight-card` GPU pointer-following radial sheen, `.slot-btn` dual-track hover transitions, `.sound-bars` audio gate, `.pass-z-1/2/3` parallax planes, `.arch-exploded-stage` 2.5D layers, `.scan-beam` drop chamber), `motion.css` (View Transitions, compositor animations, reduced-motion guard), and `print.css` (A4 layout isolation with `cv-avoid-break`, WebGL2 canvas & transform suppression), imported cleanly via `src/app/globals.css`.
- **Spatial Stage WebGL2 & Inspector HUD (`CryptographicStageWebGL`, `SpatialInspectorHud`):** Zero-dependency native WebGL2 GLSL SDF raymarched monolith (`~10 KB`, CSP-safe) responding to scroll velocity, `[data-current-section]`, Quaternion presets, Light/Dark theme polarity, and live **SHA-256 Avalanche Entropy** emitted from `IdentityPass3D`, `TamperSandbox`, and `OfflineJsonLdVerifier`.
- **Real-Time Physics & Tactile Audio (`src/lib/physics.ts`, `src/lib/tactile-audio.ts`):** Semi-implicit Euler spring-damper solver (`passTilt`, `magneticSlot`, `xrayDetent`, `sealPress`), Gaussian Dock proximity kernel, magnetic midpoint detent at `50%` on the X-Ray slider, Quaternion math/slerp, and zero-asset Web Audio API synthesizer + Web Haptics gated behind a 3-bar Sound Gate toggle in `SiteHeader` (default OFF).
- **Real-Time Adaptive Intent Engine (`src/features/personalization/`):** Zero-cookie client-side engine inferring `JUDGE` / `RECRUITER` / `ENGINEER` lens from `?lens=`, referrer, and in-session actions, dynamically adapting M1 `SlotButton` CTAs, `CommandPalette` priority order, and `/cv` template defaults, with transparent `AUTO / PIN` controls in `AdaptiveLensBar`.
- **3D Flip Identity Pass & Live Avalanche Matrix (`IdentityPass3D`):** Spring-tilt holographic `.id.vn` card with 4-plane `translateZ` parallax, touch drag/flick-to-flip (`|vx| > 650 px/s`), 180 deg flip to the W3C `did:web` controller, 4-node interactive Trust Chain, and live WebCrypto SHA-256 32-nibble Avalanche Bit Matrix driving the WebGL2 background stage.
- **Floating Glass Dock & Command Palette (`FloatingGlassDock`, `CommandPalette`):** Viewport-anchored bottom dock portaled to `document.body` featuring a sliding active capsule (`M1`-`M7`), Gaussian hover magnification, quick `⌘K` button, and depth-of-field backdrop push (`scale(0.986)`) when Command Palette opens.
- **Zero-Trust Tactile Workbenches (`/verify`, `/verifier`, `/admin`, `/cv`):** Magnetic elastic `.jsonld` drop chamber with scanning beam (`OfflineJsonLdVerifier`), live entropy-linked `TamperSandbox`, 600ms press-and-hold **`HoldToSealButton`** for Ed25519 signing in `/verifier`, sequential pulse wave verification in `AuditChainTab`, and print-hardened A4 CV Studio (`/cv`) with 3 templates (`Swiss`, `ATS`, `Architectural`), W3C `.jsonld` passport export, and `.svg`/2x `.png` identity card exports.


