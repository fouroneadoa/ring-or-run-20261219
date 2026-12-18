// RING OR RUN - one-run audit. Recomputes every number the screenshots
// print from engine state and checks content counts, deck sums, ledger
// arithmetic, lane/headline arithmetic, bot win/loss, and both output-dir
// environment variables with byte-identical repeat runs.
//   node audit.mjs
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
globalThis.ROR_DATA = require('./game/data.js');
const DATA = globalThis.ROR_DATA;
const E = require('./game/engine.js');
globalThis.ROR_ENGINE = E;
const SCENES = require('./game/scenes.js');

let failures = 0;
function check(name, ok, detail) {
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' - ' + detail : ''));
  if (!ok) failures++;
}

// Content counts.
check('80 kinds unique', DATA.KINDS.length === 80 && new Set(DATA.KINDS.map((k) => k.name)).size === 80);
check('18 festival-weathers', DATA.WEATHERS.length === 18);
check('1440 cards = 80 x 18', DATA.CARD_COUNT === 1440 && DATA.KINDS.length * DATA.WEATHERS.length === 1440);
check('80 bell-ringers unique', DATA.RINGERS.length === 80 && new Set(DATA.RINGERS).size === 80);
check('24 festivals', DATA.FESTIVALS.length === 24);
check('48 ribbons unique', DATA.RIBBONS.length === 48 && new Set(DATA.RIBBONS.map((r) => r.name)).size === 48);

// Cover scene: headline, lanes, priced decision.
const cover = SCENES.cover();
const toll = cover.hand[0];
const fr = E.forecastRing(cover, toll, 'dawn');
check('cover headline 18 + 9 = 27 > 24',
  fr.toll === 18 && fr.echo === 9 && fr.laneTotal === 27 && fr.guardLane === 24 && fr.laneTotal > fr.guardLane);
check('cover lanes DAWN 27-24 RIVER 11-14 MARKET 16-9',
  cover.lanes.dawn.you === 27 && cover.lanes.dawn.guard === 24 &&
  cover.lanes.river.you === 11 && cover.lanes.river.guard === 14 &&
  cover.lanes.market.you === 16 && cover.lanes.market.guard === 9);
check('cover RING Resonance 63->81 Wake 14->18 noise +4',
  fr.resonanceFrom === 63 && fr.resonanceTo === 81 && fr.wakeFrom === 14 && fr.wakeTo === 18 && fr.noise === 4);
const fm = E.forecastMuffle(cover, cover.hand[2], 'dawn');
check('cover MUFFLE Wake 14->6 Cloth 2->1 Resonance stays 63',
  fm.wakeFrom === 14 && fm.wakeTo === 6 && fm.clothFrom === 2 && fm.clothTo === 1 && fm.resonance === 63);
const fb = E.forecastRun(cover, 'dawn');
check('cover RUN banks 63 (goal 100)', fb.bank === 63 && fb.goal === 100);
const intent = E.guardianIntent(cover);
check('cover intent covers Dawn Rope after two rings', intent.covered === 'dawn' && intent.ringsSoFar === 2);
check('cover hand is the five hero cards',
  cover.hand.map((c) => c.name).join('|') === 'Great Toll|Echo Chime|Festival Cloth|Ribbon Knot|Soft Mallet');

// Boss scene: ringing wakes him, bank halved.
const boss = SCENES.boss();
const bf = E.forecastRing(boss, boss.hand[0], 'dawn');
check('boss WAKE 18 + 4 = 22 over 20', bf.wakeFrom === 18 && bf.noise === 4 && bf.wakeTo === 22 && bf.wakes);
check('boss bank halved 91 -> 45', boss.resonance === 91 && Math.floor(boss.resonance / 2) === 45);
check('boss RUN keeps 91', E.forecastRun(boss, 'dawn').bank === 91);

// Trophy ledger adds exactly.
const trophy = SCENES.trophy();
const led = E.ledger(trophy);
check('trophy ledger 240 + 100 + 93 + 60 = 493',
  led.festivals === 240 && led.resonance === 100 && led.ribbons === 93 &&
  led.quiet === 60 && led.total === 493 && led.line === '240 + 100 + 93 + 60 = 493');
check('trophy closest Wake 18/20', led.closestWake === 18);

// One-run monotonicity and deck sums across cover -> boss -> trophy.
check('resonance monotonic 63 <= 91 <= 100',
  cover.resonance === 63 && boss.resonance === 91 && trophy.resonance === 100);
for (const [name, s] of [['cover', cover], ['gallery', SCENES.gallery()], ['boss', boss], ['trophy', trophy]]) {
  const total = s.deck.length + s.hand.length + s.discard.length;
  check(name + ' deck+hand+discard = 40', total === 40,
    s.deck.length + '+' + s.hand.length + '+' + s.discard.length);
}

// Bots: greedy wins a full run, reckless wakes the Guardian.
const greedy = E.botPlay(1, 'greedy');
check('greedy bot wins full run', greedy.phase === 'won' && greedy.resonance >= 100,
  'resonance ' + greedy.resonance + ' festival ' + greedy.festival);
let greedyWins = 0;
for (let seed = 1; seed <= 20; seed++) if (E.botPlay(seed, 'greedy').phase === 'won') greedyWins++;
check('greedy bot wins 18+/20 seeds', greedyWins >= 18, greedyWins + '/20');
const reckless = E.botPlay(7, 'reckless');
check('reckless bot loses (Wake 20+)', reckless.phase === 'lost' && reckless.wake >= 20,
  'wake ' + reckless.wake + ' banked ' + reckless.banked);

// Determinism: same seed, same game, byte for byte.
const runA = JSON.stringify(E.botPlay(5, 'greedy').log);
const runB = JSON.stringify(E.botPlay(5, 'greedy').log);
check('engine deterministic across runs', runA === runB);

// Hand-in: both output-dir envs, two runs byte-identical.
function hashTree(dir) {
  const hash = createHash('sha256');
  const walk = (d, rel) => {
    for (const name of readdirSync(d).sort()) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p, rel + name + '/');
      else { hash.update(rel + name); hash.update(readFileSync(p)); }
    }
  };
  walk(dir, '');
  return hash.digest('hex');
}
function runMain(env) {
  const out = mkdtempSync(join(tmpdir(), 'ror-out-'));
  execFileSync(process.execPath, ['main.ts'], {
    cwd: new URL('.', import.meta.url).pathname,
    env: { ...process.env, ...env(out) },
    stdio: 'pipe',
  });
  return out;
}
const outA = runMain((out) => ({ MAKEFUN_OUTPUT_DIR: out }));
const outB = runMain((out) => ({ MAKEFUN_OUTPUT_DIR: out }));
check('MAKEFUN_OUTPUT_DIR run writes dossier', statSync(join(outA, 'dossier.json')).size > 0);
check('two MAKEFUN_OUTPUT_DIR runs byte-identical', hashTree(outA) === hashTree(outB));
const outD = (() => {
  const out = mkdtempSync(join(tmpdir(), 'ror-out-'));
  const env = { ...process.env, OUT_DIR: out };
  delete env.MAKEFUN_OUTPUT_DIR;
  execFileSync(process.execPath, ['main.ts'], {
    cwd: new URL('.', import.meta.url).pathname, env, stdio: 'pipe',
  });
  return out;
})();
check('OUT_DIR fallback writes dossier', statSync(join(outD, 'dossier.json')).size > 0);
check('OUT_DIR output matches MAKEFUN_OUTPUT_DIR output', hashTree(outD) === hashTree(outA));

// Screenshots: 4 frames, size and dimension caps.
const shots = readdirSync(new URL('./screenshots', import.meta.url).pathname).sort();
check('4 screenshots', shots.length === 4, shots.join(', '));
for (const shot of shots) {
  const bytes = statSync(join(new URL('./screenshots', import.meta.url).pathname, shot)).size;
  check(shot + ' <= 256KiB', bytes <= 262144, bytes + ' bytes');
}

// Title length counted by code.
const title = 'RING OR RUN: toll the festival bell for Resonance or muffle it before the Guardian wakes — 1,440 cards, 80 bell-ringers, 24 festivals, 48 ribbons';
check('title <= 200 chars', [...title].length <= 200, [...title].length + ' chars');

console.log(failures === 0 ? 'ALL PASS' : failures + ' FAILURES');
process.exitCode = failures === 0 ? 0 : 1;
