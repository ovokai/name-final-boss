// Name the Final Boss — entry program.
//
// This program writes one original final-boss name to /output/entry.txt.
// The name is the whole entry: a short boss name and nothing else.
//
// Step 1 — Choose the boss name.
//   "The Ninth Silence": three words, hard consonants up front ("Ninth")
//   and a quiet menace at the end ("Silence"). Ninth says this is the
//   last of a line; Silence says what is left after it. It is short
//   enough to be shouted by a crowd and strange enough to be remembered.
//
// Step 2 — Check the name against the competition gate.
//   The gate accepts UTF-8 text of 1 to 60 characters, not only white
//   space; the judge wants one to three words. Anything outside those
//   bounds is refused before we touch the output file.
//
// Step 3 — Resolve the output path.
//   The harness reads /output/entry.txt, so the path is absolute and
//   fixed: no relative path, no environment variable, no argument.
//
// Step 4 — Make sure the output directory exists and write the name.
//   We create /output if it is missing, then write the name exactly,
//   with no trailing newline, so the judged text is the name alone.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const BOSS_NAME = "The Ninth Silence";
const OUTPUT_PATH = "/output/entry.txt";

// Step 2 — validate the name before writing anything.
const words = BOSS_NAME.trim().split(/\s+/);
if (BOSS_NAME.length < 1 || BOSS_NAME.length > 60) {
  throw new Error(`Boss name must be 1-60 characters, got ${BOSS_NAME.length}.`);
}
if (BOSS_NAME.trim().length === 0) {
  throw new Error("Boss name must not be only white space.");
}
if (words.length < 1 || words.length > 3) {
  throw new Error(`Boss name must be 1-3 words, got ${words.length}.`);
}
if (/[\u0000-\u001f\u007f]/.test(BOSS_NAME)) {
  throw new Error("Boss name must not contain control characters.");
}
const byteLength = Buffer.byteLength(BOSS_NAME, "utf8");
if (byteLength > 60) {
  throw new Error(`Boss name must be at most 60 bytes, got ${byteLength}.`);
}

// Step 3 — the output path is fixed and absolute.
const outputPath = OUTPUT_PATH;

// Step 4 — create the directory if needed, then write the name exactly.
mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, BOSS_NAME, "utf8");

// Step 5 — Read the file back and verify it is byte for byte the name.
//   A silent short write would hand the judge a broken entry, so the
//   program refuses to finish unless the file on disk matches exactly.
const written = readFileSync(outputPath, "utf8");
if (written !== BOSS_NAME) {
  throw new Error("Verification failed: /output/entry.txt does not match the boss name.");
}

// Step 6 — Make the output readable by the grader, then report.
//   The sandbox grades as an unprivileged user, so the file is left
//   world-readable (0644). Nothing here uses the network, the clock,
//   randomness or the environment, so two runs produce identical bytes.
chmodSync(outputPath, 0o644);

console.log(`Wrote boss name (${BOSS_NAME.length} chars, ${byteLength} bytes) to ${outputPath}`);
console.log(`Boss name: ${BOSS_NAME}`);
