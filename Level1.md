# Chapter 1 Implementation Prompt: The Reed Basket (The Nile at Dawn)

Build **Level 1 — The Reed Basket** inside the existing **Ashes of Misr** Phaser 3 + TypeScript codebase (`640×360` internal resolution, `pixelArt: true`, `roundPixels: true`, dark hi-bit *Blasphemous*-inspired aesthetic).

Keep all existing systems intact (TitleScene, ChroniclesScene, `localStorage` persistence, AudioSynth, mobile touch controls, and ornate bronze/gold UI). Wire Level 1 to be playable directly from Level Select / New Game, and ensure clearing it unlocks **Chapter 1 in the Chronicles** and progresses to Level 2.

---

## 1. Visual Tone, Color Palette & Atmosphere
- **Time & Mood:** Pre-dawn on the flooded banks of the Nile—quiet, melancholic, and tense. High foreground contrast, muted atmospheric background.
- **Color Palette (No pure `#000000`):**
  - Deep dawn sky gradient: `#0a0d14` (top indigo) → `#1a2430` (misty slate) → `#3d4a52` (low river haze) → `#9c7a4c` (subtle pale gold on the distant horizon).
  - Nile water: `#0d1e26` with animated horizontal shimmer lines (`#1c3842` and faint gold reflections).
  - Stone banks & ruined piers: `#1e1b20` base, chipped top rim highlights catching dawn light (`#5e5a56`), dark moss/wet mud accents (`#1d2e26`).
  - Tall papyrus reeds: `#162922` / `#234034` with subtle wind-sway animation.
- **Parallax Layers:**
  1. Distant horizon glow + faint, massive Egyptian palace pylons/obelisks silhouetted in mist (`35%` contrast).
  2. Mid-ground drifting fog bank (`alpha: 0.25`) + distant silent wooden barges.
  3. Playable foreground: Flooded stone piers, wet mud banks, crumbling low walls, and hiding reed clusters.
- **Ambient Particles & Audio:** Soft drifting river mist, occasional distant fireflies/ash specks, subtle water-lap and low wind drone via `AudioSynth` (Web Audio API).

## 2. Core Gameplay Loop: Stealth & Atmospheric Platforming
Unlike Level 4's heavy combat, Chapter 1 is about **vulnerability, timing, and tension**:
- **No heavy sword combat needed** (disable or mute Slash/Staff Pulse for this chapter; focus on movement, Jump, Dash/Roll, and a new **Crouch/Hide** mechanic using `S` / `Down` or a dedicated touch button).
- **Reed Hiding Mechanic:** When the player crouches or stands still inside **Tall Papyrus Reed clusters**, they blend into shadow (`alpha: 0.45`, subtle dark silhouette tint, small eye/cloak indicator). While hidden, patrol barge torchlight beams pass harmlessly overhead.
- **Rising/Falling Water Hazards:** Sections with broken piers above the dark Nile. Falling in triggers a quick splash, minor HP loss (or instant reset to the last dry stone checkpoint with a brief screen fade).

## 3. Patrols & Hazards
1. **Royal Patrol Barge (Moving Enemy/Hazard):**
   - A dark wooden Egyptian barge gliding silently across the water/mid-ground in the background/foreground lane.
   - Carries a **Bronze Torch Guard** sweeping a **visible, soft-edged amber light cone** (`#e8a848`, additive blend, low alpha).
   - **Detection:** If the player enters the light cone *without* being hidden in reeds, the cone flashes crimson (`#8f2d2d`), a sharp brass warning chime plays, and a fast **spear volley** strikes that position—forcing the player to dash to cover or jump behind a stone pillar.
2. **Stationary Watch-Pillar Braziers:**
   - Flickering wall-mounted torches on stone arches that cast rhythmic sweeps of light across narrow jumps; player must time dashes between sweeps.

## 4. Level Layout & Environmental Pacing (4 Seamless Zones)
Build the level as a continuous horizontal stage (~`3200px` wide) with 3 gentle checkpoints (lit/unlit stone lanterns):
- **Zone 1 — The Flooded Bank (`0–800px`):** Safe intro. Teaches movement, jumping over broken stone gaps, and crouching inside tall reeds. Trigger **Opening Caption**.
- **Zone 2 — The Barge Channel (`800–1800px`):** First patrolling Royal Barge with sweeping amber torch cone. Player dashes from stone pier to reed cluster while avoiding detection. Includes the inspectable **Relic Landmark** (*Woven Pitch-Sealed Chest*).
- **Zone 3 — The Ruined Aqueduct (`1800–2700px`):** Verticality + timing. Crumbling stone arches over deep Nile water, sweeping watch-pillar light, and two overlapping barge patrols. Trigger **Mid-Level Caption**.
- **Zone 4 — The Palace Steps (`2700–3200px`):** Reeds thin out. Massive, towering Egyptian palace gate silhouette rises ahead in the dawn haze. Ambient wind fades to calm. Reaching the steps triggers the **Ending Caption**, slowly zooms/fades on the golden silhouette of the palace column, and saves Level 1 complete to `localStorage`.

## 5. Exact Lore, Captions & Codex Data
Wire these exact strings into `src/levels/levelData.ts` (never visually depict any Prophet):

- **Opening Caption (Zone 1):**
  `"A decree carved in bronze left no cradle safe. So a mother entrusted her fear to the current."`
- **Mid-Level Caption (Zone 3):**
  `"He searched every house for a threat, blind to the reeds brushing his own stone steps."`
- **Ending Caption (Zone 4):**
  `"The river delivered him straight into the enemy's hall—where no hand dared strike him."`
- **Inspectable Landmark (Zone 2 — Optional `[E]` / Tap Prompt):**
  - Name: `Woven Pitch-Sealed Chest`
  - Text: `"Tarred against the Nile’s chill, carrying a weight heavier than gold."`
- **Chronicle Entry (Unlocked on Clear):**
  - Title: `I. The Reed Basket`
  - Body: `"In the dark dawn of Misr, Pharaoh ruled through terror, ordering the death of every newborn son of Bani Israel. Guided by divine reassurance, a mother laid her infant in a sealed chest and surrendered him to the Nile. While guards patrolled the banks with torches, his sister followed silently through the reeds. By a paradox only Providence could author, the water carried the child directly to the palace of the tyrant—where mercy overcame fear, and he was spared under the very roof that sought his end."`

## 6. Mobile & UI Details
- On touch devices, replace the unused Slash/Staff buttons with a clean **Hide / Crouch** button (with an ornate bronze/gold circular border matching the existing HUD).
- Keep the caption band bottom-center with subtle fade-in/out so it never blocks the player's footing or the barge light cones.

## 7. Verification
- Runs cleanly with `npm run dev` with zero TypeScript errors.
- Player can crouch/hide in reeds, evade barge torch cones, inspect the chest landmark, reach the palace steps, trigger all 3 captions, unlock Chapter 1 in `localStorage`, and read it inside `ChroniclesScene`.