# Chapter 2 Implementation Prompt: The Exile (The Canyons of Madyan)

Build **Level 2 — The Exile** inside the existing **Ashes of Misr** Phaser 3 + TypeScript codebase (`640×360` internal resolution, `pixelArt: true`, `roundPixels: true`, dark hi-bit *Blasphemous*-inspired aesthetic).

Keep all existing systems intact (TitleScene, ChroniclesScene, `localStorage` persistence, AudioSynth, mobile touch controls, and ornate bronze/gold UI). Ensure clearing Level 2 unlocks **Chapter 2 in the Chronicles** and progresses to Level 3.

---

## 1. Visual Tone, Color Palette & Atmosphere
- **Time & Mood:** Harsh, sun-bleached desert exile gradually shifting to cool, quiet indigo dusk as the player nears the oasis. High foreground contrast, vast empty scale in the background.
- **Color Palette (No pure `#000000`):**
  - Dynamic sky gradient (shifts as player progresses right):
    - *Zone 1–2 (Harsh Noon/Afternoon):* `#2b211a` (dusty upper sky) → `#7a5333` (ochre haze) → `#c28e54` (bleached horizon).
    - *Zone 3–4 (Oasis Dusk):* `#0f111c` (deep indigo) → `#292638` (twilight violet) → `#6e4e44` (fading ember horizon).
  - Canyon sandstone & ledges: `#36261d` base, chipped sunlit rim highlights (`#9e734c`), deep cracked crevices (`#17110e`).
  - Oasis elements (Zone 3–4): Muted dark palms (`#182920`), stone well brickwork (`#4a413b`), faint shimmering water reflection (`#23404d`).
- **Parallax Layers:**
  1. Distant jagged desert mesas and wind-carved cliffs (`35%` contrast, hazy tint).
  2. Mid-ground wind-swept stone arches and blowing dust ribbons.
  3. Playable foreground: Cracked canyon ledges, crumbling rock bridges, weathered wooden shepherd fences, and desert shrubs.
- **Ambient Particles & Audio:** Horizontal wind-blown sand streaks, subtle dust puffs on landing, and a low hollow canyon wind drone via `AudioSynth` (shifting to faint crickets/calm night air in Zone 4).

## 2. Core Gameplay Loop: Survival Platforming & Light Combat
Chapter 2 introduces **weighty melee combat** (without the Staff Pulse yet, which unlocks in Chapter 3) alongside environmental survival:
- **Re-enable Slash & Parry:** Player can use their 3-hit **Slash** (`J` / `Z` / Left Click), **Parry** (`K` / `X`), and **Dash/Roll** (`Shift` / `C`). Keep **Staff Pulse** locked/dimmed in the HUD.
- **Dynamic Wind Gusts:** Periodic directional gusts in exposed canyon gaps push the player gently backward and spawn heavier horizontal sand particles—teaching timed jumps and dashes.
- **Push/Pull Heavy Stone Mechanic:** Used for the iconic **Well-Stone** puzzle in Zone 3. Holding `[E]` or pushing against the stone slowly moves it with gritty scraping SFX, dust particles, and slight camera rumble.

## 3. Enemies & Hazards
1. **Desert Raider (Light Melee Enemy):**
   - Tattered cloak silhouette, curved bronze dagger/scimitar.
   - **Telegraph:** Raises blade with a brief amber glint (`400ms`) before slashing. Parryable for an instant stun and crisp gold spark.
2. **Canyon Stalker / Sand Hound (Fast Low Enemy):**
   - Lunges low across flat ledges after a brief crouch telegraph (`350ms`). Easy to punish with a well-timed jump-slash or dodge roll.
3. **Crumbling Sandstone Bridges:**
   - Shake and drop small pebble particles for `600ms` after the player steps on them before collapsing into the canyon chasm below. Respawn after `3.5s`.

## 4. Level Layout & Environmental Pacing (4 Seamless Zones)
Build the level as a continuous horizontal stage (~`3600px` wide) with 3 lit stone-lantern checkpoints:
- **Zone 1 — The Eastern Flight (`0–900px`):** Exiting the distant shadow of Egypt into sun-bleached canyons. Teaches Slash/Parry against the first **Desert Raider** and introduces wind-swept jumps. Trigger **Opening Caption**.
- **Zone 2 — Wind-Carved Ravine (`900–2000px`):** Vertical canyon platforming over crumbling stone bridges, periodic wind gusts pushing against jumps, two **Canyon Stalkers**, and a **Desert Raider** guarding a narrow arch.
- **Zone 3 — The Stone Well (`2000–2900px`):** The sky visibly cools toward indigo dusk. Wind calms. Features the **Heavy Well-Stone** puzzle: player must push/heave the massive weathered stone off the sealed well opening to reveal the oasis spring and unlock the gate/path forward. Trigger **Mid-Level Caption** and include the inspectable **Relic Landmark**.
- **Zone 4 — Oasis Under Stars (`2900–3600px`):** Pure quiet atmosphere—zero enemies. Palm silhouettes sway beneath a deep starry sky. A warm campfire/lantern glows softly near a solitary shade tree and resting stone. Reaching it triggers the **Ending Caption**, slowly pans up toward the distant dark silhouette of Mount Tur, and saves Level 2 complete to `localStorage`.

## 5. Exact Lore, Captions & Codex Data
Wire these exact strings into `src/levels/levelData.ts` (never visually depict any Prophet):

- **Opening Caption (Zone 1):**
  `"Behind him stood the gates of bronze. Ahead, only sand, silence, and the weight of flight."`
- **Mid-Level Caption (Zone 3 — At the Well):**
  `"Strength is not measured in empires. It is measured in who moves the stone for the weary."`
- **Ending Caption (Zone 4 — Under the Stars):**
  `"Ten harvests beneath open stars. Before a man is called to confront a crown, he learns to tend a flock."`
- **Inspectable Landmark (Zone 3 — Optional `[E]` / Tap Prompt):**
  - Name: `The Heavy Well-Stone`
  - Text: `"Worn smooth by generations of hands, yet too heavy for the weak to stir alone."`
- **Chronicle Entry (Unlocked on Clear):**
  - Title: `II. The Exile`
  - Body: `"Cast out from the wealth of the palace after defending an oppressed soul, the traveler fled eastward across unforgiving canyons into Madyan. Hungry, bruised, and shelterless, he rested beneath a single shade tree and prayed for whatever good might come. There, at a crowded well blocked by a heavy stone, he aided two sisters whose flock waited in the dust. In Madyan, pride was stripped away—replaced by quiet labor, patience, and years of exile under the desert sky."`

## 6. Mobile & UI Details
- On touch devices, restore the ornate bronze/gold **Slash**, **Parry**, and **Dash** buttons (keep **Staff** hidden/dimmed).
- When next to the **Heavy Well-Stone** or the **Landmark**, display a clean diegetic `[E]` / tap prompt icon floating gently above the stone.

## 7. Verification
- Runs cleanly with `npm run dev` with zero TypeScript errors.
- Sky gradient smoothly transitions from dusty ochre to indigo dusk as the player moves right.
- Player can fight/parry Desert Raiders, cross wind-swept crumbling bridges, push the Heavy Well-Stone off the well, trigger all 3 captions, unlock Chapter 2 in `localStorage`, and read it inside `ChroniclesScene`.