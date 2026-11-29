// main.ts — entrypoint: copies game/ and screenshots/ into the output
// directory and writes dossier.json with the kit's own buildDossier.
// It never deletes the output directory: only mkdir + copy + write.
// Input is read from this file's own folder (not the working directory),
// and MAKEFUN_OUTPUT_DIR replaces /output outside the grader. The output
// directory is created if missing and never deleted.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const inputDir = process.env.MAKEFUN_INPUT_DIR ?? scriptDir;
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(inputDir, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(inputDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
