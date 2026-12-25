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

### Dark Mode (Default Spatial Stage: Infinite Black `#000000` + Silver + Electric Lime `#D7FF00`)
- Canvas (`--bg-canvas`): `#000000` (`body` stays `transparent` so fixed `z-0` WebGL2 stage renders visibly on iOS/WebKit)
- Surface (`--bg-surface`): `rgba(255, 255, 255, 0.035)`
- Subtle (`--bg-subtle`): `rgba(255, 255, 255, 0.075)`
- Seal Tint (`--bg-seal`): `rgba(215, 255, 0, 0.11)`
- Primary Ink (`--ink-primary`): `#FFFFFF` (`21:1`)
- Secondary Ink (`--ink-secondary`): `#C4C4CA` (`11.9:1`)
- Muted Ink (`--ink-muted`): `#8E8E98` (`6.3:1`, WCAG AA verified)
- Accent Seal (`--accent-seal`): `#D7FF00` (hover `#E5FF54`, foreground `#000000` at `17.9:1`)
- Hairline Divider (`--border-hairline`): `rgba(255, 255, 255, 0.13)`
- Control Border (`--border-control`): `rgba(255, 255, 255, 0.36)`
- Persistence key: `ep-stage-theme` (defaults unconditionally to `dark`, bypassing stale `ep-theme` caches)

## Typography & Tactile Motion
- **Unified Sans (`--font-sans`):** `Be Vietnam Pro` (`300..700`, sculptural light `300` display `clamp(2.45rem, 6.2vw, 5.2rem)` hero, `clamp(1.6rem, 3vw, 2.5rem)` section headings, `15px` body with `line-height: 1.65`, plus `.label-eyebrow` uppercase tracked labels).
- **Tabular & Cryptographic Mono (`--font-mono`):** `JetBrains Mono` (`subsets: ["latin"]`, `font-variant-numeric: tabular-nums`, ligatures disabled) strictly reserved for ASCII identifiers, dates, M-codes, `x/8` competency levels, `did:web`, `UTE-*` verification codes, SHA-256 digests, routes, and database table names; Vietnamese labels and tags render exclusively in `Be Vietnam Pro`.
- **Tactile Motion & Performance:** GPU compositor-only (`opacity`, `transform`) with `--ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1)`, staggered `100svh` M1 hero reveal, native CSS scroll reading progress (`animation-timeline: scroll()`), `view()` timeline section reveals for M2–M7, native View Transitions (`@view-transition { navigation: auto }`), Shared-Element `view-transition-name` links from M7 notes to `/posts/[slug]`, `IntersectionObserver` Scrollspy synced to `[data-current-section]` and WebGL2 morph targets, strictly scoped under `prefers-reduced-motion: no-preference` and cleanly disabled in `@media print`.
- **Visual Diagrams (`ProjectArchitectureVisual`):** Inline vector SVG/HTML flow schematics in M4 adapting automatically to Light/Dark CSS tokens with zero external assets or CSP violations, plus an interactive **2.5D Exploded Isometric Stack** toggle on the flagship 3-step pipeline.

## Modular Stylesheets & Interactive Workbench Components
- **CSS Layers (`src/styles/`):** `tokens.css` (Light/Dark WCAG AA tokens, pure `#000000` / `#D7FF00` spatial palette, transparent `body` stacking), `components.css` (pill `9999px` buttons, `.alche-pill-btn` / `.alche-pill-btn-accent` outline `SlotButton`s, de-boxed translucent dark panels, `.sound-bars` audio gate, `.pass-z-1/2/3` parallax planes, `.arch-exploded-stage` 2.5D layers, `.scan-beam` drop chamber), `motion.css` (View Transitions, compositor animations, reduced-motion guard), and `print.css` (A4 layout isolation with `cv-avoid-break`, WebGL2 canvas & transform suppression), imported cleanly via `src/app/globals.css`.
- **Spatial Stage WebGL2 & Inspector HUD (`CryptographicStageWebGL`, `SpatialInspectorHud`):** Zero-dependency native WebGL2 GLSL SDF raymarched liquid-chrome twisted Mobius emblem at `z-0` with studio softbox reflections, `#D7FF00` electric lime Fresnel dispersion (Dark) / graphite-chrome (Light), passive touch-drag orbit, Quaternion presets, and live **SHA-256 Avalanche Entropy** crimson fracture veins. Floating `STAGE LAB` pill is desktop-only (`lg:inline-flex`), accessible on mobile via Menu / `Ctrl+K`.
- **Navigation Chrome (`SiteHeader`, `FloatingGlassDock`, `SiteFooter`):** Transparent borderless gradient header with circular `40x40px` Sound Gate + non-blocking session audio prompt pill, desktop-only left-edge vertical scroll indicator rail (`M1-M7` + `Ctrl+K`, zero mobile bottom collision), and transparent footer with low-opacity sculptural domain watermark.
- **100svh Open KV Stage & Sub-Fold Dossier (`HeroIdentityM1`):** Full-viewport `100svh` hero floating light-weight split-word display typography, 1-line pitch, 2 transparent pill outline `SlotButton`s, and bottom inline borderless `LENS` / `SCROLL TO EXPLORE` HUD line; `#m1-pass-stage` immediately below houses academic metadata and the interactive 4-plane **`IdentityPass3D`** with touch flick-to-flip and live WebCrypto SHA-256 Avalanche matrix.
- **Real-Time Physics & Tactile Audio (`src/lib/physics.ts`, `src/lib/tactile-audio.ts`):** Semi-implicit Euler spring-damper solver (`passTilt`, `magneticSlot`, `xrayDetent`, `sealPress`), magnetic midpoint detent at `50%` on the X-Ray slider, Quaternion math/slerp, and zero-asset Web Audio API synthesizer + Web Haptics gated behind the Sound Gate toggle (default OFF).
- **Real-Time Adaptive Intent Engine (`src/features/personalization/`):** Zero-cookie client-side engine inferring `JUDGE` / `RECRUITER` / `ENGINEER` lens from `?lens=`, referrer, and in-session actions, dynamically adapting M1 `SlotButton` CTAs, `CommandPalette` priority order, and `/cv` template defaults.
- **Zero-Trust Tactile Workbenches (`/verify`, `/verifier`, `/admin`, `/cv`):** Magnetic elastic `.jsonld` drop chamber with scanning beam (`OfflineJsonLdVerifier`), live entropy-linked `TamperSandbox`, 600ms press-and-hold **`HoldToSealButton`** for Ed25519 signing in `/verifier`, sequential pulse wave verification in `AuditChainTab`, and print-hardened A4 CV Studio (`/cv`) keeping `#FFFFFF` paper sheets intact.


