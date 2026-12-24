# ThatTerm — Issue #1 Comic Portfolio

## Source of Truth
- **Spec:** `docs/superpowers/specs/2026-12-15-issue-1-comic-site-design.md` (see **§3.8 Hybrid Revision (2026-12-24)** for the active 3D Cover → Floating Splash Void / Pop-Up Stage architecture).
- **Voice & Profile:** `@~/.claude/projects/-Users-prathiba-Documents/memory/user-profile.md` and `@~/.claude/projects/-Users-prathiba-Documents/memory/voice-and-tone.md`.
- **Content:** Single typed file `content/issue.ts`. Never hard-code copy in components.

## Non-Negotiables
- **Palette:** `--sky #1B3C9E`, `--mask #E0261B`, `--voltage #F7C531`, `--paper #FFF4DC`, `--jacket #A7ADB3`, `--ink #000000`. Never `--mask` text on `--sky`. Theme C (Xerox Zine) switchable live.
- **Fonts:** Dela Gothic One (display), Shantell Sans (lettering/body), Hack (terminal only).
- **Privacy / Scope:** `bedriddenRiot.featured = false`. Do not expose confidential employer/lab project details. Keep `Spider-Punk art © Marvel, a tribute` in colophon/`sumfetch`.
- **BasePath:** Every runtime asset URL goes through `src/lib/basePath.ts` (`/ThatTerm` on GitHub Pages).
- **Print Edition:** No-WebGL, `prefers-reduced-motion`, or `Save-Data` renders the full DOM fallback without loading the Three.js chunk.
- **Deploy:** Never push to `main` without Vihaan's explicit approval on the local server.

## Verification
- `npm run build` (static export to `out/`)
- `npm test` (Vitest)
