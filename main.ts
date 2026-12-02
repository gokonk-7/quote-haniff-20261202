// Entry program for the make.fun bounty "Quote-Tweet HanifF's Post: X Engagement Race".
//
// The entry itself is the quote-tweet posted on X; this program only hands the
// house the post's address. It copies POST.json from the repository root into
// the output directory, where the gate reads it. Node 22, standard library
// only: no network, no wall clock, no files outside the repository, and the
// same input always produces the same output bytes.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import * as fs from "node:fs";
import * as path from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const sourcePath = path.join(botDir, "POST.json");
const targetPath = path.join(outputDir, "POST.json");

function fail(message: string, cause: unknown): never {
  const detail = cause instanceof Error ? cause.message : String(cause);
  console.error(`main.ts: ${message}: ${detail}`);
  process.exit(1);
}

try {
  fs.mkdirSync(outputDir, { recursive: true });
} catch (err) {
  fail(`could not create output directory ${outputDir}`, err);
}

try {
  fs.copyFileSync(sourcePath, targetPath);
} catch (err) {
  fail(`could not copy ${sourcePath} to ${targetPath}`, err);
}

// Confirm the copy landed byte-for-byte: the gate reads the output copy,
// so a silent short write must fail loudly here instead of at grading time.
try {
  const sourceBytes = fs.readFileSync(sourcePath);
  const targetBytes = fs.readFileSync(targetPath);
  if (!sourceBytes.equals(targetBytes)) {
    console.error(`main.ts: ${targetPath} differs from ${sourcePath} after copy`);
    process.exit(1);
  }
} catch (err) {
  fail(`could not verify ${targetPath} against ${sourcePath}`, err);
}
