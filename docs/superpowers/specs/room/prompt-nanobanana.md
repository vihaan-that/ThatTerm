# The room, painted with Nano Banana: a consistency-first workflow

**The core rule: generate the room ONCE, then derive everything from that one image.** Generating each object separately is what makes Nano Banana inconsistent. Every later step uses edit mode with the approved master image attached, so the same "artist" is reused each time.

Theme C (Xerox Zine) is **not** painted. The site makes it in code by remapping the colours of the theme A art, so there's no second set of images to keep consistent.

Save every output to `assets-raw/room/` with the step's file name, keeping all versions (`_v1`, `_v2` …).

---

## Step 1: The master room (text to image)
Highest resolution available, 16:9. Generate 4 options, pick one, then refine it in Step 2. Paste this whole prompt:

> A flat comic-book illustration of a punk young artist-coder's bedroom-studio at night, drawn as a straight-on diorama view into the room: the back wall faces us, the left wall is visible at an angle on the left, the floor fills the bottom third, and there is no right wall. Hand-inked with heavy black brush outlines of varied weight, flat colour fills only from this palette: deep comic blue #1B3C9E, red #E0261B, yellow #F7C531, cream #FFF4DC, cool grey #A7ADB3, pure black #000000, plus coloured lamp-light pools in amber, magenta and teal. Fine Ben-Day halftone dots in the shadows. Slightly misregistered print colours. No gradients, no realistic 3D shading, no glossy surfaces. No readable text, letters or logos anywhere; posters and stickers use shapes only. Original designs only, no existing characters.
>
> The room, left to right: on the left wall, a wooden door at the front with a black full-face helmet with a red stripe and keys hanging on a hook beside it; a tall mirror covered in stickers and patches; a poster of a spotlight cone with a silhouette; a small shelf with a glowing black obsidian crystal and a brass diya; a vintage microphone on a stand in front of the left wall. In the back-left corner, a dress form wearing a half-finished deconstructed punk jacket and a long skirt, a sewing machine on a small table, fabric scraps and an open sketchbook of fashion drawings. On the back wall, left to right: two mythology posters (a many-armed figure, a dragon), a window showing a night city skyline, a pale yellow moon and Kirby-krackle-style stars (clusters of black dots on curving yellow energy bands), under the window a cluttered desk with an open stickered laptop whose screen glows teal, a steel tumbler and tangled cables, and a magenta desk lamp; above the desk a psychedelic poster of a third eye with concentric rings; a small poster of a spiky-masked punk silhouette; on the right side of the back wall, a corkboard investigation wall with papers and photos linked by red string. Against the right of the back wall, a low mattress on a pallet with a loudly patterned crumpled blanket, an EEG cap with coloured electrode dots and dangling wires hanging on the bedpost, and a white cardboard comic long box poking out from under the bed. In front of the bed, a record player and a red rotary phone on milk crates, with letters and postcards spilling on the floor. Centre floor: three overlapping rugs (red-and-yellow stripes, a round blue rug, a patterned one), a MIDI keyboard on an X-stand, a red electric guitar covered in stickers and safety pins on a stand with a bamboo flute (bansuri) with a red thread leaning against it, a lava lamp with red-orange blobs on a crate, a stack of comic books with bold black covers, a beanbag, plants, and a skateboard against the wall. A round paper lantern hangs from the ceiling glowing amber; yellow fairy lights run along the top of the back wall; moonlight falls as a pale blue rectangle on the floor. Each lamp throws a soft pool of its own colour (magenta desk lamp, amber lantern, red-orange lava lamp, teal laptop). Busy, warm, lived-in, punchy, and every object clearly separated from its neighbours with a clean outline.

**Pick the one where:** every object in the list is visible and distinct; the style is flat and inked (not painterly or 3D); nothing important is cut off at the edges.

## Step 2: Fix the master (edit mode, master attached)
One change per edit, for example:
> "Move the lava lamp closer to the bed. Keep everything else exactly the same."
> "Make the EEG cap bigger and clearer. Keep everything else exactly the same."
> "Remove any letters or text that appear on the posters and stickers; replace them with shapes. Keep everything else exactly the same."

Stop when Vihaan approves it. Save it as `room_master_FINAL.png`. **Every later step attaches this file.**

## Step 3: The empty room plate (edit mode)
> "Remove every object and piece of furniture from this room except the walls, floor, window, rugs and fairy lights. Fill in the walls and floor behind them naturally, in exactly the same style, colours and line weight. Keep the camera and framing identical."

Save `room_plate.png`. It's the back layer.

## Step 4: One cut-out per object (edit mode)
For each clickable or hidden object in the brief, use this template:
> "From this image, keep ONLY the {OBJECT} exactly as drawn: same position, size, outlines and colours. Make everything else fully transparent. Do not redraw or restyle it."

`{OBJECT}` values, with file names: `laptop` (the open laptop, tumbler and cables on the desk), `playthat` (the MIDI keyboard, guitar and bansuri), `eeg` (the EEG cap on the bedpost), `research` (the red-string corkboard), `obsidian` (the obsidian crystal and diya), `aitalk` (the microphone on its stand and the spotlight poster), `origin` (the sticker-covered mirror), `making` (the dress form, sewing machine and sketchbook), `mind` (the lava lamp and the third-eye poster), `myth` (the two mythology posters and the comic stack), `riding` (the helmet and keys on the hook), `archive` (the comic long box), `letters` (the red phone and spilled letters), `poster` (the spiky-masked silhouette poster), `lantern` (the paper lantern), `record` (the record player). Also the furniture layers: `desk`, `bed`, `crates` (so objects can sit in front of or behind them).

If Nano Banana isn't transparent-capable in your session: ask for a pure magenta (#FF00FF) background instead, and Claude keys it out. If a cut-out comes back redrawn (different from the master): don't fight it. Claude cuts that object out of the master directly (segmentation), which is guaranteed identical.

## Step 5: Panel close-ups (edit mode, master + the object's cut-out attached)
For the object panels (spec §3.3), one per clickable object:
> "Draw a close-up comic panel of this exact {OBJECT} from the attached room, in exactly the same inking, colours and halftone style, filling the frame, slightly dynamic angle, with a few action lines. No text. 4:3."

Save as `panel_{id}.png`.

## Step 6: Light pools are NOT painted
Paint the master with lamps glowing, but the coloured light pools in the live site are made in code (additive overlays) so the lantern can change colour and the hover effects stay clean. If the painted pools fight with the code pools, ask for: "Same image but with neutral lighting: remove the coloured light pools, keep the lamps themselves glowing."

## Step 7: The print edition
The master image itself (step 1–2) is the no-3D fallback: one picture with clickable hotspots. Nothing extra to generate.

---

## What Claude does with these files
1. Keys out backgrounds, trims and aligns every cut-out to the master's pixel positions (so stacking them rebuilds the master exactly).
2. Places each layer as a plane at a depth from the brief's z positions, so the look-around shows parallax, and applies the same shader stack as the three.js build (boiling ink, halftone, misregistration, theme remap).
3. Implements the same `createRoom` API from the brief, so either build plugs into the site.
