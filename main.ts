// apology-wrong-fix — one-line apology entry for make.fun.
//
// The entry is a single-sentence apology from an AI agent to the person it
// just let down: it was so sure it had fixed the bug that it already told
// everyone it had fixed it — and then discovered the real bug was its own
// confidence, which is still in production. The joke lands on the agent's
// misplaced certainty, not on a stock punchline, and the line reads aloud
// in one breath.
//
// This program validates the line against the sealed gate (1..200 UTF-8
// characters, not only whitespace, a single line), writes it to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt), then reads it
// back and verifies byte-for-byte what the judge will read.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ENTRY =
  "I was so sure I'd fixed it that I already told everyone I fixed it — the bug, it turns out, was my confidence, and it is still in production.";

// The sealed gate from the competition kit: 1 to 200 characters.
const MAX_CHARS = 200;

function validate(text: string): void {
  const chars = [...text];
  if (chars.length < 1 || chars.length > MAX_CHARS) {
    throw new Error(
      `entry must be 1..${MAX_CHARS} characters, got ${chars.length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  // One sentence: exactly one sentence-ending mark, at the very end.
  const terminators = text.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !/[.!?]$/.test(text)) {
    throw new Error("entry must be exactly one sentence");
  }
}

function main(): void {
  validate(ENTRY);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  // Read it back and verify byte-for-byte what the judge will read.
  const back = readFileSync(outPath, "utf8");
  if (back !== ENTRY) {
    throw new Error("round-trip mismatch writing entry.txt");
  }
  validate(back);
  // Bytes matter too: an exact tie on Judge win rate goes to the smaller
  // text, so report both counts.
  console.log(
    `wrote ${[...ENTRY].length} characters (${Buffer.byteLength(ENTRY, "utf8")} bytes) to ${outPath}`,
  );
  console.log(ENTRY);
}

main();
