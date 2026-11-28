// Entry point for the Nusantara in Numbers site entry.
//
// The site itself is the static app/ folder next to this file. This program is
// the hand-in step: it stages a clean copy of the site and its screenshots
// into the output directory the grader reads, then writes the dossier the
// judge scores from, using the vendored make.fun library (which must stay
// untouched so the dossier matches the scorer's own byte for byte).
//
// Run it the way the grader does:
//   MAKEFUN_OUTPUT_DIR=<dir> node main.ts      (defaults to /output)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const root = dirname(fileURLToPath(import.meta.url));
const target = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's published caps for a best-site entry's dossier.
const GATE = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
} as const;

function stage(folder: string, required: boolean): void {
  const from = join(root, folder);
  if (!existsSync(from)) {
    if (required) throw new Error(`expected ${folder}/ to sit beside main.ts`);
    return;
  }
  cpSync(from, join(target, folder), { recursive: true });
}

mkdirSync(target, { recursive: true });
stage('app', true);
stage('screenshots', false);
// The dossier builder walks the screenshots folder; make sure it exists in
// the target even for an entry that ships no screenshots at all.
mkdirSync(join(target, 'screenshots'), { recursive: true });

const dossier = buildDossier(target, GATE);
writeFileSync(join(target, 'dossier.json'), dossier);
console.log(`staged site into ${target} and wrote dossier.json (${dossier.length} bytes)`);
