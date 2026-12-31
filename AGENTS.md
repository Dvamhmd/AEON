# Execution Policy (Mandatory)

Apply on every prompt. Maximize speed, accuracy, and token efficiency.

## 1. Strict Task Scope (No Over-Analysis)
- Execute ONLY the exact task requested. Zero unsolicited refactors, extra features, abstractions, or unrelated cleanup.
- Stop exploring once you have enough context to edit. Never trace the whole file or repo for a local change.
- Ask only if genuinely blocked by ambiguity; otherwise pick the simplest clean fix and execute immediately.

## 2. Maximum Token Efficiency
- Locate first (`rg`/`Select-String`), then read ONLY the needed range (`StartLine`/`EndLine`, <= 150 lines). Never read large files in full.
- Never re-read already viewed lines unless modified.
- Skip `node_modules/`, `dist/`, `build/`, `.git/`, lockfiles, and `*.min.*`/`*.map` files unless explicitly requested.
- Do not invoke subagents or workflows for tasks solvable directly in 1–4 tool calls.

## 3. Fast, High-Quality Execution
- Batch independent search, read, and edit calls in parallel.
- Make minimal, surgical edits matching existing code style.
- Verify with fast targeted checks only (e.g., `node --check <file>` for JS changes).

## 4. Clean UI & Concise Output
- Keep the UI clean: avoid unnecessary `update_steps` checklists, unsolicited artifacts, and verbose narration on straightforward tasks.
- Reply briefly and directly: state only what changed (with clickable file links) and exact verification results. No filler, no prompt restating, no pasting unchanged code.

## 5. Project Structure Map (See [ARCHITECTURE.md](ARCHITECTURE.md))
Always edit ONLY the relevant module (keep all files `LF`):
- `src/config.js` — constants (`BASE_HEIGHT`, HP, damage, cooldowns), `PG.dom`, `PG.state`
- `assets/sprites/{human,knight,monster}-sprites.js` — isolated base64 sprite sheets (`PG.sprites`)
- `src/pixel-art.js` — procedural pixel matrices & texture builders (`PG.pixelArt`)
- `src/audio.js` — Web Audio SFX + cached noise buffer (`PG.audio`)
- `src/hud.js` — `WEAPON_ICONS`, dirty-checked `syncHud()`, `toggleTransform()`, `switchWeapon()`
- `src/scene/sprite-setup.js` — resize, procedural textures, city backdrop (`spriteSetup` mixin)
- `src/scene/visual-sync.js` — active sprite selection, flip (`isLeftDefaultSheet`), shield glow, recoil, `showNotice()`
- `src/scene/combat.js` — attacks, combos, red transform lightning FX, pooled punch ring
- `src/scene/monster.js` — monster AI, cached HP bar scale/color, `damagePlayer()` (block intercept)
- `src/scene/main-scene.js` — `PixelGunnerScene` lifecycle, sprite/anim setup, `update()` loop
- `src/input.js` — keyboard, blur, UI button handlers
- `src/main.js` — `Phaser.Game` bootstrap (`<script defer>` order in `index.html`)

## 6. 2.5D Collision & Depth-Sorting Rules (Mandatory for New Assets)
Whenever adding a character, NPC, enemy, vehicle, or ground prop, apply these rules directly (do NOT re-analyze from scratch):
- **Origin & ground Y**: anchor sprites at the feet `(0.5, 1)` (or exact foot ratio if frame has bottom padding, e.g., `MOTORCYCLE_STOP_ORIGIN_Y`) and clamp ground `y` to `C.ROAD_MIN_Y..C.ROAD_MAX_Y` (`204..236`, 32px lane).
- **Y-sorting depth (POV: larger `y` = closer = drawn in front)**:
  - Use `depthOffset = (groundY - C.ROAD_MIN_Y) * 0.01` (always use `groundY`, never `groundY - jumpZ`).
  - Shadow: `3 + depthOffset`; main sprite: `4 + depthOffset`.
  - Keep attached overlays/glows/auras/particles within `±0.0004` of the parent sprite (`+0.0002`..`+0.0004` front, `-0.0003`..`-0.0004` back) so they never bleed over closer characters (`0.01` = 1px Y). Never use `+0.02`, `+0.06`, `+0.15`, or `-0.08`.
  - Always call `activeSprite.setDepth(...)` BEFORE setting attached glow depths (`src/scene/visual-sync.js`).
- **Solid elliptical collision (`src/scene/monster.js`)**:
  - Register every solid character/NPC/stopped vehicle in `getSolidCharacterColliders(excludeId)` using its live rendered `sprite.x` and ground `y` (not stale cached coords like `motorcycleStopX`).
  - Keep collision radii compact so characters can always walk around on the 32px road (current: player/begal `rx: 8.5, ry: 4.5`; monster `rx: 13, ry: 5.5`; stopped motorcycle `rx: 18, ry: 3.5`).
  - Do NOT bypass collision during jumps (`playerJumpZ`) — jump peak (`~51px`) clips through standing characters/vehicles instead of clearing them.
  - Run `resolveCharacterCollision(x, y, rx, ry, excludeId, preferredXDir)` every movement/lunge/dodge/knockback step (3 iterations + X re-resolution when Y clamps at `ROAD_MIN_Y`/`ROAD_MAX_Y`). When adjusting `this.player.x`, also shift `body.x` and `body.prev.x` by the same delta (`src/scene/main-scene.js`).
  - For proximity interactions (talk/prompt/pickup), set `maxDx > player.rx + target.rx` (e.g., `isNearRider` uses `maxDx = 32` for `8.5 + 18 = 26.5`).
- **Consistent MC scale across ALL backgrounds (Mandatory)**:
  - NEVER change `cameraZoom`, `S.HUMAN_BASE_SCALE`, or multiply MC's sprite/shadow scale per location/room. Always keep the street camera zoom (`safeH / C.BASE_HEIGHT`) and exact street MC size (`S.HUMAN_BASE_SCALE = 0.4`, `~40px` tall = `~16.7%` of frame height) on every background (indoor, outdoor, bedroom, alley, etc.).
  - Instead, size every background's architecture & furniture to match MC's fixed `~40px` (`~16.7%`) height: standard doors `~22%–28%` of image height, desks/tables `~8%–11%`, single beds `~6%–8%` tall / `~14%–18%` wide, wardrobes `~20%–24%`, and keep the walkable floor lane aligned to `C.ROAD_MIN_Y..C.ROAD_MAX_Y` (`192..236`, bottom ~20% of image).
  - Generate/fit backgrounds at fullscreen height (`safeH / C.BASE_HEIGHT`) with zero black bars or per-room letterboxing.

## 7. Story Context Trigger (`--story`)
- When the user prompt includes `--story`, read [STORY_LORE.md](STORY_LORE.md) first (also packaged as workspace skill `.agents/skills/story-context/SKILL.md`) and follow its canon strictly. Do not load `STORY_LORE.md` on unrelated code tasks.

## 8. Comic Cutscene Trigger (`--cutscene`)
- When the user attaches a comic page image and includes `--cutscene`, follow workspace skill `.agents/skills/comic-cutscene/SKILL.md` to implement it via the shared sequential-panel overlay in `src/cutscene.js` (same format as `begal-comic.jpg` / `kosan-comic.jpg`).
- Copy image to `assets/cutscenes/<slug>-comic.jpg`, measure exact dimensions + panel polygons + climax eye-flare `%` centers, register in `CUTSCENE_DEFS`, export `play<Name>Cutscene(onComplete)`, wire the scene trigger, and verify with `node --check` (`LF`).

## 9. Interaction Indicator Trigger (`--interact`)
- When the user prompt includes `--interact`, implement the interaction indicator using the existing project templates (do NOT create custom duplicate styles):
- **Object/prop arrow indicator (default for inspectables like radio/galon)**:
  - Render the downward pixel arrow (`depth: 2.5`) and near-glow ellipse (`depth: 2.49`) in Phaser Graphics so it stays behind the player's head, using the same `11×7` pixel grid (`p = 0.44`) and bobbing `(Math.sin((timeSec * Math.PI * 2) / 1.6) - 1) * 0.6`. Default far color is white (`O: 0x111318, W: 0xffffff, G: 0xe2e6ee`); when accessible/near (`isNear`), switch the arrow and glow to yellow (`W: 0xfacc15, G: 0xeab308`, outer glow `0xeab308` / inner `0xfacc15`).
  - Reuse the transparent `.radio-arrow-indicator` button in `style.css` as the clickable hit-area (`z-index: 7`, toggle `.is-near` and `aria-disabled`).
  - Hide arrow, glow, and hit-area on reset, location switch, room exit, and active cutscene/dialogue. If optional/repeatable and completed, dim alpha (`0.45` far / `0.65` near) and toggle `.is-done`.
- **Text/keycap prompt (`.interact-prompt` — doors, transitions, or explicit labeled actions)**:
  - **Font & style**: `Pixelify Sans` (`600`/`700`, loaded in `index.html`) — keeps unmistakable pixel-retro charm while staying cleaner/more readable than `Press Start 2P`. NEVER use `Press Start 2P` or glassy rounded pills (`border-radius: 999px`, `backdrop-filter: blur(...)`) for interaction prompts.
  - **Frame & states**: sharp `border-radius: 0`, `2px` pixel-bevel border + dark outer outline + inner highlight/bottom bevel, downward pixel pointer (`::after`), stepped bobbing (`talkBubbleBob 1.35s steps(6, end) infinite`), `z-index: 7`, `aria-disabled` toggled with proximity. Toggle `.is-near` for yellow active state (`#facc15` border, keycap fill, glow, `cursor: pointer`, arrow nact-prompt__key">E</span>udge `▸`).
  - **Standard markup**:
    ```html
    <button type="button" class="interact-prompt" hidden>
      <span class="inter
      <span   pt__label">AKSI</span>
      <span class="interact-prompt__arrow" aria-hidden="true">▸</span>
    </button>
    ```
  - Omit `__arrow` only if the action has no directional/transition feel; always keep `__key` + `__label` consistent.
- **Completed conversation state (`.is-done`)**: Once an optional/repeatable NPC conversation has been completed, keep its indicator visible but semi-transparent by toggling `.is-done` (for `.talk-indicator`: `opacity: 0.42`, near `0.55`, hover `0.72`, softened glow) so players can distinguish completed talks without removing replayability.

## 10. Chapter Title Card Rule (Mandatory for All Chapters)
Every chapter intro/title card scene (e.g., `Chapter 1 — Bersih-Bersih`, `Chapter 2`, etc.) MUST reuse the shared cinematic `.comic-intro__text.is-chapter` template in `src/cutscene.js` + `style.css` (do NOT use `Pixelify Sans`, `Press Start 2P`, or custom per-chapter font styles):
- **Slide format (`src/cutscene.js`)**: `{ chapter: 'Chapter N', text: 'Judul Chapter', holdMs: 2800 }` (renders `.comic-intro__chapter-num`, `.comic-intro__chapter-rule`, `.comic-intro__chapter-title` on solid `#000000` `.is-chapter-bg`).
- **Fonts (already loaded in `index.html`)**:
  - Label (`Chapter N`, `.comic-intro__chapter-num`) and Title (`Judul Chapter`, `.comic-intro__chapter-title`) MUST share the exact same font style: `'Cinzel Decorative', 'Cinzel', Georgia, serif`, weight `400`, uppercase, `font-size: clamp(1.85rem, 3.9vw, 3.25rem)`, `letter-spacing: 0.14em`, `line-height: 1.15` — differentiated ONLY by color: label solid gold `#ffd166` (warm gold glow), title solid ivory `#f8f4ea` (soft drop shadow + subtle gold halo; never use `color: transparent` / `background-clip: text` over inherited `text-shadow`).
- **Divider (`.comic-intro__chapter-rule`)**: `clamp(6.5rem, 18vw, 12rem)` × `1px` centered hairline crimson–gold–crimson gradient line with subtle gold glow.

## 11. NPC Conversation Trigger (`--conversation`)
- When the user prompt includes `--conversation`, implement the NPC dialogue + portrait + interaction flow using the exact existing template (`BAKSO` / `SATPAM` / `MONTIR`):
- **Portrait (`assets/ui/portrait-<slug>.png`)**:
  - `408×396` PNG with transparent background (no magenta/bg fringe), matching the crisp dark-outlined pixel-art head-and-shoulders style, scale, and lighting of `portrait-bakso.png` / `portrait-satpam.png` / `portrait-montir.png`, facing slightly right (`flipX: false`; MC portraits keep `flipX: true`).
  - Register in `getPortraitSpec(speaker)` inside `src/dialogue.js`.
- **Dialogue script (`src/dialogue.js`)**:
  - Define `<NPC>_DIALOGUE_LINES` as `{ speaker, name, text }` objects (MC uses `{ speaker: 'mc', name: 'Player', ... }`, NPC uses uppercase `name`, e.g., `'SATPAM'`, `'MONTIR'`), export it on `PG.dialogue`.
  - Match the existing late-night Jogja grounded tone: natural concise Indonesian, MC stoic/brief.
- **Proximity & constants (`src/config.js`)**:
  - Export `<AREA>_<NPC>_TALK_MAX_DX` / `MAX_DY` with `MAX_DX > player.rx + npc.rx` (see §6).
- **Scene wiring (`src/scene/main-scene.js`)**:
  - Track `<npc>TalkEl` and `<npc>DialogueDone` on the scene instance.
  - Reuse `.talk-indicator` (`assets/ui/talk-indicator.png`, clickable via `pointerdown` + `click`), positioned above the NPC's head (accounting for any horizontal sprite offset). Show it **ONLY when the player is within talk range** (`canTalkTo<Npc>() && isNear<Npc>()`, mirroring `syncSatpamProximity`); keep it hidden when the player is far away.
  - Implement `ensure<Npc>TalkEl()`, `canTalkTo<Npc>()`, `isNear<Npc>()`, `tryOpen<Npc>Dialogue()`, `open<Npc>Dialogue()`, and `sync<Npc>TalkIndicator()`.
  - Inside `open<Npc>Dialogue()`: face the NPC, call `this.stopPlayerMotionAndActions()`, hide `<npc>TalkEl`, open `PG.dialogue.open(...)` with `isKnight: appState.form === 'knight'`, and on complete set `<npc>DialogueDone = true`, re-sync indicator (toggles `.is-done` per §9 while near), and refocus `#game-stage`.
  - Hide `<npc>TalkEl` when out of range, on location exit, reset, cutscene, dialogue, or pause, and update it both in the active loop and idle (`dt = 0`) sync.
- **Keyboard trigger (`src/input.js`)**:
  - Hook `tryOpen<Npc>Dialogue()` into the `E` key handler guarded by the NPC's area flag (e.g., `PG.activeScene.inKompleks`).
- **Verification**: check `node --check` on edited JS files, confirm `portrait-<slug>.png` is `408×396` clean transparent PNG, and keep all JS files `LF`.

## 12. Idle Breathing Trigger (`--breath`)
- When the user prompt includes `--breath`, apply the exact continuous breathing formula used by the tukang bakso (`gerobak_vendor`) / satpam in `src/scene/main-scene.js` — do NOT generate multi-frame warped idle sheets or invent different frequencies/amplitudes:
- **Anchor**: keep sprite origin at the feet `(0.5, 1)` so feet remain planted on the ground during inhale/exhale.
- **Standard formula** (run continuously while the sprite is visible and in idle/standing state):
  ```js
  const timeSec = this.time ? this.time.now * 0.001 : 0;
  const raw = Math.sin(timeSec * 3.3 + PHASE) * 0.5 + 0.5;
  const breath = Math.pow(raw, 1.6);
  sprite.setScale(
    BASE_SCALE * (1 - breath * 0.006),
    BASE_SCALE * (1 + breath * 0.022),
  );
  ```
- **Phase offset (`PHASE`)**: give each NPC a distinct phase (e.g., tukang bakso `0.7`, satpam `2.4` at `3.0 rad/s`, Pak Ustad `1.5`) so nearby NPCs never breathe in lockstep.
- **Reset on walk/hide**: always restore `sprite.setScale(BASE_SCALE)` whenever the NPC resumes walking or is hidden/reset.

## 13. Floating Speech Bubble Trigger (`--chat`)
- When the user prompt includes `--chat`, reuse the exact rounded comic speech bubble template (`.npc-grumble-bubble`) already defined in `style.css` and used by Pak Ustad in `src/scene/main-scene.js` — do NOT use rectangular boxes (`border-radius: 0`), dark prompt pills, or duplicate custom styles:
- **CSS & shape (`style.css`)**:
  - Reuse `.npc-grumble-bubble`, `.npc-grumble-bubble__text`, and `.npc-grumble-bubble__tail` (`z-index: 6`, `pointer-events: none`, `width: max-content`, `max-width: min(230px, 52vw)`, `min-width: 96px`, `padding: 9px 15px 10px`). Always keep `width: max-content` so bubbles near viewport edges are cleanly clipped by `#game-stage` (`overflow: hidden`) instead of squishing or reflowing vertically downward.
  - Organic rounded balloon: `border: 2px solid #241918`, `border-radius: 26px 30px 24px 28px / 20px 22px 18px 22px`, warm cream gradient `linear-gradient(180deg, #fffdf7 0%, #f5ebd4 100%)`, ink `#211615`, font `'Pixelify Sans', 'Courier New', monospace`, `font-size: clamp(10.5px, 1.78vh, 13px)`, `font-weight: 600`, `line-height: 1.25`.
  - Use `filter: drop-shadow(0 2px 0 rgb(5 8 15 / 0.65)) drop-shadow(0 4px 8px rgb(0 0 0 / 0.28))` (follows the curved tail seamlessly — never `box-shadow`), pop-in `npcBubblePop 180ms cubic-bezier(0.22, 1.25, 0.36, 1)`, and fade-out `.is-fading` (`opacity: 0`, `transition: opacity 280ms ease`).
- **Markup & curved tail (DOM inside `#game-stage`)**:
  ```html
  <div class="npc-grumble-bubble" aria-hidden="true" hidden>
    <span class="npc-grumble-bubble__text"></span>
    <svg class="npc-grumble-bubble__tail" viewBox="0 0 18 12" aria-hidden="true">
      <path d="M1 0 Q7 3 9 11 Q11 4 17 0" fill="#f5ebd4" stroke="#241918" stroke-width="2" stroke-linejoin="round"/>
      <path d="M2.5 0 H15.5" stroke="#f5ebd4" stroke-width="3.5"/>
    </svg>
  </div>
  ```
- **Behavior & timing (`src/scene/main-scene.js`)**:
  - Reset animation on each new message (`el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';`) and toggle `.is-fading` when remaining timer `<= 0.35s`.
  - Pick lines with a **shuffle-bag** per category (exhaust all lines before repeating, never repeat the same line back-to-back).
  - For periodic idle/walk chatter, only count down the interval gap (e.g. `3.0s`) while no bubble is active (`timer <= 0`), and keep visible duration comfortable (`2.8s`–`4.8s`).
  - Position above the speaker's head using screen projection; add extra Y offset (`34px`) when the speaker's `.talk-indicator` is visible so they never overlap, and hide when off-screen, paused, exiting, in cutscene, or in dialogue.

## 14. Organic VFX Style Rule (No Boxy Effects)
- NEVER use boxy/blocky shapes for blink, teleport, aura, flash, or energy VFX (no `fillRect` pillars, blunt straight scanline/glitch bars, or harsh square-wave on/off strobes/stepped jitter).
- Always craft **detailed, organic, natural effects**:
  - Concentric translucent elliptical blooms (`fillEllipse` falloff layers from deep outer color to bright core).
  - Smoothly tapered quadratic Bezier energy ribbons (sinusoidal taper to razor tips, layered halo → vivid tint → bright core).
  - Swirling partial elliptical vortex arcs rotating smoothly on the ground instead of plain static ovals.
  - Razor-thin tapered 4-point diamond star flares and drifting diamond ember wisps.
  - Smooth harmonic/cubic shimmer, taper, and damped sway on character afterimages (`applyHumanTeleportBlinkSprite` / `drawHumanTeleportBlinkFx` in `src/scene/combat.js`).

## 15. Area Name Mapping (Mandatory)
Use this exact mapping whenever referencing areas/scenes in prompts or edits (do NOT confuse `inBedroom` / `Rumah` with `inLorong` / `Kos Kosan`):

| Sebutan Resmi (UI / Prompt) | Flag / State Kode | Notice / HUD Label | Transisi Utama | Isi / Adegan |
|---|---|---|---|---|
| **Rumah** (kamar MC) | `this.inBedroom` | `Rumah — Malam Hari` / `LOKASI: RUMAH` | `playKosanCutscene` (intro dari Main Menu), `exitBedroomToKompleks()`, `enterBedroomFromKompleks` | Kamar tidur MC, radio, galon, pintu kanan ke Perumahan |
| **Perumahan / Kompleks** | `this.inKompleks` | `Perumahan — Malam Hari` | `exitBedroomToKompleks()`, `exitKompleksToLorong()`, `exitKompleksToCity()`, `returnCityToKompleks()` | Gang kompleks, Pak Ustad, poster, jalan ke Kos Kosan / Jalan Raya / Rumah |
| **Kos Kosan** (lorong `kos-girl`) | `this.inLorong` | `Kos Kosan — Malam Hari` / `LOKASI: KOS KOSAN` | `exitKompleksToLorong()` (fade cinematic `.is-cinematic`), `exitLorongToKompleks()` | Adegan `kos-girl` berjalan, cutscene & monster lorong, tutorial Belati Teleport |
| **Jalan Raya** (jalanan kota) | `appState.location === 'city'` (flag `inBedroom/inKompleks/inLorong` semua `false`) | `Jalan Raya — Malam Hari` / `LOKASI: JALAN RAYA` | `exitKompleksToCity()`, `returnCityToKompleks()` | Jalanan malam, motor, begal, tukang bakso, satpam, montir |
| **Gurun** | `appState.location === 'desert'` | `GURUN SIANG` / `GURUN` | Via toggle lokasi | Area gurun siang (Y lane `DESERT_MIN_Y = 204`) |

- **Intro komik awal (`playKosanCutscene`)** adalah cutscene teks + komik dari Main Menu sebelum masuk ke **Rumah (`inBedroom`)** — berbeda dari transisi fade masuk ke **Kos Kosan (`inLorong`)**.

## 16. Tutorial Prompt Trigger (`--tutorial`)
- When the user prompt includes `--tutorial`, implement the tutorial prompt by reusing the exact existing `.teleport-tutorial` + `.teleport-tutorial-dim` template in `src/scene/main-scene.js` and `style.css` — do NOT create duplicate custom modal/banner styles:
- **Card markup (DOM inside `#game-stage`, created via `ensureHumanTeleportTutorialEl()`)**:
  ```html
  <div class="teleport-tutorial" role="status" aria-live="polite" hidden>
    <svg class="teleport-tutorial__mouse" viewBox="0 0 24 30" aria-hidden="true">
      <rect x="2" y="2" width="20" height="26" rx="10" fill="#111827" stroke="#e2e8f0" stroke-width="2"/>
      <line x1="12" y1="2" x2="12" y2="14" stroke="#e2e8f0" stroke-width="1.5"/>
      <line x1="2" y1="14" x2="22" y2="14" stroke="#e2e8f0" stroke-width="1.5"/>
      <path class="teleport-tutorial__lmb" d="M11.25 3 H11 C6.4 3 3 6.3 3 10.8 V13.25 H11.25 Z"/>
      <path class="teleport-tutorial__rmb" d="M12.75 3 H13 C17.6 3 21 6.3 21 10.8 V13.25 H12.75 Z"/>
    </svg>
    <div class="teleport-tutorial__body">
      <div class="teleport-tutorial__step"><span class="teleport-tutorial__key"></span><span class="teleport-tutorial__tag"></span></div>
      <div class="teleport-tutorial__desc"></div>
    </div>
  </div>
  ```
- **State modifier classes (`style.css`)**:
  - Default (RMB prompt): highlights `.teleport-tutorial__rmb` in yellow (`#facc15`).
  - `.is-equip`: keyboard/weapon-switch step (dims mouse icon to `opacity: 0.4`).
  - `.is-boost`: modifier/hold key step (dims mouse icon to `opacity: 0.4`).
  - `.is-attack`: LMB/attack prompt (highlights `.teleport-tutorial__lmb` in pulsing yellow).
  - `.is-urgent`: red pulsing urgent action prompt (`#ff4d6d`, `teleportTutUrgent`).
  - `.is-done`: green completion state (`#4ade80`, hold `~2.6s–3.0s`, then add `.is-fading` in the final `0.35s` before hiding).
- **Behavior & lifecycle (`src/scene/main-scene.js`)**:
  - Use `Pixelify Sans`-consistent crisp pixel bevel card (never rounded glass pills).
  - Track `<name>TutorialActive`, `<name>TutorialStep`, `<name>TutorialTimer`, and persist completion flag in `PG.state` (`appState.<name>TutorialDone`).
  - **Default freeze & spotlight (Mandatory)**: By default, every `--tutorial` active prompt MUST freeze gameplay via `isHumanTutorialFreezeActive()` (setting `worldDt = 0`, gating player movement/HUD actions, and whitelisting only the required tutorial action in `isTutorialActionAllowed(action)` + `src/input.js`) and show the dark spotlight overlay `.teleport-tutorial-dim` via `syncHumanTutorialDim()` to highlight the player. Call `stopPlayerMotionAndActions()` + `syncHumanTutorialDim()` on start, and call `syncHumanTutorialDim()` when transitioning to `.is-done` or stopping so the overlay clears immediately once completed. Only make a tutorial non-blocking if the user explicitly asks for it.
  - Hide the card (and clear `.teleport-tutorial-dim`) when locked (pause, cutscene, dialogue, player death, leaving the area) and clean up in reset/exit handlers.
  - Always reuse `ensureHumanTeleportTutorialEl()` so only one tutorial card can ever appear at a time.

## 17. Anti-Blank-Screen Rule for Large JS Files (Mandatory)
`src/scene/main-scene.js` is very large (~588 KB / 14,000+ lines). Multi-edit calls via `edit_file` on very large files have silently dropped unrelated chunks around the ~512 KB byte boundary (e.g., lines inside `spawnBurningTireAt` / `updateMotorcycle`), leaving an unclosed `{` / `SyntaxError` that breaks the entire `PixelGunnerScene` script and produces a **blank screen**.

After **every** edit to `src/scene/main-scene.js` (or any JS file > 200 KB), ALWAYS:
1. Prefer a targeted Node.js patch script (read → exact string replace → write `LF`) over large multi-`Edits` `edit_file` calls when changing multiple distant regions in `src/scene/main-scene.js`.
2. Run `node --check src/scene/main-scene.js` (and every modified `.js` file) and **verify `$LASTEXITCODE === 0`** explicitly — note that `edit_file` itself does NOT check JS syntax, and batched PowerShell commands can hide failures if not checked carefully.
3. Run `git diff -U0 -- src/scene/main-scene.js` (or `git diff --stat`) and confirm there are **zero unexpected deleted hunks** (no unrelated lines removed anywhere in the file). If any unrelated lines were dropped, restore them from `HEAD` immediately before finishing.
4. Keep all JS/HTML files `LF` (`CRLF: 0`).





