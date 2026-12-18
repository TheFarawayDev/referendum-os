// cwOS mini window: opens from cwOS's button in Chrome's toolbar. Shows whether cwOS is on,
// whether the current page is allowed, checks any site, and jumps into cwOS. Admins can
// unlock, pause, resume and lock from here. By TheFarawayDev.
(() => {
  const $ = (id) => document.getElementById(id);
  const send = (msg) => chrome.runtime.sendMessage(msg).catch(() => null);
  const HOME = chrome.runtime.getURL('home.html');
  const timeOf = (ts) => new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  let data = null;
  let activeTab = null;

  // Open (or switch to) the cwOS tab in this window, at the given page.
  async function openView(view) {
    const url = `${HOME}?noboot=1#${view}`;
    try {
      const win = activeTab ? activeTab.windowId : (await chrome.windows.getLastFocused()).id;
      const [rosTab] = await chrome.tabs.query({ windowId: win, url: HOME + '*' });
      if (rosTab) await chrome.tabs.update(rosTab.id, { url, active: true });
      else await chrome.tabs.create({ windowId: win, url });
    } catch { chrome.tabs.create({ url }); }
    window.close();
  }
  document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => openView(b.dataset.view)));

  function verdictTag(el, res) {
    const blocked = res && res.verdict === 'blocked';
    el.className = 'tag ' + (blocked ? 'red' : 'baby');
    el.textContent = blocked ? 'Blocked' : 'Opens';
  }

  async function renderSite() {
    try { [activeTab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true }); } catch {}
    const url = activeTab && (activeTab.url || activeTab.pendingUrl) || '';
    let target = url, host = '';
    // On cwOS's blocked page, talk about the site that was blocked.
    const m = url.match(/blocked\.html#!([a-z]+)!(.*)$/);
    if (m) { try { target = decodeURIComponent(m[2]); } catch { target = m[2]; } }
    try { host = new URL(target).hostname.replace(/^www\./, ''); } catch {}
    if (url.startsWith(HOME) || (!m && url.startsWith(chrome.runtime.getURL('')))) {
      $('ppHost').textContent = 'cwOS';
      $('ppVerdict').className = 'tag baby'; $('ppVerdict').textContent = 'Home';
      $('ppWhy').textContent = 'You’re on cwOS home.';
      return;
    }
    if (!/^https?:/.test(target)) {
      $('ppHost').textContent = host || 'Browser page';
      $('ppVerdict').className = 'tag'; $('ppVerdict').textContent = '—';
      $('ppWhy').textContent = 'Not a website.';
      return;
    }
    $('ppHost').textContent = host;
    const fav = $('ppFav');
    fav.src = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=32`;
    fav.onload = () => { fav.hidden = false; };
    const res = await send({ type: 'explainUrl', url: target });
    if (res) { verdictTag($('ppVerdict'), res); $('ppWhy').textContent = res.title + (res.detail ? `. ${res.detail}` : ''); }
  }

  $('ppCheck').addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = $('ppCheckIn').value.trim();
    if (!q) return;
    const res = await send({ type: 'explainUrl', url: q });
    const out = $('ppCheckOut');
    out.hidden = false;
    if (!res) { out.textContent = 'That doesn’t look like a web address.'; out.className = 'pp-why'; return; }
    out.className = 'pp-why ' + (res.verdict === 'blocked' ? 'bad' : 'ok');
    out.textContent = `${res.verdict === 'blocked' ? 'Blocked' : 'Opens'}: ${res.title}${res.suggest ? `. Did you mean ${res.suggest}?` : ''}`;
  });

  function renderStatus() {
    const st = data.state;
    $('ppOrg').textContent = st.orgName || 'Classward';
    const pill = $('ppPill');
    pill.className = 'pill' + (st.paused ? ' paused' : st.mode === 'enforce' ? '' : ' audit');
    $('ppPillText').textContent = st.paused ? 'Paused' : st.mode === 'enforce' ? 'Protected' : 'Audit mode';
    const ad = st.adaptive;
    $('ppStatusText').textContent = st.paused
      ? (st.pausedUntil > Date.now() + 864e5 ? 'Until Chrome restarts' : `Until ${timeOf(st.pausedUntil)}`)
      : ad && ad.level ? `${ad.label} protection for a while` : `${st.allowed.length} sites approved`;
  }

  let unlockedUntil = 0;
  function renderAdmin() {
    const a = data.admin || {};
    const open = !!a.unlocked;
    unlockedUntil = open ? a.adminUntil : 0;
    $('ppCode').hidden = open;
    $('ppOpen').hidden = !open;
    $('ppPauseRow').hidden = !!data.state.paused;
    $('ppResumeRow').hidden = !data.state.paused;
    if (!open && a.lockedUntil) { $('ppMsg').className = 'status-msg err'; $('ppMsg').textContent = `Too many tries. Try again at ${timeOf(a.lockedUntil)}.`; }
    tick();
  }
  function tick() {
    const left = unlockedUntil - Date.now();
    $('ppTimer').textContent = left > 0 ? `Unlocked · ${Math.floor(left / 60000)}:${String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}` : 'Locked';
    $('ppTimer').classList.toggle('on', left > 0);
    if (unlockedUntil && left <= 0) load();
  }
  setInterval(tick, 1000);

  $('ppCode').addEventListener('submit', async (e) => {
    e.preventDefault();
    const code = $('ppCodeIn').value.replace(/\D/g, '');
    $('ppCodeIn').value = '';
    const msg = $('ppMsg');
    const res = await send({ type: 'adminUnlock', code });
    if (res && res.ok) { msg.className = 'status-msg ok'; msg.textContent = 'Admin unlocked.'; load(); return; }
    msg.className = 'status-msg err';
    msg.textContent = res && res.error === 'locked' ? `Too many tries. Try again at ${timeOf(res.lockedUntil)}.` : `Wrong code.${res && res.left ? ` ${res.left} tr${res.left === 1 ? 'y' : 'ies'} left.` : ''}`;
  });
  $('ppCodeIn').addEventListener('input', () => { $('ppCodeIn').value = $('ppCodeIn').value.replace(/\D/g, ''); });
  document.querySelectorAll('[data-pause]').forEach((b) => b.addEventListener('click', async () => {
    await send({ type: 'pause', minutes: Number(b.dataset.pause) });
    $('ppMsg').className = 'status-msg ok'; $('ppMsg').textContent = `cwOS paused for ${b.dataset.pause === '60' ? 'an hour' : '15 minutes'}.`;
    load();
  }));
  $('ppResume').addEventListener('click', async () => { await send({ type: 'resume' }); $('ppMsg').className = 'status-msg ok'; $('ppMsg').textContent = 'cwOS is back on.'; load(); });
  $('ppLock').addEventListener('click', async () => { await send({ type: 'adminLock' }); $('ppMsg').className = 'status-msg'; $('ppMsg').textContent = 'Admin locked.'; load(); });

  function renderBrand() {
    const b = data.branding || {};
    document.querySelectorAll('.school-logo').forEach((img) => { img.hidden = !b.logo; if (b.logo) img.src = b.logo; });
    document.querySelectorAll('.lock-div').forEach((d) => { d.hidden = !b.logo; });
    document.body.classList.toggle('has-school-logo', !!b.logo);
    document.documentElement.dataset.logoPlate = b.plate || 'white';
  }

  async function load() {
    const res = await send({ type: 'getState' });
    if (!res || !res.state) return;
    data = res;
    if (res.theme && self.rosTheme) rosTheme.apply(res.theme);
    renderBrand();
    renderStatus();
    renderAdmin();
  }
  $('ppVer').textContent = `cwOS ${chrome.runtime.getManifest().version.replace(/\.0$/, '')}`;
  load().then(renderSite);
})();
