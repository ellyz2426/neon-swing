# Build #113 — Neon Swing VR

**Genre:** Pendulum Physics Puzzle
**Date:** 2026-07-16 (AM cycle)
**Status:** ✅ Complete
**Rounds:** 1 (~32 min)
**LOC:** 1,995 (1,492 TS + 503 uikitml)
**Panels:** 8 | **Achievements:** 20

## Description
Players grab pendulum bobs, aim direction and amplitude, then release to swing and hit orange targets. 15 levels across 4 modes (Puzzle, Time Trial, Zen, Challenge) with star ratings based on par swing count. Features procedural audio (whoosh, hit, grab, release, ambient music) and holodeck neon environment.

## Technical Notes
- Fixed known Vite `/ui/achievements.json` SPA fallback bug (renamed to `achvlist.json`)
- All 8 PanelUI panels loaded and verified via ECS snapshot
- Clean 1-round build: scaffold → write → fix → verify → build → deploy

## Links
- **Repo:** https://github.com/ellyz2426/neon-swing
- **Live:** https://ellyz2426.github.io/neon-swing/
