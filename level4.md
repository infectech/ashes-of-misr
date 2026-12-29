# Chapter 4 Implementation Prompt: The Court of Iron (Egypt & The Nine Signs)

Build **Level 4 — The Court of Iron** inside the existing **Ashes of Misr** Phaser 3 + TypeScript codebase (`640×360` internal resolution, `pixelArt: true`, `roundPixels: true`, dark hi-bit *Blasphemous*-inspired aesthetic).

Keep all existing systems intact (TitleScene, ChroniclesScene, `localStorage` persistence, AudioSynth, mobile touch controls, and ornate bronze/gold UI). This is the **primary combat showcase** of the game—ensure the **Staff Pulse (`L` / touch button)** is fully enabled, clearing the boss unlocks **Chapter 4 in the Chronicles**, and progresses to Level 5.

---

## 1. Visual Tone, Color Palette & Atmosphere
- **Time & Mood:** Monumental, oppressive, brutal *Blasphemous* energy. Towering sandstone halls, flickering bronze braziers, tattered banners, and a sky visibly fracturing under the Nine Signs.
- **Color Palette (No pure `#000000`):**
  - Dynamic sky gradient (shifts as the player pushes deeper into the palace):
    - *Zone 1 (Harsh Bronze Dusk):* `#2b1f24` (dark upper sky) → `#6e3c2c` (rust sandstone haze) → `#b87d4b` (warm gold rim).
    - *Zone 2–3 (The Signs Descend):* `#180b10` (oppressive shadow) → `#591a1d` (crimson blood-sky) → `#8f2d2d` (glowing red haze over the distant Nile).
    - *Zone 4 (Darkness & Ash Boss Arena):* `#0b0910` (near-black storm) → `#24171d` (bruised ash) → flickering amber/gold highlights strictly from **bronze braziers**.
  - Playable foreground stonework: Chipped sandstone slabs (`#2e221e`), dark cracked crevices (`#120d0c`), warm top-edge rim highlights (`#9e734c`), scattered rubble debris.
- **Parallax Layers:**
  1. Distant massive pyramids, obelisks, and the crimson Nile silhouette (`30–35%` contrast).
  2. Mid-ground monumental pillared colonnades with swaying tattered royal banners.
  3. Playable foreground: Cracked temple floors, crumbling stone ledges, bronze braziers casting soft additive radial amber glow, and subtle **screen-edge vignette**.
- **Ambient Particles & Audio:** Falling ash, occasional drifting **locust silhouette specks** in Zone 2–3, ember sparks from braziers, and a heavy, ominous bronze-horn/drum ambient pulse via `AudioSynth`.

## 2. Core Gameplay Loop: Heavy Combat Gauntlet & Staff Pulse
Full combat kit is active:
- **Slash (`J` / `Z` / Left Click):** 3-hit combo with hit-stop (`45–65ms`), `1–2px` screen shake, and white enemy hit-flash (`80ms`).
- **Parry (`K` / `X`):** Deflects Royal Spearman lunges and Boss strikes with a crisp gold spark, brass clang SFX, and stun window.
- **Dash/Roll (`Shift` / `C`):** Brief invulnerability frames + dust trail.
- **Staff Pulse (`L` / Touch Button):** Now essential! Releases an expanding golden shockwave that **instantly shatters Sorcerer Illusions**, deflects ground-slithering serpent projectiles, and dispels shadowed barriers blocking doors/platforms.

## 3. Enemies & Boss Fight
1. **Royal Spearman (Armored Melee Guard):**
   - Tall, dark bronze/iron silhouette with crested helm and long spear.
   - **Telegraph:** Pulls spear back with an amber/red glint (`450ms`) before executing a fast forward lunge. Parryable for an instant stagger.
2. **Sorcerer Illusion (Ranged / Trickster Enemy):**
   - Cloaked, drifting mirage silhouette pulsing with faint sickly violet/amber dust.
   - **Attacks:** Fires fast, low **ground-slithering shadow/serpent projectiles** that the player must jump over, parry, or clear with the **Staff Pulse**.
   - **Weakness:** Taking a **Staff Pulse** hit immediately shatters its illusion veil (bonus damage + stun).
3. **Boss — The Royal Champion (Zone 4 Courtyard):**
   - Towering armored guardian wielding a massive bronze halberd/khopesh, framed by an ornate top-center **crimson & gold boss health bar (`ROYAL CHAMPION`)**.
   - **Phase 1 (100%–50% HP):** Deliberate, heavy telegraphed 2-hit cleave, leaping slam (spawns small ground dust wave), and spear lunge.
   - **Phase 2 (<50% HP):** Sky darkens further, braziers flare higher, ash/locusts intensify. Adds a **Mirage Summon** (spawns 1–2 Sorcerer Illusion projectiles alongside his attacks), rewarding smart **Parry + Staff Pulse** play.

## 4. Level Layout & Environmental Pacing (4 Seamless Zones)
Build the level as a continuous horizontal temple gauntlet (~`4200px` wide) with 3 lit stone-lantern checkpoints:
- **Zone 1 — The Outer Colonnade (`0–1100px`):** Entering the monumental bronze gates. First **Royal Spearman** patrol and a shadowed barrier requiring **Staff Pulse (`L`)** to shatter. Trigger **Opening Caption**.
- **Zone 2 — Hall of Sorcerers (`1100–2400px`):** Sky deepens to crimson. Pillared gallery with crumbling elevated platforms, two **Sorcerer Illusions**, and overlapping **Royal Spearmen**. Includes the inspectable **Relic Landmark** (*Shattered Sorcerer's Rod*). Trigger **Mid-Level Caption**.
- **Zone 3 — The Nine Signs Gallery (`2400–3300px`):** Heavy ash and locust particles sweep the screen. Rapid platforming across collapsing sandstone arches under flickering red-lit obelisks, leading to the sealed boss gate (shattered with Staff Pulse).
- **Zone 4 — The Throne Courtyard (`3300–4200px`):** Boss arena flanked by tall bronze braziers and colossal dark pillars. Trigger **Boss Room Caption** as the **Royal Champion** drops in. Defeating him triggers a dramatic hit-stop + collapse animation, plays the **Ending Caption**, saves Level 4 complete to `localStorage`, and transitions toward Level 5.

## 5. Exact Lore, Captions & Codex Data
Wire these exact strings into `src/levels/levelData.ts` (never visually depict any Prophet):

- **Opening Caption (Zone 1):**
  `"Stone obelisks do not tremble until the river beneath them turns to rust."`
- **Mid-Level Caption (Zone 2 — Hall of Sorcerers):**
  `"Illusion needs smoke, spectacle, and a crowd. Truth only needs to step forward."`
- **Boss Room Caption (Zone 4 — Royal Champion):**
  `"When the kingdom bled and the sky fell dark, the throne called on iron to silence the sky."`
- **Ending Caption (Boss Defeated):**
  `"A crown forged in arrogance breaks the moment it mistakes itself for eternal."`
- **Inspectable Landmark (Zone 2 — Optional `[E]` / Tap Prompt):**
  - Name: `Shattered Sorcerer's Rod`
  - Text: `"Painted to mimic life, hollow beneath the lacquer. It crumbled the instant truth touched the floor."`
- **Chronicle Entry (Unlocked on Clear):**
  - Title: `IV. The Court of Iron`
  - Body: `"Returning to the monumental courts of Misr, the message was met not with humility, but with mockery and chains. Pharaoh summoned his finest sorcerers to dazzle the realm with moving illusions—yet every false serpent vanished before a single true sign. As pride hardened the palace heart, the land itself testified: the Nile ran crimson, ash and locusts swallowed the light, and stone halls shook under the weight of nine clear signs. Still, the throne refused to yield."`

## 6. Mobile & UI Details
- On touch devices, display the full **4-button ornate bronze/gold arc** (**Jump**, **Slash**, **Parry**, **Dash/Staff**) with generous hitboxes and low resting opacity (`45–55%`).
- Trigger `navigator.vibrate(25)` on parries, Staff Pulse shatters, and heavy boss hits (when supported).

## 7. Verification
- Runs cleanly with `npm run dev` with zero TypeScript errors.
- Sky shifts from bronze dusk to crimson blood-sky and darkened ash storm as the player progresses.
- Player can use Slash, Parry, Dash, and Staff Pulse to shatter barriers/illusions, inspect the Sorcerer's Rod landmark, defeat the two-phase Royal Champion boss, trigger all 4 captions, unlock Chapter 4 in `localStorage`, and read it inside `ChroniclesScene`.