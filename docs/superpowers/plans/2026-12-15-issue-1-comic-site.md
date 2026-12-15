# Issue #1 comic site: Implementation plan and task list

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Antigravity agents: read `AGENTS.md` first, take only the work packages assigned to you, and work on the named branch.

**Goal:** Replace the Next 12 terminal site with the three.js comic issue described in the spec, without losing any content or the terminal.

**Architecture:** The DOM-first static export is the "print edition", built first and complete on its own. A lazily loaded R3F canvas then layers 3D scenes and comic post-processing behind it, driven by a scroll store. The terminal is a self-contained drawer feature.

**Tech Stack:** Next 16 (App Router, `output: 'export'`), React 19, three 0.187 + R3F 9 + drei 10 + postprocessing 6, Lenis, Zustand 5, GSAP 3.15, Tailwind 4, TypeScript 5, Vitest, Playwright + axe, Lighthouse CI, Node 24.

**Spec:** `docs/superpowers/specs/2026-12-15-issue-1-comic-site-design.md` (section numbers below refer to it).

## Global Constraints
- Palette `--sky #1B3C9E`, `--mask #E0261B`, `--voltage #F7C531`, `--paper #FFF4DC`, `--jacket #A7ADB3`, `--ink #000000`; never `--mask` text on `--sky`.
- Fonts: Dela Gothic One (display), Shantell Sans (lettering and body), Hack (terminal only). Self-hosted woff2.
- Every runtime asset URL goes through `src/lib/basePath.ts` (GitHub Pages basePath `/ThatTerm`).
- All copy comes from `content/issue.ts`; no hard-coded copy in components.
- Reduced motion, no WebGL2 and Save-Data mean the print edition: no canvas chunk requested.
- Budgets from spec §12. Accessibility per spec §13.
- No gender/identity statements; `bedriddenRiot.featured = false`; no `idea` story.
- Credit line "Spider-Punk art © Marvel, a tribute" on the Letters page and in `sumfetch`.
- **Nothing is pushed to `main` until Vihaan has approved it on the local server.**
- Dev runtime: Node 24 (portable copy in the scratchpad if none is installed); `npm`.

## Review Focus
1. **The canvas fails mid-session** (WebGL context lost, e.g. on iOS background tab): the page must stay readable and fall back to the print edition, not go blank. *Test: T4.5.*
2. **Asset URLs under the basePath:** textures load at `/ThatTerm/assets/...` in the static export served from a subpath. *Test: T1.4 (Playwright against `out/` served at `/ThatTerm`).*
3. **The `~` key while typing in the terminal input or another field** must type the character, not close or reopen the drawer. *Test: T6.3.*
4. **Small phones (360px wide) and landscape phones:** no horizontal page overflow; the panel grid stacks. *Test: T2.6.*
5. **Fast scroll or hash jump straight to `#letters`:** the camera and the page counter must land on the right page without first playing every transition in between. *Test: T4.4.*

---

## Phase 0: Decisions and housekeeping

### T0.1 Vihaan answers the spec's open questions (§16)
**Owner:** Vihaan. **Blocks:** T2.2 (copy), T1.5 (domain).
- [ ] Answer questions 1–8 in §16; Claude updates the spec and `content/issue.ts`.

### T0.2 Branch and baseline
**Owner:** Claude.
- [ ] Tag the current `main` as `v1-terminal`; create the branch `issue-1`. Add a "Superseded" header to the old spec and plan.
- [ ] Add `AGENTS.md` (pointers to the spec, the plan, ownership rules, commands to run).
- [ ] Done when: `git tag` lists `v1-terminal` and `AGENTS.md` is committed on `issue-1`.

## Phase 1: Foundation (Claude)

### T1.1 Scaffold Next 16 in place
**Files:** remove `src/pages`, `src/components`, `tailwind.config.js`, `postcss.config.js`, `.eslintrc.js`, `yarn.lock`, the legacy icons; create `app/`, `content/`, `src/`, `package-lock.json`.
- [ ] Next 16 + React 19 + TS 5 + Tailwind 4 + ESLint 9 flat config; `output: 'export'`, `images.unoptimized`, `trailingSlash: true`.
- [ ] Done when: `npm run build` writes `out/index.html` and `npm run dev` serves a blank page with fonts loaded.

### T1.2 Design tokens and fonts
**Files:** `app/globals.css`, `app/layout.tsx`, `public/assets/fonts/*`.
- [ ] The §4 tokens as CSS variables in `@theme`; fluid type `clamp()`s; the focus ring; `@font-face` for the three families; preload the two display weights.
- [ ] Done when: a token test page in dev shows every colour and type size (removed after review).

### T1.3 Content model
**Files:** `content/issue.ts`, `content/schema.ts`, `content/issue.test.ts`.
**Produces:** `export const issue: Issue` with types `Page`, `InterestGroup {id:'mind'|'myth'|'making'|'riding'; title; items: string[]; caption; art: AssetRef}`, `Project {id; title; oneLiner; tags: string[]; href?: string; private?: boolean; featured: boolean; cover: AssetRef; lead?: boolean}`, `BackIssue {title; year; oneLiner; href?}`, `Now {learning; reading; building}`, `Contact {email; github; linkedin; resumeUrl}`.
- [ ] Test: every `Project` has `href` or `private: true`; exactly one `lead`; `bedridden-riot` has `featured: false`; every `AssetRef` has non-empty `alt`.
- [ ] Fill it with the §10 drafts.

### T1.4 basePath helper and CI
**Files:** `src/lib/basePath.ts` (+ test), `.github/workflows/nextjs.yml`, `playwright.config.ts`, `vitest.config.ts`, `lighthouserc.json`.
**Produces:** `asset(path: string): string` returns `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/assets/${path}`.
- [ ] Workflow: Node 24, `npm ci`, `npm test`, `npx playwright test`, then build; drop `next export`; the deploy job needs the tests to pass.
- [ ] Playwright serves `out/` under `/ThatTerm` (with `serve` and a rewrite) and asserts that a font and an image return 200.
- [ ] Done when: CI passes on the `issue-1` branch (the deploy job only runs on `main`).

## Phase 2: Print edition: DOM pages (Antigravity candidate; Claude reviews)
**Branch:** `issue-1/dom`. **Owns:** `src/pages/*`, `src/ui/*`, `app/page.tsx`, `app/not-found.tsx`. **Consumes:** T1.2 tokens, T1.3 `issue`.

### T2.1 UI kit
- [ ] `Panel` (skew prop −1..1.5°, border, hard shadow), `Caption`, `Balloon` (tail direction prop), `Sticker`, `Sfx` (aria-hidden), `Button`, `PageCounter`, `ContentsMenu`. Each has a Playwright component screenshot.

### T2.2 Six pages + 404
- [ ] Cover, Origin, Powers, CurrentArc, BackIssues, Letters, not-found, laid out per the §5 wireframes, using static composite images (A01c, A07, A08) and a CSS halftone. Use `<section id>` with ids `cover origin powers current back-issues letters`.

### T2.3 Global chrome and keys
- [ ] Top bar, skip link, contents menu, `[`/`]` keys, hash sync via IntersectionObserver plus `history.replaceState`.

### T2.4 Meta
- [ ] The §14 metadata, JSON-LD `Person`, sitemap, OG image route (or static A11).

### T2.5 Accessibility and mobile tests
- [ ] Playwright: axe has zero violations on every section; tab order reaches every link; reduced motion is emulated.
- [ ] **T2.6 (Review Focus 4):** at 360×740 and 844×390, `document.documentElement.scrollWidth <= innerWidth`.
- [ ] Done when: the print edition is complete and Lighthouse mobile scores meet §12. **Checkpoint: Vihaan reviews the print edition on the local server.**

## Phase 3: Assets (Nano Banana + Vihaan; Claude optimises). This runs in parallel with Phases 1–2.

### T3.1 Generate
**Owner:** Vihaan with Nano Banana, using the §11.1 style anchor and the §11.2 prompts.
- [ ] A01 (L0–L3), A02, A06 (concepts), A07a–d, A08a–e, A09a–b → `assets-raw/`, 3–4 options each.
- [ ] Vihaan picks one per ID (renames it to `*_final.png`).

### T3.2 Fallbacks Claude produces anyway
- [ ] A01 colour-split layers (from the existing palette-classification script) in case Nano Banana's edit-mode isolation is messy; A03 eye mask; A06 vectorised to SVG; A10 typographic back-issue covers; A12 favicons; A11 OG card.

### T3.3 Optimise pipeline
**Files:** `tools/assets/optimize.mjs`.
- [ ] `npm run assets` turns `assets-raw/*_final.png` into AVIF and WebP (print edition) plus KTX2 (3D) in `public/assets/`, with the sizes from §11.2; it fails when the texture total exceeds the §12 budget.

## Phase 4: 3D core (Claude)
**Branch:** `issue-1/three`. **Owns:** `src/three/*`, `src/state/*`.

### T4.1 Stage and tiers
**Produces:** `useTier(): 'high'|'mid'|'low'|'print'` (`src/state/tier.ts`); `<Stage/>`, dynamically imported only when the tier is not `print`.
- [ ] Vitest: tier selection for the mocked combinations (no WebGL2 → print; reduced motion → print; `?print` → print; mobile → low).
- [ ] Playwright: on the print tier there are no requests for the three chunk.

### T4.2 Scroll store and Lenis
**Produces:** `useScroll` Zustand store `{progress: number; velocity: number; page: PageId; pageProgress: number; ranges: Record<PageId,[number,number]>}`.
- [ ] Lenis disabled under reduced motion; ranges registered from the T2.3 IntersectionObserver.

### T4.3 Camera rig
**Files:** `src/three/rig/keyframes.ts`, `CameraRig.tsx`.
- [ ] Vitest: `sampleRig(pageId, t)` interpolates position, target and FOV continuously across page boundaries (no jumps > ε at t = 0/1).

### T4.4 Hash jumps (Review Focus 5)
- [ ] When the jump distance is more than one page, the rig snaps (no damping) to the target keyframe and gutter transitions are skipped. Playwright: load `/#letters` and the page counter reads `PG 5 / 5` within 500ms.

### T4.5 Context loss (Review Focus 1)
- [ ] On the `webglcontextlost` event, unmount the Stage and set the tier to `print`. Playwright: force `WEBGL_lose_context`, and the DOM stays visible and the print images load.

### T4.6 Comic post-processing
**Files:** `src/three/effects/{Ink,Halftone,PrintFeel,SpeedLines}.ts` + `.glsl`.
- [ ] Implement §8.2. `leva` controls only in dev. Screenshot test of a fixed test scene per effect (Playwright with a fixed seed and the time frozen).

### T4.7 FPS watchdog
- [ ] §8.7: drop one tier when the average stays below 45 fps for 3s; never step back up within a session.

## Phase 5: Scenes (Claude; T5.3 and T5.4 are Antigravity candidates once T4 is merged)

### T5.1 Kirby krackle
- [ ] Implement §8.3 (instanced SDF circles, clusters along curves, power-law sizes, pointer repel, no burst API), with tier counts 2,500/1,200/400/static.

### T5.2 Hero
- [ ] §8.1 layers, depth displacement, lightning shader, eye blink, and the load sequence (pencil → ink → flats → halftone over about 1.6s, once per session, skipped under reduced motion).
- [ ] **Checkpoint: Vihaan reviews the hero on the local server.**

### T5.3 Origin sigil, Powers planes, Letters sky
- [ ] §8.6 MUST rows. The Powers pop is driven by the DOM `:hover`/`:focus-within` state through the store.

### T5.4 Current Arc sheet and Back Issues long box (SHOULD)
- [ ] §8.6 SHOULD rows; the low tier uses the CSS versions.

### T5.5 Gutter transitions
- [ ] §8.5 (revised): no burst, no wipe. The ink boils harder while the camera moves; speed lines come only from the store's `velocity`; scrubbable. Playwright: scrolling through all pages at normal speed draws no speed-line overlay.

## Phase 6: Terminal drawer (Antigravity candidate; Claude ports the engine)
**Branch:** `issue-1/terminal`. **Owns:** `src/features/terminal/*`, `tools/ascii/*`.

### T6.1 Engine port
**Produces:** `run(input: string, ctx: {goto(id: PageId): void; open(url: string): void}): Promise<string>`.
- [ ] Vitest: one test per command in spec §7 (kept, new, removed → "command not found"); `goto powers` calls `ctx.goto('powers')`; `projects --all` calls the GitHub API (mocked).

### T6.2 ASCII generator
- [ ] Move the prototype script to `tools/ascii/make_ascii.py` (+ `spiderpunk.png`) → writes `art.ts`; strengthen the yellow lightning (a cell is yellow when ≥ 15% of its pixels are yellow).

### T6.3 Drawer UI (Review Focus 3)
- [ ] §7 dialog, focus trap, `Esc`. Playwright: with focus in the terminal input, typing `~` inserts `~` and the drawer stays open; with focus on the body, `~` toggles it.

## Phase 7: README, polish and launch

### T7.1 README
- [ ] Rewrite `README.md` from `content/issue.ts` (intro, interests, current projects, skills, archive). `readme` in the terminal serves it after the push.

### T7.2 Full QA
- [ ] Lighthouse CI budgets pass; manual pass on Safari macOS/iOS, Chrome, Firefox and a mid-range Android; `CHANGELOG.md` dated.
- [ ] **Final checkpoint: Vihaan approves on the local server** (`npm run build && npx serve out`).

### T7.3 Ship
- [ ] Only after Vihaan's explicit yes: merge `issue-1` → `main` (the deploy runs), tag `v2.0.0`.

---

## Who does what
| Package | Suggested owner | Can run in parallel with |
|---|---|---|
| Phase 0 | Vihaan + Claude | — |
| Phase 1 Foundation | Claude | Phase 3 |
| Phase 2 DOM pages | Antigravity (Claude reviews) | Phases 3 and 4 |
| Phase 3 Assets | Vihaan + Nano Banana; Claude optimises | everything |
| Phase 4 3D core | Claude | Phase 2 |
| Phase 5 Scenes | Claude (5.3/5.4 can go to Antigravity) | Phase 6 |
| Phase 6 Terminal | Antigravity or Claude | Phase 5 |
| Phase 7 | Claude + Vihaan | — |

**Checkpoints where Vihaan reviews on the local server:** after T2.5 (print edition), after T5.2 (hero), and T7.2 (final).
