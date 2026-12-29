# Chapter 3 Implementation Prompt: The Sacred Valley (Tuwa at Night)

Build **Level 3 — The Sacred Valley** inside the existing **Ashes of Misr** Phaser 3 + TypeScript codebase (`640×360` internal resolution, `pixelArt: true`, `roundPixels: true`, dark hi-bit *Blasphemous*-inspired aesthetic).

Keep all existing systems intact (TitleScene, ChroniclesScene, `localStorage` persistence, AudioSynth, mobile touch controls, and ornate bronze/gold UI). Ensure clearing Level 3 **permanently unlocks the Staff Pulse (`L` / touch button)** in `GameState`, unlocks **Chapter 3 in the Chronicles**, and progresses to Level 4.

---

## 1. Visual Tone, Color Palette & Atmosphere
- **Time & Mood:** Freezing desert night on the jagged slopes of Mount Tur—mystical, austere, silent, and awe-inspiring. **Zero combat.** Pure atmosphere, environmental struggle, and light.
- **Color Palette (No pure `#000000`):**
  - Night sky gradient: `#06080f` (deep zenith) → `#0e1424` (cold cobalt) → `#1d2838` (freezing mist near the cliffs).
  - Jagged mountain rock & basalt ledges: `#14131a` base, icy blue-slate rim highlights (`#3a4659`), warm golden rim-light (`#e8a848`) as the player climbs closer to the peak.
  - The Distant Firelight (Summit): Warm flickering ember gold (`#e8a848`), deep amber (`#b85e24`), soft pale ivory core (`#fff1d0`)—**represented strictly as a solitary, glowing fire silhouette on a tree/ridge**, never depicting any Prophet.
- **Parallax Layers:**
  1. Faint, crisp starfield above towering black mountain silhouettes.
  2. Mid-ground jagged ridge lines and drifting freezing mist bands (`alpha: 0.18`).
  3. Playable foreground: Narrow basalt rock ledges, weathered stone cairns, wind-bent dry shrubs, and ancient cracked stair-steps near the summit.
- **Dynamic Lighting Shift:** As the player ascends, the entire level's cold cobalt lighting gradually warms from the **top-right**, with soft additive amber rays spilling down from the summit.
- **Ambient Particles & Audio:** Diagonal sleet/frost and biting wind streaks. Audio via `AudioSynth` features a deep howling mountain wind that **gradually fades to pure, solemn silence** in Zone 4 (the summit).

## 2. Core Gameplay Loop: Vertical Ascent & Relic Unlock
Unlike Chapters 1 (stealth) and 2 (desert combat), Chapter 3 is a **tense vertical platformer**:
- **Zero Enemies:** Disable enemy spawns. Temporarily mute **Slash** and **Parry**—the player is here to endure the climb, not fight.
- **Freezing Wind Mechanics:** Strong periodic gusts sweep across exposed cliff ledges, pushing the player sideways and whipping their cloak violently. The player must duck behind **Stone Windbreaks / Boulders** or time jumps/dashes between gusts.
- **Slick / Crumbling Cliff Edges:** High-altitude shale ledges tilt slightly and drop gravel particles after `500ms` of standing, keeping upward momentum brisk.
- **Unlocking the Staff Pulse (`L` / Touch Button):** At the summit (Zone 4), reaching the glowing **Staff Relic** triggers a solemn flash of warm light, plays a resonant harmonic chime, lights up the **Staff icon** in the ornate bronze HUD, and enables the **Staff Pulse** (`L` or touch button)—a shockwave of golden light that pushes back darkness/illusions and breaks shadowed barriers for the rest of the game.

## 3. Level Layout & Environmental Pacing (4 Seamless Zones)
Build the level as a continuous **vertical + diagonal ascent** (~`2200px` wide × `1600px` tall) with 3 stone-lantern checkpoints:
- **Zone 1 — The Frozen Foothills (`Bottom: y=1400–1100`):** Cold cobalt darkness. Player follows a tiny, flickering golden glow high on the mountain ridge in the background. Teaches wind gusts and crouching behind stone windbreaks. Trigger **Opening Caption**.
- **Zone 2 — The Wind-Lashed Cliffs (`y=1100–700`):** Steep vertical zig-zag platforming across narrow basalt ledges and crumbling shale outcrops. Gusts grow stronger with audible wind swells and denser frost particles.
- **Zone 3 — The Threshold of Tuwa (`y=700–350`):** Wind abruptly softens. Warm amber rim-light begins illuminating the edges of every rock ledge from above. Features ancient worn stone steps and the inspectable **Relic Landmark** (*The Shepherd's Staff*). Trigger **Mid-Level Caption**.
- **Zone 4 — The Solitary Flame (`Summit: y=350–120`):** Complete silence except a soft low ambient hum. A flat, dark basalt plateau overlooking a sea of clouds beneath crisp stars. Ahead stands a solitary **unconsumed glowing fire** (pure atmospheric pixel art + additive light halo). Approaching it triggers a gentle golden light swell, unlocks the **Staff Pulse**, triggers the **Ending Caption**, saves Level 3 complete + `staffUnlocked: true` to `localStorage`, and fades smoothly to the chapter transition.

## 4. Exact Lore, Captions & Codex Data
Wire these exact strings into `src/levels/levelData.ts` (never visually depict any Prophet):

- **Opening Caption (Zone 1):**
  `"The night pressed cold against the mountain. In the distance, a single flame refused the dark."`
- **Mid-Level Caption (Zone 3 — Threshold of Tuwa):**
  `"Put off your sandals. The ground beneath this ash remembers no kings."`
- **Ending Caption (Zone 4 — Staff Relic Unlocked):**
  `"What you hold for leaning shall now strike through illusion."`
- **Inspectable Landmark (Zone 3 — Optional `[E]` / Tap Prompt):**
  - Name: `The Shepherd's Staff (Asa)`
  - Text: `"Plain wood shaped by years of quiet travel. In the valley of Tuwa, it learned a heavier purpose."`
- **Chronicle Entry (Unlocked on Clear):**
  - Title: `III. The Sacred Valley`
  - Body: `"Lost in the freezing dark near Mount Tur, a traveler sought nothing more than a glowing ember to warm his family. Yet the fire did not consume the wood—it crowned the silence of the sacred valley of Tuwa. There, stripped of worldly trappings, he was entrusted with a message for the proudest throne on earth. What looked like an ordinary shepherd’s staff became a sign that would answer bronze spears and sorcery alike."`

## 5. Mobile & UI Details
- On touch devices, hide **Slash** and **Parry** during the climb and show **Jump**, **Dash**, and **Crouch/Brace** (to hunker behind boulders against the wind).
- The moment the player reaches the summit relic, briefly illuminate the **Staff Pulse** icon in the top-left ornate bronze HUD with a subtle golden pulse animation.

## 6. Verification
- Runs cleanly with `npm run dev` with zero TypeScript errors.
- Player can ascend all 4 zones, brace behind stone windbreaks during gusts, inspect the Staff landmark, reach the glowing summit flame, hear the wind fade to silence, trigger all 3 captions, unlock `staffUnlocked: true` and Chapter 3 in `localStorage`, and read it inside `ChroniclesScene`.