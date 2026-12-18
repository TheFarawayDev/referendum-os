// Prints the CHANGELOG.md section for a version ("## New in X.Y.Z"), for the release notes.
import { readFileSync } from 'node:fs';
const v = process.argv[2];
const text = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8');
const names = [v, v.replace(/\.0$/, '')].map((x) => `## New in ${x}`);
const lines = text.split('\n');
const start = lines.findIndex((l) => names.includes(l.trim()));
if (start < 0) { console.log(`cwOS ${v}`); process.exit(0); }
let end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
if (end < 0) end = lines.length;
console.log(lines.slice(start + 1, end).join('\n').trim());
