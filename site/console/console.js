// Classward Console. By TheFarawayDev.
//
// Builds the Google Admin policy for cwOS, and edits a school's own Google Sheet (lists, groups and
// site requests) through the Sheet's Apps Script. Everything is saved in this browser only; the
// only server it talks to is the school's own Sheet.
import { checkLicense, teacherCode, TEACHER_WINDOW_MS } from './license.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const UPDATE_URL = 'https://github.com/TheFarawayDev/referendum-os/releases/latest/download/updates.xml';
const store = {
  get(k, d) { try { const v = localStorage.getItem('rosConsole.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('rosConsole.' + k, JSON.stringify(v)); } catch {} }
};
let toastTimer = 0;
function toast(text) {
  document.querySelector('.toast')?.remove();
  const t = el('div', 'toast', text); document.body.append(t);
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 2400);
}
async function copy(text, done = 'Copied') {
  try { await navigator.clipboard.writeText(text); toast(done); }
  catch { toast('Couldn’t copy. Select the text and press Ctrl+C.'); }
}
const cleanDomain = (s) => String(s || '').trim().toLowerCase().replace(/^[a-z]+:\/\//, '').replace(/^www\./, '').replace(/[/?#].*$/, '').replace(/:\d+$/, '');
const lines = (s) => [...new Set(String(s || '').split(/[\s,]+/).map(cleanDomain).filter((d) => /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d)))];

const [DATA, SCHEMA] = await Promise.all([fetch('switches.json').then((r) => r.json()), fetch('schema.json').then((r) => r.json())]);
const SW = DATA.switches;
const SCHEMA_KEYS = new Set(Object.keys(SCHEMA.properties || {}));

/* ---------- Saved state ---------- */
let cfg = store.get('cfg', {});            // { switches, orgName, mode, alwaysAllow, alwaysBlock, pinned, licenseKey, teacherCodeSecret, teacherPauseMinutes, extra }
cfg.switches = cfg.switches || {};
let link = store.get('link', null);        // { sheet, key, name }
let done = store.get('done', {});
let adminCode = '';                         // never saved
const save = () => { store.set('cfg', cfg); renderPolicy(); };

function teacherView(secret, org) {
  document.querySelector('.app').hidden = true;
  $('teacherView').hidden = false;
  $('tvOrg').textContent = org;
  const tick = async () => {
    $('tvCode').textContent = await teacherCode(secret);
    const left = TEACHER_WINDOW_MS - (Date.now() % TEACHER_WINDOW_MS);
    $('tvLeft').textContent = `New code in ${Math.ceil(left / 60000)} min`;
  };
  tick(); setInterval(tick, 5000);
}

/* ---------- Navigation ---------- */
const TITLES = { start: 'Get started', settings: 'Settings', sites: 'Sites and branding', plan: 'Plan and teacher codes', policy: 'Policy for Google Admin', link: 'Link a Google Sheet', lists: 'Groups and lists', requests: 'Site requests' };
let view = 'start';
function go(v) {
  if (!TITLES[v]) v = 'start';
  if (view === 'lists' && v !== 'lists' && dirtyTab() && !confirm('You have changes that aren’t saved to the Sheet. Leave anyway?')) return;
  view = v;
  document.querySelectorAll('.view').forEach((s) => { s.hidden = s.dataset.view !== v; });
  document.querySelectorAll('.nav').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
  $('title').textContent = TITLES[v];
  history.replaceState(null, '', '#/' + v);
  if (v === 'policy') renderPolicy();
  if ((v === 'lists' || v === 'requests') && link && !sheet) loadSheet();
  document.querySelectorAll('.need-link').forEach((n) => { n.hidden = !!link; });
  scrollTo(0, 0);
}
document.addEventListener('click', (e) => {
  const g = e.target.closest('[data-go], .nav[data-v]');
  if (g) go(g.dataset.go || g.dataset.v);
  const c = e.target.closest('[data-copy]');
  if (c) copy($(c.dataset.copy).textContent);
});

function start() {
  $('extId').textContent = DATA.extensionId;
  $('updUrl').textContent = UPDATE_URL;
  document.querySelectorAll('[data-done]').forEach((cb) => {
    cb.checked = !!done[cb.dataset.done];
    cb.addEventListener('change', () => { done[cb.dataset.done] = cb.checked; store.set('done', done); drawSteps(); });
  });
  drawSteps();
  renderSwitches();
  renderSites();
  renderPlan();
  drawLink();
  renderPolicy();
  go((location.hash.match(/^#\/(\w+)/) || [])[1] || (link && hash.get('sheet') ? 'lists' : 'start'));
}
function markDone(step) { if (!done[step]) { done[step] = true; store.set('done', done); document.querySelector(`[data-done="${step}"]`).checked = true; drawSteps(); } }
function drawSteps() {
  const steps = ['install', 'settings', 'sheet', 'policy'];
  steps.forEach((s) => document.querySelector(`.step[data-step="${s}"]`).classList.toggle('is-done', !!done[s]));
  const n = steps.filter((s) => done[s]).length;
  $('navProg').textContent = n === 4 ? '✓' : `${n}/4`;
}

/* ---------- Settings: every switch, in cwOS's own words ---------- */
let swFilter = '', swShow = 'all';
const swVal = (s) => (typeof cfg.switches[s.key] === 'boolean' ? cfg.switches[s.key] : s.def);
function renderSwitches() {
  const list = $('swList'); list.replaceChildren();
  let group = '', shown = 0;
  for (const s of SW) {
    const changed = typeof cfg.switches[s.key] === 'boolean' && cfg.switches[s.key] !== s.def;
    if (swShow === 'changed' && !changed) continue;
    if (swFilter && !`${s.title} ${s.desc} ${s.key} ${s.group}`.toLowerCase().includes(swFilter)) continue;
    if (s.group !== group) { group = s.group; list.append(el('div', 'sw-group', group)); }
    const row = el('div', 'sw-row');
    const txt = el('div', 'sw-txt');
    const b = el('b', '', s.title);
    if (changed) b.append(el('span', 'chg', 'Changed'));
    txt.append(b, el('span', '', s.desc));
    const t = el('button', 'switch'); t.type = 'button'; t.setAttribute('role', 'switch');
    t.setAttribute('aria-checked', String(swVal(s))); t.setAttribute('aria-label', s.title);
    t.addEventListener('click', () => {
      const v = !swVal(s);
      if (v === s.def) delete cfg.switches[s.key]; else cfg.switches[s.key] = v;
      save(); markDone('settings'); renderSwitches();
    });
    row.append(txt, t); list.append(row); shown++;
  }
  if (!shown) list.append(el('div', 'empty', swShow === 'changed' ? 'Nothing changed. Every switch is on cwOS’s default.' : 'No settings match.'));
}
$('swFind').addEventListener('input', () => { swFilter = $('swFind').value.trim().toLowerCase(); renderSwitches(); });
$('swShow').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  swShow = b.dataset.s; $('swShow').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); renderSwitches();
});
$('swReset').addEventListener('click', () => {
  if (!Object.keys(cfg.switches).length) return toast('Already on the defaults');
  if (!confirm('Put every switch back to cwOS’s defaults?')) return;
  cfg.switches = {}; save(); renderSwitches(); toast('Back to defaults');
});

/* ---------- Sites and branding ---------- */
function renderSites() {
  $('orgName').value = cfg.orgName || '';
  $('alwaysAllow').value = (cfg.alwaysAllow || []).join('\n');
  $('alwaysBlock').value = (cfg.alwaysBlock || []).join('\n');
  document.querySelectorAll('input[name=mode]').forEach((r) => { r.checked = r.value === (cfg.mode || 'enforce'); });
  countLists(); renderPins();
}
function countLists() { $('allowN').textContent = lines($('alwaysAllow').value).length; $('blockN').textContent = lines($('alwaysBlock').value).length; }
$('orgName').addEventListener('input', () => { cfg.orgName = $('orgName').value.trim().slice(0, 80); save(); });
for (const id of ['alwaysAllow', 'alwaysBlock']) {
  $(id).addEventListener('input', countLists);
  $(id).addEventListener('change', () => { cfg[id] = lines($(id).value); $(id).value = cfg[id].join('\n'); countLists(); save(); markDone('settings'); });
}
document.querySelectorAll('input[name=mode]').forEach((r) => r.addEventListener('change', () => { cfg.mode = r.value; save(); }));
$('adminCode').addEventListener('input', () => {
  $('adminCode').value = $('adminCode').value.replace(/\D/g, '').slice(0, 12);
  adminCode = $('adminCode').value;
  const weak = weakCode(adminCode);
  $('codeHint').textContent = !adminCode ? 'Unlocks cwOS on a Chromebook. Not saved in this browser: type it again each time you copy the policy.' : weak || 'Good. It goes into the policy, and isn’t saved in this browser.';
  $('codeHint').style.color = weak ? 'var(--warn)' : '';
  renderPolicy();
});
function weakCode(c) {
  if (!c) return '';
  if (c.length < 6) return 'Use at least 6 digits.';
  if (/^(\d)\1+$/.test(c)) return 'Too easy: one digit repeated.';
  if ('0123456789012345678'.includes(c) || '9876543210987654321'.includes(c)) return 'Too easy: a run of digits.';
  if (/^(\d\d)\1+$/.test(c)) return 'Too easy: a repeated pair.';
  if (/^(19|20)\d\d/.test(c)) return 'Too easy: it starts like a year.';
  return '';
}
function renderPins() {
  const box = $('pinList'); box.replaceChildren();
  (cfg.pinned || []).forEach((p, i) => {
    const row = el('div', 'pin');
    const l = Object.assign(el('input', 'field'), { value: p.label || '', placeholder: 'Label' });
    const u = Object.assign(el('input', 'field mono'), { value: p.url || '', placeholder: 'https://' });
    const x = el('button', 'btn sm danger', 'Remove'); x.type = 'button';
    const upd = () => { cfg.pinned[i] = { label: l.value.trim().slice(0, 40), url: u.value.trim() }; save(); };
    l.addEventListener('change', upd); u.addEventListener('change', upd);
    x.addEventListener('click', () => { cfg.pinned.splice(i, 1); save(); renderPins(); });
    row.append(l, u, x); box.append(row);
  });
  if (!(cfg.pinned || []).length) box.append(el('p', 'hint', 'No pins yet. cwOS shows popular approved sites instead.'));
}
$('pinAdd').addEventListener('click', () => { (cfg.pinned = cfg.pinned || []).push({ label: '', url: 'https://' }); renderPins(); });

/* ---------- Plan and teacher codes ---------- */
let plan = { status: 'none', name: 'Community', features: {} };
async function renderPlan() {
  $('licenseKey').value = cfg.licenseKey || '';
  plan = await checkLicense(cfg.licenseKey || '');
  const paid = plan.status === 'active' || plan.status === 'grace';
  $('planChip').textContent = plan.name + (plan.status === 'grace' ? ' · ended' : '');
  $('planChip').className = 'chip ' + (paid ? 'baby' : plan.status === 'none' ? '' : 'warn');
  $('planHint').textContent = plan.status === 'none' ? 'Checked here and on each Chromebook. Nothing is looked up online.'
    : paid ? `${plan.org} · ${plan.domains.join(', ')} · ${plan.students.toLocaleString()} students · until ${plan.ends}${plan.status === 'grace' ? ' (in its grace period)' : ''}`
    : plan.problem || 'This key isn’t accepted.';
  $('topR').replaceChildren(Object.assign(el('span', 'chip ' + (paid ? 'baby' : ''), `${plan.name} plan`)));
  const on = paid && plan.features.teacherCodes && cfg.teacherCodeSecret;
  $('tcOn').hidden = !on; $('tcOff').hidden = !!on;
  $('tcMake').disabled = !(paid && plan.features.teacherCodes);
  $('tcNeed').textContent = paid ? 'Makes a secret for your policy. Teachers then see the current code here or on their teacher link.' : 'Needs a School, District or Pilot plan.';
  $('tcMin').value = String(cfg.teacherPauseMinutes || 50);
  renderPolicy();
}
$('licenseKey').addEventListener('change', () => { cfg.licenseKey = $('licenseKey').value.trim(); save(); renderPlan(); });
$('tcMake').addEventListener('click', () => {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  cfg.teacherCodeSecret = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  save(); renderPlan(); toast('Teacher codes on. Copy the new policy into Google Admin.');
});
$('tcReset').addEventListener('click', () => { if (confirm('Make a new secret? Old teacher links stop working once you paste the new policy.')) $('tcMake').click(); });
$('tcMin').addEventListener('change', () => { cfg.teacherPauseMinutes = Number($('tcMin').value); save(); });
$('tcLink').addEventListener('click', () => copy(`${location.origin}${location.pathname}#teacher=${encodeURIComponent(cfg.teacherCodeSecret)}&org=${encodeURIComponent(cfg.orgName || '')}`, 'Teacher link copied'));
setInterval(async () => {
  if ($('tcOn').hidden || !cfg.teacherCodeSecret) return;
  $('tcCode').textContent = await teacherCode(cfg.teacherCodeSecret);
  $('tcLeft').textContent = `new code in ${Math.ceil((TEACHER_WINDOW_MS - (Date.now() % TEACHER_WINDOW_MS)) / 60000)} min`;
}, 1000);

/* ---------- The policy ---------- */
function buildPolicy() {
  const p = { ...(cfg.extra || {}) };
  if (cfg.orgName) p.orgName = cfg.orgName;
  p.mode = cfg.mode || 'enforce';
  Object.assign(p, cfg.switches);
  if ((cfg.alwaysAllow || []).length) p.alwaysAllow = cfg.alwaysAllow;
  if ((cfg.alwaysBlock || []).length) p.alwaysBlock = cfg.alwaysBlock;
  const pins = (cfg.pinned || []).filter((x) => x.label && /^https:\/\//.test(x.url));
  if (pins.length) p.pinned = pins;
  if (link && link.sheet) p.remoteConfigUrl = link.sheet;
  if (cfg.licenseKey) p.licenseKey = cfg.licenseKey;
  if (cfg.teacherCodeSecret) { p.teacherCodeSecret = cfg.teacherCodeSecret; p.teacherPauseMinutes = cfg.teacherPauseMinutes || 50; }
  if (adminCode) p.adminCode = adminCode;
  const first = ['orgName', 'mode', 'adminCode'];
  return Object.fromEntries(Object.keys(p).filter((k) => SCHEMA_KEYS.has(k))
    .sort((a, b) => (first.includes(a) ? first.indexOf(a) : 9) - (first.includes(b) ? first.indexOf(b) : 9) || a.localeCompare(b))
    .map((k) => [k, { Value: p[k] }]));
}
function renderPolicy() {
  if (!$('polJson')) return;
  $('polJson').value = JSON.stringify(buildPolicy(), null, 2);
  const checks = [];
  if (!adminCode) checks.push(['bad', 'No admin code', 'Without one, Chromebooks use the default code that every school knows.', 'sites']);
  else if (weakCode(adminCode)) checks.push(['warn', 'Easy-to-guess admin code', weakCode(adminCode), 'sites']);
  else checks.push(['ok', 'Admin code set', 'Not saved here. Type it again next time you copy the policy.']);
  if ((cfg.mode || 'enforce') === 'audit') checks.push(['warn', 'Record-only mode', 'Sites that aren’t approved still open. Switch to Block them once you’ve seen what students need.', 'sites']);
  if (link) checks.push(['ok', `Linked to ${link.name || 'your Google Sheet'}`, 'The policy includes its address, so devices read its lists.']);
  if (plan.status === 'active' || plan.status === 'grace') checks.push(['ok', `${plan.name} plan`, `Until ${plan.ends}.`]);
  else if (plan.status !== 'none') checks.push(['warn', 'License key not accepted', plan.problem || '', 'plan']);
  $('polChecks').replaceChildren(...checks.map(([lv, t, d, goTo]) => {
    const c = el('div', 'check ' + lv); const txt = el('div'); txt.append(el('b', '', t), el('span', '', d));
    c.append(el('i'), txt);
    if (goTo) { const b = el('button', 'btn sm', 'Fix'); b.type = 'button'; b.dataset.go = goTo; c.append(b); }
    return c;
  }));
}
$('polCopy').addEventListener('click', () => { copy($('polJson').value, 'Policy copied. Paste it into Policy for extensions.'); markDone('policy'); });
$('polSave').addEventListener('click', () => {
  const a = Object.assign(el('a'), { href: URL.createObjectURL(new Blob([$('polJson').value + '\n'], { type: 'application/json' })), download: 'cwOS-policy.json' });
  document.body.append(a); a.click(); a.remove(); markDone('policy');
});

/* ---------- Import a device export (Admin › IT and deployment › Export) or an old policy ---------- */
$('importFile').addEventListener('change', async () => {
  const f = $('importFile').files[0]; $('importFile').value = '';
  if (!f) return;
  try {
    const raw = JSON.parse(await f.text());
    const val = (v) => (v && typeof v === 'object' && 'Value' in v ? v.Value : v);
    const next = { switches: {}, extra: {} };
    for (const [k, v0] of Object.entries(raw)) {
      const v = val(v0);
      const s = SW.find((x) => x.key === k);
      if (s) { if (typeof v === 'boolean' && v !== s.def) next.switches[k] = v; continue; }
      if (k === 'orgName' || k === 'licenseKey' || k === 'teacherCodeSecret') next[k] = String(v);
      else if (k === 'mode') next.mode = v === 'audit' ? 'audit' : 'enforce';
      else if (k === 'alwaysAllow' || k === 'alwaysBlock') next[k] = lines((v || []).join('\n'));
      else if (k === 'pinned') next.pinned = Array.isArray(v) ? v : [];
      else if (k === 'teacherPauseMinutes') next.teacherPauseMinutes = Number(v) || 50;
      else if (k === 'remoteConfigUrl' || k === 'adminCode') continue;
      else if (SCHEMA_KEYS.has(k)) next.extra[k] = v;
    }
    cfg = next; save(); renderSwitches(); renderSites(); renderPlan(); markDone('settings');
    toast(`Imported ${Object.keys(raw).length} settings`); go('settings');
  } catch { toast('That file isn’t cwOS policy JSON.'); }
});

/* ---------- Link a Google Sheet ---------- */
let sheet = null;          // { tabs, requests, name }
async function api(action, extra = {}) {
  const res = await fetch(link.sheet, { method: 'POST', body: JSON.stringify({ action, key: link.key, ...extra }) });
  const j = await res.json().catch(() => ({ ok: false, error: 'not cwOS' }));
  if (!j.ok) throw new Error(j.error === 'key' ? 'The console key was refused. Open the Console again from the Sheet: cwOS › Open Classward Console.' : j.error === 'unknown action' ? 'This Sheet has an older cwOS script. Paste the new one from Link a Sheet and deploy a new version.' : j.error || 'The Sheet didn’t answer.');
  return j;
}
async function linkSheet(url, key, quiet) {
  if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(url)) { toast('That isn’t a Google Apps Script web app address.'); return; }
  link = { sheet: url, key, name: '' }; store.set('link', link); sheet = null;
  drawLink(); renderPolicy(); markDone('sheet');
  await loadSheet(quiet);
}
async function loadSheet(quiet) {
  if (!link) return;
  try {
    const j = await api('console.read');
    sheet = { tabs: j.tabs, requests: j.requests || [], name: j.name };
    if (j.url && j.url !== link.sheet) link.sheet = j.url;
    link.name = j.name; store.set('link', link);
    if (!dirty) rows = null;   // show what the Sheet holds now
    drawLink(); renderPolicy(); renderTab(); renderRequests();
    if (!quiet) toast(`Loaded ${j.name}`);
    else toast(`Linked to ${j.name}`);
  } catch (e) { toast(String(e.message || e)); }
}
function drawLink() {
  const on = !!link;
  $('linkState').className = 'link-state' + (on ? ' on' : '');
  $('linkState').querySelector('span').textContent = on ? (link.name || 'Sheet linked') : 'No Sheet linked';
  $('linkedCard').hidden = !on;
  if (on) { $('linkedName').textContent = link.name || 'Your Google Sheet'; $('linkedUrl').textContent = link.sheet; }
  document.querySelectorAll('.need-link').forEach((n) => { n.hidden = on; });
}
$('linkGo').addEventListener('click', () => {
  try {
    const u = new URL($('linkPaste').value.trim());
    const h = new URLSearchParams(u.hash.slice(1));
    if (!h.get('sheet') || !h.get('key')) throw 0;
    linkSheet(h.get('sheet'), h.get('key'));
    $('linkPaste').value = '';
  } catch { toast('Paste the whole link from cwOS › Open Classward Console.'); }
});
$('unlink').addEventListener('click', () => {
  if (!confirm('Unlink this Sheet? Its address leaves the policy, so Chromebooks stop reading its lists once you paste the new policy.')) return;
  link = null; sheet = null; store.set('link', null); drawLink(); renderPolicy(); toast('Unlinked');
});
$('linkRefresh').addEventListener('click', () => loadSheet());
$('copyScript').addEventListener('click', async () => copy(await (await fetch('Code.gs')).text(), 'cwOS script copied. Paste it into Apps Script.'));

/* ---------- Groups and lists ---------- */
const TABS = {
  Groups: { cols: ['Group', 'Domain'], help: 'Sites for a group of students, one site per row. Use the same group name for each of its sites.' },
  Assignments: { cols: ['Who', 'Group'], help: 'Who gets each group: a student’s email, @school.org for a whole domain, or * for everyone.' },
  Students: { cols: ['Email', 'Domain'], help: 'Extra sites for one student.' },
  Blocked: { cols: ['Domain'], help: 'Blocked for everyone, even if a group allows it.' },
  Pinned: { cols: ['Label', 'URL'], help: 'Tiles on cwOS Home. Links must start with https://.' },
  Roster: { cols: ['Email', 'Name', 'Photo URL'], help: 'Optional. The name cwOS greets each student by, if it isn’t their Google name.' }
};
let tab = 'Groups', rows = [], dirty = false, rowFilter = '';
const dirtyTab = () => dirty;
function renderTab() {
  $('tabBar').replaceChildren(...Object.keys(TABS).map((t) => {
    const b = el('button', t === tab ? 'on' : '', t); b.type = 'button';
    if (sheet) b.append(el('i', '', String((sheet.tabs[t] || []).length)));
    b.addEventListener('click', () => { if (dirty && !confirm('Leave without saving?')) return; tab = t; dirty = false; rows = null; renderTab(); });
    return b;
  }));
  $('tabTitle').textContent = tab; $('tabHelp').textContent = TABS[tab].help;
  if (!rows) rows = sheet ? (sheet.tabs[tab] || []).map((r) => r.slice(0, TABS[tab].cols.length)) : [];
  const t = $('tbl'); t.replaceChildren();
  const head = el('tr'); TABS[tab].cols.forEach((c) => head.append(el('th', '', c))); head.append(el('th')); t.append(head);
  rows.forEach((r, i) => {
    if (rowFilter && !r.join(' ').toLowerCase().includes(rowFilter)) return;
    const tr = el('tr');
    TABS[tab].cols.forEach((c, j) => {
      const td = el('td'); const inp = Object.assign(el('input'), { value: r[j] || '', placeholder: c });
      inp.addEventListener('input', () => { r[j] = inp.value; setDirty(); tr.classList.add('dirty'); });
      td.append(inp); tr.append(td);
    });
    const x = el('td', 'x'); const xb = el('button', '', '×'); xb.type = 'button'; xb.title = 'Remove row';
    xb.addEventListener('click', () => { rows.splice(i, 1); setDirty(); renderTab(); });
    x.append(xb); tr.append(x); t.append(tr);
  });
  if (!rows.length) { const tr = el('tr'); const td = el('td', '', sheet ? 'No rows yet.' : 'Link a Sheet to see its lists.'); td.colSpan = 4; td.style.cssText = 'color:var(--muted);padding:16px 6px'; tr.append(td); t.append(tr); }
  $('tabSave').disabled = !dirty || !sheet;
}
function setDirty() { dirty = true; $('tabSave').disabled = !sheet; }
$('rowAdd').addEventListener('click', () => { if (!sheet) return toast('Wait for the Sheet to load, or link one first'); rows.push(TABS[tab].cols.map(() => '')); setDirty(); renderTab(); $('tbl').querySelector('tr:last-child input')?.focus(); });
$('rowFind').addEventListener('input', () => { rowFilter = $('rowFind').value.trim().toLowerCase(); renderTab(); });
$('tabSave').addEventListener('click', async () => {
  if (!sheet || !sheet.tabs || !(tab in sheet.tabs)) return toast('The Sheet hasn’t loaded yet. Press Reload and try again.');
  const clean = rows.map((r) => r.map((c) => String(c || '').trim())).filter((r) => r.join(''));
  if (['Groups', 'Students', 'Blocked'].includes(tab)) {
    const col = tab === 'Blocked' ? 0 : 1;
    clean.forEach((r) => { r[col] = cleanDomain(r[col]); });
  }
  $('tabSave').disabled = true;
  try {
    const j = await api('console.save', { tab, rows: clean });
    sheet.tabs[tab] = clean; rows = null; dirty = false; renderTab();
    toast(`Saved ${j.saved} row${j.saved === 1 ? '' : 's'} to ${tab}. Chromebooks pick it up within 15 minutes.`);
  } catch (e) { toast(String(e.message || e)); $('tabSave').disabled = false; }
});
addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- Site requests ---------- */
let reqShow = 'new';
function renderRequests() {
  const all = (sheet && sheet.requests) || [];
  const isNew = (r) => !r.cells[4] || /^new$/i.test(r.cells[4]);
  const n = all.filter(isNew).length;
  $('reqBadge').hidden = !n; $('reqBadge').textContent = n;
  const list = all.filter((r) => reqShow === 'all' || isNew(r)).slice().reverse();
  $('reqList').replaceChildren(...(list.length ? list.map(reqCard) : [el('div', 'card empty', sheet ? (reqShow === 'new' ? 'No new requests.' : 'No requests yet.') : 'Link a Sheet to see requests from students.')]));
}
function reqCard(r) {
  const [time, email, url, reason, status, name, cls, when, ref] = r.cells;
  const c = el('div', 'req');
  const head = el('div');
  head.append(el('h3', '', String(url).replace(/^'/, '')));
  const when2 = time ? new Date(time).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
  head.append(el('div', 'who', [name || email, name ? email : '', cls, when ? `for ${when}` : '', when2, ref ? `#${ref}` : ''].filter(Boolean).join(' · ')));
  const acts = el('div', 'acts');
  if (!status || /^new$/i.test(status)) {
    const btn = (label, cls2, decision, scope) => {
      const b = el('button', 'btn sm ' + cls2, label); b.type = 'button';
      b.addEventListener('click', async () => {
        acts.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        try {
          const j = await api('console.decide', { row: r.row, decision, scope });
          r.cells[4] = decision === 'approve' ? (scope === 'everyone' ? 'Approved for everyone' : 'Approved') : 'Denied';
          if (decision === 'approve' && sheet.tabs) await loadSheet(true);
          renderRequests();
          toast(decision === 'approve' ? `${j.host || 'Site'} approved${scope === 'everyone' ? ' for everyone' : ` for ${name || email}`}` : 'Request denied');
        } catch (e) { toast(String(e.message || e)); acts.querySelectorAll('button').forEach((x) => { x.disabled = false; }); }
      });
      return b;
    };
    acts.append(btn('Approve for this student', 'primary', 'approve', 'student'), btn('For everyone', '', 'approve', 'everyone'), btn('Deny', 'danger', 'deny'));
  } else acts.append(el('span', 'chip ' + (/approved/i.test(status) ? 'good' : ''), status));
  c.append(head, acts);
  if (reason) c.append(el('div', 'why', `“${reason}”`));
  return c;
}
$('reqShow').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  reqShow = b.dataset.s; $('reqShow').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); renderRequests();
});
$('reqReload').addEventListener('click', () => loadSheet());

/* ---------- Opened from a link: a Sheet to link, or a teacher's code page ---------- */
const hash = new URLSearchParams(location.hash.slice(1));
if (hash.get('teacher')) {
  teacherView(hash.get('teacher'), hash.get('org') || '');
} else {
  if (hash.get('sheet') && hash.get('key')) {
    linkSheet(hash.get('sheet'), hash.get('key'), true);
    history.replaceState(null, '', location.pathname);
  }
  start();
}

// A Sheet link opened in a tab that already has the Console.
addEventListener('hashchange', () => {
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('sheet') && h.get('key')) {
    history.replaceState(null, '', location.pathname);
    linkSheet(h.get('sheet'), h.get('key'), true).then(() => go('lists'));
  }
});
