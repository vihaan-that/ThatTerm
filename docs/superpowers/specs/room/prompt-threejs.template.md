You are building ONE self-contained file, `room.html`, that renders an illustrated comic-book bedroom with three.js. Treat it as a flat comic illustration that happens to be drawn by WebGL, not as a 3D scene. Read every section before writing code. Do not ask questions; where this brief is silent, choose the simplest option that keeps the flat comic look.

# 1. Output
- One HTML file. Load three.js **r0.187** as an ES module from a CDN through an import map (`three` and `three/addons/`). No build step, no other dependencies, no external images or fonts: every object is drawn with code (geometry, shaders, canvas textures).
- The file must open directly in Chrome, Safari and Firefox, and run at 60 fps on a 2020 laptop and 30 fps or better on a mid-range phone.
- In the same file, put a tiny demo harness under the canvas: buttons "Punk / Zine", "Lantern colour", "Reduced motion"; a log line showing the last `onHover` / `onSelect` id; Tab/Enter keyboard focus across objects.
- Expose the API from section 6 on `window.Room` as well as using it in the harness.

# 2. The room (the full brief)

{{ROOM_BRIEF}}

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
