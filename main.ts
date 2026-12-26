// JSONL object filter — first to pass (make.fun).
//
// Reads /input/<id>.in (the one file in /input), writes the lines that are a
// single RFC 8259 JSON value whose top level is an object, byte for byte, with
// one LF after each, to /output/<id>.out. Writes an empty file when none pass.
//
// Lines end at LF only. A CR is a byte of its line (JSON white space), a lone
// CR never ends a line, and a last line without LF is a line like any other.
// Node's readline is not used: it drops the CR before an LF and also ends a
// line at a bare CR.
//
// The RFC's grammar is the judge: JSON.parse in V8 takes exactly one JSON
// value by that grammar (repeated keys, __proto__, an empty key, 1e400, -0 and
// an escaped half of a surrogate pair all pass; 01, +1, 1., .5, 0x1F, NaN,
// Infinity, a raw control character under U+0020 inside a string and an escape
// the RFC does not name all throw). The line's own bytes, white space around
// the value included, are what is written.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR || '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const LF = 0x0a;
const CR = 0x0d;

/** The index of the first character that is not RFC white space (space, tab, CR, LF). */
function firstNonSpace(text: string): number {
  let i = 0;
  while (i < text.length) {
    const c = text.charCodeAt(i);
    if (c === 0x20 || c === 0x09 || c === CR || c === LF) { i += 1; continue; }
    break;
  }
  return i;
}

/** True when the whole line is one RFC 8259 value and that value is an object. */
function isObjectLine(line: Buffer): boolean {
  const text = line.toString('utf8');
  if (text.length === 0) return false;
  // An object's first non-white-space character must be '{'.
  const i = firstNonSpace(text);
  if (i >= text.length || text.charCodeAt(i) !== 0x7b) return false;
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    return false;
  }
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function filter(input: Buffer): Buffer {
  const out: Buffer[] = [];
  let start = 0;
  const n = input.length;
  for (let i = 0; i < n; i += 1) {
    if (input[i] === LF) {
      const line = input.subarray(start, i);
      if (isObjectLine(line)) {
        out.push(line, Buffer.from([LF]));
      }
      start = i + 1;
    }
  }
  // A last line with no LF after it (only when the file does not end in LF).
  if (start < n) {
    const line = input.subarray(start, n);
    if (isObjectLine(line)) {
      out.push(line, Buffer.from([LF]));
    }
  }
  return Buffer.concat(out);
}

function main(): void {
  let names: string[];
  try {
    names = readdirSync(INPUT_DIR);
  } catch {
    names = [];
  }
  try {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  } catch {
    /* already there */
  }
  for (const name of names.sort()) {
    // Every case is <id>.in; a file of another name is not a case.
    if (!name.endsWith('.in')) continue;
    const id = name.slice(0, -3);
    const input = readFileSync(`${INPUT_DIR}/${name}`);
    // Write the answer even when it is empty: a case with no answer file fails.
    writeFileSync(`${OUTPUT_DIR}/${id}.out`, filter(input));
  }
}

main();
