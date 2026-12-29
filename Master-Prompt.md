# Project Prompt: Ashes of Misr (2D 8-Bit Action Platformer)

Build a web-first, single-player 2D dark-fantasy 8-bit action platformer called **Ashes of Misr** using **Phaser 3**, **TypeScript**, and **Vite**.

## 1. Core Concept & Visual Rules
- **Theme:** Solemn, atmospheric, *Blasphemous*-inspired 8-bit action platformer where a fictional unnamed traveler (**The Chronicler**) walks through echoes of the history of **Musa (AS)** in ancient Egypt (Misr).
- **Respectful Framing:** **Never visually depict any Prophet.** Tell the story strictly through oppressive environments, lighting shifts, weather, background silhouettes, and brief 1–2 line solemn lore captions triggered inside levels.
- **Internal Resolution & Scaling:** Lock the Phaser game canvas to **`320×180`** (16:9 widescreen) with `pixelArt: true`, `roundPixels: true`, and `Phaser.Scale.FIT` centered in the viewport. Disable anti-aliasing (`image-rendering: pixelated` in CSS) so every pixel stays razor sharp.
- **Aesthetic & Color Palette:** High-contrast 8-bit gothic desert palette—no pure `#000000` black. Use deep bruised indigo (`#12101a`), ash charcoal (`#241f29`), warm sandstone ochre (`#b87d4b`), rust/blood crimson (`#8f2d2d`), bone white (`#e6dfd3`), and ember gold (`#e8a848`).
- **Procedural Placeholder Pixel Art:** Generate crisp, high-contrast pixel-art sprite textures and tilemaps programmatically using Phaser's `Graphics`/`generateTexture` or offscreen canvas data so the game runs immediately with zero missing external asset files—while keeping the asset loader modular so real Aseprite/LibreSprite sprite sheets can be dropped in later.

## 2. Technical Architecture
- **Stack:** Vite + TypeScript + Phaser 3 (Arcade Physics).
- **No Backend Required:** Pure client-side static build. Save unlocked chapters, level progress, and settings in `localStorage`.
- **Clean File Structure:**
  - `src/config.ts` — Resolution (`320×180`), physics constants, color palette.
  - `src/state/GameState.ts` — `localStorage` persistence (unlocked levels, Chronicles/Lore entries).
  - `src/utils/AudioSynth.ts` — Lightweight Web Audio API retro SFX synthesizer (sword slash, parry clang, heavy hit, footstep, wind/thunder rumble, UI chime—no external MP3s required).
  - `src/entities/Player.ts` — State machine (Idle, Run, Jump, Fall, Slash, StaffStrike, Dash/Dodge, Parry, Hurt, Dead).
  - `src/entities/Enemy.ts` — Base enemy with telegraphed wind-up frames, attack hitbox, white hit-flash, and knockback.
  - `src/scenes/BootScene.ts` — Preloads/generates pixel textures and boots to Title.
  - `src/scenes/TitleScene.ts` — Atmospheric title screen (`ASHES OF MISR`, animated drifting ash particles, flickering sandstone silhouette, `PLAY`, `CHRONICLES`, `LEVEL SELECT`).
  - `src/scenes/GameScene.ts` — Main playable level scene supporting the modular stage configs below.
  - `src/scenes/ChroniclesScene.ts` — Minimalist lore codex unlocked step-by-step as levels are cleared.
  - `src/levels/levelData.ts` — Data-driven configs for all 5 levels.

## 3. Heavy *Blasphemous*-Style Combat & Movement Feel
Implement these exact "game juice" mechanics so the game feels weighty and responsive:
- **Controls:**
  - Move: `A/D` or `Left/Right`
  - Jump: `W` / `Up` / `Space` (include **coyote time** of `100ms` and **jump buffering** of `100ms`)
  - Slash (3-hit combo): `J` or `Z` or `Left Click`
  - Parry / Guard: `K` or `X` (deflects enemy strikes within a crisp timing window, triggering a gold spark and stun)
  - Dodge Roll / Dash: `Shift` or `C` (brief invulnerability frames + dust trail)
  - Staff Light Pulse (unlocked in Level 3+): `L` (breaks shadowed barriers & pushes back illusions)
- **Impact Feedback:**
  - **Hit-stop:** Freeze physics/animations for `45–65ms` on heavy hits or parries.
  - **Screen shake:** Subtle `1–2px` camera shake on impacts.
  - **Hit flash:** Flash enemies pure bone white for `80ms` when damaged.
  - **Telegraphed Attacks:** Every enemy pauses and flashes a subtle amber/red glint for `350–500ms` before swinging so combat rewards timing and parrying over button mashing.

## 4. The 5 Levels (Musa AS Story Arc)
Build **Level 4 (The Court of Iron)** first as the fully polished, playable vertical slice, and scaffold Levels 1, 2, 3, and 5 in `levelData.ts` so they are selectable and playable:
1. **Level 1 — The Reed Basket (The Nile at Dawn):** Stealth/platforming along flooded teal reed banks, patrolling barge silhouettes, dodging spear beams. No heavy combat.
2. **Level 2 — The Exile (Canyons of Madyan):** Ochre desert canyon platforming, light combat against desert raiders, and pushing a heavy stone block at the well.
3. **Level 3 — The Sacred Valley (Tuwa at Night):** Vertical cliff climb against wind particles in cobalt darkness toward a flickering golden firelight silhouette. Unlocks the **Staff Pulse** relic/mechanic.
4. **Level 4 — The Court of Iron (Egypt & The Signs) [PRIMARY VERTICAL SLICE]:**
   - Monumental sandstone pillared halls under a shifting crimson-and-ash sky with falling locust/ash particles.
   - Enemies: **Royal Spearman** (telegraphed lunge, parryable) and **Sorcerer Illusion** (fires ground-slithering shadow/serpent projectiles).
   - Multi-screen horizontal progression with crumbling platforms, torches, and a **Royal Champion / Grand Sorcerer Boss** at the end courtyard with a visible boss health bar.
   - Trigger 3 brief, solemn 1–2 line environmental captions during key room transitions.
5. **Level 5 — The Parted Sea (The Final Crossing):** High-speed chase/autoscroller across an exposed dark seabed flanked by towering animated pixel-art walls of water, fleeing advancing chariot silhouettes toward the breaking dawn.

## 5. Minimalist UI & Atmosphere
- **HUD (Top-Left, crisp pixel font):** Minimalist bone-white health bar, stamina/dash pips, and a small Staff icon (lit when unlocked). Zero cluttered modern UI.
- **Caption System:** At key narrative triggers inside a level, display a subtle bottom-center translucent band with solemn serif/pixel text that fades in/out without pausing gameplay.
- **Atmosphere Effects:** Parallax background layers (distant obelisks/mountains, mid-ground pillars), floating ash/ember particle emitters, and subtle animated torchlight flicker.

## 6. Deliverable Requirements
- Start cleanly with `npm install && npm run dev`.
- Zero TypeScript errors, zero console warnings, and smooth 60 FPS gameplay.
- Verify that the player can complete the entire **Level 4** vertical slice (fight enemies, parry, defeat the boss, see the chapter unlock saved to `localStorage`, and view it in the **Chronicles** screen).