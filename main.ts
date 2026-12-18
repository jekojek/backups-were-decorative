// Three-Word Production Disaster — make.fun program/v1 entrypoint.
// The postmortem in three words, with the detail that makes it
// hurt: the restore button was painted on.
// Deterministic: no network, no clock, no randomness. The same
// bytes land in entry.txt on every run, on every machine.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const LINE = 'Backups Were Decorative (the restore button was painted on)';

function fail(message: string): never {
  console.error(`gate fail: ${message}`);
  process.exit(1);
}

function checkLine(text: string): number {
  const chars = [...text].length;
  if (chars < 1 || chars > 200) fail(`entry is ${chars} characters, must be 1..200`);
  if (text.includes('\n')) fail('entry must be a single line');
  if (text.trim().length === 0) fail('entry must not be blank');
  if (text !== text.trim()) fail('entry must not carry edge whitespace');
  if (text.includes('  ')) fail('entry must not carry double spaces');
  if (/[\u0000-\u001f\u007f]/.test(text)) fail('entry contains control characters');
  const headline = text.split(' (')[0];
  if (headline.split(' ').length !== 3) fail('headline must be three words');
  if (!text.includes('restore button')) fail('line must name the restore button');
  if (!text.endsWith(')')) fail('line must close its aside');
  return chars;
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, 'entry.txt');
writeFileSync(outPath, LINE + '\n', 'utf8');

// Read back exactly what was written and enforce the gate on it.
const written = readFileSync(outPath, 'utf8');
if (!written.endsWith('\n')) fail('entry.txt must end with a newline');
const text = written.slice(0, -1);
const chars = checkLine(text);
// Extra guard: the painted button is the whole disaster.
if (!text.includes('painted on')) fail('line must keep the painted button');
if (!text.startsWith('Backups Were Decorative')) fail('headline must lead');
console.log(`entry.txt written: ${chars}/200 characters`);
console.log(text);
