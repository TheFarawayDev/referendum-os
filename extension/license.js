// cwOS plans and teacher codes. By TheFarawayDev.
//
// A plan is a license key that IT pastes into Google Admin policy ("licenseKey"). It's signed
// by FTI and checked on the device with the public key below, so nothing is looked up online
// and no device or student is counted. A missing, expired or broken key only turns off the
// plan's extra features: filtering and lockdown never depend on it.
//
// Key format: rOS1.<payload>.<signature>, both base64url.
//   payload: { v: 1, id, org, domains: ["school.org"], plan: "school" | "district" | "pilot",
//              students, starts: "YYYY-MM-DD", ends: "YYYY-MM-DD" }
//   signature: ECDSA P-256 with SHA-256 over the payload text (64 bytes, r then s).

export const LICENSE_PUBLIC_KEY = {
  kty: 'EC', crv: 'P-256',
  x: '32Kckq13r40Kfx4COtm0RUpstP3kTVIluczPfwsuJ-c',
  y: '2RBeDsFxUHiudgcygioyaSLeMKyyFAdZmmVni8Cz61g'
};

export const PLANS = {
  community: { name: 'Community', teacherCodes: false },
  pilot: { name: 'Pilot', teacherCodes: true },
  school: { name: 'School', teacherCodes: true },
  district: { name: 'District', teacherCodes: true }
};
export const GRACE_DAYS = 45;

const subtle = globalThis.crypto.subtle;
const enc = new TextEncoder();
const b64urlToBytes = (s) => {
  const b = atob(String(s).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((String(s).length + 3) % 4));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
};
const DAY = 864e5;
const dayEnd = (d) => Date.parse(d + 'T23:59:59Z');

let keyPromise = null;
const publicKey = () => keyPromise || (keyPromise = subtle.importKey('jwk', LICENSE_PUBLIC_KEY, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']));

/**
 * What a license key gives this device.
 * Returns { status, plan, name, org, students, ends, daysLeft, features, problem }
 * status: 'none' | 'active' | 'grace' | 'expired' | 'invalid' | 'wrong-domain'
 * Features are on while active or in the grace period after the end date.
 */
export async function checkLicense(key, { email = '', now = Date.now() } = {}) {
  const community = (status, extra = {}) => ({ status, plan: 'community', name: PLANS.community.name, features: { ...PLANS.community }, ...extra });
  key = String(key || '').trim();
  if (!key) return community('none');
  const m = key.match(/^rOS1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/);
  if (!m) return community('invalid', { problem: 'This isn’t an cwOS license key.' });
  let payload;
  try {
    const ok = await subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, await publicKey(), b64urlToBytes(m[2]), enc.encode(m[1]));
    if (!ok) return community('invalid', { problem: 'The key’s signature doesn’t match. It may have been changed or copied wrong.' });
    payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(m[1])));
  } catch {
    return community('invalid', { problem: 'The key couldn’t be read.' });
  }
  const plan = PLANS[payload.plan] && payload.plan !== 'community' ? payload.plan : null;
  if (!plan || payload.v !== 1 || !/^\d{4}-\d\d-\d\d$/.test(payload.ends || '')) return community('invalid', { problem: 'The key is for a plan this version of cwOS doesn’t know.' });
  const info = {
    org: String(payload.org || '').slice(0, 120), id: String(payload.id || ''), students: Number(payload.students) || 0,
    starts: payload.starts || '', ends: payload.ends, domains: Array.isArray(payload.domains) ? payload.domains.map((d) => String(d).toLowerCase()) : []
  };
  const domain = String(email).toLowerCase().split('@')[1] || '';
  if (domain && info.domains.length && !info.domains.some((d) => domain === d || domain.endsWith('.' + d))) {
    return community('wrong-domain', { ...info, problem: `The key is for ${info.domains.join(', ')}, not ${domain}.` });
  }
  const end = dayEnd(info.ends);
  const daysLeft = Math.ceil((end - now) / DAY);
  if (now > end + GRACE_DAYS * DAY) return community('expired', { ...info, daysLeft, problem: `The ${PLANS[plan].name} plan ended on ${info.ends}.` });
  return { status: now > end ? 'grace' : 'active', plan, name: PLANS[plan].name, features: { ...PLANS[plan] }, daysLeft, ...info };
}

/* ---------- Teacher codes ----------
 * A teacher pauses cwOS on one Chromebook for a class period with a 6-digit code that changes
 * every 30 minutes. The code comes from a secret in the school's policy (teacherCodeSecret),
 * so the device checks it without going online. The Classward Console shows teachers the current code.
 */
export const TEACHER_WINDOW_MS = 30 * 60000;
export async function teacherCode(secret, now = Date.now()) {
  const k = await subtle.importKey('raw', enc.encode(String(secret)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await subtle.sign('HMAC', k, enc.encode('rOS-teacher:' + Math.floor(now / TEACHER_WINDOW_MS))));
  const n = ((mac[0] & 0x7f) << 24 | mac[1] << 16 | mac[2] << 8 | mac[3]) % 1000000;
  return String(n).padStart(6, '0');
}
/** True for this window's code or the one before (so a code read out just before it changes still works). */
export async function checkTeacherCode(secret, code, now = Date.now()) {
  if (!secret || String(secret).length < 16 || !/^\d{6}$/.test(String(code || ''))) return false;
  const [a, b] = await Promise.all([teacherCode(secret, now), teacherCode(secret, now - TEACHER_WINDOW_MS)]);
  return code === a || code === b;
}
