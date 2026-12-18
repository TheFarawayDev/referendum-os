#!/usr/bin/env node
// Issue an cwOS license key. By TheFarawayDev.
//
//   node tools/issue-license.mjs --key ~/keys/ros-license-key.pem \
//     --org "Carroll High School" --domain nacs.k12.in.us --plan school \
//     --students 1500 --ends 2027-06-30 [--starts 2026-07-01] [--id INV-1042]
//
// The signing key is kept offline and never committed. Plans: pilot, school, district.
// The key goes into Google Admin policy as "licenseKey".
import { readFileSync } from 'node:fs';
import { createPrivateKey, randomUUID, webcrypto } from 'node:crypto';
import { checkLicense } from '../extension/license.js';

const args = process.argv.slice(2);
const get = (name, def) => { const i = args.indexOf('--' + name); return i > -1 ? args[i + 1] : def; };
const all = (name) => args.flatMap((a, i) => (a === '--' + name ? [args[i + 1]] : []));
const fail = (msg) => { console.error('issue-license: ' + msg); process.exit(1); };

const keyPath = get('key', process.env.ROS_LICENSE_KEY);
if (!keyPath) fail('--key <path to the signing key .pem> is required');
const plan = get('plan');
if (!['pilot', 'school', 'district'].includes(plan)) fail('--plan must be pilot, school or district');
const domains = all('domain').map((d) => d.toLowerCase().replace(/^@/, ''));
if (!domains.length) fail('at least one --domain is required (the school’s Google domain)');
const ends = get('ends');
if (!/^\d{4}-\d\d-\d\d$/.test(ends || '')) fail('--ends YYYY-MM-DD is required');

const payload = {
  v: 1, id: get('id', randomUUID().slice(0, 8)), org: get('org', '') || fail('--org is required'), domains, plan,
  students: Number(get('students', 0)) || fail('--students is required'), starts: get('starts', new Date().toISOString().slice(0, 10)), ends
};
const b64url = (buf) => Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const body = b64url(JSON.stringify(payload));
const jwk = createPrivateKey(readFileSync(keyPath)).export({ format: 'jwk' });
const key = await webcrypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
const sig = await webcrypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(body));
const license = `rOS1.${body}.${b64url(sig)}`;

// Check it the way a Chromebook will before handing it out.
const check = await checkLicense(license, { email: 'test@' + domains[0] });
if (check.status !== 'active' && check.status !== 'grace') fail('the new key didn’t verify: ' + (check.problem || check.status) + ' (is this the right signing key?)');
console.log(license);
console.error(`\n${check.name} plan for ${payload.org} (${domains.join(', ')}), ${payload.students} students, until ${ends}. Paste it into Google Admin policy as "licenseKey".`);
