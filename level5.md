# Chapter 5 Implementation Prompt: The Parted Sea (The Final Crossing)

Build **Level 5 — The Parted Sea** inside the existing **Ashes of Misr** Phaser 3 + TypeScript codebase (`640×360` internal resolution, `pixelArt: true`, `roundPixels: true`, dark hi-bit *Blasphemous*-inspired aesthetic).

Keep all existing systems intact (TitleScene, ChroniclesScene, `localStorage` persistence, AudioSynth, mobile touch controls, and ornate bronze/gold UI). Ensure clearing Level 5 unlocks **Chapter 5 in the Chronicles** and triggers a solemn, atmospheric **Ending / Credits** screen.

---

## 1. Visual Tone, Color Palette & Atmosphere
- **Time & Mood:** Midnight exodus shifting into a terrifying storm, then breaking into quiet, radiant dawn on the eastern shore. **Epic scale, constant forward momentum, and awe.**
- **Color Palette (No pure `#000000`):**
  - Dynamic sky gradient (shifts as the player runs right):
    - *Zone 1–2 (Stormy Midnight Shoreline & Seabed):* `#050811` (deep storm zenith) → `#0f1a2e` (midnight indigo) → `#1d3042` (moonlit sea-mist).
    - *Zone 3 (Deep Parted Trench):* `#08111f` (abyssal slate) with stark silver-white moonlight shafts (`#dce8f0`, additive blend, low alpha) cutting diagonally down through storm clouds.
    - *Zone 4 (Eastern Shore at Dawn):* `#12182b` (retreating night) → `#5e4652` (muted rose) → `#c28e54` (pale breaking dawn gold).
  - Towering Parted Water Walls (Parallax Background & Edge Framing): Deep sea-teal (`#0b2430`), mid-tone surging cyan (`#164454`), stark glowing white sea-foam crests (`#cfdce3`) animated with vertical rushing water streaks and subtle mist spray.
  - Exposed Seabed Floor: Dark wet silt (`#1c1d21`), jagged coral/rock ledges (`#2e2f33`), glistening puddles catching moonlight highlights (`#4f6d7a`), and scattered shipwrecks/salt-crusted debris.
- **Parallax Layers:**
  1. Stormy moonlit sky with drifting cloud bands (and rising dawn glow in Zone 4).
  2. **Colossal animated Water Walls** towering from the bottom of the screen to the top along the background, surging gently inward/outward with foam spray.
  3. Mid-ground jagged sea-floor rocks and sunken ruined anchors.
  4. Playable foreground: Uneven wet seabed, crumbling coral ridges, debris jumps, and shallow tide pools that splash on footsteps.
- **Ambient Particles & Audio:** Horizontal sea-spray mist, rain/foam droplets, lightning flashes in the distance. Audio via `AudioSynth` combines a **deep roaring ocean wall drone**, rhythmic distant **chariot hooves/wheels**, and swelling wind—which **abruptly cuts to a thunderous crash and pure, calm dawn silence** in Zone 4.

## 2. Core Gameplay Loop: High-Speed Chase & Deliverance
Unlike the slow stealth of Chapter 1 or the deliberate combat of Chapter 4, Chapter 5 is a **relentless horizontal chase/escape**:
- **Continuous Forward Momentum:** A wall of **advancing dark bronze chariot silhouettes** (with glowing torches, dust/spray plumes, and raised spear tips) pursues the player from the left edge of the screen. Staying ahead requires crisp **Jumping**, **Dashing (`Shift` / `C`)**, and timing.
- **Zero Stopping to Fight:** No standard melee duels. Instead, use the **Staff Pulse (`L` / Touch Button)** to:
  - Shatter **blocking rock/coral barriers** or clear surging foam obstacles mid-stride without losing speed.
  - Briefly push back/stagger **charging chariot shockwaves** or flying debris.
- **Seabed Obstacles:**
  - *Slick Wet Silt Patches:* Slightly reduce traction or slow base speed—rewarding timely **Dashes** or **Jumps**.
  - *Jagged Reef Gaps & Falling Water Debris:* Tightly telegraphed platforming jumps with brief coyote time (`120ms`).
  - *Crumbling Debris Ledges:* Snap quickly beneath the player as they sprint across.
- **Hit Handling:** Taking a hit from an obstacle stumbles the player briefly (slight speed penalty + `navigator.vibrate(25)` on mobile) and lets the chariot wall surge slightly closer. Being overtaken by the chariot wall triggers a quick screen fade and resets to the last seabed checkpoint (with generous spacing so it feels thrilling, not frustrating).

## 3. Level Layout & Environmental Pacing (4 Seamless Zones)
Build the level as a continuous horizontal chase (~`5000px` wide) with 2 quick seabed checkpoints:
- **Zone 1 — The Water's Edge (`0–1000px`):** Midnight shoreline. Distant bronze chariots thunder in from the left with torchlight flares. The player sprints into the newly parted ocean path as towering water walls rise into view. Trigger **Opening Caption**.
- **Zone 2 — The Trench Floor (`1000–2500px`):** High-speed platforming across wet silt, sunken rock arches, and shallow splashes between the massive animated walls of water. Features the **Staff Pulse** barrier breaks and the inspectable **Relic Landmark** (*Salt-Crusted Chariot Wheel*) positioned along a raised safe ridge.
- **Zone 3 — Between the Walls (`2500–4000px`):** Maximum intensity. Storm lightning flashes behind the water walls, revealing massive depth and motion. Narrow reef jumps, surging foam hazards, and a dramatic speed surge as the chariot silhouettes close the gap behind. Trigger **Mid-Level Caption**.
- **Zone 4 — The Eastern Shore (`4000–5000px`):** A steep upward rocky ramp climbs out of the seabed onto dry golden sand. **The moment the player clears the top ledge:**
  1. Freeze-frame/slow-mo pulse + thunderous roaring water SFX as the **towering walls of water collapse downward** behind the player, burying the pursuing chariot silhouettes in white foam.
  2. Audio drops to calm, gentle dawn waves and quiet wind.
  3. Sky softens to pale breaking dawn gold. Trigger **Ending Caption**, save Level 5 complete to `localStorage`, and fade into a minimalist, solemn **Chronicles Complete / Credits** screen (`ASHES OF MISR — Complete`).

## 4. Exact Lore, Captions & Codex Data
Wire these exact strings into `src/levels/levelData.ts` (never visually depict any Prophet):

- **Opening Caption (Zone 1):**
  `"Chariots thundered behind. Deep water waited ahead. Escape belonged to neither."`
- **Mid-Level Caption (Zone 3 — Inside the Parted Walls):**
  `"Two walls of dark tide stood silent as glass, holding their breath until the last step cleared."`
- **Ending Caption (Zone 4 — Eastern Shore at Dawn):**
  `"The sea kept no monument for the tyrant—only silence, salt, and a breaking dawn."`
- **Inspectable Landmark (Zone 2 — Optional `[E]` / Tap Prompt):**
  - Name: `Salt-Crusted Chariot Wheel`
  - Text: `"Half-buried in wet silt where bronze met the weight of the deep."`
- **Chronicle Entry (Unlocked on Clear):**
  - Title: `V. The Parted Sea`
  - Body: `"Under cover of night, a weary people marched out of bondage, pursued by an iron tide of chariots and spears. Hemmed in at the water’s edge with nowhere left to run, despair whispered that the journey was over. Then the sea broke open—two colossal walls of water towering like dark glass over a dry seabed path. As dawn tore through the clouds, the faithful climbed onto the far shore. Behind them, the ocean remembered its weight and closed forever over the pursuit."`

## 5. Mobile & UI Details
- On touch devices, emphasize **Jump**, **Dash**, and **Staff Pulse** in the ornate bronze/gold circular arc (hiding unused **Slash/Parry** buttons so the thumb layout stays ultra-clean for fast platforming).
- Add a subtle bottom-center **Progress / Shore Distance Indicator** (a minimalist thin bronze line showing the tiny silhouette moving from the chariot mark toward the shore mark) so players feel the escalating tension.

## 6. Verification
- Runs cleanly with `npm run dev` with zero TypeScript errors.
- Player can sprint across the exposed seabed, jump reef gaps, dash across wet silt, shatter blocking barriers with Staff Pulse, inspect the Chariot Wheel landmark, outrun the pursuing chariot wall, watch the water walls collapse on reaching the eastern shore, trigger all 3 captions, unlock Chapter 5 in `localStorage`, and view all 5 chapters inside `ChroniclesScene`.