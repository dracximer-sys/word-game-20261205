# WORDSMITH — Anagram Arcade

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dracximer-sys/word-game-20261205/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dracximer-sys/word-game-20261205/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![license MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![offline](https://img.shields.io/badge/offline-static%20files-blue)](game/index.html)

A complete, original anagram arcade game in a desktop browser —
no network, no build step, no install. Six racks of letters hide
eighteen target words and over two hundred bonus words: forge them
all before the clock runs out, chain combos, and earn your rank
from Letter Learner to Grand Lexicographer.

## How to play

Serve it locally and open it in a desktop browser:

```sh
node serve.ts   # then open http://localhost:8080
```

| Input | Action |
| --- | --- |
| **Click tiles / type letters** | Build a word (each tile once per word) |
| **Enter** | Submit the word · **Backspace** — delete a letter · **Esc** — clear |
| **Shuffle** | Re-deal the rack · **Hint −25** — reveal a target's first letter |
| **Pause / Sound** | Buttons in the header (M toggles sound) |

- **Rounds**: 6 rounds — Warm-Up, Silent Letters, Heart of the
  Matter, Designed to Win, The Long Game, Grand Finale. Racks grow
  from 6 to 8 letters; timers from 60 to 90 seconds.
- **Targets**: 3 hidden words per round, shown as empty letter
  slots. Find all 3 to clear the round.
- **Bonus words**: any other real word from the rack scores too —
  over 200 are hidden across the game.
- **Score**: targets 20 pts/letter, bonus words 5 pts/letter.
  Every 3rd correct word in a row scores double (combo). Clearing
  a round pays +100 plus 5 pts per second left.
- **Results**: total score, words found, accuracy, best word, and
  a rank title. Your best score is saved on the device.

## How it works

`game/src/` is one job per file: `config.js` (6 rounds: racks,
targets, bonus words, scoring, ranks), `rng.js` (seeded
mulberry32 — the same seed always deals the same rack order),
`game.js` (the engine: pure logic, no DOM — tiles, submit,
combos, hints, timers, rounds, results), `audio.js` (WebAudio
synth: every sound is an oscillator, no audio files), `ui.js`
(DOM rendering + screens), `main.js` (boot, 10 Hz timer loop,
keyboard, `?shot=` demo modes, `?selftest=1` in-page playthrough).

Every word list was hand-picked and hand-checked, and the test
suite re-verifies mechanically that every word uses only its
round's rack letters. Determinism: the engine never reads
`Math.random` or the clock — only the seed (fixed 7 for demo
modes) decides the rack order.

## Screenshots

See [SHOTS.md](SHOTS.md). Four real renders of the game running
in headless Chrome at 1280×720, each from a seeded `?shot=` URL.
