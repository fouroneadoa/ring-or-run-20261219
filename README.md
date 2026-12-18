# RING OR RUN

[![best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/fouroneadoa/ring-or-run-20261219/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/fouroneadoa/ring-or-run-20261219/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

Toll the festival bell for Resonance — or muffle it before the Guardian wakes.

Mai, 10, hangs on the Dawn Rope with both hands. Her grandmother Ba Tu holds
the ladder. Behind the giant bronze bell sleeps the stone Guardian, and every
turn his Wake rises +4 toward 20.

## The one rule

Every turn, choose one priced move:

1. **RING** — play a loud card for Resonance, but add its noise to Wake.
   Great Toll 18: Resonance 63 -> 81, Wake 14 -> 18 (noise +4).
2. **MUFFLE** — spend Cloth to cut Wake. Festival Cloth: Wake 14 -> 6,
   Cloth 2 -> 1, Resonance stays 63.
3. **RUN** — bank your Resonance and end the festival early for less.
   Bank 63 now, score 63 (goal 100).

Reach Resonance 100 before Wake 20. If the Guardian wakes, your banked
Resonance is halved. He reads you: ring twice on one rope and he covers it.

Three bell ropes, each with its own rule: **Dawn Rope** (ring: +3 Echo per
ribbon tied), **River Rope** (muffle: -2 extra Wake), **Market Rope**
(run: banks +6).

## Content

- 1,440 cards = 80 kinds x 18 festival-weathers
- 80 bell-ringers, a 24-festival campaign, 48 ribbons (tools)
- Draft 1 of 3 between festivals; a greedy bot wins a full run, a reckless
  bot that only rings wakes the Guardian

## Play

Open `game/index.html` in a desktop browser (no network, no build step), or:

```sh
node serve.ts          # http://localhost:8080
```

Mouse: click a card, then a rope or a decision row.
Keyboard: 1-5 select a card, Q/W/E play it on a rope, Space run,
G gallery, M mute, Enter start/restart. Sound is generated with WebAudio.

## Verify

```sh
node audit.mjs                       # counts, arithmetic, bots, output dirs
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in + dossier.json
```
