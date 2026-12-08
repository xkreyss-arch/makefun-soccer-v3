// main.ts — THROUGH (best-soccer-game-20261207-1600), entrypoint.
//
// Hands the game in: copies game/ and screenshots/ from this repository
// into the output directory and writes /output/dossier.json with
// buildDossier from vendor/makefun-game.ts (the kit's copy, unchanged).
//
// Grader contract (from the bounty rules):
//   - runs with NO arguments; argv empty is the normal mode, never an error.
//   - MAKEFUN_OUTPUT_DIR stands in for /output outside the grader.
//   - runs twice; both runs must write the same bytes (fully deterministic).
//   - /output is a root-owned mount in the grader: NEVER remove, rename or
//     chmod the output directory itself — only clear the entries inside it.
//   - all source paths resolve from import.meta.url, never from the CWD.
import { buildDossier } from "./vendor/makefun-game.ts";
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

// Repository root: the directory that holds this file. import.meta.url is
// the only anchor; the process may start from any working directory.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// Output directory: the grader's /output, or MAKEFUN_OUTPUT_DIR locally.
// A relative value is resolved against the caller's CWD (it names an
// output location, not a source file); an absolute value is used as-is.
const outDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.cwd(), process.env.MAKEFUN_OUTPUT_DIR)
  : "/output";

function clearInside(dir: string): void {
  // Remove ONLY the entries inside dir. dir itself is never touched:
  // in the grader it is a root-owned mount point and removing it fails.
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function main(): void {
  mkdirSync(outDir, { recursive: true });
  clearInside(outDir);

  // Copy the playable game and its screenshots, exactly as they sit in
  // the repository. No file is generated, renamed or filtered here, so a
  // second run writes byte-identical output.
  cpSync(join(repoRoot, "game"), join(outDir, "game"), { recursive: true });
  cpSync(join(repoRoot, "screenshots"), join(outDir, "screenshots"), { recursive: true });

  // The dossier is whatever buildDossier writes from game/ and
  // screenshots/ in the output directory — never written by hand.
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outDir, "dossier.json"), dossier);
}

main();
