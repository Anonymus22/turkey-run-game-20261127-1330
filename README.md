# Turkey Run: Escape the Farmer

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Anonymus22/turkey-run-game-20261127-1330/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Anonymus22/turkey-run-game-20261127-1330/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Thanksgiving dinner is coming, and you are the main course. Sprint 600 metres
from the coop, through the farmyard and the barn, across the kitchen floor and
out to the forest gate - with the farmer on your tail the whole way.

## How to play

- **UP / DOWN or W / S** - change lane
- **SPACE** - jump over carving knives and hay bales (ovens cannot be jumped)
- **CLICK or X** - dash away from the farmer
- **P** - pause, **M** - mute

Grab corn for points and combos, dodge glowing ovens and spinning carving
knives, and keep the farmer's gap wide. Every hit costs a heart and lets the
farmer lunge closer; lose all three hearts, or let him catch you, and dinner
is served. Reach the forest gate to escape, with a grade and stars for the run.

Three stages grow harder as you go: the farmyard, the barn, then the kitchen,
where ovens block lanes and knives fly thick. One run lasts 2-4 minutes.

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome. No network, no build step, no external assets - all art is drawn in
code and all sound is synthesized live with WebAudio.

Staged screenshot scenes live behind `?shot=title|play|kitchen|end`.

## Files

- `game/src/config.js` - every tuning number
- `game/src/input.js` - keyboard and mouse
- `game/src/audio.js` - synthesized WebAudio sounds
- `game/src/world.js` - turkey, farmer AI, obstacles, corn, stages
- `game/src/render.js` - all canvas art, HUD, title and end screens
- `game/src/main.js` - game loop, states, staged shots

MIT licensed. Original game, art, sounds and names.
