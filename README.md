![make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)
[![rank](https://make.fun/badge/turkey-run-game-01/queenxaz/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/queenxaz/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Gobble Dash — The Great Turkey Escape

A complete, original turkey escape game for the [make.fun turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01). Thanksgiving is coming, the oven is already lit, and you are the turkey. Outrun the farmer through the farmyard, the cornfield and the kitchen — and reach the forest at 1,400 m before you become dinner.

## How to play

Serve `game/` with any static server (or `node serve.ts`) and open `game/index.html` in a desktop browser. No network, no build step, no external assets.

- **SPACE / ↑ / W / click** — jump
- **↓ / S / click low** — slide (duck under the carving knife)
- **↓ / H on a haystack** — hide (the farmer loses your trail)
- **P** — pause, **M** — mute, **R** — run again

Jump the fences, mud and pumpkins; slide under the swooping carving knife; jump the oven. Grab corn to slow the farmer down, find the golden wishbone (+150), eat pie (+1 heart). Three hearts — stumble and the farmer closes in. Reach the forest and you escape; let him catch you and it's Thanksgiving dinner.

## What is in the game

- Three escalating stages: **The Farmyard** (fences, mud, haystacks), **The Cornfield** (rolling pumpkins, scarecrows), **The Kitchen** (the oven, the carving knife, boiling pots)
- A chasing farmer whose proximity is the run's real timer, with a HUD bar, a "SPOTTED!" flash and a "TOO CLOSE!" warning
- HUD: score, distance with an escape-progress bar, lives (hearts), stage, best score
- Title screen, pause, and two end screens (CAUGHT / ESCAPED) with restart
- Particles (feathers, dust, corn sparkle), screen shake, squash-and-stretch turkey
- All sounds synthesised live with WebAudio: gobbles, a plucky banjo-ish loop, hit stings, a sad trombone for being caught and a fanfare for escaping
- All art drawn in code on canvas — no images, no fonts, no libraries

## Source layout

- `game/src/config.js` — tuning, stages, palettes
- `game/src/audio.js` — WebAudio sound engine (music + effects)
- `game/src/input.js` — keyboard and mouse input
- `game/src/turkey.js` — the turkey: physics and drawing
- `game/src/farmer.js` — the farmer: chase logic and drawing
- `game/src/obstacles.js` — fences, mud, pumpkins, scarecrows, haystacks, oven, knife, corn, wishbone, pie
- `game/src/world.js` — one run's state, collisions, scoring, particles
- `game/src/render.js` — backdrops, HUD, title and end screens
- `game/src/shots.js` — the `?shot=` scenes behind the entry's screenshots
- `game/src/main.js` — the game loop and screen state machine
- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`

## License

MIT — see `LICENSE`.
