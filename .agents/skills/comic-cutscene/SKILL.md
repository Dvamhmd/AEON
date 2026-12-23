---
name: comic-cutscene
description: >-
  Implements a multi-panel comic page image as an animated sequential cutscene
  matching the existing begal/kosan format in src/cutscene.js. Activate whenever
  the user attaches a comic image and mentions `--cutscene`.
---

# Comic Cutscene Implementation (`--cutscene`)

Follow this checklist directly without re-analyzing the whole codebase:

1. **Save the asset**
   - Copy the uploaded image to `assets/cutscenes/<slug>-comic.jpg` (do not resize or re-encode).
   - Always measure the **actual saved file** dimensions (`W × H`) — edited/re-uploaded images may have different resolution than earlier drafts.

2. **Measure exact panel polygons & eye flare**
   - Use a fast compiled C# `System.Drawing` `LockBits` scan via PowerShell `Add-Type` (avoid slow pure-PowerShell per-pixel loops; Python may not be installed).
   - Detect each panel's outer black border vertices `pts` (clockwise `[x, y]`), excluding white outer margins and gutters, including any pop-out art or speech bubbles that extend beyond the frame.
   - If the climax panel has glowing red eyes, measure left/right bright-core centroids and convert them to percentages of that panel's bounding box (`lx`, `ly`, `rx`, `ry`, midpoint `mx`, `my`).

3. **Register in `src/cutscene.js`**
   - Add `<SLUG>_COMIC_SRC`, `<SLUG>_IMG_W`, `<SLUG>_IMG_H`.
   - Define `<SLUG>_SCENES` using the existing sequential format:
     - `id`, `duration` (ms, ~2250–3500), `anim` (`wide-push`, `slam-left`, `cut-right`, `fog-approach`, `snap-left`, `crimson-climax`), `accent` (`rgba(...)`), `pts`, `sfx`.
     - For climax eye-flare panels, set `redEyeFlare: true` and `eyeFlare: { lx, ly, rx, ry, mx, my }`.
     - Reuse existing `playCue(sfx)` cases (`standoff`, `impact-low`, `tension-tick`, `footsteps`, `impact-sharp`, `climax-boom`, `kosan-night`, `radio-static`, `radio-click`, `door-grip`) or add concise Web Audio cues when the scene needs distinct audio.
   - Add the entry to `CUTSCENE_DEFS` (`src`, `label`, `alt`, `scenes: prepareScenes(...)`) so it is automatically preloaded and uses the shared `#begal-cutscene` overlay (with `KLIK / SPASI` advance, `ESC` skip, pips, bars, flash).
   - Export `play<Name>Cutscene(onComplete)` delegating to `playCutscene('<slug>', onComplete)`.
   - Do **not** edit `style.css` unless new CSS behavior is required (`.comic-eye-flare` already uses `--eye-l-*`, `--eye-r-*`, `--eye-m-*`).

4. **Wire the trigger**
   - Call `this.stopPlayerMotionAndActions()` before launching `PG.cutscene.play<Name>Cutscene(onComplete)`.
   - Inside `onComplete`, resume the next beat (dialogue/combat/notice) and refocus `#game-stage` (`focus({ preventScroll: true })`).
   - If the user did not specify where in the game to trigger it, ask briefly where to hook it up after registering it in `src/cutscene.js`.

5. **Verify**
   - Run `node --check` on every modified JS file.
   - Confirm edited files keep `LF` line endings and report exact saved image size and dimensions.
   - Note briefly if browser visual verification was not performed.
