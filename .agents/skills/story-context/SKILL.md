---
name: story-context
description: >-
  Loads the game's canonical story lore, world rules, and long-term plot roadmap
  from STORY_LORE.md. Activate whenever the user prompt contains `--story` or
  requests writing, planning, or editing game story scenarios, chapters, or dialogue.
---

# Story Context (`--story`)

1. Read `STORY_LORE.md` at the repository root in full before drafting or editing any story scenario, chapter outline, or dialogue.
2. Keep **Canon** facts strictly separate from **Opsional / Belum Final** ideas; do not invent contradictory lore (especially: normal humans cannot see monsters; missing-person news stems from monsters unleashed ~2 years ago when a forbidden forest seal broke due to nickel mining; `Player` already has Knight power in the prologue; the MC origin chapter comes after a crushing defeat).
3. If modifying in-game dialogue, inspect only the needed lines of `src/dialogue.js`. Keep speaker display name `Player` (internal `speaker: 'mc'`).
4. When the user locks in a new canon decision, update `STORY_LORE.md` concisely (LF line endings) to keep the memory accurate.
