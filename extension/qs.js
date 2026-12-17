// rOS quick settings: the panel behind the status button (header and rOS bar).
// Shared by rOS home and the bar. Wi-Fi and Bluetooth can't be switched by an extension, so
// rOS shows the connection and opens ChromeOS's own pages for those (when the school
// allows it). Battery saver, keep screen on, night light and mute all are rOS's own.
// By TheFarawayDev.
(() => {
  if (self.rosQS) return;
  const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICON = {
    wifi: I('<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.3a9.5 9.5 0 0 1 13 0M8.6 15.5a5 5 0 0 1 6.8 0"/><circle cx="12" cy="19" r="1.2" fill="currentColor" stroke="none"/>'),
    wifiOff: I('<path d="M2.5 9a14 14 0 0 1 6-3.4M13.5 5.1A14 14 0 0 1 21.5 9M18.5 12.3a9.5 9.5 0 0 0-2.9-1.9M5.5 12.3a9.5 9.5 0 0 1 3.1-2M8.6 15.5a5 5 0 0 1 3.4-1.5M3 3l18 18"/><circle cx="12" cy="19" r="1.2" fill="currentColor" stroke="none"/>'),
    ethernet: I('<rect x="4" y="9" width="16" height="10" rx="2"/><path d="M8 9V5h8v4M8 13v2M12 13v2M16 13v2"/>'),
    cell: I('<path d="M5 19v-3M10 19v-6M15 19v-9M20 19V5"/>'),
    bt: I('<path d="m7 7 10 10-5 4V3l5 4L7 17"/>'),
    leaf: I('<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19c3-4 6-6 9-8"/>'),
    sun: I('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>'),
    moon: I('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'),
    mute: I('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>'),
    gear: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
    speed: I('<path d="M4 15a8 8 0 1 1 16 0"/><path d="m12 15 4-5"/>'),
    dnd: I('<path d="M6 9a6 6 0 0 1 10.4-4.1M18 10.5V13l2 3H8.5M4 16h2"/><path d="M10 19a2 2 0 0 0 4 0M3 3l18 18"/>'),
    camera: I('<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.5"/>')
  };

  const CSS = `
  .qs { display: flex; flex-direction: column; gap: 10px; padding: 14px; width: 360px; min-width: 0; box-sizing: border-box; color: var(--qs-ink); font: 13px/1.35 system-ui, -apple-system, "Segoe UI", sans-serif; }
  .qs * { box-sizing: border-box; }
  .qs-top { display: flex; align-items: center; gap: 12px; padding: 2px 2px 4px; }
  .qs-top .qs-big { font: 700 22px/1 system-ui, sans-serif; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
  .qs-top .qs-sub { color: var(--qs-muted); font-size: 12px; margin-top: 3px; }
  .qs-top .qs-sp { flex: 1; }
  .qs-cell { --c: var(--qs-ink); width: 40px; height: 20px; position: relative; border-radius: 6px; margin-right: 4px;
    background: linear-gradient(to right, var(--c) calc(var(--p, 1) * 100%), color-mix(in srgb, var(--qs-ink) 22%, transparent) 0); }
  .qs-cell::after { content: ""; position: absolute; right: -4px; top: 50%; margin-top: -3px; width: 2.5px; height: 6px; border-radius: 0 2px 2px 0; background: color-mix(in srgb, var(--qs-ink) 40%, transparent); }
  .qs-cell.charging { --c: var(--qs-acc); } .qs-cell.low { --c: #ff6b6b; }
  .qs-net { display: flex; align-items: center; gap: 12px; padding: 10px 10px 10px 12px; border-radius: 12px; background: var(--qs-card); }
  .qs-net .qs-ic { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; background: var(--qs-acc); color: var(--qs-acc-ink); flex: none; }
  .qs-net.off .qs-ic { background: color-mix(in srgb, #ff6b6b 22%, transparent); color: #ff8a8a; }
  .qs-ic svg { width: 18px; height: 18px; }
  .qs-net .qs-t { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .qs-top > div:not(.qs-cell) { min-width: 0; }
  .qs-top .qs-sub { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .qs-net b { font-weight: 650; }
  .qs-net span { color: var(--qs-muted); font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .qs-mini { height: 30px; padding: 0 10px; border: 0; border-radius: 8px; background: color-mix(in srgb, var(--qs-ink) 10%, transparent); color: var(--qs-ink); font: 600 12px system-ui, sans-serif; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; flex: none; }
  .qs-mini:hover { background: color-mix(in srgb, var(--qs-ink) 16%, transparent); }
  .qs-mini svg { width: 14px; height: 14px; }
  .qs-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .qs-tile { min-width: 0; display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 8px 10px; border: 0; border-radius: 14px; background: var(--qs-card); color: var(--qs-ink); text-align: left; cursor: pointer; font: inherit; transition: background .15s, color .15s; }
  .qs-tile:hover { background: color-mix(in srgb, var(--qs-ink) 12%, var(--qs-card)); }
  .qs-tile .qs-ic { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: color-mix(in srgb, var(--qs-ink) 10%, transparent); flex: none; }
  .qs-tile .qs-ic svg { width: 17px; height: 17px; }
  .qs-tile span.qs-t { display: flex; flex-direction: column; min-width: 0; flex: 1; }
  .qs-tile b { font-weight: 650; font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .qs-tile small { color: var(--qs-muted); font-size: 11.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .qs-tile.on { background: var(--qs-acc); color: var(--qs-acc-ink); }
  .qs-tile.on small { color: inherit; opacity: .75; }
  .qs-tile.on .qs-ic { background: color-mix(in srgb, var(--qs-acc-ink) 14%, transparent); }
  .qs-tile[disabled] { opacity: .45; cursor: default; }
  .qs-row { display: flex; align-items: center; gap: 10px; padding: 2px 4px; font-size: 12.5px; color: var(--qs-muted); }
  .qs-row label { display: flex; align-items: center; gap: 8px; cursor: pointer; flex: 1; }
  .qs-row input[type=checkbox] { accent-color: var(--qs-acc); width: 15px; height: 15px; margin: 0; }
  .qs-row input[type=range] { flex: 1; accent-color: var(--qs-acc); }
  .qs-note { font-size: 11.5px; color: var(--qs-muted); padding: 0 4px; overflow-wrap: anywhere; }
  .qs-row label { min-width: 0; }
  .qs-off { padding: 18px 8px; text-align: center; color: var(--qs-muted); }
  `;

  const fmt = (sec) => {
    if (!isFinite(sec) || sec <= 0) return '';
    const m = Math.round(sec / 60), h = Math.floor(m / 60);
    return h ? `${h} h ${m % 60} min` : `${m} min`;
  };
  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function text(tag, cls, t) { const e = el(tag, cls); e.textContent = t; return e; }

  function netState() {
    const c = navigator.connection || {};
    const online = navigator.onLine !== false;
    const type = c.type || '';
    const kind = !online ? 'off' : type === 'ethernet' ? 'ethernet' : type === 'cellular' ? 'cell' : 'wifi';
    const label = !online ? 'Offline' : kind === 'ethernet' ? 'Ethernet' : kind === 'cell' ? 'Mobile data' : type === 'wifi' ? 'Wi-Fi' : 'Connected';
    const speed = online && c.downlink ? `about ${c.downlink >= 10 ? '10+' : c.downlink} Mbps${c.rtt ? ` · ${c.rtt} ms` : ''}` : '';
    return { online, kind, label, speed };
  }
  async function pingMs() {
    const times = [];
    for (let i = 0; i < 3; i++) {
      const t = performance.now();
      try { await fetch(`https://www.google.com/generate_204?ros=${Date.now()}${i}`, { mode: 'no-cors', cache: 'no-store' }); times.push(performance.now() - t); } catch { return null; }
    }
    return Math.round(times.sort((a, b) => a - b)[1]);
  }
  // Bluetooth on or off, from the Web Bluetooth API (null where Chrome doesn't offer it).
  async function btState() {
    try { if (navigator.bluetooth && navigator.bluetooth.getAvailability) return await Promise.race([navigator.bluetooth.getAvailability(), new Promise((r) => setTimeout(() => r(null), 600))]); } catch {}
    return null;
  }
  let battery = null;
  const getBattery = () => (battery ? Promise.resolve(battery) : navigator.getBattery ? navigator.getBattery().then((b) => (battery = b)).catch(() => null) : Promise.resolve(null));
  const realBattery = (b, os) => b && (os === 'cros' || !(b.charging && b.level === 1 && b.chargingTime === 0));

  async function render(root, send, opts = {}) {
    const [st, bt] = await Promise.all([send({ type: 'qsGet' }), btState()]);
    root.replaceChildren();
    const box = el('div', 'qs');
    root.append(box);
    if (!st || st.error) { box.append(text('div', 'qs-off', (st && st.why) || 'Quick settings aren’t available right now.')); return; }
    const b = await getBattery();
    const hasBatt = realBattery(b, st.os);

    // Top: battery
    const top = el('div', 'qs-top');
    if (hasBatt) {
      const pct = Math.round(b.level * 100);
      const cell = el('div', 'qs-cell' + (b.charging ? ' charging' : !b.charging && pct <= 20 ? ' low' : ''));
      cell.style.setProperty('--p', Math.max(0.04, b.level));
      const t = el('div');
      t.append(text('div', 'qs-big', pct + '%'), text('div', 'qs-sub', b.charging ? (b.level >= 1 ? 'Fully charged' : `Charging${fmt(b.chargingTime) ? ` · full in ${fmt(b.chargingTime)}` : ''}`) : (fmt(b.dischargingTime) ? `${fmt(b.dischargingTime)} left` : 'On battery')));
      top.append(cell, t);
    } else {
      const t = el('div'); t.append(text('div', 'qs-big', 'Quick settings'), text('div', 'qs-sub', 'Plugged in · no battery'));
      top.append(t);
    }
    top.append(el('span', 'qs-sp'));
    if (st.systemSettings) { const g = el('button', 'qs-mini', ICON.gear + '<span>Power</span>'); g.type = 'button'; g.title = 'ChromeOS power settings'; g.onclick = () => send({ type: 'qsOpen', page: 'power' }); top.append(g); }
    box.append(top);

    // Network
    const n = netState();
    const net = el('div', 'qs-net' + (n.online ? '' : ' off'));
    const ni = el('span', 'qs-ic', ICON[n.kind === 'off' ? 'wifiOff' : n.kind]);
    const nt = el('span', 'qs-t'); nt.append(text('b', '', n.label), text('span', '', n.online ? (n.speed || 'Online') : 'No internet connection'));
    net.append(ni, nt);
    // A quick check in the background: how fast Google answers, and whether this Wi-Fi wants
    // a sign-in page first.
    if (n.online) send({ type: 'qsNet' }).then((c) => {
      if (!c || !box.isConnected) return;
      if (c.portal) {
        net.classList.add('off'); ni.innerHTML = ICON.wifiOff;
        nt.firstChild.textContent = 'Wi-Fi needs you to sign in';
        nt.lastChild.textContent = st.systemSettings ? 'Open Wi-Fi and choose Sign in to network.' : 'Open the network’s sign-in page to get online.';
      } else if (c.online && c.ms != null) {
        nt.lastChild.textContent = `Online · ${c.ms} ms to Google`; nt.lastChild.title = n.speed || '';
      } else if (!c.online) {
        nt.firstChild.textContent = 'No internet'; nt.lastChild.textContent = 'Connected to a network, but the internet isn’t reachable.';
        net.classList.add('off');
      }
    });
    if (n.online) {
      const sp = el('button', 'qs-mini', ICON.speed + '<span>Test</span>'); sp.type = 'button'; sp.title = 'Check the connection speed';
      sp.onclick = async () => { sp.disabled = true; sp.querySelector('span').textContent = '…'; const ms = await pingMs(); nt.lastChild.textContent = ms == null ? 'Couldn’t reach the internet' : `${ms} ms to Google${n.speed ? ' · ' + n.speed.replace(/ · .*/, '') : ''}`; sp.querySelector('span').textContent = 'Test'; sp.disabled = false; };
      net.append(sp);
    }
    box.append(net);

    // Tiles
    const grid = el('div', 'qs-grid');
    const tile = (key, icon, label, sub, on, onclick, disabled) => {
      const t = el('button', 'qs-tile' + (on ? ' on' : ''));
      t.type = 'button'; t.setAttribute('aria-pressed', String(!!on)); if (disabled) t.disabled = true;
      t.dataset.key = key;
      const tt = el('span', 'qs-t'); tt.append(text('b', '', label), text('small', '', sub));
      t.append(el('span', 'qs-ic', icon), tt);
      t.onclick = onclick;
      return t;
    };
    const set = async (key, value) => { await send({ type: 'qsSet', key, value }); render(root, send, opts); };
    // Screenshots: the panel closes first so it isn't in the picture.
    const shot = async () => {
      if (opts.beforeShot) await opts.beforeShot();
      await new Promise((r) => setTimeout(r, 260));
      const r = await send({ type: 'qsShot' });
      if (opts.notify) opts.notify(r && r.ok ? `Screenshot saved to Downloads › ${r.folder}` : (r && r.why) || 'Couldn’t take a screenshot');
    };
    grid.append(
      tile('saver', ICON.leaf, 'Battery saver', st.saver ? (st.saverByAuto ? 'On · auto at 20%' : 'On · sleeps unused tabs') : 'Off', st.saver, () => set('saver', !st.saver)),
      tile('keepAwake', ICON.sun, 'Stay awake', st.keepAwake ? 'On' : 'Off', st.keepAwake, () => set('keepAwake', !st.keepAwake)),
      tile('nightLight', ICON.moon, 'Night light', st.nightLight ? 'On' : 'Off', st.nightLight, () => set('nightLight', !st.nightLight)),
      tile('muteAll', ICON.mute, 'Mute all tabs', st.muteAll ? 'On' : st.muted ? `${st.muted} playing` : 'Off', st.muteAll, () => set('muteAll', !st.muteAll)),
      tile('dnd', ICON.dnd, 'Do not disturb', st.dnd ? 'On · fewer pop-ups' : 'Off', st.dnd, () => set('dnd', !st.dnd)),
      tile('screenshot', ICON.camera, 'Screenshot', st.screenshots ? 'This page' : 'Off by your school', false, shot, !st.screenshots),
      tile('bluetooth', ICON.bt, 'Bluetooth', bt == null ? (st.systemSettings ? 'Devices' : st.os === 'cros' ? 'Off by your school' : 'In your computer’s settings') : `${bt ? 'On' : 'Off'}${st.systemSettings ? ' · devices' : ''}`, !!bt, () => send({ type: 'qsOpen', page: 'bluetooth' }), !st.systemSettings),
      tile('wifi', ICON[n.kind === 'off' ? 'wifiOff' : n.kind === 'ethernet' ? 'ethernet' : 'wifi'], n.kind === 'ethernet' ? 'Ethernet' : 'Wi-Fi', `${n.online ? 'On' : 'Off'}${st.systemSettings ? ' · networks' : ''}`, n.online && n.kind !== 'ethernet', () => send({ type: 'qsOpen', page: 'wifi' }), !st.systemSettings)
    );
    box.append(grid);

    // Options
    const auto = el('div', 'qs-row');
    const al = el('label'); const cb = el('input'); cb.type = 'checkbox'; cb.checked = st.saverAuto; cb.onchange = () => set('saverAuto', cb.checked);
    al.append(cb, document.createTextNode('Battery saver turns on at 20%'));
    auto.append(al); box.append(auto);
    if (st.nightLight) {
      const r = el('div', 'qs-row'); r.append(text('span', '', 'Warmth'));
      const sl = el('input'); sl.type = 'range'; sl.min = '0.1'; sl.max = '1'; sl.step = '0.05'; sl.value = String(st.nightWarmth); sl.setAttribute('aria-label', 'Night light warmth');
      sl.oninput = () => send({ type: 'qsWarmth', value: sl.value });
      r.append(sl); box.append(r);
    }
    box.append(text('div', 'qs-note', st.os === 'cros' ? (st.systemSettings ? 'Wi-Fi and Bluetooth open ChromeOS’s own panel. Click back into rOS to close it.' : 'Your school manages Wi-Fi and Bluetooth.') : 'Wi-Fi and Bluetooth are in your computer’s own settings.'));
  }

  // Night light and battery saver on a page: a warm layer over everything, and calmer motion.
  function applyPage(qs, layerParent, flagEl) {
    let layer = [...layerParent.children].find((e) => e.classList.contains('ros-night'));
    if (qs && qs.nightLight) {
      if (!layer) { layer = document.createElement('div'); layer.className = 'ros-night'; layerParent.append(layer); }
      const w = Math.min(1, Math.max(0.1, qs.nightWarmth || 0.5));
      layer.style.cssText = `position:fixed;inset:0;pointer-events:none;z-index:2147483645;mix-blend-mode:multiply;background:rgba(255,${Math.round(190 - 60 * w)},${Math.round(120 - 90 * w)},${(0.18 + 0.32 * w).toFixed(2)});transition:background .3s`;
    } else if (layer) layer.remove();
    if (flagEl) flagEl.classList.toggle('ros-saver', !!(qs && qs.saver));
  }

  self.rosQS = { css: CSS, icon: ICON, render, netState, getBattery, realBattery, applyPage };
})();
