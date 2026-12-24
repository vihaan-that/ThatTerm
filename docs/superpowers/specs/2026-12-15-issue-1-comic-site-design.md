# ISSUE #1: the comic-issue portfolio · Spec sheet

| | |
|---|---|
| **Status** | Draft v1 for Vihaan's review (2026-12-15) |
| **Supersedes** | `2026-12-15-spiderpunk-portfolio-design.md` (the terminal reskin). Its content work carries over (see §10). |
| **Owner** | Vihaan Thatiparthi |
| **Builders** | Claude Code (lead), Antigravity (parallel work packages), Nano Banana (image assets) |
| **Task list** | `docs/superpowers/plans/2026-12-15-issue-1-comic-site.md` |
| **Changelog** | `CHANGELOG.md` → `[Unreleased] 2.0.0 "Issue #1"` |

Conventions in this doc: **MUST** is required for launch, **SHOULD** is wanted but can slip to 2.1, **MAY** is a nice-to-have. Text marked *(draft)* is copy for Vihaan to rewrite in their own words. *(Claude's call)* marks a decision Claude made that Vihaan hasn't confirmed yet.

---

## 1. Intent

Vihaan has changed: their hobbies, their interests, and how they want to present themselves. The current site (a LiveTerm terminal fork, Nord colours, a D&D character sheet) no longer sounds like them. **The site should feel like them again.**

The new site is **a single comic book issue about Vihaan**: *ISSUE #1*. It's drawn in the visual language of Spider-Punk (their idol: comic blue, mask red, voltage-yellow scribbles, black ink, a grey studded jacket) and of the comics they read now (**DC's Absolute line**: heavy blacks, brutal shapes, energy). Jack Kirby's **Kirby krackle** is the signature effect. It's built in three.js so the comic feels alive: inked, halftoned and moving, but still readable like a page.

### Audience and primary job
- **Who visits:** everyone (Vihaan, 2026-12-15): friends, creative peers, collaborators and recruiters alike. No group is privileged, so the résumé stays on the Letters page.
- **Primary job:** within 30 seconds a visitor should feel who Vihaan is, see what they're working on now, and be able to reach them.
- **Secondary job:** reward the curious. The terminal (`~`) stays as a secret, along with the easter eggs.

## 2. Goals, non-goals, anti-goals

**Goals**
- G1. A memorable, award-calibre (Awwwards-style) opening: the Spider-Punk cover in 3D, inked and halftoned, with Kirby krackle.
- G2. All current content: interests (mind, myth and story, making, riding), current work, archive, contact.
- G3. Scrolling reads like turning the pages of an issue: there's a clear sense of a sequence and of where you are.
- G4. Every word on the page is real DOM text: selectable, accessible, indexable.
- G5. Works well on phones and without WebGL (the "print edition" fallback).
- G6. The terminal (ThatTerm) survives as a drop-down secret, reskinned.

**Non-goals**
- A blog or CMS. Content lives in one typed content file.
- Sound or music in v2.0 (MAY come in 2.1 with an explicit toggle).
- Original 3D character modelling of Spider-Punk. The hero is built from 2D layers in 3D space (2.5D).
- Analytics/tracking.

**Anti-goals** (the site fails if any of these happen, even if it technically works)
- A1. Text that's hard to read because an effect sits behind it.
- A2. A 5-second-plus blank load, or jank on a mid-range phone.
- A3. Effects scattered everywhere (custom cursors, parallax on every card, fade-ups on every section). Boldness goes in **one** place: the comic-ink rendering and krackle.
- A4. Looking like a generic three.js template (floating glossy blobs, gradient meshes, glassmorphism).
- A5. Any statement about gender or identity. (How Vihaan feels about dressing only informs the vibe: fashion and art are first-class.)
- A6. Featuring the ME/CFS work (Bedridden Riot) or the `idea` founder story without Vihaan's explicit yes.
- A7. Claiming the Spider-Punk art. It's credited as a tribute (§8.9).

## 3. Web flow (revised 2026-12-15): cover → room → object panels

> This replaces the earlier six-page scroll. §5.2–5.6 (scroll pages), the page keys and hash list in §6, and §8.4–8.6 (scroll camera and per-page backdrops) are **superseded** by this section; they stay below only for reference until the plan is rewritten. The flow board is on the design canvas, board 8.

```
 COVER ──open──▶ THE ROOM (hub) ──click object──▶ OBJECT PANEL (Vihaan talking)
   ▲                 │   ▲                              │  "Next object" → next panel
   │                 │   └────────── Esc / close ───────┘
   │                 └──click laptop──▶ TERMINAL (ThatTerm on the laptop screen) ──Esc──▶ room
   └──── title / window ─────────────────┘
```

### 3.1 The cover
§5.1 still applies (classic newsstand layout, ransom masthead). The only action is **"Open the issue"** (a button, plus scroll, click on the cover, or Enter). The cover flips or tears open and the camera lands in the room. Once per session; a return visit with a hash (`/#playthat`) skips the cover.

### 3.2 The room (hub)
- **What it is:** Vihaan's bedroom-studio at night. A punk 21-year-old living alone, in the spirit of Hobie Brown and Pavitr Prabhakar (an original room, not a copy of either film's). Punchy colours, layered rugs, several warm lamps in different colours, comic-book clutter, and every object tied to an interest or project.
- **Camera:** looks around from one spot (drag, or mouse position on desktop; swipe on phones). There's no walking around.
- **Hover/focus:** the object gets a thicker boiling ink outline and a small balloon with its name.
- **Found counter:** "found n / 13" in a corner. Finding everything unlocks a secret panel from Vihaan. Progress is kept in `localStorage`.
- **Room index:** a button that lists every object by name. This is the keyboard and screen-reader path, and the shortcut for anyone who doesn't want to hunt.
- **Theme switch:** the top-bar button (Punk mode / Zine mode) plus the hidden record player.

### 3.3 Object panels (the core interaction)
- **Form:** "panel slam". A single tilted comic panel (F2) slams in beside the object with a hard shadow and a short halftone flash. The room dims behind a halftone scrim, and the camera nudges toward the object.
- **Voice:** **Vihaan talks directly to the visitor**, breaking the fourth wall as Spider-Man canonically does. Speech balloons in first person, with no narrator captions.
- **Goal:** the visitor closes the panel thinking *"this is sick, I wanna check it out."* Every panel is a **hook, not a description**: one or two balloons, at most about 40 words total.
- **Anatomy:**
  1. Art (top): a drawn close-up of the object (Nano Banana). There's a **preview slot** reserved for a looping halftoned clip of the project working, used only where a preview exists (still undecided per project).
  2. Balloons: the hook, in Vihaan's voice.
  3. Stat strip: an item-card joke line (e.g. "+3 Music theory · Rarity ★★★").
  4. One loud primary button that says exactly what happens ("Try PlayThat", "Read the code", "See the research") and, where it helps, a secondary link.
  5. "Next object →" and a close button (×). Esc or a click outside also closes it.
- **Addresses:** each panel has a hash (`#playthat`, `#eeg`, …). Opening one updates the URL so a panel can be shared directly.
- **Accessibility:** the panel is a `role="dialog"` with focus moved into it and returned to the object or index item on close; balloons are real text.

### 3.4 Object list (draft, editable on canvas board 8)
| # | Object | Opens |
|---|---|---|
| 1 | Laptop on the desk | **Terminal** (ThatTerm, as before) |
| 2 | MIDI keyboard, guitar and bansuri | PlayThat |
| 3 | EEG cap hanging on the bedpost | EEG language decoding |
| 4 | Red-string investigation wall | Verified agentic research |
| 5 | Glowing obsidian crystal on the shelf | Obsidian autocapture |
| 6 | Mic stand and stage-light poster | The AI talk |
| 7 | Mirror with stickers | Origin (who I am) |
| 8 | Dress form, sewing machine, sketchbook | Making: fashion design and art |
| 9 | Lava lamp and trippy poster | Mind: consciousness, phenomenology, neuroscience, psychedelic research |
| 10 | Myth posters and a stack of Absolute comics | Myth and story: mythology, fantasy, writing, comics |
| 11 | Helmet and bike keys on a hook | Riding |
| 12 | Long box of comics under the bed | Back issues (old projects) |
| 13 | Phone, or the mail slot in the door | Letters (contact and résumé) |
| — | Hidden: Spider-Punk poster (crackles), colour lamp (changes the light), record player (switches the theme) | Easter eggs; not counted |

### 3.5 Terminal via the laptop
Clicking the laptop moves the camera to the screen and ThatTerm fills it, working as before (§7). The `~` key opens it from anywhere too. Esc returns to the room.

### 3.6 Fallbacks
- **Print edition** (no WebGL, reduced motion, save-data): a flat illustrated room (one Nano Banana illustration) with the same clickable hotspots and the same panels.
- **Phones:** the room is a pannable view with tap targets of at least 44px; panels open full-width from the bottom.

### 3.7 Open (flow)
- **The room build: a bake-off (Vihaan, 2026-12-15).** *(Superseded by §3.8 on 2026-12-24.)*

### 3.8 Hybrid Revision (2026-12-24): 3D Cover → Floating Splash Void / Pop-Up Stage
- **Decision:** Replace the static painted bedroom (`room_master_v1.webp`) with a **dynamic, interactive 3D Splash Void + Pop-Up Stage** (approved concepts: `concept-popup-stage.jpg` + `concept-splash-void.jpg`).
- **Opening (3D Cover):** Classic newsstand *ISSUE #1* cover in 3D with ransom-note masthead, 2.5D parallax layers, boiling ink outlines, and Kirby krackle. "Open the issue" tears/flips the cover open into the 3D hub.
- **Hub (Floating Splash Void / Pop-Up Stage):** Deep ink-black (`#000000`) and electric cobalt (`#1B3C9E`) space anchored by an open comic-book stage with torn-paper panels, Ben-Day halftone clouds, and voltage-yellow (`#F7C531`) / mask-red (`#E0261B`) Kirby krackle erupting from the spine. The 13 interactive artifacts + 3 easter eggs float/sit on distinct depth planes as 2.5D inked cutouts and stylized 3D meshes.
- **Dynamic Interaction:** Smooth pointer/drag orbit & depth parallax, camera swoop toward hovered/selected artifacts, boiling ink outlines (`L2`), Ben-Day halftone (`H1`), chromatic misregistration (`P2`), velocity-driven speed lines, Punk ↔ Xerox Zine live theme switch, and tilted "panel slam" first-person dialogs on click.
- **Terminal (`~` or clicking the laptop):** Opens the ThatTerm drawer (`visitor@SpiderPunk:$`) with all existing + new commands.
- **Print Edition Fallback:** No-WebGL / `prefers-reduced-motion` / `Save-Data` renders the full DOM issue without requesting the Three.js chunk.

## 4. Design tokens

### 4.0 Chosen look (Vihaan, 2026-12-15). Where 4.1–4.4 differ, this section wins.
Picked on the design-options canvas (https://claude.ai/artifact/JVZzCkaUHqArJkE21Hn32m, board 7 shows them together).

| Decision | Pick | What it means in the build |
|---|---|---|
| Colour | **A Spider-Punk + C Xerox Zine, with a switch** | Two full themes. A switch button in the top bar ("Zine mode" / "Punk mode"), remembered in `localStorage`. *Claude's call:* the first visit opens in A, since the Spider-Punk hero is the identity. Shaders, krackle and halftone take their colours from the active theme |
| Type | **6 Ransom Note** | The masthead "VIHAAN THATIPARTHI" is cut-and-paste tiles from mixed faces (Dela Gothic One, Bungee, Special Elite, Anton, Rubik Dirt, Bangers), each on its own scrap colour with a small rotation. The masthead is still one real `<h1>`: tiles are `aria-hidden` spans plus a visually hidden plain-text name. Page titles use Dela Gothic One; balloons, captions and body text use Shantell Sans. The six masthead faces are subset to just the letters used (a few KB each) |
| Halftone | **H1 Fine Ben-Day** | 6px dot cell desktop, 5px mobile, at 45°, at low strength (shadows only) |
| Panel borders | **F2 Tilted with hard shadows** | Panels rotated between −1.5° and +1°, `6px 6px 0` hard ink shadow, at most 2–3 tilted per page |
| Print feel | **P2 Misregistered** | Colour plates offset by 1–3px (titles: magenta/cyan text-shadow; 3D: offset in the print pass). Static under reduced motion |
| Ink line | **L2 Boiling line** | Ink outlines redraw with a small wobble about 8 times a second (shader noise reseeded every ~120ms); frozen under reduced motion |
| Cover layout | **A Classic newsstand cover** | Trade dress across the top, the ransom masthead, figure centred, the cover line in a tilted caption box bottom-left, the barcode (links to GitHub) bottom-right |
| Krackle | **K1 Classic Kirby or K3 Cosmic negative: decide at the end** | Build both as presets of one krackle system with a dev-only switch (`?krackle=k1` / `k3`). Each preset is recoloured per theme (board 7 shows all four) |
| Page-turn burst (K4) | **No** ("it'll get repetitive and annoying") | No burst on page turns. The same reason rules out the krackle burst too; see §8.5 |

**Theme C (Xerox Zine) tokens:** `--copy-paper #FAFAF7`, `--toner #000000`, `--fluoro #FF2E88`, `--safety #FFE100`, `--copy-grey #8C8C8C`, `--mask #E0261B`. Readable: toner on paper 20.1, toner on yellow 16.0, toner on pink 6.0. Titles only: pink on paper 3.3, grey on paper 3.2. In theme C the hero art is shown as a photocopy (greyscale, high contrast, pink multiply).

### 4.1 Colour (roles are rules, not suggestions)
| Token | Hex | Role |
|---|---|---|
| `--sky` | `#1B3C9E` | Primary field (cover, Origin); halftone sky |
| `--mask` | `#E0261B` | Action and emphasis: page edges, active states, speed lines. **Never as text on `--sky`** (fails contrast) |
| `--voltage` | `#F7C531` | Lightning scribbles, links on dark, focus ring inner |
| `--paper` | `#FFF4DC` | Caption and balloon fill; text on dark |
| `--jacket` | `#A7ADB3` | Secondary text on dark, metadata, the studded-jacket texture |
| `--ink` | `#000000` | Lines, outlines, krackle cores, text on paper. Pure black, as in comics |

Rules: body text is only ever ink on paper or paper on sky/ink. Contrast MUST be ≥ 4.5:1 for body text and ≥ 3:1 for display text; it is checked in QA (§13). There are two themes (A and C) with a switch; see 4.0. `prefers-color-scheme` doesn't pick the theme.

### 4.2 Typography
| Role | Family | Notes |
|---|---|---|
| Masthead and page titles | **Dela Gothic One** (OFL, Google Fonts) | Heavy, angular, poster-like. Fits Absolute-line titling. Sizes 48/60/72 and fluid `clamp()` up to 160px on the cover |
| Lettering (captions, balloons, SFX labels) | **Shantell Sans** (OFL, variable: `INFM` informality and `BNCE` bounce axes) | An artist-made hand. Balloons are uppercase per comic lettering convention; captions are sentence case. Body text uses `INFM` 0–30; SFX uses 100 with bounce |
| Terminal only | **Hack** (existing, MIT) | Needed so the ASCII art lines up |

Type scale (px, the classic scale): 12 · 14 · 16 · 18 · 21 · 24 · 36 · 48 · 60 · 72. Body 18px desktop / 16px mobile, line-height 1.5, measure ≤ 65ch. Fonts are self-hosted as `woff2` and subset to Latin. Display fonts use `font-display: swap` and are preloaded.

### 4.3 Line, grid, halftone
- **Ink weights:** panel border 4px (desktop) / 3px (mobile); balloon border 2.5px; 3D outline 1.5–3px screen-space.
- **Panel grid:** a 12-column grid with a 24px gutter (16px on mobile). Panel corners are square, and some panels are skewed by −1° to +1.5° for a hand-made feel (at most 2 per page).
- **Halftone:** dot cell 6px desktop / 5px mobile, at a 45° screen angle; the second-colour plate is at 15°.
- **Drop shadow:** hard offset `6px 6px 0 var(--ink)`. No blur anywhere.

### 4.4 Motion
| Token | Value | Use |
|---|---|---|
| `--t-snap` | 120ms `cubic-bezier(.2,.9,.3,1.4)` | Balloon pop, button press |
| `--t-turn` | 600ms `cubic-bezier(.7,0,.2,1)` | Page-turn gutter wipe, terminal drawer |
| Camera rig | Scroll-driven and damped (`lerp` 0.08/frame) | Never time-based |
| Ambient | Krackle pulse 4s, lightning flicker every 2.5–6s randomly | Hero only |

`prefers-reduced-motion: reduce` turns off ambient motion, camera damping, krackle movement and gutter wipes; scroll becomes plain document scroll; the 3D renders a single still frame per page (or the print edition, see §9.7).

## 5. Page map and wireframes

Desktop ≥ 1024px, tablet 640–1023, mobile < 640. Every page is at least `100svh`; each page's DOM layer is a `<section>` with a heading.

### 5.0 Global chrome
```
┌──────────────────────────────────────────────────────────────┐
│ [VIHAAN]                       PG 2 / 5   [Terminal ~]   [≡] │  ← top bar: transparent, ink text on a paper chip
│                                                              │
│                         (page content)                       │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```
- **Mark (left):** "VIHAAN" in Dela Gothic; links to the cover.
- **Page counter:** `PG n / 5` (the cover is page 0 and isn't counted; the Letters page on the back cover is 5). Clicking it opens the **contents** list (an issue's table of contents: page names that jump to each page).
- **Terminal button:** opens the drawer (§7). The `~` key does too (and backtick on layouts without `~`).
- **Menu (mobile):** the same contents list.
- **Skip link:** "Skip to contents" is the first focusable element.

### 5.1 COVER (hero)
```
┌──────────────────────────────────────────────────────────────┐
│ ISSUE #1        DEC 2026          ₹0 · FREE FOR MISFITS     │ ← cover trade dress (DOM)
│                                                              │
│   V I H A A N            ⚡ ⚡  (voltage scribbles, 3D)        │
│   (masthead, huge, ink with paper outline)                  │
│                                                              │
│          [ 2.5D Spider-Punk layers + krackle field ]         │
│                                                              │
│  "Writer. Artist. Code mage.                ┌────────────┐   │
│   Reads comics, rides bikes,                │  BARCODE   │   │ ← barcode = link to GitHub
│   asks what consciousness is."   (draft)    │ |||| ||| | │   │
│                                             └────────────┘   │
│                     ↓ turn the page                          │
└──────────────────────────────────────────────────────────────┘
```
- **Trade dress (DOM):** issue number, month, price gag, a corner box (an inset of the mask's eye), and a barcode that links to GitHub.
- **Masthead:** "VIHAAN THATIPARTHI" (typeface pending, §4), fluid size, with a paper stroke and an ink shadow. It's real text (`<h1>`), not an image.
- **3D hero (§8.1):** the panel split into layers in depth (sky → lightning → figure → jacket foreground), with pointer parallax and a krackle field.
- **Cover line** *(draft)*: shown above.
- **Scroll cue:** "turn the page", with a small corner-curl that peels a little on hover.
- **Load sequence (the single orchestrated moment):** pencil → ink → flats → halftone over about 1.6s. The cover appears as line art first, then ink fills in, then the flat colours drop in, then the dot screen lands. It runs once per session and is skipped under reduced motion.

### 5.2 PG 1: ORIGIN (about)
```
┌───────────────────────────────┬──────────────────────────────┐
│  CAPTION: "Every origin       │   CHARACTER SHEET (paper)    │
│  story starts with a          │   Class ..........  (draft)  │
│  bad year." (draft)           │   Alignment ...... Chaotic G │
│                               │   Powers ......... list      │
│   [ 3D: Vihaan-sigil, inked ] │   Weak to ........ (joke)    │
│                               │   Gear ........... bike,     │
│                               │                    piano...  │
├───────────────────────────────┴──────────────────────────────┤
│  BALLOON: short bio, 3–4 sentences (draft)                   │
└──────────────────────────────────────────────────────────────┘
```
- **Character sheet:** keeps the RPG voice of the old `sumfetch`, rewritten. It's a `<dl>` (definition list) for accessibility.
- **Bio balloon:** a speech balloon whose tail points at the 3D sigil.
- **3D backdrop:** a slowly turning **sigil** (an original emblem: a spiky crown of 7 spikes over a "V", echoing the mask spikes), inked and halftoned, with krackle orbiting. Asset A06 designs the 2D sigil; Claude extrudes it into 3D.

### 5.3 PG 2: POWERS (interests)
```
┌────────────────────┬────────────────────┐
│  MIND              │  MYTH & STORY      │
│  [illus A07a]      │  [illus A07b]      │
│  consciousness,    │  mythology,        │
│  phenomenology,    │  fantasy, writing, │
│  neuroscience,     │  comics (DC        │
│  philosophy,       │  Absolute line)    │
│  psychedelic       │                    │
│  research          │                    │
├────────────────────┼────────────────────┤
│  MAKING            │  RIDING            │
│  [illus A07c]      │  [illus A07d]      │
│  fashion design,   │  motorbikes        │
│  art, piano &      │                    │
│  music theory      │                    │
└────────────────────┴────────────────────┘
```
- A 2×2 panel grid (1 column on mobile). Each panel has an illustration (Nano Banana, A07) shown on a 3D plane behind the DOM panel. On hover or focus the panel's illustration "pops": it moves forward in z, its halftone gets denser, and an SFX word appears. The SFX words are *(draft)*: Mind = "WHRRM", Myth = "KRA-KOOM", Making = "SKRTCH", Riding = "VRRRRM".
- Each panel has a 1–2 sentence caption *(draft)* saying why the interest matters to Vihaan. Not just a list.

### 5.4 PG 3: CURRENT ARC (now + projects)
```
┌──────────────────────────────────────────────────────────────┐
│ CAPTION: "Meanwhile, in the lab..."            NOW (sticker) │
│ ┌─────────────────────────────┐  • learning: piano theory    │
│ │ PlayThat (big panel)        │  • reading: Absolute line,   │
│ │ [cover A08a]                │    psychedelic research      │
│ │ what · stack · link         │  • riding: (draft)           │
│ └─────────────────────────────┘                              │
│ ┌──────────────┐┌──────────────┐┌──────────────┐┌──────────┐ │
│ │EEG language  ││Verified      ││Obsidian      ││AI talk   │ │
│ │decoding      ││agentic       ││autocapture   ││          │ │
│ │[A08b]        ││research[A08c]││[A08d]        ││[A08e]    │ │
│ └──────────────┘└──────────────┘└──────────────┘└──────────┘ │
└──────────────────────────────────────────────────────────────┘
```
- **Lead project** in a big panel: PlayThat. The rest are in a row (2×2 on tablet, a stack on mobile).
- **Each project panel:** a cover image, a title, a one-line "what it does", tags for the stack, and "Read the code" (to GitHub) or "Private for now" when no public repo exists.
- **"Now" sticker:** a list of what Vihaan is learning, reading and riding (content in §10.4).
- **Reserved slot:** Bedridden Riot is OFF by default (anti-goal A6). It's a single `featured: false` flag in the content file.
- **3D backdrop:** the camera pulls back to show the page as a physical comic page lying in a krackle field. *(SHOULD; MAY fall back to the halftone sky.)*

### 5.5 PG 4: BACK ISSUES (archive)
```
┌──────────────────────────────────────────────────────────────┐
│ CAPTION: "Previously..."                                     │
│   ║▌║║▌║▌║║║▌║║▌║   ← a long box of comics, spines facing out │
│   hover/focus a spine → that comic slides up, its cover      │
│   shows: title, year, 1 line, link                           │
└──────────────────────────────────────────────────────────────┘
```
- The old projects become back issues in a **long box** (a comic storage box). The spines are 3D instanced boxes; the DOM list is the accessible source, and the 3D follows the focused list item.
- **Entries:** OpsManCTF (2024), Colosseum (2025), RMDS (2025), CMNTR (2025), NoteThat (2025), BCI playback and classifiers (2025), Serverless Chat Rooms (2025), NaturalSystems (2024), Jotion (2024).
- **Spine art:** generated in code (title plus a colour from the palette). Only the cover face needs an image, and the default for that is a generated typographic cover. A10 is optional.
- **Mobile:** a horizontal swipe strip of covers.

### 5.6 BACK COVER: LETTERS PAGE (contact)
```
┌──────────────────────────────────────────────────────────────┐
│  LETTERS TO THE EDITOR                                       │
│  "Write in. I read everything." (draft)                      │
│  [ Email ]  [ GitHub ]  [ LinkedIn ]  [ Résumé (PDF) ]       │
│                                                              │
│  NEXT ISSUE: (teaser line, draft)                            │
│  ─────────────────────────────────────────────────────────── │
│  Spider-Punk art © Marvel, a tribute. Fonts: Dela Gothic One,│
│  Shantell Sans (OFL). Built by Vihaan with Claude Code.      │
└──────────────────────────────────────────────────────────────┘
```
- The contact buttons are real links. The email link is a `mailto:` to **vihaanreddy7819@gmail.com** (Vihaan, 2026-12-15).
- **"Next issue" teaser:** something Vihaan is building next *(draft)*.
- **Colophon:** credits, the Marvel tribute line, and the font licences.

### 5.7 404: "LOST IN THE GUTTER"
A single panel: "You fell between panels." plus a "Back to the cover" button. The static export makes this `404.html`.

## 6. Interaction spec (global)

| Input | Behaviour |
|---|---|
| Scroll / trackpad | Lenis smooth scroll drives the camera rig. Scroll speed feeds the strength of the speed lines |
| `PageDown` / `Space` / `↓` | Native scroll. *(Claude's call: no hijacking; Lenis keeps native keyboard scroll)* |
| `[` / `]` | Previous / next page (jumps to the page's anchor) |
| `~` or `` ` `` | Toggle the terminal drawer. Ignored while focus is in a text input |
| `Esc` | Closes the drawer and the contents menu |
| Pointer move | Hero parallax (max ±12px for the front layer, ±3px for the sky); krackle particles push away within a 120px radius |
| Hover / focus on interactive panels | Pop (z-forward, denser halftone, SFX). The same effect fires on keyboard focus |
| Touch | No pointer parallax; on the hero, the parallax follows scroll instead. Tap equals hover-pop for 1.2s |
| URL hash | `#origin`, `#powers`, `#current`, `#back-issues`, `#letters` deep-link to pages and update as you scroll (`history.replaceState`) |

## 7. The terminal drawer (ThatTerm, `~`)

- **Drawer:** slides down from the top to 60% of the viewport height (100% on mobile) using `--t-turn`. It's ink-bordered paper with a Spider-Punk ASCII header. It's a `role="dialog"` with `aria-modal="true"`, focus is trapped inside, and `Esc` closes it. The page behind is dimmed with a halftone scrim.
- **Engine:** ported from the existing `src/utils/shell.ts`, `bin/*` and `History`/`Input` components into a self-contained `features/terminal/` module (React 19).
- **Prompt:** `visitor@SpiderPunk:$`.
- **Commands:**

| Keep (updated) | New | Removed |
|---|---|---|
| `help`, `about`, `sumfetch` (colour ASCII Spider-Punk + character sheet), `resume`, `email`, `github`, `readme`, `bookshelf`, `banner`, `clear`, `echo`, `date`, easter eggs `sudo`, `whoami`, `ls`, `cd`, `nvim` | `interests`, `now`, `projects [--all]`, `archive`, `goto <page>` (closes the drawer and jumps), `linkedin`, `panel` (flips the 3D page style) | `google`, `reddit` (filler), `weather` (wttr.in, slow), and the `donate_urls` in `config.json` (they're the original template author's PayPal and Patreon) |

- **ASCII art:** generated by `tools/ascii/make_ascii.py` (Pillow + pyfiglet; the prototype is already working), and output as colour `<span>` runs into `features/terminal/art.ts`. The banner font is figlet `bloody`.
- Tab-completion and command history (↑/↓) keep working.

## 8. 3D and rendering spec

### 8.1 Hero scene (2.5D Spider-Punk)
- **Layers** (A01, each a transparent PNG at 2048 px on the long edge): `L0 sky` (blue plus halftone dots), `L1 lightning` (yellow scribbles only), `L2 figure` (head, spikes, mask, with alpha), `L3 jacket` (the collar and shoulder foreground).
- **Placement:** each layer is a plane at z = −6, −4, −2, −0.8, sized so that at the camera's FOV it fills the frame like the original panel (cover-fit, 1:1 crop centred on the eyes).
- **Depth:** `L2` uses a depth map (A02) for subtle vertex displacement (0.15 units), so the mask has volume when parallaxed.
- **Lightning:** a fragment shader on `L1` that flickers (alpha pulse) plus a slight UV jitter on a random schedule (`--ambient`).
- **Eyes:** a cream emissive mask (from the A01 eye mask) that blinks once at the end of the load sequence. *(SHOULD)*
- **Krackle field (8.3)** sits between `L0` and `L2`.

### 8.2 Comic post-processing pipeline (`postprocessing` EffectComposer)
1. **Toon shading:** 3D meshes use a 3-step ramp (shadow, mid, light) mapped to palette colours. The 2.5D planes are unlit (`MeshBasicMaterial` + the custom shader).
2. **Ink outlines:** a Sobel edge pass over depth and normals → black lines 1.5–3px, plus a small noise wobble (amplitude 0.6px, changing every 120ms, "boiling" line art). The wobble is disabled under reduced motion.
3. **Halftone:** in screen space, dots on a 45° grid with cell size `--dot-cell`; dot radius comes from luminance in shadow areas only (the luminance threshold is tuned). A second plate at 15° is applied only to `--mask` areas.
4. **Print feel:** a paper-grain texture (A09) multiplied at 12%, and a 1px CMY misregistration offset. The misregistration is desktop-tier only.
5. **Speed lines:** a radial-lines overlay whose strength = clamp(scroll speed × k, 0, 0.8). It's red on the Current Arc page and ink elsewhere.
- All effects are custom `Effect` subclasses with GLSL in `src/three/effects/*.glsl`, and their uniforms are tunable from a dev-only panel (`leva`, dev builds only).

### 8.3 Kirby krackle system
- An `InstancedMesh` of quads. The fragment shader draws a circle SDF: solid ink core, a thin paper or voltage rim, and an optional secondary "bubble" circle.
- **Placement:** clusters are seeded along 3–5 curved energy paths (Catmull-Rom curves per scene). Within a cluster, sizes follow a power law (many small, a few large), as in Kirby's own pages.
- **Life:** a slow pulse in scale (4s), drift along the curve, pushed away by the pointer, and bursts outward during page turns.
- **Counts:** high tier 2,500 / mid 1,200 / low 400 / reduced motion: static.

### 8.4 Scroll → camera
- A Lenis instance feeds `scrollProgress` (0..1) and `scrollVelocity` into a Zustand store. `useFrame` reads the store (no React re-renders per frame).
- **Camera keyframes** (position, look-at target, FOV) for each page are defined in `src/three/rig/keyframes.ts`. The camera moves with Catmull-Rom interpolation between keyframes, damped with `lerp` 0.08.
- **Page boundaries:** the DOM `<section>`s report their ranges with IntersectionObserver, and the rig uses those ranges, so layout changes never get out of sync with the camera.

### 8.5 Page-turn gutter transition (revised: no K4 burst)
Vihaan ruled out the impact burst because it would repeat at every page turn. The same goes for anything else that fires the same way each time, so page turns stay quiet:
- The camera glides between page keyframes (§8.4) and the krackle field drifts with it. There's no burst and no full-screen wipe.
- The ink outlines "boil" a bit harder while the camera is moving, then settle back.
- Speed lines appear only when the reader scrolls fast (velocity-driven), so they answer what the reader does instead of firing on every turn.
- It's fully scrubbable, and reduced motion turns all of it off.

### 8.6 Per-page 3D backdrops
| Page | Backdrop | Status |
|---|---|---|
| Cover | Hero scene 8.1 | MUST |
| Origin | Extruded sigil (A06 → SVG → `ExtrudeGeometry`), toon and ink, with krackle orbit | MUST |
| Powers | 4 illustration planes (A07) behind the DOM panels, which pop in z on hover/focus | MUST |
| Current Arc | The page as a physical sheet in a krackle field | SHOULD |
| Back Issues | Long box with instanced spines | SHOULD (fallback: a DOM cover strip with CSS 3D) |
| Letters | Back to the halftone sky with a low krackle count | MUST |

### 8.7 Quality tiers and fallbacks
| Tier | Chosen when | What renders |
|---|---|---|
| **High** | Desktop GPU (from `detect-gpu` tier ≥ 2), no reduced motion | Everything; device pixel ratio up to 2 |
| **Mid** | Tier 1, or a laptop on battery | DPR ≤ 1.5, no misregistration, krackle at 1,200 |
| **Low** | Mobile | DPR ≤ 1.25, outline pass at half resolution, krackle at 400, Current Arc and Back Issues 3D replaced by CSS versions |
| **Print edition** | No WebGL2, `prefers-reduced-motion`, `Save-Data`, or `?print` in the URL | **No canvas is loaded at all.** Static composite images (A01 composite, A07, A08), CSS halftone (radial gradients), and the same DOM content and links |
- The FPS watchdog drops one tier if the average stays below 45 fps for 3s, and never steps back up within a session.

## 9. Architecture and repo

### 9.1 Stack (exact versions are locked in the lockfile at install time; these were current on 2026-12-15)
- **Node 24 LTS**, locally and in CI. *(Claude's call: Node 26 is the newest LTS, but 24 is safer for the toolchain.)*
- **Next 16.x** (App Router, `output: 'export'`, static), **React 19.x**
- **three 0.187.x**, **@react-three/fiber 9.x**, **@react-three/drei 10.x**, **postprocessing 6.x** (+ @react-three/postprocessing 3.x)
- **gsap 3.15** (Flip, only for the drawer and menu, which aren't scroll-driven), **lenis 1.3**, **zustand 5**, **detect-gpu**
- **Tailwind 4** for layout utilities, with design tokens as CSS variables in `@theme`
- **TypeScript 5.x.** Not TS 7: whether Next 16 works with the native TypeScript compiler isn't verified. Revisit in 2.1.
- **Tests:** Vitest (pure logic), Playwright (end-to-end smoke tests, fallback, accessibility via `@axe-core/playwright`), Lighthouse CI (budgets)
- **Asset pipeline:** `sharp` (WebP/AVIF), `@gltf-transform/cli` or `toktx` (KTX2 textures), Python `Pillow`/`pyfiglet` (ASCII)

### 9.2 Directory layout
```
app/
  layout.tsx            fonts, metadata, skip link, <Chrome/>
  page.tsx              <Issue/> (DOM pages) + <Stage/> (lazy canvas)
  not-found.tsx         Lost in the gutter
content/
  issue.ts              ALL copy and data (typed): pages, interests, projects, archive, now, contact
src/
  pages/                Cover.tsx Origin.tsx Powers.tsx CurrentArc.tsx BackIssues.tsx Letters.tsx
  ui/                   Panel, Caption, Balloon, Sticker, Sfx, PageCounter, ContentsMenu, Button
  three/
    Stage.tsx           Canvas, tier selection, composer
    scenes/             Hero, Sigil, PowersPlanes, ArcSheet, LongBox, Sky
    krackle/            Krackle.tsx krackle.vert/frag
    effects/            Ink, Halftone, PrintFeel, SpeedLines (+ .glsl)
    rig/                keyframes.ts CameraRig.tsx
  state/                scroll.ts (zustand), tier.ts
  features/terminal/    Drawer, engine (shell, commands), art.ts (generated)
  lib/                  basePath.ts (asset URL helper), a11y.ts
public/assets/          img/ tex/ fonts/ og/
tools/
  ascii/make_ascii.py   + spiderpunk.png
  assets/optimize.mjs   sharp + ktx2 pipeline (raw → public/assets)
assets-raw/             Nano Banana outputs as delivered (git LFS if > 50 MB total)
```

### 9.3 Deployment constraints
- GitHub Pages via `.github/workflows/nextjs.yml`. `actions/configure-pages` injects a **basePath** (`/ThatTerm`). **Every runtime asset URL (textures, fonts loaded in JS) MUST go through `lib/basePath.ts`.** `next/image` uses `unoptimized`.
- The workflow is updated: Node 20 → 24, drop `next export` (removed in Next 14+, since `output: 'export'` writes `out/`), switch yarn 1 → **pnpm** or npm *(Claude's call: npm, to keep CI simple)*, and add a test job (Vitest + Playwright) that gates the deploy.
- `vercel.json` stays harmless; it gets removed if Vercel isn't used (§16).
- The old app (`src/pages/*` from Next 12) is deleted in the same PR. It's kept on a tag, `v1-terminal`, for reference.

## 10. Content (copy drafts; Vihaan rewrites)

All copy lives in `content/issue.ts`. Lines marked *(draft)* are placeholders written by Claude.

### 10.1 Cover
- Cover line *(draft)*: "Writer. Artist. Code mage. Reads comics, rides bikes, asks what consciousness is."
- Trade dress: `ISSUE #1` · `DEC 2026` · `₹0 · FREE FOR MISFITS` *(draft)*

### 10.2 Origin: character sheet *(draft, in the old sumfetch's voice)*
- **Class:** Techno-bard of the inner worlds
- **Alignment:** Chaotic Good
- **Powers:** Writing · Fashion design & art · Code magic · Piano (apprentice) · Riding · Mind-seeking
- **Gear:** a motorbike, a sketchbook, a keyboard (both kinds)
- **Weak to:** a new rabbit hole
- **Bio balloon** *(draft)*: "I write, draw, design clothes and build software, usually all in the same week. Right now I'm deep in consciousness, in phenomenology, neuroscience and the new psychedelic research, and in the old myths that asked the same questions first. I'm learning piano from the theory up, reading DC's Absolute line, and riding whenever I can."

### 10.3 Powers: one caption per panel *(all draft)*
- **Mind** (consciousness, phenomenology, neuroscience, philosophy, psychedelic research): "What is it like to be anything at all? I read the philosophers and the brain scans and try to make them talk to each other."
- **Myth & story** (mythology, fantasy, writing, comics: the DC Absolute line): "Myths were the first fantasy novels and the first neuroscience. I write my own, and read the Absolute line for the way it breaks old gods open."
- **Making** (fashion design, art, piano and music theory): "Clothes, drawings and chords are all the same problem: make something that feels like you."
- **Riding** (motorbikes): "Some thinking only happens at 80 km/h."

### 10.4 Current Arc
- **Now:** learning piano music theory · reading the Absolute line and psychedelic research · building PlayThat and an EEG language-decoding study.

| Project | One-liner | Stack tags | Link |
|---|---|---|---|
| **PlayThat (with any instrument)** *(lead)* | Drop in a song; learn, play, sing and remake it on keyboard, guitar, bansuri, harmonica or voice. | JavaScript, music-information retrieval (local pipeline), music theory | github.com/vihaan-that/PlayThat-with-any-instrument |
| **EEG language decoding** | Decoding semantic concepts from EEG in Hindi, Telugu and English speakers; building the shared word set for a new Indian EEG dataset. Currently in literature study. | EEG, deep learning, linguistics | Private for now |
| **Verified agentic research** | *(Vihaan to describe: one line)* | Python, agents | Private for now *(confirm)* |
| **Obsidian Zettelkasten autocapture** | Passive knowledge capture: auto-logs Claude chats, Claude Code sessions and git commits into Obsidian. | Python, Obsidian | github.com/vihaan-that/obsidian-zettelkasten-autocapture |
| **AI talk** | *(Vihaan to describe: the talk's title and where it's given)* | Talk | *(link to deck, if public)* |
| Bedridden Riot | `featured: false` (anti-goal A6) | | |

### 10.5 Back issues
One line each, from the current README and the repo descriptions: OpsManCTF (a Bhagavad Gita-themed Git CTF), Colosseum (an e-sports tournament SaaS), RMDS (remote monitoring with SSE and RBAC), CMNTR (code-mixed Telugu-English notes with retrieval), NoteThat (AI voice and text notes with RAG), BCI playback and classifiers (EEG stream replay and motor-imagery classifiers), Serverless Chat Rooms, NaturalSystems (p5.js simulations), Jotion (a Notion clone).

### 10.6 Letters page
- "Write in. I read everything." *(draft)*
- Next issue *(draft)*: "PlayThat learns to jam back."

### 10.7 Terminal copy
`about`, `interests`, `now`, `projects`, `archive` render from the same `content/issue.ts` (one source of truth). The `bookshelf` command keeps reading `bookshelf.md` from GitHub; Vihaan updates it with the current reading.

## 11. Assets

### 11.1 Nano Banana style anchor (paste at the top of every prompt)
> Hand-inked comic-book illustration, punk zine aesthetic. Heavy black brush ink lines with confident varying weight, flat colours ONLY from this palette: deep comic blue #1B3C9E, red #E0261B, yellow #F7C531, cream #FFF4DC, cool grey #A7ADB3, pure black #000000. Ben-Day halftone dots in shadows. Slight xerox grit. Kirby krackle energy dots where there is energy. No gradients, no glossy 3D render look, no text, no lettering, no logos, no signatures, no watermarks, no existing copyrighted characters.

**Delivery rules:** PNG; sRGB; the sizes are listed below; a transparent background where stated. Name files by asset ID (`A07a_mind_v1.png`) and drop them into `assets-raw/`. Generate 3–4 options per asset; Vihaan picks one and Claude optimises it.

### 11.2 Asset list
| ID | Asset | Owner | Spec | Prompt / notes |
|---|---|---|---|---|
| **A01** | Hero layers from the Spider-Punk panel | Nano Banana (edit mode, using Vihaan's image as input) → Claude cleans up | 4 PNGs, 2048×2048, transparent except L0 | **L0:** "Remove the character and lightning; keep only the blue sky with dots, extend it to fill the frame." **L1:** "Keep only the yellow lightning scribbles on a transparent background." **L2:** "Isolate the head with spikes and mask on a transparent background; remove the jacket." **L3:** "Isolate the grey jacket collar and shoulder on a transparent background." **Fallback:** Claude splits the layers by colour (the palette-classification script already exists) and inpaints by hand |
| A01c | Hero composite (print edition and OG base) | Claude | 2400×2400 WebP/AVIF | Built from the A01 layers |
| **A02** | Depth map for L2 | Nano Banana or Depth-Anything-V2 run locally | 1024×1024 greyscale, white = near | "Generate a greyscale depth map of this image, white is closest." Check for spikes bleeding into the background |
| A03 | Eye mask (cream areas of the eyes) | Claude (colour threshold) | 2048 alpha mask | |
| **A06** | Personal sigil | Nano Banana for concepts → Vihaan picks → Claude vectorises it as an SVG | SVG, single path, min stroke 4% of width | "Design a bold minimal emblem: a 'V' crowned by seven sharp spikes like a punk mohawk, solid black ink on white, thick shapes that work as a 32px favicon and as an extruded 3D object. No text." |
| **A07a–d** | Powers illustrations: Mind, Myth & story, Making, Riding | Nano Banana | 1600×1200 each, opaque | **Mind:** "A human head in profile opening like a comic panel into a cosmos of krackle dots and neurons, a third eye, psychedelic but inked." **Myth:** "A many-armed mythic figure and a dragon tearing through a comic page, old gods reimagined, Absolute-line brutal shapes." **Making:** "A fashion sketch of a genderless figure in a deconstructed punk jacket and long skirt, beside piano keys and a paint-splattered sketchbook." **Riding:** "A café-racer motorbike leaning into a corner with red speed lines and yellow sparks, rider in a studded jacket, low angle." |
| **A08a–e** | Project covers: PlayThat, EEG decoding, Verified research, Obsidian autocapture, AI talk | Nano Banana | 1200×1600 (comic cover ratio 3:4), opaque | Each is a "comic cover" with no text (titles get set in DOM type over them). **PlayThat:** "a bansuri, guitar and keyboard exploding out of a speaker, sound as krackle." **EEG:** "an EEG cap on a head emitting script-like waves in three alphabets, abstract, no readable text." **Verified research:** "a magnifying glass over a stack of papers with red check marks and a robot hand." **Obsidian:** "a purple-black crystal (obsidian) absorbing streams of notes and chat bubbles." **AI talk:** "a speaker on a stage facing a giant inked robot head, spotlight halftone." |
| A09 | Textures: paper grain (A09a), ink brush wipe edge (A09b) | Nano Banana or a CC0 source | 2048² tileable greyscale | "Seamless tileable newsprint paper texture, greyscale, subtle fibers." / "A single horizontal black ink brush stroke with a ragged dry-brush edge, on white." |
| A10 | Back-issue covers (optional) | Claude (typographic, generated) | 600×800 | The default needs no Nano Banana |
| A11 | Open Graph card | Claude | 1200×630 PNG | Cover composite plus the masthead set in DOM fonts and rendered with Playwright |
| A12 | Favicon set | Claude from A06 | SVG + 32/180/192/512 PNG | Replaces the 20 old favicon files in `public/` |
| A13 | Fonts | Claude | woff2, subset | Dela Gothic One, Shantell Sans (variable) |
| A14 | Krackle, speed lines, halftone | Code | n/a | Procedural, no image needed |

**Copyright note:** A01 and A02 derive from Marvel's Spider-Punk art and are used as a credited tribute (Vihaan's decision). Everything else MUST be original: no Marvel or DC characters, logos or trade dress in the Nano Banana outputs.

## 12. Performance budgets
- **First load JS (excluding three):** ≤ 120 KB gzipped. **The three/R3F chunk:** ≤ 260 KB gzipped, lazy-loaded after the first paint.
- **Largest Contentful Paint** (the masthead `<h1>`): ≤ 2.0s on desktop and ≤ 2.8s on throttled mobile. The masthead renders in DOM before the canvas exists.
- **Textures:** ≤ 6 MB total for the high tier and ≤ 2.5 MB for low; KTX2/AVIF; nothing larger than 2048px.
- **Frame rate:** 60 fps on high, ≥ 45 on mid and low. The watchdog (§8.7) enforces this.
- **Cumulative Layout Shift:** < 0.05.
- **Lighthouse (mobile, print edition):** Performance ≥ 90, Accessibility 100, Best Practices ≥ 95, SEO 100.

## 13. Accessibility checklist (MUST)
- All content is DOM text with a correct heading order (`h1` masthead, one `h2` per page).
- The canvas has `aria-hidden="true"`; illustrations have alt text from `content/issue.ts` (and SFX words are decorative, `aria-hidden`).
- The focus ring is a 3px voltage ring plus a 2px ink outer ring, visible on every background.
- Keyboard: every interactive element is reachable; panel pops fire on focus; the drawer traps focus; `Esc` closes overlays.
- Reduced motion is honoured (§4.4); it's tested by Playwright emulation.
- Contrast is checked against §4.1 by axe in CI.
- Language is `lang="en"`; links say where they go ("Read the code on GitHub").

## 14. SEO and meta
- `<title>`: "Vihaan Thatiparthi · Issue #1". Description *(draft)*: "Writer, artist and code mage. Consciousness, myth, fashion, music and the code in between."
- The OG card (A11), Twitter card, canonical URL, `robots.txt` (already exists), and a sitemap with the single URL.
- JSON-LD `Person` (name, GitHub, LinkedIn). No email in JSON-LD.

## 15. Testing and verification
- **Vitest:** the terminal engine (each command's output, unknown command, `goto`), keyframe interpolation, tier selection from mocked GPU and media queries, the basePath helper, content schema validation (every project has a link or `private: true`).
- **Playwright:** (1) the print edition renders all pages and links with WebGL disabled; (2) reduced motion means no canvas is requested; (3) `~` opens the drawer, `help` lists the commands, `goto powers` scrolls there; (4) hash deep links; (5) axe has zero violations on each page; (6) a mobile viewport (390×844) has no horizontal overflow outside the ASCII and long-box areas.
- **Lighthouse CI:** the budgets from §12 run on the static export.
- **Manual:** Safari (macOS and iOS), Chrome, Firefox; one mid-range Android phone. Vihaan reviews it on the **local server before any push** (standing instruction).

## 16. Open questions for Vihaan (answers change what gets built)
1. ~~Audience~~ **Answered:** everyone.
2. **Bedridden Riot:** it stays hidden until you say yes; it's a one-flag change.
3. ~~Name on the cover~~ **Answered:** "Vihaan Thatiparthi" (the full name). The masthead and `<title>` use the full name.
4. ~~Contact email~~ **Answered:** vihaanreddy7819@gmail.com.
9. ~~Look and feel~~ **Answered:** see §4.0. Still open: K1 or K3 (at the end). K4: no.
5. **Bookshelf:** keep it (terminal-only), or add a "Reading pile" sticker on Current Arc with what you're reading now?
6. **Domain:** stay on GitHub Pages under `/ThatTerm`, or use a custom domain (which removes the basePath)?
7. **Copy:** will you rewrite the *(draft)* lines yourself, or edit Claude's drafts?
8. **Verified agentic research and the AI talk:** a line each, and are they public?

## 17. Working with Antigravity and Nano Banana
- **Single source of truth:** this spec plus the task list. An `AGENTS.md` at the repo root points every agent to them (Antigravity reads `AGENTS.md`).
- **One work package = one branch = one owner.** Two agents never edit the same files at once. Ownership is per package in the task list (e.g. Antigravity owns `src/pages/*` + `src/ui/*` while Claude owns `src/three/*`).
- **The interfaces between packages are fixed in the task list** (store shape, the `content/issue.ts` types, the asset URL helper), so packages can be built in parallel.
- **Nano Banana outputs** go to `assets-raw/` as delivered and are never edited in place; the optimise script produces `public/assets/`.
- **Nothing is pushed to `main` (which deploys) until Vihaan has seen it on the local server and said yes.**
