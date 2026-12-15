You are building ONE self-contained file, `room.html`, that renders an illustrated comic-book bedroom with three.js. Treat it as a flat comic illustration that happens to be drawn by WebGL, not as a 3D scene. Read every section before writing code. Do not ask questions; where this brief is silent, choose the simplest option that keeps the flat comic look.

# 1. Output
- One HTML file. Load three.js **r0.187** as an ES module from a CDN through an import map (`three` and `three/addons/`). No build step, no other dependencies, no external images or fonts: every object is drawn with code (geometry, shaders, canvas textures).
- The file must open directly in Chrome, Safari and Firefox, and run at 60 fps on a 2020 laptop and 30 fps or better on a mid-range phone.
- In the same file, put a tiny demo harness under the canvas: buttons "Punk / Zine", "Lantern colour", "Reduced motion"; a log line showing the last `onHover` / `onSelect` id; Tab/Enter keyboard focus across objects.
- Expose the API from section 6 on `window.Room` as well as using it in the harness.

# 2. The room (the full brief)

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


# 3. How to draw it so it reads as flat comic art, not 3D
- **Camera:** `PerspectiveCamera` with a **narrow FOV (18–22°)** placed far back (z ≈ 15), aimed at the room's centre, about 8° down. This makes it look nearly flat like an illustration while keeping enough parallax for the look-around. 16:9 framing, letterboxed in the container; the room fills the frame.
- **Materials:** only `MeshBasicMaterial`, or a custom `ShaderMaterial` that outputs flat palette colours. No lighting model, no `MeshStandardMaterial`, no environment maps, no gradients except inside the light pools.
- **Shapes:** build each object from simple primitives (boxes, cylinders, extruded `Shape`s, planes with canvas-drawn detail) with slightly wonky, hand-drawn proportions. Detail like stickers, rug patterns, poster art and book covers goes on `CanvasTexture`s drawn with 2D canvas calls (shapes only, no text). Keep it chunky and graphic, the way an inker simplifies.
- **Ink outlines:** every object gets a black outline using the **inverted-hull method** (a back-face copy of the mesh scaled along normals, black `MeshBasicMaterial`). Use widths of 0.012–0.03 m depending on object size, plus thicker silhouettes on the big furniture. Planes (posters, papers) get an outline frame instead.
- **Boiling line:** in the outline vertex shader, add per-vertex noise of amplitude 0.004 m, reseeded every 120 ms (a stepped `uTime`). It's frozen when `reducedMotion` is true.
- **Flat shadows:** under each object a darker flat shape (`#000` at 25% opacity, or the halftone pattern below), never real shadows.
- **Light pools:** each lamp from the brief is a large soft-edged circle or cone sprite with `AdditiveBlending`, coloured by that lamp. Desk lamp magenta, lantern amber, lava lamp red-orange, laptop teal, fairy lights yellow, moonlight rectangle sky blue. Pools sit just in front of the wall or floor they light. The lantern's colour can change at runtime.
- **Post-processing:** one full-screen `ShaderPass` (`EffectComposer` from `three/addons`) that does, in order:
  1. **Halftone** (fine Ben-Day): a 6px cell (5px under 700px width) on a 45° grid; dot radius from `1 − luminance`, applied only where luminance < 0.55; dots are ink at 35% strength.
  2. **Misregistration:** sample the image offset by (+1.5px, 0) and (−1.5px, +0.5px) and use those offsets to add a faint magenta / cyan fringe to dark edges only.
  3. **Theme remap:** the scene is authored in palette A. For theme C, map every output colour to the nearest colour in palette C by luminance band: darkest → toner, dark-mid → fluoro pink, mid → copy grey, light-mid → safety yellow, lightest → copy paper. Keep the mask red as is. `setTheme` just changes a uniform, so there's no redraw of geometry.
- **Window:** a night skyline as flat silhouettes in a darker blue, a pale-yellow moon, and **Kirby krackle** stars: clusters of ink-black circles of power-law sizes (many small, few big) along two curved energy bands of yellow. There are two presets, `k1` (black dots on yellow bands, classic) and `k3` (dark holes in cyan/magenta bands with small yellow sparks); default `k1`, switchable via the `?krackle=k3` URL param.
- **Animation, kept subtle:** the lava lamp blobs drift, the fairy lights twinkle slowly, the laptop screen flickers faintly, and the hidden poster crackles with yellow lightning when hovered. That's all. Reduced motion freezes everything except hover feedback.

# 4. Interaction
- **Raycasting:** each clickable object is one `Group` named with its ID, with an invisible slightly larger hit box so small things (keys, the crystal) are easy to hit. Map a hit on any child to its group.
- **Hover/focus:** outline width ×2, group scale 1.04 (eased over 120 ms), cursor `pointer`; call `onHover(id)`; `onHover(null)` on leave.
- **Click / Enter:** call `onSelect(id)`. Hidden objects also do their own thing: the `lantern` cycles colour, the `record` toggles the theme, and the `poster` plays its crackle.
- **Look-around:** follow the pointer (or a one-finger drag on touch) with the camera yaw at most ±4° and shift at most ±0.3 m, damped (lerp 0.06/frame). It's off under reduced motion.
- **Keyboard:** a visually hidden list of `<button>`s, one per clickable object in brief-table order, whose focus drives the hover state and whose Enter calls `onSelect`. The `<canvas>` is `aria-hidden`.

# 5. Quality bar
- Every object in the brief's table is present, in its position, and recognisable at a glance in the full frame at 1280×720.
- One consistent hand: the same outline weights, the same flat fills, the same level of simplification everywhere.
- No readable text anywhere.
- Device pixel ratio capped at 2 (1.5 on touch devices).
- The objects and textures are built once, at load; nothing is allocated per frame.

# 6. API (exactly)
```ts
createRoom(container: HTMLElement, opts: {
  theme: 'punk' | 'zine',
  reducedMotion: boolean,
  onSelect: (id: string) => void,
  onHover: (id: string | null) => void,
}): {
  setTheme(theme: 'punk' | 'zine'): void,
  setLanternColor(index: 0 | 1 | 2): void,   // amber, magenta, teal
  focus(id: string): void,                   // same as hovering that object
  dispose(): void,                           // frees GPU resources and listeners
}
```
IDs: `laptop playthat eeg research obsidian aitalk origin making mind myth riding archive letters` (clickable), `poster lantern record` (hidden).

# 7. Before you finish, check
- Open the file and look at it. Is every object there? Does it read as a flat comic panel and not a 3D render? Fix anything glossy, gradient-y or realistic.
- Hover every object; click every object; Tab through the list; switch Punk ↔ Zine; cycle the lantern; toggle reduced motion.
- Resize from 360 px to 1920 px wide: the room stays framed and nothing breaks.
