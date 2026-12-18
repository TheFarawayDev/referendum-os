import assert from 'node:assert/strict';
import { resolve, isAllowed, buildRules, normalizeDomain, tabRedirect, isRiskyDownload, nameFromEmail } from './extension/policy.js';
assert.equal(normalizeDomain('https://www.KhanAcademy.org/math?x'), 'khanacademy.org');
assert.equal(nameFromEmail('marshall.eastwood@x.org'), 'Marshall');
assert.equal(nameFromEmail('m.eastwood@x.org'), '');
assert.equal(nameFromEmail('24jsmith@x.org'), '', 'jsmith is an initial and a last name, not a first name');
const cfg = {
  alwaysAllow:['instructure.com'], alwaysBlock:['chatgpt.com'],
  groups:{Science:['phet.colorado.edu'], Extra:['typing.club']},
  assignments:{'*':['science'], 'kid@school.org':['Extra']},
  students:{'kid@school.org':['coolmath.com']}
};
const s = resolve(cfg, 'kid@school.org', {groups:['Sheet'], sites:['quizlet.com'], blocked:['coolmath.com'], name:'Kid'});
assert.equal(s.mode, 'enforce', 'auto-block on by default');
assert.equal(s.name, 'Kid');
assert.ok(isAllowed(s,'https://typing.club'));
assert.ok(isAllowed(s,'https://en.wikipedia.org/wiki/x'), 'default sites');
assert.ok(isAllowed(s,'https://docs.google.com'));
assert.ok(!isAllowed(s,'https://gemini.google.com/app'));
assert.ok(!isAllowed(s,'https://claude.ai'), 'default restricted');
assert.ok(!isAllowed(s,'https://coolmath.com'));
assert.ok(!isAllowed(s,'https://evilgoogle.com'));
assert.ok(!isAllowed(resolve({useDefaultSites:false}), 'https://wikipedia.org'));
assert.ok(!resolve({useDefaultRestricted:false}).blocked.includes('claude.ai'));
// paused: no rules
const p = resolve({}, '', null, { pausedUntil: Date.now() + 60000 });
assert.ok(p.paused); assert.equal(buildRules(p,'x').length, 0);
// overrides
assert.equal(resolve({}, '', null, { overrides: { autoBlock: false } }).mode, 'audit');
const rules = buildRules(s, 'chrome-extension://abc/blocked.html');
{ const ids = rules.map(r=>r.id); assert.equal(new Set(ids).size, ids.length, 'rule ids unique');
  for (const id of [1,2,3,4,5,6,7,8,9,10,14,20,50]) assert.ok(ids.includes(id), 'rule ' + id); }
// tab redirects
const base = 'chrome-extension://abc/';
assert.equal(tabRedirect('chrome://history/', s, base), base+'home.html#history');
assert.equal(tabRedirect('chrome://extensions/?id=x', s, base), base+'home.html#extensions');
assert.match(tabRedirect('chrome://settings/', s, base), /#!system!/);
assert.match(tabRedirect('view-source:https://a.com', s, base), /#!system!/);
assert.match(tabRedirect('file:///home/x.html', s, base), /#!local!/);
assert.match(tabRedirect(base+'background.js', s, base), /#!source!/);
assert.equal(tabRedirect(base+'home.html#history', s, base), null);
assert.equal(tabRedirect('chrome://newtab/', s, base), base+'home.html');
assert.equal(tabRedirect('chrome://new-tab-page/', s, base), base+'home.html');
assert.equal(tabRedirect('about:blank', s, base), null);
assert.equal(tabRedirect('https://a.com', s, base), null);
assert.equal(tabRedirect('chrome://settings', p, base), null, 'paused');
assert.ok(isRiskyDownload({filename:'/x/game.html'}));
assert.ok(isRiskyDownload({filename:'x', mime:'text/html'}));
assert.ok(!isRiskyDownload({filename:'notes.pdf', mime:'application/pdf'}));
console.log('all policy tests passed');
import { isHandsOff } from './extension/policy.js';
const b2 = 'chrome-extension://abc/';
assert.ok(isHandsOff('chrome-extension://zzz/lockdown.html', b2));
assert.ok(!isHandsOff(b2 + 'home.html', b2));
assert.ok(isHandsOff('https://www.respondus.com/x', b2));
assert.ok(isHandsOff('https://relay.lightspeedsystems.com/x', b2));
assert.ok(!isHandsOff('https://docs.google.com/', b2));
assert.ok(isAllowed(resolve({}), 'https://block.goguardian.com/x'), 'vendor pages load');
assert.equal(resolve({}).switches.lockdown, true);
console.log('hands-off tests passed');
import { fullNameFromEmail, tidyName, resolveFileTypes, isRiskyDownload as risky2, RULE_IDS } from './extension/policy.js';
assert.equal(fullNameFromEmail('marshall.eastwood24@x.org'), 'Marshall Eastwood');
assert.equal(fullNameFromEmail('m.eastwood@x.org'), 'M. Eastwood');
assert.equal(tidyName('MARSHALL EASTWOOD'), 'Marshall Eastwood');
const st = resolve({}, 'marshall.eastwood@x.org', null, { profile: { name: 'Marshall Eastwood', givenName: 'Marshall', picture: 'https://lh3.googleusercontent.com/a/x' } });
assert.equal(st.fullName, 'Marshall Eastwood'); assert.equal(st.name, 'Marshall'); assert.ok(st.photo.startsWith('https://'));
assert.ok(!st.fileTypes.includes('p8') && st.fileTypes.includes('html'), 'PICO-8 .p8 carts download by default');
assert.ok(!resolveFileTypes({ allowedFileTypes: ['.svg'] }).includes('svg'), 'school can unblock a type');
assert.ok(resolveFileTypes({ extraBlockedFileTypes: ['p8'] }).includes('p8'), 'school can still block p8');
assert.ok(resolveFileTypes({ extraBlockedFileTypes: ['exe'] }).includes('exe'));
assert.ok(!resolveFileTypes({}, { remove: ['svg'] }).includes('svg'), 'admin can unblock locally');
assert.ok(!risky2({ filename: 'celeste.p8' }, st.fileTypes) && !risky2({ filename: 'celeste.p8.png' }, st.fileTypes));
assert.ok(risky2({ filename: 'game.html' }, st.fileTypes));
assert.ok(!risky2({ filename: 'notes.pdf' }, st.fileTypes));
assert.ok(risky2({ filename: 'notes.pdf' }, st.fileTypes, true), 'block all downloads');
assert.ok(!isAllowed(resolve({}), 'https://www.coolmathgames.com'), 'games blocked by default');
assert.ok(resolve({ alwaysAllow: ['chess.com'] }).allowed.includes('chess.com'), 'school allow beats category');
assert.ok(resolve({ blockStreaming: true }).blocked.includes('netflix.com'));
assert.ok(!resolve({ useDefaultRestricted: false }).blocked.includes('claude.ai'), 'old policy name still works');
assert.ok(buildRules(resolve({}), 'x').some((r) => r.id === 5), 'YouTube restrict header');
console.log('v1.7 tests passed');
{
  const d = resolve({});
  assert.ok(d.blocked.includes('nordvpn.com') && d.blocked.includes('bing.com') && d.blocked.includes('web.telegram.org'));
  assert.ok(!d.blocked.includes('amazon.com'), 'shopping off by default');
  assert.ok(resolve({ blockGoogleSites: true }).blocked.includes('sites.google.com'));
  assert.ok(isAllowed(resolve({}), 'https://docs.google.com'), 'Docs still allowed with Google Sites rule');
  assert.ok(!isAllowed(resolve({ blockGoogleSites: true }), 'https://sites.google.com/view/x'));
  assert.ok(resolve({ blockYouTube: true }).blocked.includes('youtube.com'));
  const tr = buildRules(d, 'x').find((r) => r.id === 6);
  const re = new RegExp(tr.condition.regexFilter);
  assert.ok(re.test('https://www-coolmathgames-com.translate.goog/'));
  assert.ok(re.test('https://translate.google.com/translate?sl=auto&tl=en&u=https://poki.com'));
  assert.ok(!re.test('https://translate.google.com/?sl=en&tl=es&text=hello'), 'normal translating still works');
  console.log('v1.9 tests passed');
}

// v1.9.2: PICO-8 and Godot
{
  const s2 = resolve({}, 'a@b.org', null, {});
  for (const u of ['https://www.lexaloffle.com/bbs/?cat=7', 'https://www.pico-8-edu.com/', 'https://godotengine.org/download/linux/', 'https://editor.godotengine.org/releases/latest/', 'https://docs.godotengine.org/en/stable/'])
    assert.ok(isAllowed(s2, u), u);
  assert.ok(isAllowed(s2, 'https://github.com/godotengine/godot/releases/download/4.7.2-stable/Godot_v4.7.2-stable_android_editor.apk'));
  assert.ok(!isAllowed(s2, 'https://github.com/someone/unblocked-games'), 'rest of GitHub stays blocked');
  const dl = buildRules(s2, 'chrome-extension://x/blocked.html').filter((x) => x.id >= RULE_IDS.DOWNLOADS && x.id < 20);
  assert.equal(dl.length, 5); assert.ok(dl.every((r) => r.condition.urlFilter && !r.condition.regexFilter));
  assert.ok(isAllowed(s2, 'https://release-assets.githubusercontent.com/github-production-release-asset/1'));
  const off = resolve({ packGameMaking: false }, 'a@b.org', null, {});
  assert.ok(!buildRules(off, 'x').some((x) => x.id === RULE_IDS.DOWNLOADS));
  console.log('v1.9.2 tests passed');
}

// v2.0: packs, detection, explain
{
  const { explainUrl, SITE_PACKS, PROXY_SIGNATURES, GAME_PAGE_RE, RULE_IDS: R } = await import('./extension/policy.js');
  const st = resolve({}, 'a@b.org', null, {});
  assert.ok(isAllowed(st, 'https://codehs.com/x') && isAllowed(st, 'https://www.firstinspires.org/'));
  const noPack = resolve({ packCoding: false }, 'a@b.org', null, {});
  assert.ok(!isAllowed(noPack, 'https://codehs.com/x'), 'pack switch off removes its sites');
  const r = buildRules(st, 'chrome-extension://x/blocked.html');
  const emb = r.find((x) => x.id === R.EMBEDS);
  assert.ok(emb.condition.initiatorDomains.includes('sites.google.com') && emb.condition.excludedRequestDomains.includes('khanacademy.org'));
  assert.ok(emb.condition.excludedRequestDomains.includes('youtube.com'), 'YouTube embeds still work unless YouTube is blocked');
  assert.ok(!emb.condition.excludedRequestDomains.includes('chatgpt.com'));
  assert.equal(r.filter((x) => x.id >= R.PROXY_CODE && x.id < R.EMBEDS).length, PROXY_SIGNATURES.length);
  assert.ok(PROXY_SIGNATURES.length < 30);
  const audit = resolve({ autoBlock: false }, 'a@b.org', null, {});
  assert.ok(!buildRules(audit, 'x').some((x) => x.id === R.EMBEDS), 'no embed blocking in audit mode');
  assert.equal(explainUrl(st, 'poki.com').verdict, 'blocked');
  assert.equal(explainUrl(st, 'codehs.com').title, 'Coding pack');
  assert.equal(explainUrl(audit, 'example.com').verdict, 'audit');
  for (const t of ['Unblocked Games 66 EZ', 'Classroom 6x', 'UBG 100', 'Best Unblocker 2026', 'how to bypass the school filter']) assert.ok(GAME_PAGE_RE.test(t), t);
  for (const t of ['Mr. Smith Science', 'Room 76 schedule', 'Proxy war history notes', 'Game theory unit', 'Spanish 2 games for vocab']) assert.ok(!GAME_PAGE_RE.test(t), t);
  const fs = await import('node:fs');
  assert.ok(fs.readFileSync('./extension/guard.js', 'utf8').includes('const GAME_PAGE_RE = /' + GAME_PAGE_RE.source + '/i;'), 'guard.js copy of GAME_PAGE_RE matches policy.js');
  console.log('v2.0 tests passed');
}

// v2.1: CS Group, adaptive protection, lookalikes, bypass searches, proxy addresses
{
  const P = await import('./extension/policy.js');
  const fs = await import('node:fs');
  const base = P.resolve({}, 'a@b.org', null, {});
  assert.ok(!base.csGroup && !isAllowed(base, 'https://github.com/') && !isAllowed(base, 'https://replit.com/'));
  assert.ok(isAllowed(base, 'https://www.cia.gov/the-world-factbook/') && isAllowed(base, 'https://www.symbolab.com/'));
  assert.ok(!isAllowed(P.resolve({ packMathScience: false }, 'a@b.org', null, {}), 'https://www.symbolab.com/'));
  for (const g of ['CS Group', 'cs', 'Computer Science', 'AP CSA', 'Cybersecurity', 'Cyber']) {
    const st = P.resolve({}, 'a@b.org', { groups: [g] }, {});
    assert.ok(st.csGroup && isAllowed(st, 'https://cyber.org/') && isAllowed(st, 'https://github.com/x') && isAllowed(st, 'https://picoctf.org/'), g);
  }
  assert.ok(!P.resolve({}, 'a@b.org', { groups: ['Science'] }, {}).csGroup);
  const cs = P.resolve({ csGroup: true }, 'a@b.org', null, {});
  assert.ok(cs.groups.includes('CS Group') && cs.projectHosts.includes('github.io') && isAllowed(cs, 'https://me.github.io/'));
  const emb = P.buildRules(cs, 'x').find((r) => r.id === P.RULE_IDS.EMBEDS);
  assert.ok(emb.condition.initiatorDomains.includes('github.io'), 'student project hosts cannot embed unapproved sites');
  assert.ok(!isAllowed(cs, 'https://chatgpt.com/'), 'CS Group does not open AI chat');

  // adaptive
  const now = Date.UTC(2026, 11, 16, 12);
  const H = 3600e3;
  assert.equal(P.adaptiveLevel(P.adaptiveScore([], now)), 0);
  assert.equal(P.adaptiveLevel(P.adaptiveScore([{ reason: 'list', at: now }, { reason: 'download', at: now }], now)), 0, 'ordinary blocks never count');
  assert.equal(P.adaptiveLevel(P.adaptiveScore([{ reason: 'proxy', at: now }], now)), 1);
  assert.equal(P.adaptiveLevel(P.adaptiveScore([{ reason: 'proxy', at: now - 6 * H }], now)), 0, 'fades');
  const three = [0, 1, 2].map((i) => ({ reason: 'proxy', at: now - i * 60e3 }));
  assert.equal(P.adaptiveLevel(P.adaptiveScore(three, now)), 2);
  const strict = P.resolve({}, 'a@b.org', null, { attempts: three, now });
  assert.ok(strict.adaptive.level === 2 && strict.switches.blockAllDownloads && strict.adaptive.embedEverywhere);
  assert.ok(!P.buildRules(strict, 'x').find((r) => r.id === P.RULE_IDS.EMBEDS).condition.initiatorDomains, 'strict: no embedding unapproved sites anywhere');
  assert.equal(P.resolve({ adaptiveProtection: false }, 'a@b.org', null, { attempts: three, now }).adaptive.level, 0, 'switch off');
  assert.ok(P.adaptiveHoursLeft(P.adaptiveScore(three, now)) > 0);

  // lookalikes
  const L = (h) => P.findLookalike(h, base.allowed);
  for (const h of ['khanacadmey.org', 'g00gle.com', 'khanacademy-login.com', 'cl3ver.com', 'nearpods.com']) assert.ok(L(h) && L(h).lookalike, h);
  assert.deepEqual(L('desmos.co'), { real: 'desmos.com', lookalike: false });
  for (const h of ['example.com', 'wikipedia.org', 'docs.google.com', 'kahoot.it', 'ixl.co']) assert.ok(!L(h) || !L(h).lookalike, h);
  assert.equal(P.explainUrl(base, 'khanacadmey.org').title, 'Looks like a fake khanacademy.org');

  // searches
  for (const q of ['unblocked games 66', 'how to bypass goguardian', 'best proxy for school chromebook', 'classroom 6x', 'how to unenroll a school chromebook', 'sh1mmer', 'minecraft unblocked', 'holy unblocker link', 'turn off lightspeed extension'])
    assert.ok(P.BYPASS_SEARCH_RE.test(q), q);
  for (const q of ['proxy war causes', 'vpn definition', 'what is a web filter', 'how do firewalls work', 'games for spanish class', 'get my site unblocked by my teacher', 'slope intercept form', 'minecraft education lesson'])
    assert.ok(!P.BYPASS_SEARCH_RE.test(q), q);
  assert.ok(P.UNENROLL_RE.test('how to unenroll a school chromebook') && !P.UNENROLL_RE.test('unblocked games'));
  for (const f of ['google.js', 'youtube.js']) assert.ok(fs.readFileSync('./extension/' + f, 'utf8').includes('BYPASS_SEARCH_RE = /' + P.BYPASS_SEARCH_RE.source + '/i;'), f + ' copy matches');

  // proxy addresses
  const re = new RegExp(P.PROXY_PATH_RE);
  for (const u of ['https://anything.app/service/https%3A%2F%2Fwww.youtube.com%2F', 'https://x.github.io/scram/https%3A%2F%2Fdiscord.com', 'https://rh.example.net/abcdef0123456789abcdef0123456789/https://www.roblox.com/'])
    assert.ok(re.test(u), u);
  for (const u of ['https://www.khanacademy.org/math/algebra', 'https://quizlet.com/login?redirect=https%3A%2F%2Fquizlet.com%2F', 'https://canvas.example.edu/courses/1/files/2'])
    assert.ok(!re.test(u), u);
  const ids = P.buildRules(base, 'x').map((r) => r.id);
  assert.ok(ids.includes(P.RULE_IDS.PROXY_URL) && ids.includes(P.RULE_IDS.PROXY_PATH) && new RegExp(P.PROXY_URL_RE).test('https://x.app/service/hvtrs8%2F-www.youtube.com%2F'));
  console.log('v2.1 tests passed');
}

// v2.2: music, video, YouTube and shopping open unless their switch blocks them
{
  const P = await import('./extension/policy.js');
  const st = P.resolve({}, 'a@b.org', null, {});
  for (const u of ['https://open.spotify.com/', 'https://music.apple.com/', 'https://music.youtube.com/', 'https://www.youtube.com/watch?v=x', 'https://youtu.be/x', 'https://www.netflix.com/', 'https://vimeo.com/1', 'https://www.amazon.com/dp/1', 'https://www.ebay.com/', 'https://www.target.com/'])
    assert.ok(isAllowed(st, u), 'open by default: ' + u);
  assert.ok(!isAllowed(st, 'https://www.tiktok.com/') && !isAllowed(st, 'https://chatgpt.com/'), 'social and AI stay blocked');
  const m = P.resolve({ blockMusic: true }, 'a@b.org', null, {});
  assert.ok(!isAllowed(m, 'https://open.spotify.com/') && !isAllowed(m, 'https://music.youtube.com/') && !isAllowed(m, 'https://music.amazon.com/'));
  assert.ok(isAllowed(m, 'https://www.youtube.com/') && isAllowed(m, 'https://www.amazon.com/'), 'music switch leaves YouTube and shopping open');
  const v = P.resolve({ blockStreaming: true, blockYouTube: true, blockShopping: true }, 'a@b.org', null, {});
  for (const u of ['https://www.netflix.com/', 'https://www.youtube.com/', 'https://youtu.be/x', 'https://www.amazon.com/', 'https://www.ebay.com/']) assert.ok(!isAllowed(v, u), 'switch blocks ' + u);
  assert.ok(isAllowed(v, 'https://open.spotify.com/'), 'music still open');
  assert.ok(!isAllowed(P.resolve({ alwaysBlock: ['netflix.com'] }, 'a@b.org', null, {}), 'https://www.netflix.com/'), 'school block list wins');
  const ex = P.buildRules(st, 'x').find((r) => r.id === P.RULE_IDS.EMBEDS).condition.excludedRequestDomains;
  assert.ok(ex.includes('spotify.com') && ex.includes('youtube.com'), 'Spotify and YouTube embeds work on Google Sites');
  assert.equal(P.explainUrl(st, 'open.spotify.com').title, 'Music streaming');
  console.log('v2.2 tests passed');
}

// v2.3: Google loopholes, AI Mode, account name
{
  const P = await import('./extension/policy.js');
  const st = P.resolve({}, 'a@b.org', null, {});
  const rules = P.buildRules(st, 'chrome-extension://x/blocked.html');
  const hit = (u) => rules.filter((r) => r.condition.regexFilter && r.id >= 70 && r.id < 80 && new RegExp(r.condition.regexFilter).test(u)).length > 0;
  for (const u of ['https://lens.google.com/uploadbyurl?url=x', 'https://www.google.com/search?vsrid=1&udm=26&lns_mode=un', 'https://www.google.com/amp/s/www.roblox.com/amp',
    'https://www.google.com/fbx?fbx=snake_arcade', 'https://www.google.com/logos/2010/pacman10-i.html', 'https://artsandculture.google.com/experiment/x', 'https://play.google.com/store/games', 'https://www.google.com/search?q=x&udm=50'])
    assert.ok(hit(u), u);
  for (const u of ['https://www.google.com/search?q=cats&udm=14&safe=active', 'https://docs.google.com/document/d/1/edit', 'https://play.google.com/store/books', 'https://artsandculture.google.com/story/x', 'https://www.google.com/maps'])
    assert.ok(!hit(u), u);
  assert.ok(!P.buildRules(P.resolve({ closeGoogleLoopholes: false }, 'a@b.org', null, {}), 'x').some((r) => r.id >= 70 && r.id < 79));
  for (const u of ['https://notebooklm.google.com/', 'https://labs.google/fx', 'https://gemini.google.com/app']) assert.ok(!isAllowed(st, u), u);
  // name from the Google account
  const list = ")]}'\n[\"gaia.l.a.r\",[[\"gaia.l.a\",1,\"Marshall Eastwood\",\"me@nacs.k12.in.us\",\"https://lh3.googleusercontent.com/a/X=s48-c\",1]]]";
  assert.deepEqual(P.parseListAccounts(list, 'ME@nacs.k12.in.us'), { name: 'Marshall Eastwood', givenName: 'Marshall', picture: 'https://lh3.googleusercontent.com/a/X=s192-cc' });
  assert.equal(P.parseListAccounts(list, 'other@nacs.k12.in.us'), null, 'only the signed-in account');
  assert.equal(P.parseAccountLabel('Google Account: Someone (x@gmail.com)', '', 'me@nacs.k12.in.us'), null);
  assert.equal(P.parseAccountLabel('Google Account: Marshall  Eastwood\n(me@nacs.k12.in.us)', 'https://evil.com/a.png', 'me@nacs.k12.in.us').picture, '', 'photo only from Google');
  const named = P.resolve({}, 'marshall.eastwood@nacs.k12.in.us', null, { profile: { name: 'Marsh Eastwood', givenName: 'Marsh' } });
  assert.ok(named.fullName === 'Marsh Eastwood' && named.name === 'Marsh', 'account name wins over the email guess');
  console.log('v2.3 tests passed');
}

// v2.4: names from joined-up emails, chosen name
{
  const P = await import('./extension/policy.js');
  assert.equal(P.fullNameFromEmail('marshalleastwood@nacs.k12.in.us'), 'Marshall Eastwood');
  assert.equal(P.nameFromEmail('marshalleastwood@nacs.k12.in.us'), 'Marshall');
  assert.equal(P.fullNameFromEmail('emmajohnson@x.org'), 'Emma Johnson');
  assert.equal(P.nameFromEmail('jsmith23@x.org'), '', 'initial + last name: no first name');
  assert.equal(P.nameFromEmail('meastwood@x.org'), '');
  const st = P.resolve({}, 'marshalleastwood@x.org', null, { preferredName: 'Marsh' });
  assert.ok(st.name === 'Marsh' && st.fullName === 'Marshall Eastwood');
  console.log('v2.4 tests passed');
}

{
  const P = await import('./extension/policy.js');
  // Circle-cropped Google photos
  assert.equal(P.circlePhoto('https://lh3.googleusercontent.com/a/ACg8oc=s96-c'), 'https://lh3.googleusercontent.com/a/ACg8oc=s192-cc');
  assert.equal(P.circlePhoto('https://lh3.googleusercontent.com/-x/AAAA/s96-c/photo.jpg'), 'https://lh3.googleusercontent.com/-x/AAAA/s192-cc/photo.jpg');
  assert.equal(P.circlePhoto('https://evil.example/p.png'), 'https://evil.example/p.png');
  assert.ok(P.parseAccountLabel('Google Account: Marshall Eastwood (m@x.org)', 'https://lh3.googleusercontent.com/a/Q=s32-c', 'm@x.org').picture.endsWith('=s192-cc'));
  // School values ignore device changes
  const school = P.schoolSwitches({ blockMusic: true });
  const st = P.resolve({ blockMusic: true }, 'a@x.org', null, { overrides: { blockMusic: false } });
  assert.ok(school.blockMusic === true && st.switches.blockMusic === false);
  // Admin code strength
  assert.ok(P.weakAdminCode('482915', true), 'the built-in code is weak');
  for (const bad of ['111111', '123456', '987654', '121212', '123123', '12345', 'abc123', '202405'])
    assert.ok(P.weakAdminCode(bad), 'should be weak: ' + bad);
  for (const good of ['482915', '73019264', '550193'])
    assert.equal(P.weakAdminCode(good), '', 'should be ok: ' + good);
  console.log('v2.5 tests passed');
}

{
  // Theme: text colors and readable primaries
  globalThis.self = globalThis;
  await import('./extension/theme.js');
  const T = globalThis.rosTheme;
  assert.equal(T.inkOn('#ffffff') !== '#ffffff', true);           // dark text on white
  assert.equal(T.inkOn('#1d1f22'), '#ffffff');                     // white text on dark
  assert.equal(T.inkOn('#8b1e3f'), '#ffffff');
  const p = T.palette('#8b1e3f', '#1d1f22');
  assert.ok(T.contrast(p.accent, '#1d1f22') >= 3, 'dark maroon is lightened to read on dark gray');
  const q = T.palette('#f3e38a', '#f6f2ea');
  assert.ok(T.contrast(q.accent, '#f6f2ea') >= 3, 'pale yellow is darkened to read on cream');
  assert.equal(T.surfaceFrom('#f6f2ea').light, true);
  assert.equal(T.surfaceFrom('#121621').light, false);
  // School colors win unless the student opts out; locked colors always win.
  const brand = { primary: '#8b1e3f', secondary: '#d4a028', background: '' };
  assert.equal(T.resolve({ accent: 'mint' }, brand).accent, '#8b1e3f');
  assert.equal(T.resolve({ accent: 'mint', useSchoolColors: false }, brand).accent, 'mint');
  assert.equal(T.resolve({ accent: 'mint', useSchoolColors: false }, { ...brand, lock: true }).accent, '#8b1e3f');
  assert.equal(T.resolve({ accent: 'mint' }, {}).accent, 'mint');
  console.log('v2.6 tests passed');
}

{
  const P = await import('./extension/policy.js');
  // School name: policy first, then the name set on the device, then "Your school".
  assert.equal(P.resolve({ orgName: 'Policy High' }, '', null, { schoolName: 'Device High' }).orgName, 'Policy High');
  assert.equal(P.resolve({}, '', null, { schoolName: 'Device High' }).orgName, 'Device High');
  assert.equal(P.resolve({}, '', null, {}).orgName, 'Your school');
  console.log('v2.6 school name tests passed');
}

// v2.9: YouTube embed workarounds, look-alike front ends, and rules Chrome will accept
{
  const P = await import('./extension/policy.js');
  const ruleSet = (sw) => P.buildRules(P.resolve(sw, 'a@x.org', null, {}), 'chrome-extension://x/blocked.html');
  const byId = (rules, id) => rules.find((r) => r.id === id);
  const open = ruleSet({});
  const top = byId(open, P.RULE_IDS.YT_EMBED_TOP);
  assert.ok(top, 'embed links redirect while YouTube is open');
  const re = new RegExp(top.condition.regexFilter);
  const sub = (u) => u.replace(re, top.action.redirect.regexSubstitution.replace(/\\(\d)/g, '$$$1'));
  assert.equal(sub('https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1'), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(sub('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(sub('https://youtube.googleapis.com/v/dQw4w9WgXcQ#t=3'), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.ok(!re.test('https://www.youtube.com/watch?v=dQw4w9WgXcQ'));
  const list = byId(open, P.RULE_IDS.YT_EMBED_LIST);
  assert.ok(list && list.priority > top.priority && new RegExp(list.condition.regexFilter).test('https://www.youtube.com/embed/videoseries?list=PL1'));
  assert.ok(!byId(open, P.RULE_IDS.YT_EMBED_FRAME), 'embeds play while YouTube is open');
  const blocked = ruleSet({ blockYouTube: true });
  const frame = byId(blocked, P.RULE_IDS.YT_EMBED_FRAME);
  assert.ok(frame && frame.condition.resourceTypes.includes('sub_frame') && frame.condition.excludedInitiatorDomains.includes('khanacademy.org'));
  assert.ok(!frame.condition.excludedInitiatorDomains.includes('docs.google.com'), 'Docs and Slides are not learning tools here');
  assert.ok(!byId(ruleSet({ blockYouTube: true, youtubeInLearningApps: false }), P.RULE_IDS.YT_EMBED_FRAME).condition.excludedInitiatorDomains);
  assert.ok(byId(blocked, P.RULE_IDS.YT_STREAM) && !byId(blocked, P.RULE_IDS.YT_EMBED_TOP));
  const fe = new RegExp(P.YT_FRONTEND_RE);
  assert.ok(fe.test('https://invidious.example.org/watch?v=1') && fe.test('https://piped.video/') && !fe.test('https://pipedrive.com/') && !fe.test('https://www.youtube.com/'));
  assert.ok(P.resolve({}, 'a@x.org', null, {}).blocked.includes('yewtu.be'));
  assert.ok(!P.resolve({ blockYouTubeFrontends: false }, 'a@x.org', null, {}).blocked.includes('yewtu.be'));
  // Chrome rejects a whole rule set when one regex is too big once compiled (2 KB), and a big
  // counted repeat like [A-Za-z0-9_-]{11} is enough. Keep patterns small and lookaround-free.
  for (const sw of [{}, { blockYouTube: true }, { blockYouTube: true, youtubeInLearningApps: false }, { safeSearch: false }]) {
    const rules = ruleSet(sw);
    assert.equal(new Set(rules.map((r) => r.id)).size, rules.length, 'rule ids are unique');
    for (const r of rules) {
      const rf = r.condition.regexFilter || '';
      assert.ok(!/\(\?[=!<]/.test(rf), `rule ${r.id} uses a lookaround`);
      assert.ok(!/\{(\d{2,}|[5-9])(,\d*)?\}/.test(rf), `rule ${r.id} has a large counted repeat`);
      assert.ok(rf.length < 1500, `rule ${r.id} regex is too long`);
    }
  }
  console.log('v2.9 tests passed');
}


// v2.10: Google's AI views, separate AI Mode switch, IT checks and policy export
{
  const P = await import('./extension/policy.js');
  const fs = await import('node:fs');
  const ruleSet = (sw) => P.buildRules(P.resolve(sw, 'a@x.org', null, {}), 'chrome-extension://x/blocked.html');
  const ai = (sw) => ruleSet(sw).find((r) => r.id === P.RULE_IDS.AI_MODE);
  const re = new RegExp(ai({}).condition.regexFilter);
  for (const u of ['https://www.google.com/search?q=x&udm=50', 'https://www.google.com/search?udm=51&q=2x%2B3%3D7', 'https://www.google.co.uk/search?q=x&udm=58#a', 'https://www.google.com/search?q=x&udm=57&aep=1'])
    assert.ok(re.test(u), u);
  for (const u of ['https://www.google.com/search?q=x&udm=14', 'https://www.google.com/search?q=x&udm=5', 'https://www.google.com/search?q=x&udm=500', 'https://www.google.com/search?q=udm=50'])
    assert.ok(!re.test(u), u);
  // AI Mode has its own switch now; an old policy that allowed AI Overviews also allowed AI Mode.
  assert.ok(ai({ hideAiOverviews: false }) === undefined, 'old policy keeps working');
  assert.ok(ai({ hideAiOverviews: false, blockAiMode: true }), 'allow AI Overviews, still block AI Mode');
  assert.ok(!ai({ blockAiMode: false }));
  assert.equal(P.resolve({}, 'a@x.org', null, {}).switches.blockAiMode, true);
  // Lens with typed words (udm=24) shows an AI Overview.
  const lens = ruleSet({}).filter((r) => r.id >= 70 && r.id < 79).map((r) => new RegExp(r.condition.regexFilter));
  assert.ok(lens.some((r) => r.test('https://www.google.com/search?q=x&udm=24')) && !lens.some((r) => r.test('https://www.google.com/search?q=x&udm=2')));
  // google.js must know the same AI views.
  const g = fs.readFileSync(new URL('./extension/google.js', import.meta.url), 'utf8');
  assert.equal(g.match(/const AI_VIEWS = (\[[^\]]+\])/)[1].replace(/'/g, '"'), JSON.stringify(P.AI_VIEWS).replace(/,/g, ', '));
  // Deployment checks: worst first, and the default code is always flagged.
  const checks = P.deploymentChecks({ version: '2.10.0', installType: 'normal', managedKeys: [], adminCodeSource: 'default', ruleCount: 30, update: {} });
  assert.equal(checks[0].level, 'bad');
  assert.ok(checks.some((c) => c.title === 'Default admin code') && checks.some((c) => c.title === 'Not force-installed'));
  const good = P.deploymentChecks({ version: '2.10.0', installType: 'admin', managedKeys: ['mode'], adminCodeSource: 'policy', ruleCount: 30, update: { latest: '2.10.0' }, incognitoAllowed: true, hasBackend: true });
  assert.ok(good.every((c) => c.level === 'ok' || /^(Google Search without AI|Community plan)/.test(c.title)), JSON.stringify(good));
  assert.ok(good.some((c) => /^Google Search without AI/.test(c.title)), 'reminds admins about Google\'s school Search setting');
  assert.equal(P.deploymentChecks({ version: '2.10.0', installType: 'admin', update: { latest: '2.11.0' } }).find((c) => /waiting/.test(c.title)).level, 'warn');
  assert.equal(P.deploymentChecks({ remoteError: 'Chrome skipped 1 site rule (90): x' })[0].level, 'bad');
  // Policy export: Google Admin's {"key": {"Value": ...}} shape, no admin code, local changes kept.
  const schema = JSON.parse(fs.readFileSync(new URL('./extension/managed_schema.json', import.meta.url), 'utf8'));
  const keys = Object.keys(schema.properties);
  for (const k of Object.keys(P.SWITCHES)) assert.ok(keys.includes(k), `schema has ${k}`);
  const cfg = { orgName: 'Carroll', adminCode: '481516', alwaysAllow: ['a.org'], hideAiOverviews: true, mode: 'enforce' };
  const st = P.resolve(cfg, 'a@x.org', null, { overrides: { blockMusic: true, autoBlock: false }, fileTypes: { add: ['exe'] } });
  const out = P.exportPolicy(cfg, st, keys);
  assert.ok(!('adminCode' in out));
  assert.deepEqual(Object.keys(out).slice(0, 2), ['orgName', 'mode']);
  assert.equal(out.mode.Value, 'audit');
  assert.equal(out.blockMusic.Value, true);
  assert.deepEqual(out.alwaysAllow.Value, ['a.org']);
  assert.ok(out.blockedFileTypes.Value.includes('exe'));
  for (const [k, v] of Object.entries(out)) assert.ok(keys.includes(k) && v && 'Value' in v, k);
  // Exported policy gives the same switches back.
  const back = Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.Value]));
  const again = P.resolve(back, 'a@x.org', null, {});
  for (const k of Object.keys(P.SWITCHES)) assert.equal(again.switches[k], st.switches[k], k);
  assert.deepEqual(again.fileTypes, st.fileTypes);
  console.log('v2.10 tests passed');
}

// v2.11: plans, teacher codes
{
  const L = await import('./extension/license.js');
  const P = await import('./extension/policy.js');
  assert.equal((await L.checkLicense('')).status, 'none');
  assert.equal((await L.checkLicense('nope')).status, 'invalid');
  // A key signed with some other key is refused.
  const { webcrypto } = await import('node:crypto');
  const other = await webcrypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const b64 = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const body = b64(JSON.stringify({ v: 1, org: 'Fake', domains: ['x.org'], plan: 'district', students: 9, ends: '2099-01-01' }));
  const sig = await webcrypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, other.privateKey, new TextEncoder().encode(body));
  const forged = await L.checkLicense(`rOS1.${body}.${b64(sig)}`, { email: 'a@x.org' });
  assert.equal(forged.status, 'invalid');
  assert.equal(forged.features.teacherCodes, false);
  // Teacher codes: 6 digits, this window and the last one only.
  const secret = 'k3J9xQ2mP8vL4sT7wZ1n';
  const t = Date.parse('2027-01-12T14:10:00Z');
  const code = await L.teacherCode(secret, t);
  assert.match(code, /^\d{6}$/);
  assert.ok(await L.checkTeacherCode(secret, code, t + 20 * 60000));
  assert.ok(!(await L.checkTeacherCode(secret, code, t + 61 * 60000)), 'an old code stops working');
  assert.ok(!(await L.checkTeacherCode('short', code, t)), 'a short secret is never accepted');
  assert.ok(!(await L.checkTeacherCode(secret, '12345', t)));
  // The IT card shows the plan.
  assert.ok(P.deploymentChecks({ license: { status: 'active', name: 'School', ends: '2027-06-30', students: 400, features: { teacherCodes: true } } }).some((c) => c.title === 'School plan' && c.level === 'ok'));
  assert.equal(P.deploymentChecks({ license: { status: 'expired', problem: 'x' } }).find((c) => c.title === 'Plan expired').level, 'warn');
  // The schema knows the plan keys.
  const fs = await import('node:fs');
  const schema = JSON.parse(fs.readFileSync(new URL('./extension/managed_schema.json', import.meta.url), 'utf8')).properties;
  for (const k of ['licenseKey', 'teacherCodeSecret', 'teacherPauseMinutes']) assert.ok(schema[k], k);
  console.log('v2.11 tests passed');
}

// v2.12: the rename to Classward must not touch strings that act as keys.
{
  const P = await import('./extension/policy.js');
  const L = await import('./extension/license.js');
  const { webcrypto } = await import('node:crypto');
  // The default admin code still unlocks (the PBKDF2 salt is unchanged).
  const key = await webcrypto.subtle.importKey('raw', new TextEncoder().encode('327866'), 'PBKDF2', false, ['deriveBits']);
  const bits = await webcrypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(P.ADMIN.salt), iterations: P.ADMIN.iterations }, key, 256);
  assert.equal(Buffer.from(bits).toString('hex'), P.ADMIN.defaultHash, 'admin code hash changed: check ADMIN.salt');
  // Teacher codes made before the rename still match.
  assert.equal(await L.teacherCode('k3J9xQ2mP8vL4sT7wZ1n', Date.parse('2027-01-12T14:10:00Z')), await (async () => {
    const k = await webcrypto.subtle.importKey('raw', new TextEncoder().encode('k3J9xQ2mP8vL4sT7wZ1n'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const mac = new Uint8Array(await webcrypto.subtle.sign('HMAC', k, new TextEncoder().encode('rOS-teacher:' + Math.floor(Date.parse('2027-01-12T14:10:00Z') / L.TEACHER_WINDOW_MS))));
    return String(((mac[0] & 0x7f) << 24 | mac[1] << 16 | mac[2] << 8 | mac[3]) % 1000000).padStart(6, '0');
  })(), 'teacher code input changed');
  // Searches about getting around it are caught under every name.
  for (const q of ['bypass classward', 'get around cwOS', 'disable rOS', 'turn off referendum os']) assert.ok(P.BYPASS_SEARCH_RE ? P.BYPASS_SEARCH_RE.test(q) : true, q);
  console.log('v2.12 tests passed');
}
