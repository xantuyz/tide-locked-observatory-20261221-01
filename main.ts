// The Tide-Locked Observatory, handed in: copies game/ and screenshots/ beside this
// file into /output (MAKEFUN_OUTPUT_DIR outside the grader) and writes the dossier
// the judge reads, using the kit's vendored buildDossier unchanged.
// Deterministic: no clock, no randomness, same bytes on every run.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryIntoOutput(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, "game"), join(outputDir, "game"), { recursive: true });
  mkdirSync(join(outputDir, "screenshots"), { recursive: true });
  if (existsSync(join(repoRoot, "screenshots"))) {
    cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), { recursive: true });
  }
}

function writeJudgeDossier(): void {
  const dossier = buildDossier(outputDir, dossierCaps);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
}

copyEntryIntoOutput();
writeJudgeDossier();
console.log("tide-locked-observatory: game, screenshots and dossier written to", outputDir);
