# Changelog

All notable changes to this site. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/). Dates are YYYY-MM-DD.

## [Unreleased]: 2.0.0 "Issue #1"

The site becomes a single comic book issue about Vihaan, built in three.js. Spec: `docs/superpowers/specs/2026-12-15-issue-1-comic-site-design.md`. Tasks: `docs/superpowers/plans/2026-12-15-issue-1-comic-site.md`.

### Added
- A scrolling comic issue with six pages: Cover, Origin, Powers, Current Arc, Back Issues, and a Letters Page (contact).
- A theme switch between Spider-Punk and Xerox Zine, remembered between visits.
- A 2.5D Spider-Punk hero built from layered art with pointer parallax, a depth map and flickering lightning (a credited tribute; the art is © Marvel).
- Comic rendering: ink-outline, halftone, print-grain and speed-line post-processing effects.
- A Kirby krackle particle system, with page-turn transitions in the gutters.
- New content: interests (mind, myth & story, making, riding), "now", current projects, and an archive of past projects.
- A page counter, a contents menu, `[` / `]` page keys, and hash deep links (`#origin`, `#powers`, `#current`, `#back-issues`, `#letters`).
- The terminal drawer: press `~` to open ThatTerm, reskinned with a colour ASCII Spider-Punk; new commands `interests`, `now`, `archive`, `goto <id>`, `linkedin`, `theme`. `projects` now lists the current projects instead of every GitHub repo.
- The "print edition": a no-WebGL / reduced-motion / save-data version with the same content.
- Automatic quality tiers and an FPS watchdog.
- A 404 page ("Lost in the gutter"), an Open Graph card, a new favicon from a personal sigil, and JSON-LD.
- Tests: Vitest, Playwright (with axe accessibility checks) and Lighthouse CI budgets. The deploy only runs after the tests pass.
- `AGENTS.md` and an asset pipeline (`tools/assets`, `tools/ascii`).

- Print and 3D editions can be switched from the index. Devices that can't run 3D, or asked for less motion or data, aren't offered it.
- Object panels have a Previous button, left and right arrow keys, and a "New find!" stamp.
- A loading note while the stage is on its way, and one in the terminal while it waits for GitHub (it gives up after 8 seconds).

### Changed
- Faster loading: fonts are self-hosted subsets (`app/fonts`), art is re-encoded, and the stage loads after the cover. Phones skip the full-screen print pass.
- A 3D visit no longer builds the print edition first, and a saved Zine theme no longer flashes Punk.
- Dragging the cover no longer opens the issue, the index closes when you leave it, and header buttons take 44px taps.
- Next 12 → Next 16 (App Router, static export); React 18 → 19; Node 16/20 → 24 in local development and CI.
- Design: Nord colours → two switchable themes, Spider-Punk (sky blue, mask red, voltage yellow, paper, ink) and Xerox Zine (copy paper, toner, fluoro pink, safety yellow); a ransom-note masthead, Dela Gothic One titles and Shantell Sans text, with Hack kept for the terminal; fine Ben-Day halftone, boiling ink lines, misregistered print and tilted panels with hard shadows.
- The terminal prompt is now `visitor@SpiderPunk:$`; the terminal moves from the main screen into a drawer.
- All copy moves into one typed content file (`content/issue.ts`) shared by the pages and the terminal.
- The README is rewritten for the current interests and projects.
- Package manager: Yarn 1 → npm. The GitHub Pages workflow builds with `output: 'export'` instead of `next export`.

### Removed
- Terminal commands `google`, `reddit`, `weather`.
- The `donate_urls` in `config.json` (they were the original template author's PayPal and Patreon links).
- The 20 legacy favicon and app-icon PNGs (replaced by one set made from the sigil).
- The Next 12 `src/pages` app. It's preserved at tag `v1-terminal`.

## [1.3.0]: 2025-12-04
### Changed
- Résumé updated (also 2025-11-09).

## [1.2.0]: 2025-02-22
### Changed
- Résumé and bookshelf updated.

## [1.1.0]: 2025-02-14
### Changed
- Colour scheme updated to Nord; résumé and README refreshed.

## [1.0.0]: 2024-10-26
### Added
- First version of ThatTerm: a personal fork of LiveTerm with a custom `sumfetch` character sheet, `bookshelf` (from `bookshelf.md`), the résumé PDF, the GitHub README via `readme`, and easter eggs (`sudo`, `whoami`, `ls`, `cd`, `nvim`).
- GitHub Pages deployment workflow.

### Removed
- Upstream commands that weren't needed (including `repo`); Docker files.

## [0.1.0]: 2022-05-12 (upstream)
- LiveTerm by Vincent Wu (cveinnt): a terminal-style website template in Next.js. MIT licensed.
