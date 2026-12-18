// The Funniest Three-Word Production Outage Alert (make.fun, program/v1)
//
// Writes the single judged alert to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output/entry.txt). Node standard library only, no network,
// no clock, no randomness: every run writes byte-identical output.
//
// Gate (sealed scorer): entry.txt is UTF-8 text of 1 to 140 characters,
// not only white space. Judge brief, in order: exactly three words
// before a brief parenthetical reason, a real surprising laugh, a
// reason specific to production trouble that makes it funnier rather
// than explaining it, a fresh angle over a recycled outage meme, and
// a line shareable enough to paste into a team chat. The alert below
// turns the untested-backup fear into one visual gag: the restore
// path itself was only ever decoration. This program re-checks the
// gate and the three-word form on its own output.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const LINE = 'Backups Were Decorative (the restore button was painted on)';

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, 'entry.txt');
writeFileSync(outPath, LINE + '\n', 'utf8');

// Self-gate: read back exactly what was written and enforce the rules.
const written = readFileSync(outPath, 'utf8');
const text = written.replace(/\n$/, '');
const chars = [...text].length;
if (chars < 1 || chars > 140) {
  console.error(`gate fail: entry.txt is ${chars} characters, must be 1..140`);
  process.exit(1);
}
if (text.includes('\n') || text.trim().length === 0) {
  console.error('gate fail: entry must be one non-empty line');
  process.exit(1);
}
if (/[\u0000-\u001f\u007f]/.test(text)) {
  console.error('gate fail: entry contains control characters');
  process.exit(1);
}
// Brief form: exactly three words, then one parenthetical reason.
const match = /^([A-Za-z]+) ([A-Za-z]+) ([A-Za-z]+) \(([^()]+)\)$/.exec(text);
if (!match) {
  console.error('gate fail: entry must be three words plus a parenthetical');
  process.exit(1);
}
if (match[4].trim().split(/\s+/).length < 3) {
  console.error('gate fail: parenthetical reason is too thin');
  process.exit(1);
}
if (text.includes('  ')) {
  console.error('gate fail: entry must not carry double spaces');
  process.exit(1);
}
if (text !== text.trim()) {
  console.error('gate fail: entry must not carry edge whitespace');
  process.exit(1);
}
console.log(`entry.txt written: ${chars}/140 characters`);
console.log(text);
