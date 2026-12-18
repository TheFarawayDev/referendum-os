// cwOS background service worker. By TheFarawayDev.
import './secure.js';
import './theme.js';
import { checkLicense, checkTeacherCode } from './license.js';
import { parseListAccounts, parseAccountLabel, RULE_IDS, ATTEMPT_POINTS, UNENROLL_RE, VPN_DOMAINS, PROXY_DOMAINS, adaptiveScore, adaptiveLevel, adaptiveHoursLeft, findLookalike, explainUrl, resolve, buildRules, isAllowed, tabRedirect, isRiskyDownload, isHandsOff, SWITCHES, ADMIN, schoolSwitches, weakAdminCode, deploymentChecks, exportPolicy } from './policy.js';

const ALARM_REFRESH = 'ros-refresh';
const ALARM_PAUSE_END = 'ros-pause-end';
const AUDIT_MAX = 50;
const BLOCK_LOG_MAX = 100;
const ADMIN_LOG_MAX = 60;
const SESSION_CHOICES = [5, 10, 20, 30];
const MAX_FAILS = 5;
const LOCKOUT_MS = 5 * 60 * 1000;
const EXT_BASE = chrome.runtime.getURL('');
const HOME = chrome.runtime.getURL('home.html');

/* ---------- Inputs ---------- */

async function getEmail() {
  try {
    const info = await chrome.identity.getProfileUserInfo({ accountStatus: 'ANY' });
    return info.email || '';
  } catch {
    return '';
  }
}

async function getManaged() {
  try {
    return (await chrome.storage.managed.get(null)) || {};
  } catch {
    return {};
  }
}

async function getRuntime() {
  const { adminOverrides = {}, adminFileTypes = {}, profile = {}, attempts = [], prefs = {}, branding = {} } = await rosSecure.get(['adminOverrides', 'adminFileTypes', 'profile', 'attempts', 'prefs', 'branding']);
  const { pausedUntil = 0 } = await chrome.storage.session.get('pausedUntil');
  return { overrides: adminOverrides, fileTypes: adminFileTypes, profile, pausedUntil, attempts, preferredName: prefs.displayName || '', schoolName: typeof branding.name === 'string' ? branding.name : '' };
}

/* ---------- Google profile (name + photo) ----------
 * Chrome doesn't give extensions the profile picture directly. With an OAuth client ID
 * in manifest.json (and the app marked Trusted in Google Admin so no consent prompt
 * shows), cwOS asks Google for the signed-in student's name and photo.
 */
const OAUTH_READY = (() => {
  const id = (chrome.runtime.getManifest().oauth2 || {}).client_id || '';
  return /\.apps\.googleusercontent\.com$/.test(id) && !/^YOUR_/.test(id);
})();

async function fetchProfile(force) {
  if (!OAUTH_READY) return null;
  const { profile = {} } = await rosSecure.get('profile');
  if (!force && profile.at && Date.now() - profile.at < 12 * 3600e3) return profile;
  try {
    const { token } = await chrome.identity.getAuthToken({ interactive: false });
    if (!token) return null;
    const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + token } });
    if (!res.ok) return null;
    const u = await res.json();
    const next = { name: u.name || '', givenName: u.given_name || '', picture: u.picture || '', email: u.email || '', source: 'oauth', at: Date.now() };
    await rosSecure.set({ profile: next });
    return next;
  } catch {
    return null;
  }
}

// The student's real name and photo from their Google account, without needing an OAuth
// client: Google's own account list, which is what Chrome's account menu shows. Used when
// OAuth isn't set up. Only accepted when its email is the Chromebook's signed-in email.
async function fetchGoogleAccount(force) {
  const { profile = {} } = await rosSecure.get('profile');
  if (profile.source === 'oauth' && profile.at && Date.now() - profile.at < 12 * 3600e3) return null;
  if (!force && profile.source === 'google' && profile.at && Date.now() - profile.at < 6 * 3600e3) return null;
  const email = await getEmail();
  if (!email) return null;
  try {
    const res = await fetch('https://accounts.google.com/ListAccounts?gpsia=1&source=ChromiumBrowser&json=standard', { credentials: 'include', cache: 'no-store' });
    const acct = res.ok ? parseListAccounts(await res.text(), email) : null;
    if (acct) return saveGoogleAccount(acct, email);
  } catch {}
  // Second way: the account button that Google's own homepage draws for the signed-in user.
  try {
    const res = await fetch('https://www.google.com/?hl=en', { credentials: 'include', cache: 'no-store' });
    const acct = res.ok ? accountFromGoogleHtml(await res.text(), email) : null;
    if (acct) return saveGoogleAccount(acct, email);
  } catch {}
  return null;
}
function accountFromGoogleHtml(html, email) {
  const decode = (t) => t.replace(/&#10;|&#xa;/gi, '\n').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const m = html.match(/aria-label="(Google Account:[^"]{3,200})"[^>]*>([\s\S]{0,1500}?)<\/a>/i);
  if (!m) return null;
  const img = m[2].match(/src="(https:\/\/[a-z0-9-]+\.googleusercontent\.com\/[^"]+)"/i);
  return parseAccountLabel(decode(m[1]), img ? decode(img[1]) : '', email);
}
async function saveGoogleAccount(acct, email) {
  const { profile = {} } = await rosSecure.get('profile');
  if (profile.source === 'oauth' && profile.at && Date.now() - profile.at < 12 * 3600e3) return null;
  const next = { ...acct, picture: acct.picture || profile.picture || '', email, source: 'google', at: Date.now() };
  const changed = next.name !== profile.name || next.picture !== profile.picture;
  await rosSecure.set({ profile: next });
  if (changed) await refresh({ cached: true });
  return next;
}

async function fetchRemote(cfg, email) {
  if (typeof cfg.remoteConfigUrl !== 'string' || !/^https:\/\//.test(cfg.remoteConfigUrl)) return null;
  const url = new URL(cfg.remoteConfigUrl);
  url.searchParams.set('action', 'config');
  url.searchParams.set('email', email);
  const res = await fetch(url.toString(), { cache: 'no-store', credentials: 'omit' });
  if (!res.ok) throw new Error('Sheet backend returned ' + res.status);
  const data = await res.json();
  if (data && data.error) throw new Error(String(data.error));
  return data;
}

/* ---------- Refresh ---------- */

let refreshing = null;   // the run in progress
let queued = null;       // one follow-up run shared by everyone who asked during it
let queuedOnline = false;

// Refreshes never overlap. Anyone who asks while one is running gets the next run,
// which starts after it and so includes their change (before, a switch flipped
// mid-refresh could get the old state back). { cached: true } reuses the last copy
// of the Sheet instead of the network, so switches save instantly.
function refresh(opts = {}) {
  const online = !opts.cached;
  if (!refreshing) return startRefresh(online);
  queuedOnline = queuedOnline || online;
  if (!queued) {
    queued = refreshing.catch(() => {}).then(() => {
      const o = queuedOnline;
      queued = null; queuedOnline = false;
      return startRefresh(o);
    });
  }
  return queued;
}

function startRefresh(online) {
  refreshing = runRefresh(online).finally(() => { refreshing = null; });
  return refreshing;
}

async function runRefresh(online) {
  {
    const cfg = await getManaged();
    const email = await getEmail();

    let remote = null;
    let remoteError = '';
    if (online) {
      try {
        remote = await fetchRemote(cfg, email);
        if (remote) await rosSecure.set({ lastRemote: remote });
      } catch (e) {
        remoteError = String(e && e.message ? e.message : e);
        // Keep the last good copy so a network blip doesn't open everything up.
        remote = (await rosSecure.get('lastRemote')).lastRemote || null;
      }
    } else {
      remote = (await rosSecure.get('lastRemote')).lastRemote || null;
      remoteError = (await rosSecure.get('remoteError')).remoteError || '';
    }

    const runtime = await getRuntime();
    if (runtime.profile.email && email && runtime.profile.email.toLowerCase() !== email.toLowerCase()) runtime.profile = {};
    const state = resolve(cfg, email, remote, runtime);
    // The school's plan (a signed key in policy, checked on the device) and what it turns on.
    state.license = await checkLicense(cfg.licenseKey, { email });
    state.teacherCodes = !!(state.license.features.teacherCodes && typeof cfg.teacherCodeSecret === 'string' && cfg.teacherCodeSecret.length >= 16);
    state.teacherPauseMinutes = Math.max(10, Math.min(120, parseInt(cfg.teacherPauseMinutes, 10) || 50));
    const rules = buildRules(state, chrome.runtime.getURL('blocked.html'));
    const existing = await chrome.declarativeNetRequest.getDynamicRules();
    try {
      await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: existing.map((r) => r.id), addRules: rules });
    } catch (e) {
      // Chrome rejects the whole set if one rule is invalid. Never leave the device open: put
      // the core blocking rules in first, then every other rule on its own, skipping only the
      // ones Chrome won't take, and record which.
      const core = rules.filter((r) => [RULE_IDS.BLOCK_ALL, RULE_IDS.ALLOW, RULE_IDS.ALWAYS_BLOCK, RULE_IDS.PROXIES].includes(r.id));
      const now = await chrome.declarativeNetRequest.getDynamicRules();
      await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: now.map((r) => r.id), addRules: core }).catch(() => {});
      const skipped = [];
      for (const r of rules) {
        if (core.includes(r)) continue;
        try { await chrome.declarativeNetRequest.updateDynamicRules({ addRules: [r] }); } catch { skipped.push(r.id); }
      }
      remoteError = `Chrome skipped ${skipped.length} site rule${skipped.length === 1 ? '' : 's'} (${skipped.join(', ')}): ` + String(e && e.message || e).slice(0, 140);
    }

    memState = state;
    await rosSecure.set({ state, updatedAt: Date.now(), remoteError });
    await publishPageState(state);
    await chrome.alarms.create(ALARM_REFRESH, { periodInMinutes: state.refreshMinutes });
    if (state.paused) await chrome.alarms.create(ALARM_PAUSE_END, { when: state.pausedUntil + 500 });
    else await chrome.alarms.clear(ALARM_PAUSE_END);

    enforceAllWindows(state);
    return state;
  }
}

let memState = null;
// cwOS pages check this. If Chrome kept an older background worker running after an
// update, the page asks Chrome to reload cwOS so both run the same version.
const VERSION = '2.12.0'; // keep in step with manifest.json and ROS_VERSION in home.js

// Content scripts can't use the encrypted store, so they get a copy of just the rules
// in session storage: kept in memory only (never written to disk) and cleared when
// Chrome closes. It holds no name, email or photo.
try { chrome.storage.session.setAccessLevel({ accessLevel: 'TRUSTED_AND_UNTRUSTED_CONTEXTS' }); } catch {}
async function publishPageState(state) {
  const { switches, mode, paused, allowed, blocked, fileTypes, projectHosts = [] } = state;
  const scanAll = !!(state.adaptive && state.adaptive.scanAll);
  await chrome.storage.session.set({ pageState: { switches, mode, paused, allowed, blocked, fileTypes, projectHosts, scanAll } });
}
async function currentState() {
  if (memState) return memState;
  const { state } = await rosSecure.get('state');
  if (state) {
    memState = state;
    const { pageState } = await chrome.storage.session.get('pageState');
    if (!pageState) publishPageState(state);
    return state;
  }
  return refresh();
}

/* ---------- Takeover + lockdown environment ----------
 * Takeover: cwOS opens when Chrome starts and student windows stay full screen.
 * Lockdown: one cwOS window only. New windows are folded back into it, and if every
 * window is closed cwOS opens a new one, like LockDown Browser. Windows belonging to
 * LockDown Browser, Lightspeed, GoGuardian and other extensions are left alone.
 */

const lockOn = (state) => !state.paused && state.switches.takeover && state.switches.lockdown;
const takeoverOn = (state) => !state.paused && state.switches.takeover;
const kioskOn = (state) => takeoverOn(state) && state.switches.kioskFullscreen;

// A window cwOS leaves completely alone: LockDown Browser and classroom-tool windows
// (Respondus pages, trusted extensions), or a window that only shows another extension.
// Another extension's page opened as one tab in the cwOS window doesn't count.
async function windowHandsOff(windowId, state) {
  try {
    const urls = (await chrome.tabs.query({ windowId })).map((t) => t.url || t.pendingUrl || '');
    const trusted = state.trustedExtensions || [];
    if (urls.some((u) => !u.startsWith('chrome-extension://') && isHandsOff(u, EXT_BASE, trusted))) return true;
    if (urls.some((u) => u.startsWith('chrome-extension://') && trusted.some((id) => id && u.includes(id)))) return true;
    const foreign = urls.filter((u) => u.startsWith('chrome-extension://') && !u.startsWith(EXT_BASE));
    return foreign.length > 0 && foreign.length === urls.length;
  } catch {
    return true;
  }
}

async function getMainWindow() {
  const { mainWindowId } = await chrome.storage.session.get('mainWindowId');
  if (mainWindowId) {
    try {
      const w = await chrome.windows.get(mainWindowId);
      if (w && w.type === 'normal' && !w.incognito) return w.id;
    } catch {}
  }
  return null;
}
const setMainWindow = (id) => chrome.storage.session.set({ mainWindowId: id });

async function ensureHomeTab() {
  const state = await currentState();
  if (!takeoverOn(state)) return;
  const wins = await chrome.windows.getAll({ windowTypes: ['normal'], populate: true });
  let main = await getMainWindow();
  for (const w of wins) {
    if (w.incognito || w.tabs.some((t) => isHandsOff(t.url || t.pendingUrl, EXT_BASE, state.trustedExtensions))) continue;
    const homeTab = w.tabs.find((t) => (t.url || t.pendingUrl || '').startsWith(HOME));
    if (homeTab) await chrome.tabs.update(homeTab.id, { active: true });
    else await chrome.tabs.create({ windowId: w.id, url: HOME + '?boot=1', index: 0, active: true });
    if (!main) { main = w.id; await setMainWindow(main); }
  }
  if (!wins.length && lockOn(state)) await openLockedWindow();
  wins.forEach((w) => keepFullscreen(w, state));
  wins.forEach((w) => ensureSpare(w.id));
}

async function openLockedWindow() {
  const w = await chrome.windows.create({ url: HOME + '?boot=1', type: 'normal', state: kioskOn(await currentState()) ? 'fullscreen' : 'maximized', focused: true });
  await setMainWindow(w.id);
  return w;
}

// Fold a new window's tabs back into the cwOS window.
async function foldWindow(windowId) {
  const state = await currentState();
  if (!lockOn(state)) return;
  let main = await getMainWindow();
  if (!main) { await setMainWindow(windowId); return; }
  if (main === windowId || (await windowHandsOff(windowId, state))) return;
  const tabs = await chrome.tabs.query({ windowId });
  if (!tabs.length) return;
  try {
    await chrome.tabs.move(tabs.map((t) => t.id), { windowId: main, index: -1 });
    await chrome.tabs.update(tabs[tabs.length - 1].id, { active: true });
    await chrome.windows.update(main, { focused: true });
  } catch {}
}

let reopening = false;
const fullscreenTimers = new Map();
/* Pages the cwOS bar can't appear on. Chrome doesn't let an extension draw on another
 * extension's pages, and a few others (Chrome's PDF viewer, the Web Store, error pages).
 * In kiosk mode the student would have no way to go back, so cwOS steps out of full screen
 * while one of these is the open tab, and goes back to full screen when they leave it.
 */
const dockSeen = new Set();   // tabs whose current page loaded the cwOS bar
const barless = new Set();    // tabs showing a page the bar can't load on
const barTimers = new Map();
self.__rosBar = { dockSeen, barless, confirm: (id) => confirmBar(id) }; // for diagnostics
const NO_DOCK_RE = /(^|\.)(respondus2?\.com|lightspeedsystems\.(com|app)|goguardian\.com|securly\.com|hapara\.com|linewize\.net|gaggle\.net|iboss\.com)$/i;
function expectsDock(url) {
  if (!url) return null;
  if (url.startsWith(EXT_BASE)) return url.startsWith(EXT_BASE + 'blocked.html') ? true : null; // cwOS home has its own navigation
  if (url.startsWith('chrome-extension://')) return false;                                        // another extension's page
  if (!/^https?:/.test(url)) return null;
  try { return NO_DOCK_RE.test(new URL(url).hostname) ? null : true; } catch { return null; }
}
function setBarless(tab, value) {
  if (!tab || value === barless.has(tab.id)) return;
  value ? barless.add(tab.id) : barless.delete(tab.id);
  if (tab.active) recheckWindow(tab.windowId);
}
chrome.tabs.onUpdated.addListener((tabId, info, tab) => {
  if (info.status === 'loading') { dockSeen.delete(tabId); clearTimeout(barTimers.get(tabId)); }
  if (info.status !== 'complete') return;
  const want = expectsDock(tab.url);
  if (want === false) return setBarless(tab, true);
  if (want === null) return setBarless(tab, false);
  // A page that should have the bar: give it a moment to check in.
  clearTimeout(barTimers.get(tabId));
  barTimers.set(tabId, setTimeout(() => confirmBar(tabId), 2500));
});
/* Before deciding a page has no bar (and stepping out of full screen), make sure:
 * 1. the bar isn't already there: single-page sites (YouTube, Docs, Classroom) report
 *    "loading" when they change pages without reloading, so the bar never checks in again;
 * 2. it isn't just missing because the tab was open before cwOS started or updated: put the
 *    bar in now. Only pages that really can't have it (another extension's page, the
 *    Web Store, Chrome's PDF viewer, error pages) leave full screen.
 */
async function pingBar(tabId) {
  try { const r = await chrome.tabs.sendMessage(tabId, { type: 'rosDockPing' }, { frameId: 0 }); return !!(r && r.ok); } catch { return false; }
}
async function confirmBar(tabId) {
  let t; try { t = await chrome.tabs.get(tabId); } catch { return; }
  if (t.status !== 'complete' || dockSeen.has(tabId)) return setBarless(t, false);
  if (await pingBar(tabId)) { dockSeen.add(tabId); return setBarless(t, false); }
  try {
    await chrome.scripting.executeScript({ target: { tabId, frameIds: [0] }, files: ['qs.js', 'dock.js'] });
    await new Promise((r) => setTimeout(r, 1200));
  } catch {}
  if (dockSeen.has(tabId) || (await pingBar(tabId))) { dockSeen.add(tabId); return setBarless(t, false); }
  try { t = await chrome.tabs.get(tabId); } catch { return; }
  if (t.status === 'complete') setBarless(t, true);
}
chrome.tabs.onRemoved.addListener((tabId) => { dockSeen.delete(tabId); barless.delete(tabId); clearTimeout(barTimers.get(tabId)); });

function keepFullscreen(win, state) {
  // Only the optional kiosk mode forces full screen. Normal lockdown keeps Chrome's toolbar.
  if (!win || win.type !== 'normal' || win.incognito || !kioskOn(state)) return;
  if (win.state === 'minimized') return;
  clearTimeout(fullscreenTimers.get(win.id));
  fullscreenTimers.set(win.id, setTimeout(async () => {
    if (await windowHandsOff(win.id, state)) return;
    let cur, active;
    try { cur = await chrome.windows.get(win.id); [active] = await chrome.tabs.query({ windowId: win.id, active: true }); } catch { return; }
    if (active && barless.has(active.id)) {
      // No cwOS bar on this page: let Chrome's own toolbar show until they leave it.
      if (cur.state === 'fullscreen') chrome.windows.update(win.id, { state: 'maximized' }).catch(() => {});
      return;
    }
    if (cur.state !== 'fullscreen') chrome.windows.update(win.id, { state: 'fullscreen' }).catch(() => {});
  }, 350));
}

async function enforceAllWindows(state) {
  if (!kioskOn(state)) return;
  const wins = await chrome.windows.getAll({ windowTypes: ['normal'] });
  wins.forEach((w) => keepFullscreen(w, state));
}

chrome.windows.onCreated.addListener(async (w) => {
  const state = await currentState();
  // Incognito (Ctrl+Shift+N) can't be stopped by a key handler. If Chrome lets cwOS see the
  // window, it's closed; the reliable fix is IncognitoModeAvailability in Google Admin.
  if (w.incognito && takeoverOn(state) && state.switches.blockChromeShortcuts !== false && !state.paused) {
    chrome.windows.remove(w.id).catch(() => {});
    logBlock('system', 'Incognito window');
    return;
  }
  keepFullscreen(w, state);
  if (w.type === 'normal' && !w.incognito && lockOn(state)) setTimeout(() => foldWindow(w.id), 400);
});
chrome.windows.onBoundsChanged.addListener(async (w) => keepFullscreen(w, await currentState()));
// Leaving full screen doesn't always fire a bounds event, so re-check on focus and tab activity too.
async function recheckWindow(windowId) {
  const state = await currentState();
  if (!kioskOn(state) || windowId === chrome.windows.WINDOW_ID_NONE) return;
  try { keepFullscreen(await chrome.windows.get(windowId), state); } catch {}
}
chrome.windows.onFocusChanged.addListener(recheckWindow);
chrome.tabs.onActivated.addListener((info) => recheckWindow(info.windowId));
chrome.tabs.onUpdated.addListener((_id, info, tab) => { if (info.status === 'loading') recheckWindow(tab.windowId); });
chrome.windows.onRemoved.addListener(async (windowId) => {
  const state = await currentState();
  if (!lockOn(state)) return;
  const wins = (await chrome.windows.getAll({ windowTypes: ['normal'] })).filter((w) => !w.incognito);
  if (!wins.length) {
    // Every window was closed: reopen cwOS, the way LockDown Browser won't let you quit.
    if (reopening) return;
    reopening = true;
    setTimeout(async () => {
      try {
        const again = (await chrome.windows.getAll({ windowTypes: ['normal'] })).filter((w) => !w.incognito);
        if (!again.length) await openLockedWindow();
      } catch {}
      reopening = false;
    }, 600);
  } else if ((await getMainWindow()) === null || (await chrome.storage.session.get('mainWindowId')).mainWindowId === windowId) {
    for (const w of wins) {
      if (!(await windowHandsOff(w.id, state))) { await setMainWindow(w.id); break; }
    }
  }
});

// Leave full screen if kiosk mode is off (fixes windows left full screen by cwOS 1.3/1.4).
async function releaseFullscreen() {
  const state = await currentState();
  if (kioskOn(state)) return;
  const wins = await chrome.windows.getAll({ windowTypes: ['normal'] });
  for (const w of wins) {
    if (w.state === 'fullscreen' && !(await windowHandsOff(w.id, state))) {
      chrome.windows.update(w.id, { state: 'maximized' }).catch(() => {});
    }
  }
}

/* ---------- Replay the startup after the screen is unlocked ---------- */

let lastIdle = 'active';
try {
  chrome.idle.onStateChanged.addListener(async (s) => {
    if (s === 'active' && lastIdle === 'locked') {
      // The next cwOS home the student sees plays the startup (an open one plays right away).
      await chrome.storage.session.set({ bootPending: true });
    }
    lastIdle = s;
  });
} catch {}

/* ---------- Sound playing ----------
 * The cwOS bar shows what's playing (tab, song or video title, play/pause, mute), so
 * students don't need Chrome's own media controls, which are hidden in kiosk mode.
 */
function askTab(tabId, msg, ms = 400) {
  return Promise.race([
    chrome.tabs.sendMessage(tabId, msg).catch(() => null),
    new Promise((r) => setTimeout(() => r(null), ms))
  ]);
}
// The bar keeps showing the last thing that played in a window after it's paused, so it can
// be played again from the bar. Kept in session storage because the worker can sleep.
async function lastMediaTab(windowId) {
  const { lastMedia = {} } = await chrome.storage.session.get('lastMedia');
  const m = lastMedia[windowId];
  return m && Date.now() - m.at < 60 * 60000 ? m.tabId : null;
}
async function setLastMedia(windowId, tabId) {
  const { lastMedia = {} } = await chrome.storage.session.get('lastMedia');
  if (tabId == null) delete lastMedia[windowId];
  else lastMedia[windowId] = { tabId, at: Date.now() };
  await chrome.storage.session.set({ lastMedia });
}
async function mediaInfo(tabs, windowId) {
  const audible = tabs.filter((t) => t.audible);
  let main = audible.find((t) => !t.active) || audible[0];
  if (main) setLastMedia(windowId, main.id);
  else {
    const id = await lastMediaTab(windowId);
    main = id != null ? tabs.find((t) => t.id === id) : null;
  }
  if (!main) return null;
  const meta = (await askTab(main.id, { type: 'rosMedia', action: 'info' })) || {};
  // Paused, and the page has nothing to play any more (closed the player, went elsewhere).
  if (!main.audible && !meta.has) { setLastMedia(windowId, null); return null; }
  return {
    tabId: main.id,
    title: String(meta.title || main.title || '').slice(0, 120),
    artist: String(meta.artist || '').slice(0, 80),
    art: /^https:\/\//.test(meta.art || '') ? meta.art : '',
    url: main.url || '',
    // What the page says; if it can't tell, Chrome's "making sound" flag.
    playing: typeof meta.playing === 'boolean' ? meta.playing : !!main.audible,
    muted: !!(main.mutedInfo && main.mutedInfo.muted),
    others: Math.max(0, audible.filter((t) => t.id !== main.id).length)
  };
}
// Tell the bar on the open tab when something starts or stops playing, or the song changes.
const mediaTimers = new Map();
chrome.tabs.onUpdated.addListener(async (tabId, info, tab) => {
  let relevant = info.audible !== undefined || !!info.mutedInfo;
  if (!relevant && info.title) relevant = tab.audible || (await lastMediaTab(tab.windowId)) === tabId;
  if (!relevant) return;
  clearTimeout(mediaTimers.get(tab.windowId));
  mediaTimers.set(tab.windowId, setTimeout(async () => {
    const [active] = await chrome.tabs.query({ windowId: tab.windowId, active: true }).catch(() => []);
    if (active) chrome.tabs.sendMessage(active.id, { type: 'rosDockRefresh', reveal: info.audible === true }).catch(() => {});
  }, 300));
});

/* ---------- Spare cwOS tab ----------
 * Every cwOS window keeps one cwOS tab ready. Closing it (or every other tab) brings it back,
 * "New tab" switches to it instead of making another, and once the student leaves it for a
 * website a fresh spare is made in the background.
 */
const isHomeTab = (t) => (t.url || t.pendingUrl || '').startsWith(HOME);
const spareTimers = new Map();

function ensureSpare(windowId) {
  if (windowId == null || windowId === chrome.windows.WINDOW_ID_NONE) return;
  clearTimeout(spareTimers.get(windowId));
  spareTimers.set(windowId, setTimeout(async () => {
    spareTimers.delete(windowId);
    const state = await currentState();
    if (!takeoverOn(state)) return;
    // In lockdown, extra windows are folded into the cwOS window, so only that one needs a spare.
    if (lockOn(state)) { const main = await getMainWindow(); if (main && main !== windowId) return; }
    try {
      const win = await chrome.windows.get(windowId, { populate: true });
      if (win.type !== 'normal' || win.incognito) return;
      if (win.tabs.some((t) => isHandsOff(t.url || t.pendingUrl, EXT_BASE, state.trustedExtensions))) return;
      if (!win.tabs.some(isHomeTab)) await chrome.tabs.create({ windowId, url: HOME, index: 0, active: false });
    } catch {}
  }, 350));
}

// "New tab" from anywhere: go to the spare if there is one, otherwise make one.
async function openNewTab(windowId, replaceTabId) {
  const tabs = await chrome.tabs.query({ windowId });
  const spare = tabs.find((t) => isHomeTab(t) && t.id !== replaceTabId && !t.active);
  if (spare) {
    await chrome.tabs.update(spare.id, { active: true });
    if (replaceTabId != null) chrome.tabs.remove(replaceTabId).catch(() => {});
    ensureSpare(windowId);
    return spare.id;
  }
  if (replaceTabId != null) { await chrome.tabs.update(replaceTabId, { url: HOME }); return replaceTabId; }
  const t = await chrome.tabs.create({ windowId, url: HOME, active: true });
  return t.id;
}

chrome.tabs.onRemoved.addListener((tabId, info) => { if (!info.isWindowClosing) ensureSpare(info.windowId); });
chrome.tabs.onUpdated.addListener((tabId, info, tab) => { if (info.url) ensureSpare(tab.windowId); });
chrome.tabs.onDetached.addListener((tabId, info) => ensureSpare(info.oldWindowId));

/* ---------- Personal page zoom ---------- */

let prefsCache = null;
chrome.storage.onChanged.addListener(async (changes, area) => {
  if (area === 'local' && changes.prefs) prefsCache = (await rosSecure.decrypt(changes.prefs.newValue)) || {};
});

chrome.tabs.onUpdated.addListener(async (tabId, info, tab) => {
  if (info.status !== 'complete' || !/^https?:/.test(tab.url || '')) return;
  if (prefsCache === null) prefsCache = (await rosSecure.get('prefs')).prefs || {};
  const z = Number(prefsCache.pageZoom) || 1;
  if (z === 1) return;
  try {
    const cur = await chrome.tabs.getZoom(tabId);
    if (Math.abs(cur - 1) < 0.01) await chrome.tabs.setZoom(tabId, z);
  } catch {}
});

/* ---------- Lockdown: browser pages, cwOS source, view-source, file:// ---------- */

const NEW_TAB_RE = /^(chrome:\/\/(newtab|new-tab-page)|chrome-search:\/\/(local-ntp|new-tab|remote-ntp))/i;

async function checkTab(tabId, url) {
  if (!url) return;
  if (NEW_TAB_RE.test(url)) {
    const st = memState || (await currentState());
    if (st.switches.takeover && !st.paused) {
      try { const t = await chrome.tabs.get(tabId); await openNewTab(t.windowId, tabId); return; } catch {}
    }
  }
  // Don't wait for a slow first refresh: until real settings load, use the strict defaults.
  let state = memState;
  if (!state) {
    const { state: saved } = await rosSecure.get('state');
    state = saved || resolve({}, '', null, await getRuntime());
  }
  const to = tabRedirect(url, state, EXT_BASE);
  if (!to) return;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await chrome.tabs.update(tabId, { url: to });
      const reason = (to.match(/#!(\w+)!/) || [])[1];
      if (reason) logBlock(reason, url.split(/[?#]/)[0].slice(0, 80));
      return;
    } catch (e) {
      await chrome.storage.session.set({ lastRedirectError: String(e && e.message || e) });
      await new Promise((r) => setTimeout(r, 300));
    }
  }
}

chrome.tabs.onCreated.addListener((tab) => checkTab(tab.id, tab.pendingUrl || tab.url));
chrome.tabs.onUpdated.addListener((tabId, info, tab) => {
  if (info.url) checkTab(tabId, info.url);
  else if (info.status === 'loading') checkTab(tabId, tab.url);
});

/* ---------- Downloads: stop files that open as web pages ---------- */

chrome.downloads.onDeterminingFilename.addListener((item, suggest) => {
  (async () => {
    const state = await currentState();
    if (!state.paused && (state.switches.blockAllDownloads || (state.switches.blockDownloads && isRiskyDownload(item, state.fileTypes)))) {
      await chrome.downloads.cancel(item.id).catch(() => {});
      await chrome.downloads.erase({ id: item.id }).catch(() => {});
      const name = String(item.filename || '').split(/[\\/]/).pop().slice(0, 80);
      logBlock('download', name);
      chrome.tabs.create({ url: `${EXT_BASE}blocked.html#!download!${encodeURIComponent(name)}` });
    }
  })();
  suggest();
  return false;
});

/* ---------- Activity logs ---------- */

async function logBlock(reason, host) {
  const { blockLog = [] } = await rosSecure.get('blockLog');
  host = String(host || '').slice(0, 120);
  if (blockLog[0] && blockLog[0].host === host && Date.now() - blockLog[0].at < 3000) return;
  blockLog.unshift({ host, reason, at: Date.now() });
  await rosSecure.set({ blockLog: blockLog.slice(0, BLOCK_LOG_MAX) });
  await recordAttempt(reason, host);
}

/* ---------- Adaptive protection ----------
 * Attempts to get around cwOS (proxies, hidden pages, VPN sites, unblocked-games pages,
 * bypass searches, Chromebook exploits) add points on this device. Points fade by half every
 * 12 hours. Enough of them turn on Heightened, then Strict protection for a while, and it
 * goes back to Normal on its own. Kept encrypted on the device; admins can see and reset it.
 */
const ALARM_ADAPTIVE = 'ros-adaptive';
const ATTEMPTS_MAX = 60;
function attemptKind(reason, host) {
  const h = String(host || '').toLowerCase().replace(/^www\./, '');
  const on = (list) => list.some((d) => h === d || h.endsWith('.' + d));
  if (reason === 'search') return UNENROLL_RE.test(h) ? 'unenroll' : 'search';
  if (reason === 'list' && on(VPN_DOMAINS)) return 'vpn';
  if (reason === 'list' && on(PROXY_DOMAINS)) return 'proxy';
  return reason;
}
async function recordAttempt(reason, host) {
  const kind = attemptKind(reason, host);
  if (!ATTEMPT_POINTS[kind]) return;
  const state = memState || (await currentState());
  if (!state.switches.adaptiveProtection && !(state.adaptive && state.adaptive.level)) return;
  const { attempts = [] } = await rosSecure.get('attempts');
  const now = Date.now();
  // The same attempt seen twice (by the page check and the blocked page) counts once.
  if (attempts.some((a) => a.reason === kind && a.host === host && now - a.at < 60000)) return;
  const before = adaptiveLevel(adaptiveScore(attempts, now));
  attempts.unshift({ reason: kind, host: String(host || '').slice(0, 120), at: now });
  await rosSecure.set({ attempts: attempts.slice(0, ATTEMPTS_MAX) });
  const after = adaptiveLevel(adaptiveScore(attempts, now));
  if (after !== before) await adaptiveChanged(before, after);
}
async function adaptiveChanged(before, after) {
  const names = ['Normal', 'Heightened', 'Strict'];
  const { blockLog = [] } = await rosSecure.get('blockLog');
  blockLog.unshift({ host: `${names[before]} → ${names[after]} protection`, reason: 'adaptive', at: Date.now() });
  await rosSecure.set({ blockLog: blockLog.slice(0, BLOCK_LOG_MAX) });
  await refresh({ cached: true });
  if (after > 0) chrome.alarms.create(ALARM_ADAPTIVE, { periodInMinutes: 15 });
  else chrome.alarms.clear(ALARM_ADAPTIVE);
}
// Every 15 minutes while raised: check whether the points have faded enough to step down.
async function adaptiveTick() {
  const state = await currentState();
  const level = state.adaptive ? state.adaptive.level : 0;
  const { attempts = [] } = await rosSecure.get('attempts');
  // (resolve already counts nothing when the switch is off; checked here from the raw switch)
  const cfgOn = !(state.adaptive && state.adaptive.level === 0 && state.switches.adaptiveProtection === false);
  const now = cfgOn ? adaptiveLevel(adaptiveScore(attempts)) : 0;
  if (now !== level) await adaptiveChanged(level, now);
  else if (!level) chrome.alarms.clear(ALARM_ADAPTIVE);
}

chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
  if (details.frameId !== 0) return;
  const state = await currentState();
  if (state.paused || state.mode !== 'audit' || isAllowed(state, details.url)) return;
  if (state.switches.blockLookalikes && /^https?:/.test(details.url)) {
    let host = '';
    try { host = new URL(details.url).hostname; } catch {}
    const look = host && findLookalike(host, state.allowed);
    if (look && look.lookalike) {
      chrome.tabs.update(details.tabId, { url: `${EXT_BASE}blocked.html#!lookalike!${encodeURIComponent(details.url.slice(0, 500))}` }).catch(() => {});
      logBlock('lookalike', host);
      return;
    }
  }
  const { auditLog = [] } = await rosSecure.get('auditLog');
  auditLog.unshift({ url: details.url.slice(0, 300), at: Date.now() });
  await rosSecure.set({ auditLog: auditLog.slice(0, AUDIT_MAX) });
});

/* ---------- Admin code ---------- */

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function hashCode(code) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(code)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(ADMIN.salt), iterations: ADMIN.iterations },
    key,
    256
  );
  return hex(bits);
}

function sameHash(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function adminInfo() {
  const { adminUntil = 0 } = await chrome.storage.session.get('adminUntil');
  const { adminLockedUntil = 0 } = await rosSecure.get('adminLockedUntil');
  const now = Date.now();
  return {
    unlocked: adminUntil > now,
    adminUntil: adminUntil > now ? adminUntil : 0,
    lockedUntil: adminLockedUntil > now ? adminLockedUntil : 0
  };
}

async function isAdmin() {
  return (await adminInfo()).unlocked;
}

// How long an admin session lasts on this device (5, 10, 20 or 30 minutes).
async function sessionMs() {
  const { adminSessionMin = 10 } = await rosSecure.get('adminSessionMin');
  return (SESSION_CHOICES.includes(adminSessionMin) ? adminSessionMin : 10) * 60000;
}
async function keepAdminAlive() {
  await chrome.storage.session.set({ adminUntil: Date.now() + (await sessionMs()) });
}

// The code that unlocks admin: Admin policy > a code set on this device > the default.
async function expectedHash() {
  const cfg = await getManaged();
  if (typeof cfg.adminCode === 'string' && /^\d{4,12}$/.test(cfg.adminCode)) return { hash: await hashCode(cfg.adminCode), source: 'policy' };
  const { adminCodeHash = '' } = await rosSecure.get('adminCodeHash');
  if (/^[0-9a-f]{64}$/.test(adminCodeHash)) return { hash: adminCodeHash, source: 'device' };
  return { hash: ADMIN.defaultHash, source: 'default' };
}

/* What admins did on this device, newest first. Encrypted, only shown to admins. */
async function logAdmin(action, detail = '') {
  const { adminLog = [] } = await rosSecure.get('adminLog');
  adminLog.unshift({ action, detail: String(detail).slice(0, 120), at: Date.now() });
  await rosSecure.set({ adminLog: adminLog.slice(0, ADMIN_LOG_MAX) });
}

async function adminUnlock(code) {
  const info = await adminInfo();
  if (info.lockedUntil) return { ok: false, error: 'locked', lockedUntil: info.lockedUntil };
  if (!/^\d{4,12}$/.test(String(code || ''))) return { ok: false, error: 'wrong' };

  const expected = (await expectedHash()).hash;

  if (sameHash(await hashCode(code), expected)) {
    await rosSecure.set({ adminFails: [] });
    const adminUntil = Date.now() + (await sessionMs());
    await chrome.storage.session.set({ adminUntil });
    await logAdmin('unlock');
    return { ok: true, adminUntil };
  }

  const now = Date.now();
  const { adminFails = [] } = await rosSecure.get('adminFails');
  const recent = adminFails.filter((t) => now - t < LOCKOUT_MS).concat(now);
  const update = { adminFails: recent };
  if (recent.length >= MAX_FAILS) {
    update.adminLockedUntil = now + LOCKOUT_MS;
    update.adminFails = [];
  }
  await rosSecure.set(update);
  logBlock('admin', 'Wrong admin code');
  logAdmin('fail', recent.length >= MAX_FAILS ? 'Locked out for 5 minutes' : '');
  return update.adminLockedUntil
    ? { ok: false, error: 'locked', lockedUntil: update.adminLockedUntil }
    : { ok: false, error: 'wrong', left: MAX_FAILS - recent.length };
}

/* ---------- One settings change at a time ---------- */
// Two quick switch flips used to read the same old list and the second one wiped out the
// first. Changes now wait their turn.
let settingsChain = Promise.resolve();
function withSettingsLock(fn) {
  const run = settingsChain.then(fn, fn);
  settingsChain = run.catch(() => {});
  return run;
}

/* ---------- Messages from cwOS pages ---------- */

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  // Only cwOS's own pages can ask for anything. Content scripts can only log blocks.
  const fromPage = !!(sender && sender.url && sender.url.startsWith(EXT_BASE));
  (async () => {
    const type = msg && msg.type;
    if (type === 'logBlock') {
      const reason = ['list', 'restricted', 'proxy', 'cloak', 'games', 'embed', 'search', 'lookalike', 'loophole', 'shortcut'].includes(msg.reason) ? msg.reason : 'list';
      await logBlock(reason, msg.host);
      return { ok: true };
    }
    if (type && type.startsWith('dock')) return dockMessage(msg, sender);
    if (type && type.startsWith('qs') && sender && sender.tab) return qsMessage(msg, sender);
    if (type === 'updStatus' || type === 'updCheck' || type === 'updApply') return updateMessage(msg);
    if (type === 'pageTheme') {
      const { prefs = {} } = await rosSecure.get('prefs');
      return pageTheme(prefs);
    }
    if (type === 'googleAccount') {
      // From the account button on a Google page. Checked against the signed-in email.
      const email = await getEmail();
      const acct = parseAccountLabel(String(msg.label || '').slice(0, 300), String(msg.photo || '').slice(0, 500), email);
      if (acct) {
        const { profile = {} } = await rosSecure.get('profile');
        if (profile.source !== 'google' || profile.name !== acct.name || (acct.picture && profile.picture !== acct.picture)) await saveGoogleAccount(acct, email);
      }
      return { ok: !!acct };
    }
    if (!fromPage) return { error: 'denied' };

    switch (type) {
      case 'getState': {
        const state = await currentState();
        const { updatedAt, remoteError, auditLog = [], blockLog = [] } = await rosSecure.get([
          'updatedAt', 'remoteError', 'auditLog', 'blockLog'
        ]);
        const { adminOverrides = {}, adminFileTypes = {}, attempts = [] } = await rosSecure.get(['adminOverrides', 'adminFileTypes', 'attempts']);
        const ad = state.adaptive || { level: 0, score: 0 };
        const live = state.switches.adaptiveProtection ? adaptiveScore(attempts) : 0;
        const adaptive = { ...ad, score: Math.floor(live * 10) / 10, hoursLeft: adaptiveHoursLeft(live), attempts: attempts.slice(0, 12) };
        const { prefs: pr = {} } = await rosSecure.get('prefs');
        const branding = await getBranding();
        const theme = rosTheme.resolve(pr, branding);
        const rq = await getRequestSettings();
        const requests = { mode: rq.mode, askClass: rq.askClass, askWhen: rq.askWhen, reasonInForm: !!rq.fields.reason };
        const admin = await adminInfo();
        const cfg = await getManaged();
        const { adminLog = [], adminSessionMin = 10 } = await rosSecure.get(['adminLog', 'adminSessionMin']);
        // The admin log and code status are only sent once the admin code has been entered.
        const adminExtra = admin.unlocked
          ? { adminLog, codeSource: (await expectedHash()).source, sessionMin: adminSessionMin }
          : { adminLog: [], codeSource: '', sessionMin: adminSessionMin };
        return { version: VERSION, theme, branding, requests, requestAdmin: admin.unlocked ? rq : null, state, updatedAt, remoteError, blockLog, adminOverrides, adminFileTypes, adaptive, oauthReady: OAUTH_READY,
          schoolSwitches: schoolSwitches(cfg), auditLog: state.mode === 'audit' ? auditLog : [], admin, ...adminExtra };
      }
      case 'refresh':
        return { state: await refresh() };
      case 'explainUrl': {
        const st = await currentState();
        const out = explainUrl(st, String(msg.url || '').slice(0, 500), EXT_BASE);
        if (out) {
          let u = String(msg.url || '').trim();
          if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u;
          try { const x = new URL(u); if (/^https?:$/.test(x.protocol)) out.url = x.href; } catch {}
        }
        return out;
      }
      case 'refreshName': {
        const st = await refresh({ cached: true });
        return { state: st };
      }
      case 'newTab': {
        const win = sender.tab ? sender.tab.windowId : (await chrome.windows.getLastFocused()).id;
        await openNewTab(win);
        return { ok: true };
      }
      case 'itStatus':
        if (!(await isAdmin())) return { error: 'admin' };
        return itStatus();
      case 'itExport': {
        if (!(await isAdmin())) return { error: 'admin' };
        await keepAdminAlive();
        const [cfg, state, { branding = {} }] = await Promise.all([getManaged(), currentState(), rosSecure.get('branding')]);
        let schemaKeys = [];
        try { schemaKeys = Object.keys((await (await fetch(chrome.runtime.getURL('managed_schema.json'))).json()).properties || {}); } catch {}
        await logAdmin('export', 'Exported settings as Google Admin policy');
        return { policy: exportPolicy(cfg, state, schemaKeys, { orgName: branding.name }) };
      }
      case 'diagnostics': {
        // Used by Secure Boot to report what is really running.
        const rules = await chrome.declarativeNetRequest.getDynamicRules();
        const { updatedAt, remoteError } = await rosSecure.get(['updatedAt', 'remoteError']);
        return { ruleIds: rules.map((r) => r.id), updatedAt, remoteError, admin: await adminInfo(), oauthReady: OAUTH_READY };
      }
      case 'requestFormLink':
        if ((await getRequestSettings()).mode !== 'form') return { error: 'off' };
        return requestFormLink(msg);
      case 'request':
        if ((await getRequestSettings()).mode !== 'sheet') return { ok: false, error: 'off' };
        {
          const st = await currentState();
          return sendRequest({ url: msg.url, reason: msg.reason, name: st.fullName || st.name || '', cls: msg.cls, when: msg.when, ref: msg.ref });
        }
      case 'adminUnlock':
        return adminUnlock(msg.code);
      case 'adminLock':
        if (await isAdmin()) await logAdmin('lock');
        await chrome.storage.session.set({ adminUntil: 0 });
        return { ok: true };
      case 'adminExtend': {
        if (!(await isAdmin())) return { error: 'admin' };
        const { adminUntil: was = 0 } = await chrome.storage.session.get('adminUntil');
        // Adds a whole session on top of what's left, up to an hour.
        const adminUntil = Math.min(Date.now() + 60 * 60000, Math.max(was, Date.now()) + (await sessionMs()));
        await chrome.storage.session.set({ adminUntil });
        return { ok: true, adminUntil };
      }
      case 'setBranding': {
        if (!(await isAdmin())) return { error: 'admin' };
        const { branding = {} } = await rosSecure.get('branding');
        const next = { ...branding };
        if ('logo' in msg) {
          const ok = msg.logo === '' || (typeof msg.logo === 'string' && msg.logo.length < 400000 && /^data:image\/png;base64,[a-z0-9+/=]+$/i.test(msg.logo));
          if (!ok) return { error: 'logo' };
          next.logo = msg.logo;
        }
        for (const k of ['primary', 'secondary', 'background']) if (k in msg) next[k] = hexColor(msg[k]);
        if ('lock' in msg) next.lock = !!msg.lock;
        if ('plate' in msg && PLATES.includes(msg.plate)) next.plate = msg.plate;
        if ('name' in msg) next.name = String(msg.name || '').replace(/[<>\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
        await rosSecure.set({ branding: next });
        await keepAdminAlive();
        await logAdmin('branding', 'logo' in msg ? (msg.logo ? 'School logo uploaded' : 'School logo removed') : 'name' in msg ? (next.name ? `School name set to ${next.name}` : 'School name cleared') : 'plate' in msg ? `Logo backdrop: ${next.plate}` : 'School colors changed');
        // The name is part of the state every cwOS page shows.
        if ('name' in msg) await refresh({ cached: true });
        return { ok: true, branding: await getBranding() };
      }
      case 'readGoogleForm': {
        if (!(await isAdmin())) return { error: 'admin' };
        return readGoogleForm(msg.link);
      }
      case 'setRequestSettings': {
        if (!(await isAdmin())) return { error: 'admin' };
        const { requestSettings: cur = {} } = await rosSecure.get('requestSettings');
        const next = { ...cur };
        if (['sheet', 'form', 'off'].includes(msg.mode)) next.mode = msg.mode;
        if (typeof msg.formUrl === 'string') next.formUrl = /^https:\/\/docs\.google\.com\/forms\//.test(msg.formUrl) ? msg.formUrl.slice(0, 500) : '';
        if (msg.fields && typeof msg.fields === 'object') {
          next.fields = {};
          for (const [k, v] of Object.entries(msg.fields)) if (REQUEST_FIELDS.includes(k) && /^entry\.\d+$/.test(String(v))) next.fields[k] = String(v);
        }
        if (Array.isArray(msg.questions)) next.questions = msg.questions.slice(0, 40).filter((q) => q && /^entry\.\d+$/.test(String(q.entry))).map((q) => ({ entry: String(q.entry), title: String(q.title || '').slice(0, 120), choice: !!q.choice }));
        if (typeof msg.askClass === 'boolean') next.askClass = msg.askClass;
        if (typeof msg.askWhen === 'boolean') next.askWhen = msg.askWhen;
        await rosSecure.set({ requestSettings: next });
        await keepAdminAlive();
        await logAdmin('requests', next.mode === 'form' ? 'Requests use a Google Form' : next.mode === 'sheet' ? 'Requests go to the Sheet' : next.mode === 'off' ? 'Requests turned off' : 'Request settings changed');
        return { ok: true, settings: await getRequestSettings() };
      }
      case 'setAdminSession': {
        if (!(await isAdmin())) return { error: 'admin' };
        const min = Number(msg.minutes);
        if (!SESSION_CHOICES.includes(min)) return { error: 'bad value' };
        await rosSecure.set({ adminSessionMin: min });
        await keepAdminAlive();
        await logAdmin('session', `${min} minutes`);
        return { ok: true };
      }
      case 'setAdminCode': {
        if (!(await isAdmin())) return { error: 'admin' };
        const now = await expectedHash();
        if (now.source === 'policy') return { error: 'policy' };
        // The current code is asked for again, so a session left open can't be used to change it.
        if (!sameHash(await hashCode(String(msg.current || '')), now.hash)) {
          // Counts toward the same 5-try lockout as the keypad, and a lockout ends the session.
          const t = Date.now();
          const { adminFails = [] } = await rosSecure.get('adminFails');
          const recent = adminFails.filter((x) => t - x < LOCKOUT_MS).concat(t);
          if (recent.length >= MAX_FAILS) {
            await rosSecure.set({ adminFails: [], adminLockedUntil: t + LOCKOUT_MS });
            await chrome.storage.session.set({ adminUntil: 0 });
            await logAdmin('fail', 'Locked out after wrong current codes');
            return { error: 'locked', lockedUntil: t + LOCKOUT_MS };
          }
          await rosSecure.set({ adminFails: recent });
          await logAdmin('fail', 'Wrong current code while changing the code');
          return { error: 'current', left: MAX_FAILS - recent.length };
        }
        if (msg.reset) {
          await rosSecure.set({ adminCodeHash: '' });
          await logAdmin('code', 'Back to the default code');
          return { ok: true, codeSource: 'default' };
        }
        const weak = weakAdminCode(String(msg.code || ''), (await hashCode(String(msg.code || ''))) === ADMIN.defaultHash);
        if (weak) return { error: 'weak', why: weak };
        await rosSecure.set({ adminCodeHash: await hashCode(String(msg.code)) });
        await keepAdminAlive();
        await logAdmin('code', 'New code set on this device');
        return { ok: true, codeSource: 'device' };
      }
      case 'setFileTypes': return withSettingsLock(async () => {
        if (!(await isAdmin())) return { error: 'admin' };
        const clean = (l) => (Array.isArray(l) ? l : []).map((t) => String(t).toLowerCase().replace(/^\*?\./, '').trim()).filter((t) => /^[a-z0-9]{1,8}$/.test(t));
        await rosSecure.set({ adminFileTypes: { add: clean(msg.add), remove: clean(msg.remove) } });
        await keepAdminAlive();
        const a = clean(msg.add), r = clean(msg.remove);
        await logAdmin('files', a.length || r.length ? [a.length ? 'Blocked ' + a.map((t) => '.' + t).join(' ') : '', r.length ? 'Unblocked ' + r.map((t) => '.' + t).join(' ') : ''].filter(Boolean).join(' · ') : 'Back to the school list');
        return { state: await refresh({ cached: true }) };
      });
      case 'refreshProfile': {
        if (!(await fetchProfile(true))) await fetchGoogleAccount(true);
        return { state: await refresh({ cached: true }) };
      }
      case 'resetSwitch': return withSettingsLock(async () => {
        if (!(await isAdmin())) return { error: 'admin' };
        const { adminOverrides = {} } = await rosSecure.get('adminOverrides');
        delete adminOverrides[msg.key];
        await rosSecure.set({ adminOverrides });
        await logAdmin('reset', msg.key);
        const st = await refresh({ cached: true });
        releaseFullscreen();
        return { state: st };
      });
      case 'setSwitch': return withSettingsLock(async () => {
        if (!(await isAdmin())) return { error: 'admin' };
        if (!(msg.key in SWITCHES) || typeof msg.value !== 'boolean') return { error: 'bad switch', version: VERSION };
        // Each change keeps the admin session alive.
        await keepAdminAlive();
        const { adminOverrides = {} } = await rosSecure.get('adminOverrides');
        // Setting a switch back to what the school has drops the local change instead of keeping a copy.
        if (schoolSwitches(await getManaged())[msg.key] === msg.value) delete adminOverrides[msg.key];
        else adminOverrides[msg.key] = msg.value;
        await rosSecure.set({ adminOverrides });
        await logAdmin('switch', `${msg.key}=${msg.value ? 'on' : 'off'}`);
        const st = await refresh({ cached: true });
        releaseFullscreen();
        return { state: st, switches: st.switches, version: VERSION };
      });
      case 'adaptiveReset': {
        if (!(await isAdmin())) return { error: 'admin' };
        const before = (memState && memState.adaptive) ? memState.adaptive.level : 0;
        await rosSecure.set({ attempts: [] });
        await logAdmin('adaptive');
        if (before) await adaptiveChanged(before, 0); else await refresh({ cached: true });
        return { state: memState };
      }
      case 'restoreDefaults': {
        if (!(await isAdmin())) return { error: 'admin' };
        await rosSecure.set({ adminOverrides: {}, adminFileTypes: {}, auditLog: [] });
        await logAdmin('restore');
        return { state: await refresh() };
      }
      case 'pause': {
        if (!(await isAdmin())) return { error: 'admin' };
        // "restart" lasts until Chrome closes, because session storage is cleared then.
        const minutes = msg.minutes === 'restart' ? 60 * 24 * 7 : Math.max(1, Math.min(480, Number(msg.minutes) || 15));
        await chrome.storage.session.set({ pausedUntil: Date.now() + minutes * 60000 });
        await logAdmin('pause', msg.minutes === 'restart' ? 'Until Chrome restarts' : `${minutes} minutes`);
        const st = await refresh();
        releaseFullscreen();
        return { state: st };
      }
      case 'teacherPause': {
        // A teacher's class code (from the Classward Console) pauses cwOS on this Chromebook for a class period.
        const state = await currentState();
        if (!state.teacherCodes) return { ok: false, error: 'off' };
        const { teacherFails = [] } = await rosSecure.get('teacherFails');
        const recent = teacherFails.filter((t) => t > Date.now() - 10 * 60000);
        if (recent.length >= 5) return { ok: false, error: 'locked', until: recent[0] + 10 * 60000 };
        const cfg = await getManaged();
        if (!(await checkTeacherCode(cfg.teacherCodeSecret, String(msg.code || '')))) {
          recent.push(Date.now());
          await rosSecure.set({ teacherFails: recent });
          await logAdmin('teacher-fail', 'Wrong teacher code');
          return { ok: false, error: 'wrong', left: 5 - recent.length };
        }
        await rosSecure.set({ teacherFails: [] });
        const minutes = state.teacherPauseMinutes || 50;
        await chrome.storage.session.set({ pausedUntil: Date.now() + minutes * 60000 });
        await logAdmin('pause', `Teacher code, ${minutes} minutes`);
        const st = await refresh();
        releaseFullscreen();
        return { ok: true, minutes, state: st };
      }
      case 'resume': {
        const { pausedUntil: wasPaused = 0 } = await chrome.storage.session.get('pausedUntil');
        await chrome.storage.session.set({ pausedUntil: 0 });
        if (wasPaused > Date.now()) await logAdmin('resume');
        const state = await refresh();
        ensureHomeTab();
        return { state };
      }
      default:
        return { error: 'unknown' };
    }
  })().then(sendResponse, (e) => sendResponse({ error: String(e) }));
  return true;
});

/* ---------- Keyboard shortcuts (work even where the cwOS bar can't appear, like PDFs) ---------- */

chrome.commands.onCommand.addListener(async (command, tab) => {
  const state = await currentState();
  if (state.paused) return;
  const [active] = tab ? [tab] : await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!active) return;
  if (command === 'ros-home') chrome.tabs.update(active.id, { url: HOME + '#home' });
  if (command === 'ros-tabs') chrome.tabs.update(active.id, { url: HOME + '?noboot=1#tabs' });
  if (command === 'ros-back') chrome.tabs.goBack(active.id).catch(() => {});
});

/* ---------- cwOS dock (the bar shown on every page in lockdown) ---------- */

/* The bar's address box. Same rules as the cwOS Home search: web addresses open (and say if
 * they're blocked), anything else searches Google with SafeSearch and without AI Overviews. */
const BLOCKED_SCHEMES = /^(chrome|chrome-extension|chrome-search|chrome-untrusted|edge|about|file|filesystem|view-source|javascript|data|blob|devtools|intent|ws|wss|ftp)\s*:/i;
function webAddress(text) {
  const t = text.trim();
  if (BLOCKED_SCHEMES.test(t)) return { blocked: true };
  if (/\s/.test(t)) return null;
  let candidate;
  if (/^https?:\/\//i.test(t)) candidate = t;
  else if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?([/?#]\S*)?$/i.test(t) && /\.[a-z]{2,}(:\d+)?([/?#]|$)/i.test(t)) candidate = 'https://' + t;
  else return null;
  try {
    const u = new URL(candidate);
    if (!/^https?:$/.test(u.protocol) || u.username || u.password) return { blocked: true };
    return { url: u.toString() };
  } catch { return null; }
}
function googleSearchUrl(q, state) {
  const u = new URL('https://www.google.com/search');
  u.searchParams.set('q', q); u.searchParams.set('safe', 'active');
  if (!state || !state.switches || state.switches.hideAiOverviews !== false) u.searchParams.set('udm', '14');
  return u.toString();
}
async function addressSuggestions(text, state, tab) {
  const q = text.trim(), ql = q.toLowerCase();
  const out = [], seen = new Set();
  const opens = (url) => { try { const e = explainUrl(state, url, EXT_BASE); return !e || e.verdict !== 'blocked'; } catch { return true; } };
  const add = (it) => { const k = it.tabId ? 'tab' + it.tabId : it.url; if (!k || seen.has(k)) return; seen.add(k); out.push(it); };
  if (!q) return { items: [] };
  const addr = webAddress(q);
  if (addr && addr.blocked) add({ kind: 'blocked', title: q, sub: 'Browser and system addresses can’t be opened in cwOS', url: 'blocked:' + q, blocked: true });
  else if (addr) add({ kind: 'go', title: addr.url.replace(/^https?:\/\//, '').replace(/\/$/, ''), sub: opens(addr.url) ? 'Go to this site' : 'Blocked for you', url: addr.url, blocked: !opens(addr.url) });
  add({ kind: 'search', title: q, sub: 'Search Google', url: googleSearchUrl(q, state) });
  if (q.length < 2) return { items: out };
  const match = (t) => (t.title || '').toLowerCase().includes(ql) || (t.url || '').toLowerCase().includes(ql);
  const tabs = await chrome.tabs.query({ windowId: tab.windowId }).catch(() => []);
  for (const t of tabs.filter((t) => t.id !== tab.id && /^https?:/.test(t.url || '') && match(t)).slice(0, 3)) add({ kind: 'tab', title: t.title || t.url, sub: 'Switch to this tab', url: t.url, tabId: t.id });
  const marks = await chrome.bookmarks.search(q).catch(() => []);
  for (const b of marks.filter((b) => b.url && /^https?:/.test(b.url)).slice(0, 3)) add({ kind: 'bookmark', title: b.title || b.url, sub: b.url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60), url: b.url, blocked: !opens(b.url) });
  if (state.switches.showHistory !== false) {
    const hist = await chrome.history.search({ text: q, maxResults: 8, startTime: 0 }).catch(() => []);
    for (const h of hist.filter((h) => /^https?:/.test(h.url || '') && !/google\.[a-z.]+\/search/.test(h.url)).slice(0, 4)) add({ kind: 'history', title: h.title || h.url, sub: h.url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60), url: h.url, blocked: !opens(h.url) });
  }
  return { items: out.slice(0, 8) };
}

async function dockMessage(msg, sender) {
  const tab = sender && sender.tab;
  if (!tab) return { error: 'no tab' };
  const state = await currentState();
  const sameWindow = async (id) => {
    try { return (await chrome.tabs.get(id)).windowId === tab.windowId; } catch { return false; }
  };
  switch (msg.type) {
    case 'dockInfo': {
      dockSeen.add(tab.id);
      clearTimeout(barTimers.get(tab.id));
      setBarless(tab, false);
      const tabs = await chrome.tabs.query({ windowId: tab.windowId });
      const { prefs = {} } = await rosSecure.get('prefs');
      let zoom = 1;
      try { zoom = await chrome.tabs.getZoom(tab.id); } catch {}
      const media = await mediaInfo(tabs, tab.windowId);
      let bookmarked = false;
      try { bookmarked = /^https?:/.test(tab.url || '') && (await chrome.bookmarks.search({ url: tab.url })).length > 0; } catch {}
      let os = '';
      try { os = (await chrome.runtime.getPlatformInfo()).os; } catch {}
      return {
        media, bookmarked, os,
        canShortcut: state.switches.studentShortcuts !== false,
        quickSettings: state.switches.quickSettings !== false,
        // The bar replaces Chrome's toolbar in kiosk mode; otherwise it's the student's choice.
        show: !state.paused && state.switches.takeover && (state.switches.kioskFullscreen || prefs.dockMode === 'always'),
        position: prefs.dockPosition === 'top' ? 'top' : 'bottom',
        style: ['mounted', 'island'].includes(prefs.dockStyle) ? prefs.dockStyle : 'floating',
        theme: await pageTheme(prefs),
        autoHide: prefs.dockAutoHide !== false,
        hideDelay: Number(prefs.dockHideDelay) || 3,
        showZoom: prefs.dockZoom !== false,
        showMedia: prefs.dockMedia !== false,
        zoom,
        orgName: state.orgName,
        tabs: tabs.map((t) => ({ id: t.id, title: t.title || '', url: t.url || '', active: t.id === tab.id, audible: !!t.audible, muted: !!(t.mutedInfo && t.mutedInfo.muted) }))
      };
    }
    case 'dockHome': {
      const page = ['bluetooth', 'history', 'downloads', 'bookmarks', 'shortcuts', 'tabs'].includes(msg.hash) ? msg.hash : 'home';
      await chrome.tabs.update(tab.id, { url: HOME + '#' + page });
      return { ok: true };
    }
    case 'dockClosed':
      return { closed: (await closedTabs()).slice(0, 8) };
    case 'dockReopen': {
      // Reopen a recently closed tab: the newest, or the one picked from the list.
      const list = await closedTabs();
      const i = Number.isInteger(msg.index) ? msg.index : 0;
      const item = list[i];
      if (!item) return { ok: false };
      list.splice(i, 1);
      await chrome.storage.session.set({ closedTabs: list });
      await chrome.tabs.create({ url: item.url, windowId: tab.windowId, active: true });
      return { ok: true };
    }
    case 'dockNewTab':
      await openNewTab(tab.windowId);
      return { ok: true };
    case 'dockSwitch':
      if (await sameWindow(msg.tabId)) await chrome.tabs.update(msg.tabId, { active: true });
      return { ok: true };
    case 'dockClose':
      if (await sameWindow(msg.tabId)) await chrome.tabs.remove(msg.tabId);
      return { ok: true };
    case 'dockMute': {
      if (!(await sameWindow(msg.tabId))) return { ok: false };
      await chrome.tabs.update(msg.tabId, { muted: !!msg.muted });
      return { ok: true };
    }
    case 'dockMedia': {
      // Play/pause the sound in a tab (the page's own button, or its media elements).
      if (!(await sameWindow(msg.tabId))) return { ok: false };
      const t = await chrome.tabs.get(msg.tabId);
      const r = await askTab(msg.tabId, { type: 'rosMedia', action: 'toggle', audible: !!t.audible }, 1200);
      if (!r || r.ok === false) {
        // The page can't be played or paused from outside (a PDF, another extension's page): mute instead.
        const muted = !(t.mutedInfo && t.mutedInfo.muted);
        await chrome.tabs.update(msg.tabId, { muted });
        return { ok: true, playing: null, muted };
      }
      await setLastMedia(t.windowId, msg.tabId);
      return { ok: true, playing: r.playing };
    }
    case 'dockBookmark': {
      // Star on the bar: bookmark the page, or remove the bookmark.
      if (!/^https?:/.test(tab.url || '')) return { ok: false };
      const found = await chrome.bookmarks.search({ url: tab.url });
      if (found.length) { for (const b of found) await chrome.bookmarks.remove(b.id); return { ok: true, bookmarked: false }; }
      await chrome.bookmarks.create({ title: (tab.title || tab.url).slice(0, 200), url: tab.url });
      return { ok: true, bookmarked: true };
    }
    case 'dockDuplicate':
      if (/^https?:/.test(tab.url || '')) await chrome.tabs.duplicate(tab.id);
      return { ok: true };
    case 'dockCloseTab':
      await chrome.tabs.remove(tab.id);
      return { ok: true };
    case 'dockShortcut': {
      // Add this page to the student's cwOS shortcuts (approved sites only).
      if (state.switches.studentShortcuts === false) return { ok: false, why: 'Your school turned off adding shortcuts.' };
      if (!/^https?:/.test(tab.url || '') || !isAllowed(state, tab.url)) return { ok: false, why: 'Only approved sites can be shortcuts.' };
      const { shortcuts = [] } = await rosSecure.get('shortcuts');
      if (shortcuts.some((x) => x.url === tab.url)) return { ok: true, already: true };
      if (shortcuts.length >= 18) return { ok: false, why: 'You already have 18 shortcuts.' };
      let label = (tab.title || '').split(/ [-|–·] /)[0].trim().slice(0, 40);
      if (!label) { try { label = new URL(tab.url).hostname.replace(/^www\./, ''); } catch {} }
      shortcuts.push({ label, url: tab.url });
      await rosSecure.set({ shortcuts });
      return { ok: true };
    }
    case 'dockPageInfo':
      return explainUrl(state, tab.url || '', EXT_BASE) || { title: 'Browser page', detail: '' };
    case 'dockSuggest': return addressSuggestions(String(msg.text || '').slice(0, 300), state, tab);
    case 'dockGo': {
      // From the bar's address box: a web address, an open tab, or a Google search. Only
      // http(s) addresses are ever opened (never javascript:, chrome:, file: and the like).
      if (Number.isInteger(msg.tabId)) {
        try { const t = await chrome.tabs.get(msg.tabId); if (t.windowId === tab.windowId) { await chrome.tabs.update(t.id, { active: true }); return { ok: true }; } } catch {}
      }
      const text = String(msg.text || '').trim().slice(0, 2000);
      if (!text) return { error: 'empty' };
      const addr = webAddress(text);
      if (addr && addr.blocked) return { error: 'blocked', why: 'Browser and system addresses can’t be opened in cwOS.' };
      const url = addr ? addr.url : googleSearchUrl(text, state);
      await chrome.tabs.update(tab.id, { url });
      return { ok: true, url };
    }
    case 'dockZoom': {
      let z = 1;
      try { z = await chrome.tabs.getZoom(tab.id); } catch {}
      const steps = [0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];
      let i = steps.findIndex((v) => Math.abs(v - z) < 0.02);
      if (i < 0) i = 5;
      const next = msg.dir === 0 ? 1 : steps[Math.max(0, Math.min(steps.length - 1, i + msg.dir))];
      await chrome.tabs.setZoom(tab.id, next);
      return { zoom: next };
    }
    default:
      return { error: 'unknown' };
  }
}

async function sendRequest({ url, reason, ...extra }) {
  const cfg = await getManaged();
  if (typeof cfg.remoteConfigUrl !== 'string' || !/^https:\/\//.test(cfg.remoteConfigUrl)) {
    return { ok: false, error: 'no-backend' };
  }
  const email = await getEmail();
  try {
    const res = await fetch(cfg.remoteConfigUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'request',
        email,
        url: String(url || '').slice(0, 2000),
        reason: String(reason || '').slice(0, 500),
        name: String(extra.name || '').slice(0, 120),
        class: String(extra.cls || '').slice(0, 120),
        when: String(extra.when || '').slice(0, 60),
        ref: String(extra.ref || '').slice(0, 40)
      }),
      credentials: 'omit'
    });
    const data = await res.json().catch(() => ({}));
    return res.ok && data.ok !== false ? { ok: true } : { ok: false, error: data.error || 'failed' };
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

/* ---------- School branding ----------
 * A school logo shown beside the cwOS logo, and school colours. Google Admin policy
 * (schoolLogoUrl, brandPrimary, brandSecondary, brandBackground, lockColors) wins over
 * what an admin sets on a device.
 */
const hexColor = (v) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v.trim()) ? v.trim().toLowerCase() : '');
// Whether a logo is mostly light (white lettering): those need a dark backdrop to show.
const toneCache = new Map();
async function logoTone(logo) {
  if (!logo) return 'dark';
  const key = logo.length + ':' + logo.slice(-64);
  if (toneCache.has(key)) return toneCache.get(key);
  let tone = 'dark';
  try {
    const bmp = await createImageBitmap(await (await fetch(logo)).blob());
    const w = Math.min(160, bmp.width), h = Math.max(1, Math.round(bmp.height * (w / bmp.width)));
    const c = new OffscreenCanvas(w, h);
    const x = c.getContext('2d');
    x.drawImage(bmp, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data;
    // Count the parts that would disappear on a white backdrop, and on a dark one.
    const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    let opaque = 0, lostOnWhite = 0, lostOnDark = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 60) continue;
      opaque++;
      const L = 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]);
      if (1.05 / (L + 0.05) < 1.6) lostOnWhite++;
      if ((L + 0.05) / (0.0085 + 0.05) < 1.6) lostOnDark++;
    }
    tone = opaque && lostOnWhite > lostOnDark * 1.2 && lostOnWhite / opaque > 0.08 ? 'light' : 'dark';
  } catch {}
  toneCache.set(key, tone);
  return tone;
}
const PLATES = ['auto', 'white', 'dark', 'none'];

/* Logos often come with a wide white (or single-colour) border, which makes them tiny inside
 * the backdrop. cwOS crops to the logo itself: see-through edges, or edges the same colour as
 * the corners. Done once per logo and kept for the session. SVG links are left as they are.
 */
function logoBounds(d, w, h) {
  const at = (x, y) => (y * w + x) * 4;
  const corners = [at(0, 0), at(w - 1, 0), at(0, h - 1), at(w - 1, h - 1)].map((i) => [d[i], d[i + 1], d[i + 2], d[i + 3]]);
  const clear = corners.every((c) => c[3] < 16);
  const bg = corners[0];
  const same = corners.every((c) => Math.abs(c[0] - bg[0]) + Math.abs(c[1] - bg[1]) + Math.abs(c[2] - bg[2]) < 36 && c[3] > 200);
  const isEdge = (i) => clear ? d[i + 3] < 16 : same ? (Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) < 42 || d[i + 3] < 16) : d[i + 3] < 16;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (isEdge(at(x, y))) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 < 0) return null;
  // A little breathing room, so the logo doesn't touch the backdrop's edge.
  const pad = Math.round(Math.min(x1 - x0, y1 - y0) * 0.03);
  return { x: Math.max(0, x0 - pad), y: Math.max(0, y0 - pad), w: Math.min(w, x1 + pad + 1) - Math.max(0, x0 - pad), h: Math.min(h, y1 + pad + 1) - Math.max(0, y0 - pad) };
}
async function trimmedLogo(logo) {
  if (!logo) return '';
  const key = 'logoTrim:' + logo.length + ':' + logo.slice(-64);
  try { const got = (await chrome.storage.session.get(key))[key]; if (got) return got; } catch {}
  let out = logo;
  try {
    const blob = await (await fetch(logo)).blob();
    if (!/svg/.test(blob.type)) {
      const bmp = await createImageBitmap(blob);
      const scale = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
      const w = Math.max(1, Math.round(bmp.width * scale)), h = Math.max(1, Math.round(bmp.height * scale));
      const c = new OffscreenCanvas(w, h);
      const x = c.getContext('2d');
      x.drawImage(bmp, 0, 0, w, h);
      const b = logoBounds(x.getImageData(0, 0, w, h).data, w, h);
      if (b && (b.w < w * 0.97 || b.h < h * 0.97)) {
        const fit = Math.min(1, 480 / b.w, 160 / b.h);
        const o = new OffscreenCanvas(Math.max(1, Math.round(b.w * fit)), Math.max(1, Math.round(b.h * fit)));
        const ox = o.getContext('2d');
        ox.imageSmoothingQuality = 'high';
        ox.drawImage(c, b.x, b.y, b.w, b.h, 0, 0, o.width, o.height);
        const png = await o.convertToBlob({ type: 'image/png' });
        const bytes = new Uint8Array(await png.arrayBuffer());
        let bin = '';
        for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        out = 'data:image/png;base64,' + btoa(bin);
      }
    }
  } catch {}
  try { await chrome.storage.session.set({ [key]: out }); } catch {}
  return out;
}
/* The cwOS theme for things drawn inside websites (the cwOS bar, the results page): the same
 * colours as cwOS Home, plus the school logo for the split logo (cwOS | school). */
async function pageTheme(prefs) {
  const brand = await getBranding();
  const t = rosTheme.tokens(rosTheme.resolve(prefs || {}, brand));
  const state = memState || (await rosSecure.get('state')).state || {};
  return { ...t, school: { logo: brand.logo || '', plate: brand.plate || 'white', name: state.orgName || '' } };
}
async function getBranding() {
  const cfg = await getManaged();
  const { branding = {} } = await rosSecure.get('branding');
  const policyLogo = typeof cfg.schoolLogoUrl === 'string' && /^https:\/\/[^\s"'<>]+$/.test(cfg.schoolLogoUrl) ? cfg.schoolLogoUrl.slice(0, 2000) : '';
  const deviceLogo = typeof branding.logo === 'string' && /^data:image\/png;base64,[a-z0-9+/=]+$/i.test(branding.logo) ? branding.logo : '';
  const logo = await trimmedLogo(policyLogo || deviceLogo);
  const plateSetting = PLATES.includes(cfg.schoolLogoBackdrop) ? cfg.schoolLogoBackdrop : PLATES.includes(branding.plate) ? branding.plate : 'white';
  const tone = logo ? await logoTone(logo) : 'dark';
  const plate = plateSetting === 'auto' ? (tone === 'light' ? 'dark' : 'white') : plateSetting;
  return {
    logo,
    logoTone: tone,
    plate,
    plateSetting,
    primary: hexColor(cfg.brandPrimary) || hexColor(branding.primary),
    secondary: hexColor(cfg.brandSecondary) || hexColor(branding.secondary),
    background: hexColor(cfg.brandBackground) || hexColor(branding.background),
    lock: typeof cfg.lockColors === 'boolean' ? cfg.lockColors : !!branding.lock,
    name: typeof branding.name === 'string' ? branding.name : '',
    policy: {
      name: typeof cfg.orgName === 'string' && !!cfg.orgName.trim(),
      plate: PLATES.includes(cfg.schoolLogoBackdrop),
      logo: !!policyLogo, primary: !!hexColor(cfg.brandPrimary), secondary: !!hexColor(cfg.brandSecondary),
      background: !!hexColor(cfg.brandBackground), lock: typeof cfg.lockColors === 'boolean'
    }
  };
}

/* ---------- Site requests ----------
 * How students ask for a blocked site: cwOS's own form (saved to the school's Google Sheet
 * through the Apps Script backend), a Google Form opened with the details filled in, or off.
 */
const REQUEST_FIELDS = ['url', 'site', 'email', 'name', 'reason', 'class', 'when'];
async function getRequestSettings() {
  const cfg = await getManaged();
  const { requestSettings: local = {} } = await rosSecure.get('requestSettings');
  const hasSheet = typeof cfg.remoteConfigUrl === 'string' && /^https:\/\//.test(cfg.remoteConfigUrl);
  const formUrl = typeof cfg.requestFormUrl === 'string' && /^https:\/\/docs\.google\.com\/forms\//.test(cfg.requestFormUrl) ? cfg.requestFormUrl
    : typeof local.formUrl === 'string' && /^https:\/\/docs\.google\.com\/forms\//.test(local.formUrl) ? local.formUrl : '';
  const fields = {};
  const src = cfg.requestFormFields && typeof cfg.requestFormFields === 'object' ? cfg.requestFormFields : (local.fields || {});
  for (const [k, v] of Object.entries(src)) if (REQUEST_FIELDS.includes(k) && /^entry\.\d+$/.test(String(v))) fields[k] = String(v);
  let mode = ['sheet', 'form', 'off'].includes(cfg.requestMode) ? cfg.requestMode : ['sheet', 'form', 'off'].includes(local.mode) ? local.mode : (hasSheet ? 'sheet' : formUrl ? 'form' : 'off');
  if (mode === 'sheet' && !hasSheet) mode = formUrl ? 'form' : 'off';
  if (mode === 'form' && !formUrl) mode = hasSheet ? 'sheet' : 'off';
  return {
    mode, hasSheet, formUrl, fields,
    askClass: typeof cfg.requestAskClass === 'boolean' ? cfg.requestAskClass : local.askClass !== false,
    askWhen: typeof cfg.requestAskWhen === 'boolean' ? cfg.requestAskWhen : local.askWhen !== false,
    questions: Array.isArray(local.questions) && formUrl === local.formUrl ? local.questions : [],
    policy: { mode: ['sheet', 'form', 'off'].includes(cfg.requestMode), form: typeof cfg.requestFormUrl === 'string' }
  };
}

// Reads a Google Form's questions, so an admin can say which ones cwOS fills in.
// Works from the form link, or from Google's "Get pre-filled link" (entry.N=value).
const FIELD_WORDS = [
  ['email', /e-?mail/i], ['url', /\b(url|link|address|web ?site|site)\b/i], ['name', /\bname\b/i],
  ['reason', /reason|why|purpose|explain|need/i], ['class', /class|teacher|course|period|subject/i], ['when', /how long|when|until|date|duration/i]
];
const guessField = (text) => (FIELD_WORDS.find(([, re]) => re.test(text || '')) || [''])[0];
async function readGoogleForm(link) {
  let u;
  try { u = new URL(String(link || '').trim()); } catch { return { error: 'That isn’t a link.' }; }
  if (u.hostname === 'forms.gle') {
    try { const r = await fetch(u.href, { redirect: 'follow', credentials: 'include' }); u = new URL(r.url); } catch { return { error: 'Couldn’t open that short link. Paste the full docs.google.com link.' }; }
  }
  if (u.hostname !== 'docs.google.com' || !/^\/forms\/(u\/\d+\/)?d\/(e\/)?[\w-]+/.test(u.pathname)) return { error: 'Use a Google Forms link (docs.google.com/forms/…).' };
  const base = u.origin + u.pathname.replace(/\/(edit|viewform|formResponse|prefill)$/, '') + '/viewform';
  const questions = [];
  // A pre-filled link says which answer goes where.
  for (const [k, v] of u.searchParams) if (/^entry\.\d+$/.test(k)) questions.push({ entry: k, title: v, field: guessField(v) });
  if (!questions.length) {
    try {
      const html = await (await fetch(base, { credentials: 'include' })).text();
      const m = html.match(/FB_PUBLIC_LOAD_DATA_\s*=\s*([\s\S]*?);\s*<\/script>/);
      if (!m) return { error: /ServiceLogin|accounts\.google\.com/.test(html) ? 'The form needs a sign-in cwOS can’t use. Use “Get pre-filled link” in Google Forms and paste that.' : 'Couldn’t read the form’s questions. Use “Get pre-filled link” in Google Forms and paste that.' };
      const data = JSON.parse(m[1]);
      for (const item of (data[1] && data[1][1]) || []) {
        const [, title, , type, answers] = item;
        if (!Array.isArray(answers) || !answers[0]) continue;
        const entry = 'entry.' + answers[0][0];
        questions.push({ entry, title: String(title || '').slice(0, 120), field: [0, 1].includes(type) ? guessField(title) : '', choice: ![0, 1].includes(type) });
      }
    } catch { return { error: 'Couldn’t open the form. Check it’s shared with your school, or paste its pre-filled link.' }; }
  }
  if (!questions.length) return { error: 'No questions found in that form.' };
  return { formUrl: base, questions };
}
async function requestFormLink({ url, reason, cls, when }) {
  const rs = await getRequestSettings();
  if (!rs.formUrl) return { error: 'no-form' };
  const st = await currentState();
  let host = '';
  try { host = new URL(url).hostname.replace(/^www\./, ''); } catch {}
  const values = { url: String(url || '').slice(0, 1500), site: host, email: st.email || '', name: st.fullName || st.name || '', reason: String(reason || '').slice(0, 500), class: String(cls || '').slice(0, 120), when: String(when || '').slice(0, 60) };
  const out = new URL(rs.formUrl);
  out.searchParams.set('usp', 'pp_url');
  for (const [field, entry] of Object.entries(rs.fields)) if (values[field]) out.searchParams.set(entry, values[field]);
  return { link: out.href };
}

/* ---------- Toolbar icon in the school's colours ----------
 * The cwOS cube in Chrome's toolbar (and the extensions menu) is drawn with the same colours
 * as the cube inside cwOS: faces in the secondary colour, a dark hexagon so it shows on light
 * and dark toolbars.
 */
const CUBE = {
  base: [[32, 3.5], [56.7, 17.75], [56.7, 46.25], [32, 60.5], [7.3, 46.25], [7.3, 17.75]],
  ring: [[32, 6.6], [54, 19.3], [54, 44.7], [32, 57.4], [10, 44.7], [10, 19.3]],
  top: [[32, 14], [47.6, 23], [32, 32], [16.4, 23]],
  inner: [[32, 19.5], [38.1, 23], [32, 26.5], [25.9, 23]],
  left: [[16.4, 23], [32, 32], [32, 50], [16.4, 41]],
  right: [[32, 32], [47.6, 23], [47.6, 41], [32, 50]],
  cut: [[40.6, 36.8], [47.6, 32.8], [47.6, 41], [40.6, 45]]
};
function drawCube(size, c) {
  const cv = new OffscreenCanvas(size, size);
  const x = cv.getContext('2d');
  x.scale(size / 64, size / 64);
  const poly = (pts, fill, stroke, w) => {
    x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath();
    if (fill) { x.fillStyle = fill; x.fill(); }
    if (stroke) { x.strokeStyle = stroke; x.lineWidth = w; x.lineJoin = 'round'; x.stroke(); }
  };
  poly(CUBE.base, c.base, c.base, 3);
  if (size >= 32) poly(CUBE.ring, null, c.ring, 1.2);
  poly(CUBE.top, c.top); poly(CUBE.inner, c.face); poly(CUBE.left, c.face); poly(CUBE.right, c.side); poly(CUBE.cut, c.base);
  return x.getImageData(0, 0, size, size);
}
let iconKey = '';
async function updateActionIcon() {
  try {
    const { prefs = {} } = await rosSecure.get('prefs');
    const t = rosTheme.resolve(prefs, await getBranding());
    const pal = rosTheme.palette(t.accent, '#1d1f22');
    const c = rosTheme.logoColors(rosTheme.isHex(t.secondary) ? t.secondary : pal.accent, '#16181b', pal.accent);
    const key = JSON.stringify(c);
    if (key === iconKey) return;
    iconKey = key;
    await chrome.action.setIcon({ imageData: { 16: drawCube(16, c), 32: drawCube(32, c), 48: drawCube(48, c) } });
  } catch {}
}
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && (changes.prefs || changes.branding)) updateActionIcon();
});
updateActionIcon();

/* ---------- Lifecycle ---------- */

// Anything saved in plain text by an older cwOS version is re-saved encrypted.
const SECURE_KEYS = ['state', 'updatedAt', 'remoteError', 'blockLog', 'auditLog', 'shortcuts', 'prefs', 'profile',
  'lastRemote', 'adminOverrides', 'adminFileTypes', 'adminFails', 'adminLockedUntil', 'adminLog', 'adminCodeHash', 'adminSessionMin', 'branding', 'requestSettings'];
async function encryptOldData() {
  const raw = await chrome.storage.local.get(SECURE_KEYS);
  const plain = {};
  for (const [k, v] of Object.entries(raw)) if (!(typeof v === 'string' && v.startsWith('enc1:'))) plain[k] = v;
  if (Object.keys(plain).length) await rosSecure.set(plain);
}

chrome.runtime.onInstalled.addListener(async () => {
  await encryptOldData().catch(() => {});
  await refresh();
  fetchProfile(true).then((p) => (p ? refresh() : fetchGoogleAccount(true)));
  await releaseFullscreen();
  ensureHomeTab();
});
chrome.runtime.onStartup.addListener(async () => {
  await chrome.storage.session.set({ pausedUntil: 0, adminUntil: 0, mainWindowId: 0 });
  await refresh();
  fetchProfile(false).then((p) => (p ? refresh() : fetchGoogleAccount(false)));
  ensureHomeTab();
});
/* ---------- Quick settings ----------
 * One panel (header status button and the cwOS bar) with cwOS's own Wi-Fi, Bluetooth and
 * Battery modals. Chrome only lets kiosk apps switch Wi-Fi or Bluetooth, so those modals show
 * the connection and devices cwOS can reach; ChromeOS's Settings app is never opened.
 * Battery saver changes what cwOS and the browser do: unused tabs sleep, YouTube plays at
 * 480p, silent background videos pause, Stay awake turns off, and cwOS checks less often.
 */
const QS_DEFAULT = { dnd: false, saver: false, saverAuto: true, saverByAuto: false, saverSleepMin: 5, saverVideo: true, saverPauseBg: true, keepAwake: false, nightLight: false, nightWarmth: 0.5, muteAll: false };
const ALARM_SAVER = 'ros-saver';
async function qsRead() { const { qs } = await chrome.storage.local.get('qs'); return { ...QS_DEFAULT, ...(qs || {}) }; }
async function qsWrite(patch) {
  const qs = { ...(await qsRead()), ...patch };
  await chrome.storage.local.set({ qs });
  await qsApply(qs);
  return qs;
}
async function qsApply(qs) {
  try { qs.keepAwake && !qs.saver ? chrome.power.requestKeepAwake('display') : chrome.power.releaseKeepAwake(); } catch {}
  if (qs.saver) chrome.alarms.create(ALARM_SAVER, { periodInMinutes: 1 }); else chrome.alarms.clear(ALARM_SAVER);
  capYouTube(qs.saver && qs.saverVideo !== false);
}
/* YouTube at 480p while battery saver is on (video decoding is the biggest drain on a
 * Chromebook). Runs in YouTube's own page so it can use the player. */
async function capYouTube(on, onlyTab) {
  const tabs = onlyTab ? [onlyTab] : await chrome.tabs.query({ url: ['https://www.youtube.com/*', 'https://m.youtube.com/*'] }).catch(() => []);
  for (const t of tabs) {
    chrome.scripting.executeScript({ target: { tabId: t.id }, world: 'MAIN', args: [on], func: (cap) => {
      window.__rosCapOn = cap;
      const apply = () => {
        const p = document.getElementById('movie_player');
        if (!p || !p.setPlaybackQualityRange) return;
        try { window.__rosCapOn ? p.setPlaybackQualityRange('large', 'large') : p.setPlaybackQualityRange('auto', 'auto'); } catch {}
      };
      apply();
      if (!window.__rosCapHooked) {
        window.__rosCapHooked = true;
        document.addEventListener('yt-navigate-finish', () => setTimeout(() => window.__rosCapOn && apply(), 900));
        setInterval(() => window.__rosCapOn && apply(), 20000);
      }
    } }).catch(() => {});
  }
}
chrome.tabs.onUpdated.addListener(async (tabId, info, tab) => {
  if (info.status !== 'complete' || !/^https:\/\/(www|m)\.youtube\.com\//.test(tab.url || '')) return;
  const qs = await qsRead();
  if (qs.saver && qs.saverVideo !== false) capYouTube(true, tab);
});
// Battery saver: tabs nobody has looked at for 10 minutes are put to sleep (they reload
// when opened). Tabs playing sound, the active tab, and cwOS's own pages are left alone.
async function saverSweep(now = false) {
  const qs = await qsRead(); if (!qs.saver && !now) return 0;
  const tabs = await chrome.tabs.query({ active: false, audible: false, discarded: false, autoDiscardable: true, pinned: false }).catch(() => []);
  const cutoff = now ? Infinity : Date.now() - Math.max(1, Number(qs.saverSleepMin) || 5) * 60000;
  let n = 0;
  for (const t of tabs) if ((t.lastAccessed || Date.now()) < cutoff && /^https?:/.test(t.url || '')) { n++; chrome.tabs.discard(t.id).catch(() => {}); }
  return n;
}
async function saverInfo() {
  const all = await chrome.tabs.query({}).catch(() => []);
  return {
    asleep: all.filter((t) => t.discarded).length,
    youtube: all.filter((t) => /^https:\/\/(www|m)\.youtube\.com\//.test(t.url || '')).length,
    tabs: all.filter((t) => /^https?:/.test(t.url || '')).length
  };
}
// Mute all: tabs that start playing are muted too while it's on.
chrome.tabs.onUpdated.addListener(async (tabId, info) => {
  if (info.audible !== true) return;
  const qs = await qsRead();
  if (qs.muteAll) chrome.tabs.update(tabId, { muted: true }).catch(() => {});
});
/* Connection check for quick settings: online, how fast Google answers, and whether the
 * Wi-Fi wants a sign-in page first (hotel, café or home-router portals). Google's
 * connectivity check answers 204; a portal answers with its own page or a redirect.
 */
// Download speed: a few megabytes from Cloudflare's speed-test server.
async function speedTest() {
  for (const [u, bytes] of [['https://speed.cloudflare.com/__down?bytes=6000000', 6000000]]) {
    try {
      const t = performance.now();
      const r = await fetch(u + (u.includes('?') ? '&' : '?') + 'ros=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) continue;
      const buf = await r.arrayBuffer();
      const sec = (performance.now() - t) / 1000;
      const size = buf.byteLength || bytes;
      if (size < 50000) continue;
      return { mbps: Math.round((size * 8) / sec / 1e5) / 10, mb: Math.round(size / 1e5) / 10, sec: Math.round(sec * 10) / 10 };
    } catch {}
  }
  return { error: 'Couldn’t run the speed test on this network.' };
}
async function netCheck() {
  const out = { online: false, portal: false, ms: null };
  const t = performance.now();
  try {
    const r = await fetch('http://connectivitycheck.gstatic.com/generate_204?ros=' + Date.now(), { cache: 'no-store', redirect: 'manual' });
    out.ms = Math.round(performance.now() - t);
    if (r.status === 204) out.online = true;
    else out.portal = true;
  } catch {
    try { const r2 = await fetch('https://www.google.com/generate_204?ros=' + Date.now(), { cache: 'no-store' }); out.online = r2.status === 204; out.ms = Math.round(performance.now() - t); } catch {}
  }
  return out;
}

async function qsMessage(msg, sender) {
  const state = await currentState();
  if (state.switches.quickSettings === false && msg.type !== 'qsBattery') return { error: 'off', why: 'Your school turned off quick settings.' };
  let os = ''; try { os = (await chrome.runtime.getPlatformInfo()).os; } catch {}
  const info = async () => ({
    ...(await qsRead()), os,
    screenshots: state.switches.allowScreenshots !== false,
    muted: (await chrome.tabs.query({ audible: true }).catch(() => [])).filter((t) => !(t.mutedInfo && t.mutedInfo.muted)).length
  });
  switch (msg.type) {
    case 'qsGet': return info();
    case 'qsSet': {
      const ok = ['saver', 'saverAuto', 'keepAwake', 'nightLight', 'muteAll', 'dnd', 'saverVideo', 'saverPauseBg'];
      if (!ok.includes(msg.key)) return { error: 'bad key' };
      const patch = { [msg.key]: !!msg.value };
      if (msg.key === 'saver') patch.saverByAuto = false;
      await qsWrite(patch);
      if (msg.key === 'muteAll') {
        const tabs = await chrome.tabs.query({}).catch(() => []);
        for (const t of tabs) if (/^https?:/.test(t.url || '') && (msg.value ? t.audible : t.mutedInfo && t.mutedInfo.muted && t.mutedInfo.reason === 'extension')) chrome.tabs.update(t.id, { muted: !!msg.value }).catch(() => {});
      }
      if (msg.key === 'saver' && msg.value) saverSweep();
      return info();
    }
    case 'qsSleepMin': { await qsWrite({ saverSleepMin: [2, 5, 10, 15, 30].includes(Number(msg.value)) ? Number(msg.value) : 5 }); return info(); }
    case 'qsSaverInfo': return saverInfo();
    case 'qsSleepNow': return { slept: await saverSweep(true), ...(await saverInfo()) };
    case 'qsNetDetails': {
      // IP and MAC address: only on school-managed ChromeOS, where Google Admin installed cwOS.
      try { if (chrome.enterprise && chrome.enterprise.networkingAttributes) return await chrome.enterprise.networkingAttributes.getNetworkDetails(); } catch {}
      return null;
    }
    case 'qsSpeed': return speedTest();
    case 'qsWarmth': { await qsWrite({ nightWarmth: Math.min(1, Math.max(0.1, Number(msg.value) || 0.5)) }); return info(); }
    case 'qsBattery': {
      // Pages report the battery (service workers can't read it) so saver can turn itself
      // on at 20% and back off once the device is charging, and so low-battery warnings
      // are shown once per level (20%, 10%, 5%) rather than on every page.
      const qs = await qsRead(), level = Number(msg.level), charging = !!msg.charging;
      if (!(level >= 0 && level <= 1)) return { ok: true };
      let note = '';
      if (qs.saverAuto && !charging && level <= 0.2 && !qs.saver) { await qsWrite({ saver: true, saverByAuto: true }); note = 'Battery saver turned on. Turn it off in quick settings (Alt+Q).'; }
      else if (qs.saver && qs.saverByAuto && (charging || level > 0.25)) { await qsWrite({ saver: false, saverByAuto: false }); note = 'Battery saver turned off'; }
      const { battAlert = 101 } = await chrome.storage.session.get('battAlert');
      if (charging) { if (battAlert !== 101) await chrome.storage.session.set({ battAlert: 101 }); return { ok: true, alert: note || undefined }; }
      const pct = Math.round(level * 100);
      const step = [5, 10, 20].find((t) => pct <= t);
      if (!step || step >= battAlert) return { ok: true, alert: note || undefined };
      await chrome.storage.session.set({ battAlert: step });
      if (qs.dnd && step > 5) return { ok: true, alert: note || undefined };
      const warn = step === 5 ? `Battery at ${pct}%. Plug in now.` : `Battery at ${pct}%. Plug in soon.`;
      return { ok: true, alert: note ? `${warn} ${note}` : warn };
    }
    case 'qsShot': {
      if (state.switches.allowScreenshots === false) return { error: 'off', why: 'Your school turned off screenshots.' };
      try {
        const data = await chrome.tabs.captureVisibleTab(sender.tab.windowId, { format: 'png' });
        const d = new Date(), pad = (n) => String(n).padStart(2, '0');
        const name = `Screenshot ${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}.${pad(d.getMinutes())}.${pad(d.getSeconds())}.png`;
        await chrome.downloads.download({ url: data, filename: `cwOS Screenshots/${name}`, saveAs: false, conflictAction: 'uniquify' });
        return { ok: true, folder: 'cwOS Screenshots' };
      } catch (e) { return { error: 'failed', why: 'This page can’t be captured.' }; }
    }
    case 'qsNet': return netCheck();
  }
  return { error: 'unknown' };
}
qsRead().then(qsApply);

/* ---------- Updates ----------
 * cwOS updates from GitHub (TheFarawayDev/referendum-os). Each release carries a signed .crx
 * and updates.xml; manifest.json's update_url points at the newest updates.xml, so Chrome
 * downloads new versions by itself when cwOS is installed from that URL (Google Admin).
 * cwOS asks Chrome to check every 6 hours, and once a new version is downloaded it restarts
 * itself while the device is idle or locked (switch: autoUpdateRestart), so a class is never
 * interrupted. Copies loaded with "Load unpacked" can't update themselves; cwOS tells the
 * admin there's a newer version and links the download.
 */
const UPDATE_REPO = 'TheFarawayDev/referendum-os';
const ALARM_UPDATE = 'ros-update';
const cmpVersion = (a, b) => {
  const x = String(a).replace(/^v/, '').split('.').map(Number), y = String(b).replace(/^v/, '').split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; }
  return 0;
};
async function updRead() { const { rosUpdate } = await chrome.storage.local.get('rosUpdate'); return rosUpdate || {}; }
async function updWrite(patch) { const u = { ...(await updRead()), ...patch }; await chrome.storage.local.set({ rosUpdate: u }); return u; }
/* For IT: what to fix before rollout, and a device report for help-desk tickets (no student data). */
async function itStatus() {
  const [cfg, state, rules, code, upd, type, plat, { adminOverrides = {}, updatedAt, remoteError } ] = await Promise.all([
    getManaged(), currentState(), chrome.declarativeNetRequest.getDynamicRules(), expectedHash(), updRead(), installType(),
    chrome.runtime.getPlatformInfo().catch(() => ({})), rosSecure.get(['adminOverrides', 'updatedAt', 'remoteError'])
  ]);
  let incognitoAllowed = false;
  try { incognitoAllowed = await chrome.extension.isAllowedIncognitoAccess(); } catch {}
  const managedKeys = Object.keys(cfg);
  const checks = deploymentChecks({
    version: VERSION, installType: type, managedKeys, adminCodeSource: code.source, remoteError, hasBackend: state.hasBackend,
    ruleCount: rules.length, update: upd, incognitoAllowed, overrides: adminOverrides, paused: state.paused,
    license: state.license, teacherCodes: state.teacherCodes
  });
  const chrome_ = (navigator.userAgent.match(/Chrome\/([\d.]+)/) || [])[1] || '?';
  const when = (t) => t ? new Date(t).toISOString().replace('T', ' ').slice(0, 16) + ' UTC' : 'never';
  const report = [
    `Classward ${VERSION} — device report`,
    `Created: ${when(Date.now())}`,
    `Extension ID: ${chrome.runtime.id} (${type})`,
    `Platform: ${plat.os || '?'} ${plat.arch || ''} · Chrome ${chrome_}`,
    `Policy: ${managedKeys.length} keys from Google Admin${managedKeys.length ? ' (' + managedKeys.slice(0, 40).join(', ') + ')' : ''}`,
    `Admin code: ${code.source}`,
    `Mode: ${state.mode}${state.paused ? ', PAUSED' : ''} · adaptive level ${state.adaptive ? state.adaptive.level : 0}`,
    `Rules installed: ${rules.length} · lists updated ${when(updatedAt)}${remoteError ? ' · error: ' + remoteError : ''}`,
    `Sheet backend: ${state.hasBackend ? 'yes' : 'no'}`,
    `Plan: ${state.license ? `${state.license.name} (${state.license.status})${state.license.org ? ' · ' + state.license.org : ''}${state.license.ends ? ' · until ' + state.license.ends : ''}` : 'Community'}${state.teacherCodes ? ' · teacher codes on' : ''}`,
    `Updates: latest ${upd.latest || '?'}, checked ${when(upd.checkedAt)}${upd.pending ? ', pending ' + upd.pending : ''}${upd.error ? ', error: ' + upd.error : ''}`,
    `Switches changed on this device: ${Object.entries(adminOverrides).map(([k, v]) => `${k}=${v ? 'on' : 'off'}`).join(', ') || 'none'}`,
    `Incognito access: ${incognitoAllowed ? 'yes' : 'no'}`,
    '',
    'Checks:',
    ...checks.map((c) => `  [${c.level}] ${c.title}${c.detail ? ' — ' + c.detail : ''}`),
    '',
    'No student names, emails or browsing history are included in this report.'
  ].join('\n');
  return { checks, report, version: VERSION, extensionId: chrome.runtime.id, installType: type, license: state.license, teacherCodes: state.teacherCodes };
}
async function installType() { try { return (await chrome.management.getSelf()).installType; } catch { return 'unknown'; } }
async function checkForUpdates() {
  const type = await installType();
  const patch = { checkedAt: Date.now(), installType: type, error: '' };
  // The newest release's updates.xml (the same file Chrome reads). It's a plain download,
  // so a whole school behind one address doesn't run into GitHub's API limits.
  try {
    const r = await fetch(`https://github.com/${UPDATE_REPO}/releases/latest/download/updates.xml`, { cache: 'no-store' });
    const m = r.ok && (await r.text()).match(/<updatecheck[^>]*\bversion=['"]([\d.]+)['"]/);
    if (m) Object.assign(patch, { latest: m[1], notesUrl: `https://github.com/${UPDATE_REPO}/releases/tag/v${m[1]}`, zipUrl: `https://github.com/${UPDATE_REPO}/releases/download/v${m[1]}/referendum-os.zip` });
    else patch.error = r.status === 404 ? 'No releases yet' : 'Couldn’t read the latest release';
  } catch { patch.error = 'Couldn’t reach GitHub'; }
  if (type !== 'development') {
    try {
      const res = await chrome.runtime.requestUpdateCheck();
      const status = res && (res.status || res);
      patch.chromeStatus = status;
      if (status === 'update_available' && res.version) patch.pending = res.version;
    } catch { /* throttled or not installed from an update URL */ }
  }
  const u = await updWrite(patch);
  maybeApplyUpdate();
  return u;
}
async function maybeApplyUpdate(force) {
  const u = await updRead();
  if (!u.pending || cmpVersion(u.pending, VERSION) <= 0) return false;
  const state = await currentState().catch(() => null);
  if (!force && state && state.switches.autoUpdateRestart === false) return false;
  const idle = force ? 'idle' : await chrome.idle.queryState(300).catch(() => 'active');
  if (idle === 'active') return false;
  await updWrite({ appliedFrom: VERSION, appliedAt: Date.now() });
  chrome.runtime.reload();
  return true;
}
chrome.runtime.onUpdateAvailable.addListener((d) => { updWrite({ pending: d.version }).then(() => maybeApplyUpdate()); });
try { chrome.idle.setDetectionInterval(300); } catch {}
chrome.idle.onStateChanged.addListener((st) => { if (st !== 'active') maybeApplyUpdate(); });
chrome.alarms.get(ALARM_UPDATE).then((a) => { if (!a) chrome.alarms.create(ALARM_UPDATE, { delayInMinutes: 2, periodInMinutes: 360 }); });
// After an update, forget the pending version.
updRead().then((u) => { if (u.pending && cmpVersion(u.pending, VERSION) <= 0) updWrite({ pending: '', updatedTo: VERSION }); });
async function updateMessage(msg) {
  if (msg.type === 'updStatus') return { ...(await updRead()), version: VERSION, installType: await installType() };
  if (msg.type === 'updCheck') {
    const u = await updRead();
    if (u.checkedAt && Date.now() - u.checkedAt < 30000) return { ...u, version: VERSION, installType: await installType() };
    return { ...(await checkForUpdates()), version: VERSION };
  }
  if (msg.type === 'updApply') return { ok: await maybeApplyUpdate(true) };
  return { error: 'unknown' };
}

chrome.alarms.onAlarm.addListener((a) => {
  if (a.name === ALARM_REFRESH) refresh();
  if (a.name === ALARM_ADAPTIVE) adaptiveTick();
  if (a.name === ALARM_PAUSE_END) refresh().then(ensureHomeTab);
  if (a.name === ALARM_SAVER) saverSweep();
  if (a.name === ALARM_UPDATE) checkForUpdates();
});
chrome.storage.onChanged.addListener((_changes, area) => {
  if (area === 'managed') refresh();
});


/* ---------- Recently closed tabs ----------
 * Chrome's own list needs the "sessions" permission, which would ask every installed copy for
 * new access. cwOS keeps its own short list instead: the last 15 web pages closed this session.
 */
const tabMeta = new Map();
const remember = (t) => { if (t && t.id != null && /^https?:/.test(t.url || '')) tabMeta.set(t.id, { url: t.url, title: t.title || '' }); };
chrome.tabs.query({}).then((ts) => ts.forEach(remember)).catch(() => {});
chrome.tabs.onCreated.addListener(remember);
chrome.tabs.onUpdated.addListener((id, change, t) => { if (change.url || change.title || change.status === 'complete') remember(t); });
chrome.tabs.onRemoved.addListener(async (id) => {
  const m = tabMeta.get(id);
  tabMeta.delete(id);
  if (!m) return;
  const list = (await closedTabs()).filter((x) => x.url !== m.url);
  list.unshift({ url: m.url.slice(0, 2000), title: m.title.slice(0, 200), at: Date.now() });
  await chrome.storage.session.set({ closedTabs: list.slice(0, 15) });
});
async function closedTabs() {
  const { closedTabs: list = [] } = await chrome.storage.session.get('closedTabs');
  return Array.isArray(list) ? list : [];
}
