# WORDQUAKE

![make.fun bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)
![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Gading123-alt/wordquake/rank.svg)
![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Gading123-alt/wordquake/reward.svg)

An entry in [make.fun's "Build a Word Game People Want to Play" bounty](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

**Spell a word. Start an earthquake.**

WORDQUAKE is a word game played on eight towers of letter tiles standing on a fault line.
Drag across neighbouring tiles — or just type — to spell a word of three or more letters,
and it **detonates**: the tiles above crash down, and if the fallen tiles land spelling new
words along a row or up a tower, those detonate too, in chain reactions worth x2, x3, x4…
Meanwhile the ground is restless: every few seconds a **quake** shoves a whole new row of
tiles up from below, and if any tower is touching the red danger line when it hits, the
tower falls and the game is over. Gold tiles pay double; long words and long chains pay
best of all. How long can you keep the towers standing?

## How to play

- **Drag** across neighbouring tiles (diagonals count), or **type** the letters, to spell a word.
- **Release** the mouse, or press **Enter**, to detonate it.
- **Backspace** unpicks the last tile. **P** pauses, **M** toggles the sound.
- Words must be in the game's built-in dictionary of 2,200+ common English words.
- Watch the NEXT QUAKE meter: when it fills, a new row rises. Clear space before it does.

## Run it locally

The game is plain static files under `game/` — no build step, no network. Serve the folder
with the included tiny server and open it in a desktop browser:

```
node serve.ts            # then open http://localhost:8080
```

`node main.ts` is the make.fun hand-in: it copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` with the vendored library in `vendor/makefun-game.ts`.

## Layout

- `game/index.html` — the page
- `game/src/world.js` — the rules: towers, paths, detonation waves, the chain scan, quakes
- `game/src/words.js` — the dictionary, letter values and the tile bag
- `game/src/render.js` — all drawing: tiles, panels, banners, particles
- `game/src/input.js` — drag and keyboard input
- `game/src/audio.js` — WebAudio sound effects, no audio files
- `game/src/shots.js` — the staged scenes behind the screenshots (`?shot=start|play|chain|end`)
- `game/src/main.js` — boot, the game loop and the screens

## License

MIT — see `LICENSE`.
