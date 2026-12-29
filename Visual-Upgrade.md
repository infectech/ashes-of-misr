# Visual Overhaul Prompt: Ashes of Misr → Hi-Bit *Blasphemous* Style

Upgrade the existing **Ashes of Misr** Phaser 3 + TypeScript project from blocky `320×180` 8-bit visuals to a dark, oppressive, **hi-bit gothic desert** aesthetic inspired by *Blasphemous* (high pixel density, deep shadows, organic broken stonework, dramatic lighting, and ornate bronze/gold UI).

Keep all existing gameplay mechanics, physics, level logic, and `localStorage` persistence intact—this prompt focuses on **resolution, visual depth, lighting, and UI polish**.

## 1. Upgrade Internal Resolution & Scaling
- Change the Phaser canvas internal resolution from `320×180` to **`640×360`** (4× the pixel density, still crisp 16:9 widescreen).
- Keep `pixelArt: true`, `roundPixels: true`, and `Phaser.Scale.FIT` centered with `image-rendering: pixelated`.
- Scale existing physics speeds, jump heights, camera bounds, hitboxes, and entity sizes cleanly (approx. `2×`) so the game feel and combat timing remain identical.

## 2. Lighting, Shadows & Depth Separation (*Blasphemous* Contrast Rule)
Stop rendering the entire scene at even brightness. Create strong **foreground-to-background separation**:
- **Deep Shadows:** Darken the sky gradient and shift mid-ground/background layers to muted, near-black bruised indigos, deep umbers, and dark ash tones (`#0b0910`, `#18131d`, `#2b1f24`).
- **Darken Parallax Layers:** Apply dark tint/opacity reduction (`30–45%` darker) to distant pyramids, obelisks, and background pillars so the playable foreground pops immediately.
- **Dynamic Lighting & Vignette:**
  - Add a **soft radial flickering torchlight glow** (additive blend mode, warm amber `#e8a848`) around every brazier and torch.
  - Add a subtle **screen-edge vignette** (darkened corners) so focus stays locked on the center combat arena.
  - Keep drifting ash/ember particles subtle, multi-sized, and softly lit near torches.

## 3. Organic, Hand-Crafted Feel (Eliminate Flat Rectangles)
Where procedural placeholder art is still used, upgrade it immediately AND prepare clean sprite-sheet loading hooks:
- **Modular Sprite/Tileset Pipeline:** Update `BootScene` so it loads real PNG sprite sheets / tilesets from `public/assets/` if present, with a graceful fallback to upgraded textures.
- **Broken Foreground Stonework:** Replace flat rectangular brick tiles with **chipped, irregular stone slabs**, subtle surface cracks, bevel highlights along the top edge (catching warm rim light), dark shadow under-edges, and scattered rubble/debris props on the floor.
- **Anatomical Character Silhouettes:** Replace blocky box-head characters with **taller, proportioned hi-bit silhouettes** (flowing tattered cloak, curved bronze/steel sword/spear, distinct helmet/crown, layered armor shading, and crisp rim-light highlights).
- **Rich Architectural Props:** Add tattered hanging banners with swaying animation, cracked sandstone pillars with carved Egyptian relief lines, burning bronze braziers, and weathered stone pedestals.

## 4. Ornate Egyptian Bronze/Gold UI Overhaul
Replace all flat rectangular HUD bars and buttons with an **ornate, dark-fantasy ancient Egyptian aesthetic**:
- **Player HUD (Top-Left):** Wrap the health bar and stamina/dash pips in a sculpted **bronze/gold frame** with subtle corner bevels and a crisp Staff relic emblem.
- **Boss Health Bar (Top-Center):** Thin, solemn crimson bar inside a dark-bordered gold filigree frame, paired with crisp serif or high-res pixel typography (`ROYAL CHAMPION`).
- **Mobile Touch Controls (when visible):** Style the virtual buttons as **thin, ornate bronze/gold circular rings** with clean minimalist icons and low resting opacity (`45–55%`), matching *Blasphemous* Mobile so they never clutter the art.

## 5. Deliverable
- The game starts cleanly with `npm run dev` with zero TypeScript errors.
- Level 4 (*The Court of Iron*) showcases the full `640×360` resolution, deep moody lighting, flickering braziers, dark vignette, broken stonework, and ornate bronze/gold HUD.