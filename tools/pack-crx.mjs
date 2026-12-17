// Packs the extension into a signed .crx (CRX3) and writes updates.xml for Chrome's updater.
// No dependencies: Node's crypto signs it, the zip comes from the `zip` command.
//
//   node tools/pack-crx.mjs --key key.pem --zip build/referendum-os.zip --out build/referendum-os.crx \
//     --codebase https://github.com/OWNER/REPO/releases/download/vX/referendum-os.crx --updates build/updates.xml
//
// By TheFarawayDev.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, createPrivateKey, createPublicKey, sign } from 'node:crypto';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => (v.startsWith('--') ? [...a, [v.slice(2), all[i + 1]]] : a), []));
for (const k of ['key', 'zip', 'out']) if (!args[k]) { console.error(`missing --${k}`); process.exit(1); }

const keyPem = readFileSync(args.key, 'utf8');
const priv = createPrivateKey(keyPem);
const pubDer = createPublicKey(priv).export({ type: 'spki', format: 'der' });
const zip = readFileSync(args.zip);

// Protocol-buffer helpers (just what CRX3 needs).
const varint = (n) => { const out = []; while (n > 127) { out.push((n & 127) | 128); n = Math.floor(n / 128); } out.push(n); return Buffer.from(out); };
const field = (num, bytes) => Buffer.concat([varint(num * 8 + 2), varint(bytes.length), bytes]);

const crxId = createHash('sha256').update(pubDer).digest().subarray(0, 16);
const signedData = field(1, crxId);
const len = Buffer.alloc(4); len.writeUInt32LE(signedData.length);
const signature = sign('sha256', Buffer.concat([Buffer.from('CRX3 SignedData\x00', 'binary'), len, signedData, zip]), priv);
const proof = Buffer.concat([field(1, pubDer), field(2, signature)]);
const header = Buffer.concat([field(2, proof), field(10000, signedData)]);
const head = Buffer.alloc(12); head.write('Cr24', 0, 'binary'); head.writeUInt32LE(3, 4); head.writeUInt32LE(header.length, 8);
writeFileSync(args.out, Buffer.concat([head, header, zip]));

const id = [...createHash('sha256').update(pubDer).digest('hex').slice(0, 32)].map((c) => String.fromCharCode(97 + parseInt(c, 16))).join('');
const manifest = JSON.parse(readFileSync(new URL('../extension/manifest.json', import.meta.url)));
if (args.updates) {
  if (!args.codebase) { console.error('missing --codebase'); process.exit(1); }
  writeFileSync(args.updates, `<?xml version='1.0' encoding='UTF-8'?>
<gupdate xmlns='http://www.google.com/update2/response' protocol='2.0'>
  <app appid='${id}'>
    <updatecheck codebase='${args.codebase}' version='${manifest.version}' />
  </app>
</gupdate>
`);
}
console.log(`packed ${args.out} · id ${id} · version ${manifest.version}`);
