> **Superseded (2026-12-15)** by `docs/superpowers/specs/2026-12-15-issue-1-comic-site-design.md`. The direction changed to a three.js comic-issue site; content decisions carry over.

# ThatTerm: Spider-Punk reskin and content refresh

## Intent
Vihaan has changed a lot (hobbies, interests, how they want to present themselves) and the portfolio no longer sounds like them. Goal: make it **sound and look like them again**, with a Spider-Punk palette and a DIY punk zine feel, as a tribute to an idol.

## Goals
- Spider-Punk look: comic blue background, mask red, scribble yellow, cream, jacket grey, black ink.
- Punk texture: halftone dots, a thick rough red frame, a zine-sticker feel.
- **Comic-book feel** (new hobby: comics, especially DC's Absolute line): Kirby dots (Kirby krackle energy clusters), heavy black inks, panel borders, caption boxes.
- New content reflecting current interests: writing, fashion and art, fashion design, mythology, fantasy, philosophy, phenomenology, consciousness, neuroscience, psychedelic research (reading), comics (DC Absolute line), motorbikes, learning piano and music theory.
- Current projects at the front, old ones kept in an archive.

## Non-goals and anti-goals
- Not a rewrite: it stays a terminal site (same Next.js app and commands model).
- No gender or identity statements on the site. The way they feel about dressing only informs the vibe (fashion and art up front).
- Not featured for now: Bedridden Riot / ME/CFS work (they're undecided; it's a one-line add later) and the `idea` founder story.
- It must not lose the playful easter eggs (`sudo`, `whoami`, `ls`, `cd`).

## Approaches considered (ASCII art)
1. **Freehand ASCII by Claude:** rejected, because it's unreliable for big images.
2. **Marketplace skill or website:** unnecessary.
3. **Generate with scripts (picked):** `pyfiglet` for the name banner; a Pillow script turns the Spider-Punk panel the user supplied into **colour** ASCII (each character takes the nearest palette colour, and the blue sky becomes halftone dots). The script is kept in the repo so the art can be regenerated.

## Design
- **Palette** (`config.json` dark and light; the light theme is a cream "paper" variant): bg `#1B3C9E`, fg `#FFF4DC`, red `#E0261B`, yellow `#F7C531`, grey `#A7ADB3`, ink `#0B0B10`.
- **Changing background (user asked):** the page background is a comic texture that "turns the page": three styles (blue halftone sky, black Kirby krackle energy, red speed lines). It flips to the next on every command run, and a `panel` command flips it manually. CSS only (radial or conic gradients), with a short fade, and no motion if the visitor prefers reduced motion. *Builder's call: changing on each command.*
- **Comic UI:** command output looks like caption boxes (cream box, black ink border, hard offset shadow); the banner tagline looks like a speech-bubble sticker.
- **Frame:** thick red border with a hard black offset shadow and a slight tilt; halftone dot overlay on the background via CSS radial gradient.
- **Prompt:** `visitor@SpiderPunk:$`, with the input caret in yellow.
- **Banner:** figlet name (`bloody` font by default, easy to swap), then a yellow zig-zag voltage line and a one-line tagline.
- **`sumfetch`:** colour ASCII Spider-Punk on the left, character sheet on the right (in the same RPG voice as before, rewritten), a small "Spider-Punk art © Marvel, a tribute" credit line.
- **New commands:** `interests` (grouped: mind / myth and story / making / riding), `now` (what they're currently learning and reading), `archive` (old projects). `projects` becomes a curated list of current work (PlayThat, EEG language decoding, Verified agentic research, Obsidian autocapture, AI talk) and falls back to the GitHub list via `projects --all`.
- **README:** rewritten with the same new content (the `readme` command pulls it from GitHub, so it reaches the site after push).
- **Fonts:** keep Hack (needed for ASCII alignment).

## Left to the builder
Exact copy wording (the user reviews it after the build), ASCII width tuning for mobile, and minor CSS details.
