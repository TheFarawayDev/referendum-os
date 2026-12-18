#!/usr/bin/env node
// Builds the cwOS website and Console into _site/ for GitHub Pages. By TheFarawayDev.
//   node tools/build-site.mjs
// site/            the pages themselves
// + switches.json  every switch with its title, description, group and default (from cwOS itself)
// + schema.json    the Google Admin policy schema
// + license.js     plan and teacher-code checks, shared with the extension
// + Code.gs        the Sheet backend, for the Console's "Copy the script" button
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { SWITCHES } from '../extension/policy.js';

const root = new URL('../', import.meta.url);
const out = new URL('_site/', root);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(new URL('site/', root), out, { recursive: true });

// The switch list as cwOS's own Controls page shows it, so the Console uses the same words.
const home = readFileSync(new URL('extension/home.js', root), 'utf8');
const start = home.indexOf('const SWITCH_UI = [');
const end = home.indexOf('];', start);
if (start < 0 || end < 0) throw new Error('SWITCH_UI not found in home.js');
const ui = Function(`"use strict"; return ${home.slice(start + 'const SWITCH_UI = '.length, end + 1)};`)();
let group = '';
const switches = [];
for (const x of ui) {
  if (x.group) { group = x.group; continue; }
  if (!SWITCHES[x.key]) continue;
  switches.push({ key: x.key, title: x.title, desc: x.desc, group, def: SWITCHES[x.key].def });
}
for (const [key, { def }] of Object.entries(SWITCHES)) {
  if (!switches.some((s) => s.key === key)) switches.push({ key, title: key, desc: '', group: 'Other', def });
}
const manifest = JSON.parse(readFileSync(new URL('extension/manifest.json', root), 'utf8'));
mkdirSync(new URL('console/', out), { recursive: true });
writeFileSync(new URL('console/switches.json', out), JSON.stringify({ version: manifest.version, extensionId: 'gcngeicfjglpecednokkmlbijnekbhdi', switches }, null, 1));
cpSync(new URL('extension/managed_schema.json', root), new URL('console/schema.json', out));
cpSync(new URL('extension/license.js', root), new URL('console/license.js', out));
cpSync(new URL('apps-script/Code.gs', root), new URL('console/Code.gs', out));
cpSync(new URL('extension/icons/logo.svg', root), new URL('logo.svg', out));
writeFileSync(new URL('.nojekyll', out), '');
console.log(`Built _site: ${switches.length} switches, cwOS ${manifest.version}`);
