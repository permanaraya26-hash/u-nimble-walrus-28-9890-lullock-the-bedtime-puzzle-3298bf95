# Lullock — a bedtime puzzle

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/permanaraya26-hash/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/permanaraya26-hash/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A slow rotating puzzle that dims you to sleep. Turn the moon's ring gently until
every star is home; as the stars settle, the night darkens and the sound quiets.
When all eight stars are home, the puzzle dissolves into a short breathing cue —
four slow breaths — and a quiet goodnight.

No score, no timer, no fail state, no fast action. Built for an adult who plays
to switch off.

## Open it

Serve `game/` with any static server and open `index.html` in desktop Chrome.
No install, no network — every file it needs is under `game/`.

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve the folder any other way, for example `python3 -m http.server` from
inside `game/`.

## Play

- Press **Begin** (or Enter). Sound starts only after that gesture.
- **Drag slowly** around the moon, or hold **←** / **→**, to turn the ring. The
  ring never turns fast.
- When a petal's star drifts onto its faint guide mark, the star settles with a
  soft chime. Eight stars home, and the breathing cue begins.
- When the goodnight appears, tap anywhere to begin again, whenever you like.

## Screenshots

`screenshots/` holds three real renders of the app's own code in a browser:
`1-start.jpg` (the puzzle near its start), `2-dimmed.jpg` (the scene dimmed
later on), `3-breath.jpg` (the closing breathing cue). They were staged with
`?shot=start|dim|breath&seed=1` — the same seed always gives the same frame.

## Files

- `game/index.html` — the page
- `game/src/config.js` — timings and the dim/quiet curves
- `game/src/random.js` — the seeded night sky
- `game/src/puzzle.js` — the ring, its slow turn, settling stars
- `game/src/dim.js` — how light and sound fall together
- `game/src/sound.js` — the ambient pad and the settle chime (Web Audio)
- `game/src/breath.js` — the closing breathing cue
- `game/src/render.js` — drawing the sky, the moon dial, the breath circle
- `game/src/shots.js` — the deterministic screenshot scenes
- `game/src/main.js` — wiring, input, the animation loop
- `main.ts` — hands `game/` and `screenshots/` to `/output` with a dossier

MIT licensed. Entered on [make.fun](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).

---

<sub>Entered on [make.fun](https://make.fun/?ref=chc3ae2t&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
