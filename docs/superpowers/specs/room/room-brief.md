# The room: shared brief (used by both prompts)

Both builds (the three.js one-shot and the Nano Banana painting) work from this brief. **If you change the room, change it here first,** then regenerate both prompts with `python3 docs/superpowers/specs/room/build_prompts.py`.

## Mood
Night, around 11 pm. The bedroom-studio of a punk 21-year-old artist-coder who lives alone. It's in the spirit of Hobie Brown's DIY punk and Pavitr Prabhakar's warm, bright Indian energy, but it's an **original room**: no film characters, logos or recognisable set pieces. Small, lived-in and cluttered but not dirty. Every object says something about the person. Punchy flat colours, layered rugs, several warm lamps in different colours throwing pools of coloured light. Comic-book clutter everywhere. A few Indian details: a brass diya on the shelf, a bansuri, mythology comics, a steel tumbler on the desk.

## Look (non-negotiable)
- **Flat comic illustration, not 3D.** Flat colour fills, heavy black ink outlines, no realistic shading, no gradients, no glossy materials. Shadows are flat shapes or halftone dots.
- **Ink:** heavy black outlines of varied weight. In the live build they "boil", redrawing slightly about 8 times a second.
- **Halftone:** fine Ben-Day dots (6px cell, 45°) in shadow areas only.
- **Print:** colour plates slightly misregistered (1–3px magenta/cyan offset on outlines and titles).
- **No readable text anywhere in the art.** Posters, stickers, book spines and screens use shapes or scribbles instead of letters.

## Palettes (two themes; the art is drawn in theme A, and theme C is produced in code by remapping colours)
- **A, Spider-Punk:** sky blue `#1B3C9E`, mask red `#E0261B`, voltage yellow `#F7C531`, paper `#FFF4DC`, jacket grey `#A7ADB3`, ink `#000000`. Extra lamp colours allowed only as light: amber `#FFB347`, magenta `#E0218A`, teal `#2EC4B6`.
- **C, Xerox Zine:** copy paper `#FAFAF7`, toner `#000000`, fluoro pink `#FF2E88`, safety yellow `#FFE100`, copy grey `#8C8C8C`, mask red `#E0261B`.

## Camera and composition
- A diorama view, like looking into a stage set or a comic splash page. The camera faces the **back wall** straight on, slightly from above (about 8° down). The **left wall** shows at an angle on the left, and the **floor** shows in the bottom third. There's no right wall (it's the "fourth wall", where the viewer stands).
- Frame: 16:9. The room fills the frame edge to edge.
- Room size for coordinates: 6 m wide (x −3 to +3), 3 m tall (y 0 to 3), 3.5 m deep (z 0 at the back wall to 3.5 toward the viewer). The left wall is the plane x = −3. Positions below are **object centres** in metres.

## Objects (13 clickable, 3 hidden, plus set dressing)

| ID | Object | Where (x, y, z) | Size (w×h) | Details |
|---|---|---|---|---|
| `laptop` | Laptop on the desk | (−0.6, 0.85, 0.6) | 0.4×0.28 | Open, stickered lid facing the viewer at a slight angle; screen glows teal; a steel tumbler and tangled cables beside it |
| `playthat` | MIDI keyboard on an X-stand, a red electric guitar on a stand, a bansuri leaning against it | keyboard (0.5, 0.8, 1.2); guitar (1.1, 0.6, 1.4) | 0.9×0.2; 0.4×1.0 | Guitar body covered in stickers and safety pins; the bansuri has a red thread tied at one end |
| `eeg` | EEG cap hanging on the bedpost | (2.0, 1.0, 1.0) | 0.25×0.3 | A mesh cap with coloured electrode dots and dangling wires |
| `research` | Red-string investigation wall | (1.6, 1.9, 0.02) on the back wall | 1.4×0.9 | A corkboard with papers, photos and index cards linked by red string, with pins |
| `obsidian` | Glowing obsidian crystal | (−2.8, 1.6, 1.2) on the left-wall shelf | 0.18×0.25 | Black faceted crystal with a faint teal inner glow, next to a brass diya |
| `aitalk` | Mic on a stand + stage-light poster | mic (−2.2, 0.9, 2.6); poster (−3, 2.1, 2.2) on the left wall | 0.3×1.6; 0.6×0.8 | Vintage mic; the poster shows a spotlight cone and a silhouette |
| `origin` | Tall mirror covered in stickers | (−3, 1.2, 1.6) on the left wall | 0.5×1.5 | Stickers and band-style patches round the frame; the mirror shows a vague reflection (the comic's blue sky colour), with no person |
| `making` | Dress form, sewing machine, sketchbook | dress form (−2.3, 0.9, 0.5); sewing machine on a small table (−1.6, 0.75, 0.3) | 0.5×1.6 | The dress form wears a half-finished deconstructed punk jacket and a long skirt; fabric scraps on the floor; an open sketchbook with fashion sketches (no text) |
| `mind` | Lava lamp + psychedelic poster | lamp (1.3, 0.45, 0.4) on a crate; poster (0.4, 2.0, 0.02) | 0.15×0.4; 0.7×0.9 | The lava lamp is red-orange blobs; the poster is a third eye and concentric rings in palette colours |
| `myth` | Myth posters + a stack of comics | posters (−1.5, 2.1, 0.02); stack (−0.1, 0.2, 2.0) on the floor | 1.0×0.8; 0.4×0.4 | Posters of a many-armed figure and a dragon (original designs, no text); comics with bold covers, Absolute-style heavy blacks |
| `riding` | Helmet + bike keys on a hook by the door | (−3, 1.5, 3.0) on the left wall | 0.35×0.35 | A scuffed black full-face helmet with a red stripe; keys on a punk keychain |
| `archive` | Long box of comics under the bed | (2.0, 0.15, 1.6) | 0.8×0.25 | A white cardboard comic box poking out, comics visible |
| `letters` | Old phone + mail slot | phone (2.5, 0.5, 2.4) on a milk crate | 0.25×0.15 | A rotary-style phone in red, plus letters and postcards spilling on the floor |
| *hidden* `poster` | Spider-Punk-style poster (a tribute: a spiky-masked silhouette, no logo) | (0.2, 2.5, 0.02) | 0.5×0.6 | Crackles with yellow lightning when hovered |
| *hidden* `lantern` | Paper lantern hanging from the ceiling | (−0.2, 2.7, 1.5) | 0.5×0.5 | Amber by default; clicking cycles amber → magenta → teal and recolours the room's light pools |
| *hidden* `record` | Record player on a crate | (2.6, 0.45, 1.8) | 0.45×0.15 | Clicking switches theme A ↔ C |

**Set dressing** (not clickable): a low mattress-bed on a pallet against the right side of the back wall (x 1.0 to 3.0, depth 1.6 m) with a crumpled blanket in a loud pattern; three overlapping rugs on the floor (a red-and-yellow striped one, a round blue one, a patterned paisley-ish one); a window on the back wall at (−0.6, 1.9) 1.2×1.0 showing a night city skyline and a moon, with Kirby-krackle-style stars; fairy lights along the top of the back wall (yellow bulbs); a desk under the window (x −1.2 to 0.0); a beanbag; band-style flyers and sticker clusters (no text); a few plants; a skateboard leaning on the wall; clothes on a chair.

## Lights (the "warm multiple colour lamps")
Flat comic lighting: each lamp throws a soft-edged **coloured pool** (an additive overlay) on the nearby wall and floor, not realistic light.
- Desk lamp (magenta `#E0218A`) at (−0.3, 1.1, 0.4), pooling on the desk and back wall.
- Paper lantern (amber `#FFB347`) at the centre, a large soft pool on the floor and rugs.
- Lava lamp (red-orange) by the bed, a small pool.
- Laptop screen (teal `#2EC4B6`), a small pool on the desk.
- Fairy lights (yellow), small dots of glow along the top wall.
- Window: cool moonlight (sky blue) falling as a rectangle on the floor.

## Interaction contract (both builds must meet it)
- Every clickable object is its own separately selectable piece (a group in three.js, a layer in the painted version), named by the IDs above.
- **Hover/focus:** the object's outline gets thicker (×2) and it lifts slightly (scale 1.04); everything else stays put.
- **Click:** fire `onSelect(id)`. The page shows the panel; the room build only reports the click.
- **Look-around:** the camera turns at most ±4° and shifts at most ±0.3 m following the mouse (or a drag on touch), eased; layers at different depths give parallax. Under reduced motion it stays still.
- **Keyboard:** objects can be focused in the table's order, with Enter selecting.
- **API:** `createRoom(container, { theme: 'punk' | 'zine', reducedMotion: boolean, onSelect(id), onHover(id | null) })` returns `{ setTheme(theme), setLanternColor(i), focus(id), dispose() }`.

## Bake-off: how we compare the two
Both builds go on the local server side by side. Vihaan judges:
1. Does it feel like *his* room, and like a comic?
2. Consistency: one artist, one style, everywhere?
3. Can you tell each clickable object apart at a glance?
4. Smoothness on a laptop and a phone (60 fps / 30 fps)?
5. How easy is it to change later (move an object, add one, recolour)?

The best of both is allowed. For example, the three.js blockout's layout can be fed to Nano Banana as a guide to paint over.
