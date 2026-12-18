// RING OR RUN - hand-in program (Node 22+, standard library only).
// Copies game/ and screenshots/ beside this file to the output directory and
// writes dossier.json there with the vendored make.fun library, exactly as
// the kit requires. Output directory: MAKEFUN_OUTPUT_DIR first, then
// OUT_DIR, then /output (the grader's container path).
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUT_DIR ?? '/output';

// Fail loudly here, where the maker can read it, rather than in the grader:
// the entry needs game/index.html and 3-4 screenshots within the size cap.
function validateEntry(root: string): void {
  if (!existsSync(join(root, 'game', 'index.html'))) {
    throw new Error('game/index.html is missing');
  }
  const shots = readdirSync(join(root, 'screenshots'))
    .filter((name) => /\.(png|jpe?g)$/i.test(name));
  if (shots.length < 3 || shots.length > 4) {
    throw new Error('screenshots/ must hold 3 or 4 images, found ' + shots.length);
  }
  for (const shot of shots) {
    const bytes = statSync(join(root, 'screenshots', shot)).size;
    if (bytes > 262144) throw new Error(shot + ' is ' + bytes + ' bytes, over the 256KiB cap');
  }
}
validateEntry(here);

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('RING OR RUN: game, screenshots and dossier.json written to ' + out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('dossier refused: ' + err.message);
  process.exitCode = 1;
}
