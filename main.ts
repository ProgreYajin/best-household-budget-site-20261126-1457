// Juniper Ledger hand-in program (Node 22, standard library only).
//
// Steps:
//   1. Work out where to write: MAKEFUN_OUTPUT_DIR if set, otherwise /output. Create it if it is missing.
//   2. Copy the static site (app/) and its screenshots (screenshots/) from this file's directory into it.
//   3. Build dossier.json from the copied tree with the vendored make.fun library and write it beside them.
//   4. Verify the hand-in: dossier.json re-reads as JSON at the written size, and app/ was copied file for file.
//      Any mismatch is printed and the program exits non-zero.
//
// Usage outside the grader:  MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const sourceRoot = dirname(fileURLToPath(import.meta.url));
const outputRoot = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

// The scorer's limits, as the kit's starter passes them.
const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function copyFolder(name: string, required: boolean): void {
  const from = join(sourceRoot, name);
  const to = join(outputRoot, name);
  if (!existsSync(from) || !statSync(from).isDirectory()) {
    if (required) throw new Error(`main.ts: ${from} is missing; the site must live in ${name}/ beside main.ts`);
    mkdirSync(to, { recursive: true });
    return;
  }
  cpSync(from, to, { recursive: true, force: true });
}

// Count regular files under dir, recursively. Symlinks, sockets and the like are not counted.
function countRegularFiles(dir: string): number {
  let count = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) count += countRegularFiles(join(dir, entry.name));
    else if (entry.isFile()) count += 1;
  }
  return count;
}

// Re-read what was handed in and return a list of problems (empty when the hand-in checks out):
//   - dossier.json must parse as JSON and be exactly as many bytes as were written;
//   - the copied app/ must hold as many regular files as the source app/.
function verifyHandIn(written: Uint8Array): string[] {
  const problems: string[] = [];
  const dossierPath = join(outputRoot, 'dossier.json');
  const onDisk = readFileSync(dossierPath);
  if (onDisk.byteLength !== written.byteLength) {
    problems.push(`${dossierPath} is ${onDisk.byteLength} bytes on disk but ${written.byteLength} bytes were written`);
  }
  try {
    JSON.parse(onDisk.toString('utf8'));
  } catch (err) {
    problems.push(`${dossierPath} does not parse as JSON: ${(err as Error).message}`);
  }
  const sourceApp = join(sourceRoot, 'app');
  const outputApp = join(outputRoot, 'app');
  const sourceCount = countRegularFiles(sourceApp);
  const outputCount = countRegularFiles(outputApp);
  if (sourceCount !== outputCount) {
    problems.push(`${outputApp} has ${outputCount} files but ${sourceApp} has ${sourceCount}`);
  }
  return problems;
}

function handIn(): void {
  mkdirSync(outputRoot, { recursive: true });
  copyFolder('app', true);
  copyFolder('screenshots', false);
  const dossier = buildDossier(outputRoot, DOSSIER_LIMITS);
  writeFileSync(join(outputRoot, 'dossier.json'), dossier);
  const problems = verifyHandIn(dossier);
  if (problems.length > 0) {
    for (const problem of problems) console.error(`main.ts: hand-in check failed: ${problem}`);
    process.exit(1);
  }
  console.log(`Wrote app/, screenshots/ and dossier.json (${dossier.byteLength} bytes) to ${outputRoot}; hand-in verified`);
}

handIn();
