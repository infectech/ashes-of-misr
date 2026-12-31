# Ashes of Misr

A single-player action platformer built with Phaser 3 Arcade Physics, TypeScript and Vite. The fictional Chronicler walks through five landscapes; no Prophet is represented on screen. The text is original narrative, not scripture.

## Play locally

Use a current Node.js LTS (22.12+ or 24) and run:

```sh
npm install
npm run dev
```

Open the URL Vite prints. **New Game** starts Chapter I, The Reed Basket. **Continue** resumes the saved chapter and checkpoint and is disabled until you start a run. Starting over asks before replacing a later checkpoint and keeps your unlocked Chronicles. Use **Level Select** to replay a chapter. All chapters are available for preview, while clearing each one records its Chronicle and unlocks the next chapter in the campaign. The active checkpoint, cleared chapters, campaign unlocks and sound setting are kept in `localStorage` under `ashes-of-misr-save` on the current origin. Choosing a chapter manually resets the active checkpoint, not the Chronicles.

| Input | Action |
| --- | --- |
| Arrows or W/S, Enter | Navigate and confirm; click menu items to select directly |
| A/D or left/right | Move; push the well stone by walking against it |
| W, up or Space | Jump |
| S or Down (Chapters I, III) | Crouch and creep; stand still or crouch inside tall reeds to hide; brace in the lee of a boulder on Mount Tur |
| E or tap (all chapters) | Read a nearby scroll or inspect a landmark; in Chapter II, hold to heave the stone, or hold and walk away to pull |
| 1, 2, 3 in Chronicles | Reopen a discovered scroll. Press Enter, Space, E or Esc to close it. |
| J, Z or left mouse (Chapters II, IV) | Slash; tap again as the swing finishes to chain three hits |
| K or X (Chapters II, IV) | Parry just before a strike lands |
| Shift or C | Dash with brief invulnerability; gold pips recharge |
| L | Staff pulse after the summit relic (permanently saved); clears shadow seals and repels illusions |
| Esc | Pause, resume or return from a menu |
| F | Toggle desktop fullscreen (also available on the title screen) |
| M | Mute or restore music and effects |
| H on the title screen | Show controls |
| T or tap the difficulty on the title screen | Choose difficulty, reduced motion and relics |

Desktop play requests fullscreen when you start or resume, falling back to a fitted canvas if the browser disallows it. Rotate touch devices to landscape to play. Turning back to portrait suspends gameplay and silences the mix until the game is visible again.

Each chapter opens with a 2.8-second title card, then a playable approach with a witness and two checkpoints. The first scroll lies along the main path. Climb the upper ledges for the second, or take the lower path to continue. After the midpoint fade, look for the third scroll. Discoveries are saved immediately, even before the chapter is complete.

## Trial of Iron

Story, Standard (default) and Trial grant 8, 6 and 4 health respectively. Trial limits you to two dashes and has the shortest parry window. Reduced motion follows the device preference until changed. It removes camera shake, full-screen lightning flashes and combat hit-stop, and reduces particles. Settings persist across runs.

Read the second scroll in each chapter to unlock its relic. Equip up to two from the title screen. The Reed Band slows detection, Desert Sandals shorten dash recharge, the Traveler’s Cloak reduces wind and prevents frost from draining dash charges, the Bronze Bracer builds enemy posture damage faster, and the Salt Pendant halves stumble time during the crossing.

Watch for glowing vents, falling stones and lightning markers. Jump over flames, move clear of marked ground or dash through the strike. On the peaceful ascent, brace against frost with S or Down. During the sea chase, lightning costs time instead of health.

In Chapters II and IV, defeat the Ravine Warden and Iron Marshal to leave their respective approaches. Both chain attacks when wounded. The Marshal guards frontal attacks and sends out a ground wave. Fill the amber bar beneath enemy health with strikes, parries or a pulse against a raised guard. Strike again while **BROKEN** is visible for bonus damage. Parry arrows to return them and dodge the executioner’s red-marked axe blow.

## Chapter I — The Reed Basket

Follow the Nile from the flooded bank through the barge channel and ruined aqueduct to the palace. The closed eye marks concealment. Hold the eye button on touchscreens to creep. A crimson beam and brass warning mark a spear target: dash away, take shelter behind a pillar or hide in papyrus. Falling in the water returns you to the most recent of three stone lanterns. The chest is optional. Reaching the palace steps records the Chronicle and unlocks Chapter II after the closing shot.

## Chapter II — The Exile

Cross the Canyons of Madyan, following three stone lanterns. Parry a raider just as the amber glint fades, and jump or dash when a hound springs. Gusts blow left across the gaps. A shaking bridge gives you 600 ms to jump, then returns 3.5 seconds after it falls.

At the well, tap the floating prompt or press E to read the inscription. Walk against the stone or hold the prompt or E to move it. Once the spring flows, jump over the stone and follow the open path to the fire. The closing shot unlocks the Chronicle and continues the campaign into Chapter III.

## Chapter III — The Sacred Valley

Climb Mount Tur across four seamless zones in a 2,200 × 1,600 pixel map. There are no enemies; Slash and Parry are disabled. Hold S/Down (or the brace ring) on the **left side of a boulder** to shelter from leftward gusts. Time jumps and dashes between wind swells. Shale ledges tilt, shed gravel and collapse after 500 ms of continuous standing; they return after a short interval. Three stone lanterns save your ascent.

Press E or tap the staff landmark at the Threshold of Tuwa to inspect it. Wind and frost fade out as you approach the summit. Reaching the solitary flame awakens the Staff Pulse, immediately saves `staffUnlocked: true` and Chapter III’s Chronicle, and transitions to Chapter IV after the closing caption. Press L or tap the newly lit staff ring to try the pulse before the fade. Existing saves that already cleared Chapter III inherit the unlock.

## Chapter IV — The Court of Iron

A 4,200-pixel combat gauntlet crosses the Outer Colonnade, Hall of Sorcerers, Nine Signs Gallery and Throne Courtyard. Bronze dusk gives way to crimson skies and an ash storm. Three lit stone lanterns restore health and dash charges and save progress. Old placeholder-map checkpoints safely restart at the new entrance.

All combat abilities are enabled, including Staff Pulse on direct Chapter IV entry. Press L to shatter both shadow doors and sorcerer illusions, or reflect serpent projectiles back into enemies. Inspect the shattered rod with E or its touch prompt. Jump quickly between the Gallery’s collapsing arches. The Royal Champion chooses a two-strike cleave, long lunge or leaping dust-wave slam based on your position. At 65% health he adds mirage serpents. At 30% he closes distance faster and shortens his recovery. Parry the telegraphed strikes for a long punish window, and jump or pulse the ground waves. Defeating him plays the collapse and ending caption, saves Chapter IV’s Chronicle and unlocks the fifth chapter.

On mobile, the four combat rings are Jump, Slash, Parry and **tap Dash / hold Staff Pulse**. Hold the dash ring for 280 ms to pulse instead of dashing. All rings rest at 50% opacity.

## Chapter V — The Parted Sea

A 5,000-pixel, four-zone escape runs from midnight shoreline through the parted trench to the eastern dawn. The Chronicler runs forward automatically: A/Left eases the pace and D/Right accelerates slightly. Jump with Space/W/Up (120 ms coyote time), dash across wet silt with Shift/C, and cast L without losing forward momentum to shatter coral barriers, disperse foam, repel shockwaves and clear falling debris. Slash and Parry are disabled. Pale reef edges mark jumps; amber falling-debris markers give advance warning. Crumbling coral collapses after 340 ms.

Two seabed checkpoints restore the chase after a fall or capture, with a quick fade rather than a death menu. Obstacle hits cost time and pursuit distance, not health. The optional **Salt-Crusted Chariot Wheel** sits on the raised trench ridge: E or its tap prompt pauses the pursuit for safe reading; E/Space/Esc closes it early. Mobile exposes only movement, Jump, Dash and Staff Pulse. A bronze distance line tracks the crossing.

Clearing the eastern ledge holds the frame, collapses the sea over the chariots, silences the storm and reveals dawn. The exact closing lore saves Chapter V’s Chronicle, then fades into **ASHES OF MISR — Complete**, with Chronicles, replay and title actions. The fifth Chronicle wraps like the other four. Earlier placeholder-map checkpoints migrate safely to the entrance.

## Build and verify

- `npm run build` runs strict TypeScript checks and emits the static game in `dist/`. Serve that directory over HTTP, or use `npm run preview` locally.
- `npm test` (or `npm run test:court`) uses Playwright with installed Google Chrome to verify Chapter IV combos, parries, pulse shatters/reflections, the rod, lantern persistence, keyboard-driven arch traversal, all three boss phases and attacks, the collapse, Chronicle unlock, Level V entry and four-button mobile controls. It starts and stops a separate local Vite server. Set `BROWSER_CHANNEL` to `msedge` if using Edge.
- `npm run test:trial` checks saved equipment and difficulty, reduced motion, combat mechanics, miniboss follow-ups and frost protection.
- `npm run test:routes` traverses both paths of all five approaches, checking the witnesses, shrine access, checkpoints and midpoint transitions.
- `npm run test:story` checks title locks, mouse input, touch controls, all 15 scrolls, pausing and persistence in Chronicles.
- `npm run test:exile` plays Chapter II from the midpoint, including a timed parry, pause-safe crumbling bridges, dusk transition, the sealed gate, pushing and pulling the well-stone, oasis checkpoint restoration, Chronicle persistence and continuation into Chapter III.
- `npm run test:sea` verifies an input-driven full crossing without retries, pulse barriers, silt/dash, safe relic reading, checkpoint capture/fall retries, all three captions, the sea collapse, saved Chronicle, ending navigation and mobile controls.
- `npm run test:tuwa` checks the complete keyboard-driven ascent, bracing, landmark, summit unlock, Chapter IV transition, checkpoint restoration and touch controls.
- `npm run test:menus` checks New Game, legacy checkpoint restoration, fullscreen, music output, mute and simulated mobile rotation. Set `CHROME_PATH` to a browser executable if needed.
- `npm test -- all` plays the full set. Use a number from 1 to 5 in place of `all` for an individual chapter. Screenshots are written under `.playtest/`. The ascent and combat tests use keyboard input; separate checkpoint and shale fixtures verify restoration and collapse timing. The inspection handle is only enabled on the development server with `?test`.

## High-resolution artwork and level data

The 640×360 renderer projects two pixels per world unit, preserving the original physics, level coordinates and checkpoints. On touch devices, hold the left or right ring and tap the other rings to jump, slash, guard, dash or pulse. Captions fit between the touch controls.

The game generates its own textures, including the bronze HUD, etched stonework, banners, characters and lettering. To replace generated sprites and terrain with PNG sheets, see [the optional asset guide](public/assets/README.md). Layouts, enemies, text and floor coordinates live in src/levels/levelData.ts. After your first interaction, Web Audio plays original themes for the title, each chapter, and the Royal Champion. Pause softens the music. Combat, movement, weather, and menu effects use a separate mix.
