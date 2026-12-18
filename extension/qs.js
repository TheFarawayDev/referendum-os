// cwOS quick settings: the panel behind the status button (header and cwOS bar).
// Shared by cwOS home and the bar. Wi-Fi and Bluetooth can't be switched by an extension, so
// cwOS shows the connection and opens ChromeOS's own pages for those (when the school
// allows it). Battery saver, keep screen on, night light and mute all are cwOS's own.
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
    camera: I('<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.5"/>'),
    close: I('<path d="M7 7l10 10M17 7 7 17"/>'),
    chev: I('<path d="m9 6 6 6-6 6"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>'),
    check: I('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    battery: I('<rect x="3" y="7" width="16" height="10" rx="2.5"/><path d="M21 10.5v3"/>'),
    moon2: I('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>')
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
  .qs-top .qs-mini.more svg { width: 13px; height: 13px; }
  .qs-tile .qs-go { margin-left: auto; width: 16px; height: 16px; opacity: .55; flex: none; }
  .qs-tile .qs-go svg { width: 16px; height: 16px; }

  /* Modals: Wi-Fi, Bluetooth and Battery */
  .qsm-scrim { position: fixed; inset: 0; z-index: 2147483646; display: grid; place-items: center; padding: 20px; background: rgba(8, 10, 12, .55); backdrop-filter: blur(3px); animation: qsmFade .18s ease; font: 13px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif; }
  @keyframes qsmFade { from { opacity: 0; } }
  .qsm { width: min(440px, 100%); max-height: calc(100vh - 40px); overflow-y: auto; border-radius: 20px; background: var(--qs-bg, #1b1d21); color: var(--qs-ink); border: 1px solid color-mix(in srgb, var(--qs-ink) 12%, transparent); box-shadow: 0 30px 80px rgba(0,0,0,.45); padding: 18px; display: flex; flex-direction: column; gap: 12px; animation: qsmIn .26s cubic-bezier(.2,.8,.2,1); overscroll-behavior: contain; }
  .qsm * { box-sizing: border-box; }
  @keyframes qsmIn { from { opacity: 0; transform: translateY(10px) scale(.97); } }
  .qsm-head { display: flex; align-items: center; gap: 12px; }
  .qsm-head .qs-ic { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: var(--qs-acc); color: var(--qs-acc-ink); flex: none; }
  .qsm-head .qs-ic.off { background: color-mix(in srgb, var(--qs-ink) 12%, transparent); color: var(--qs-muted); }
  .qsm-head .qs-ic svg { width: 21px; height: 21px; }
  .qsm-head h3 { margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -.01em; }
  .qsm-head p { margin: 2px 0 0; color: var(--qs-muted); font-size: 12.5px; }
  .qsm-head .qsm-x { margin-left: auto; width: 34px; height: 34px; border: 0; border-radius: 10px; background: color-mix(in srgb, var(--qs-ink) 8%, transparent); color: var(--qs-ink); display: grid; place-items: center; cursor: pointer; flex: none; }
  .qsm-head .qsm-x:hover { background: color-mix(in srgb, var(--qs-ink) 15%, transparent); }
  .qsm-head .qsm-x svg { width: 16px; height: 16px; }
  .qsm-card { border-radius: 14px; background: var(--qs-card); padding: 14px; display: flex; flex-direction: column; gap: 10px; }
  .qsm-card h4 { margin: 0; font-size: 11.5px; font-weight: 650; color: var(--qs-muted); letter-spacing: .03em; }
  .qsm-big { display: flex; align-items: center; gap: 14px; }
  .qsm-big b { display: block; font-size: 22px; font-weight: 700; letter-spacing: -.02em; }
  .qsm-big span { color: var(--qs-muted); font-size: 12.5px; }
  .qsm-bars { display: flex; align-items: flex-end; gap: 4px; height: 30px; flex: none; }
  .qsm-bars i { width: 7px; border-radius: 3px; background: color-mix(in srgb, var(--qs-ink) 16%, transparent); }
  .qsm-bars i.on { background: var(--qs-acc); }
  .qsm-bars i:nth-child(1) { height: 30%; } .qsm-bars i:nth-child(2) { height: 55%; } .qsm-bars i:nth-child(3) { height: 78%; } .qsm-bars i:nth-child(4) { height: 100%; }
  .qsm-spark { width: 100%; height: 54px; display: block; }
  .qsm-rows { display: flex; flex-direction: column; }
  .qsm-row { display: flex; align-items: center; gap: 10px; padding: 9px 0; border-top: 1px solid color-mix(in srgb, var(--qs-ink) 8%, transparent); min-height: 40px; }
  .qsm-row:first-child { border-top: 0; }
  .qsm-row > span:first-child { color: var(--qs-muted); flex: none; }
  .qsm-row > span.qsm-t { flex: 1; color: inherit; }
  .qsm-row > b { margin-left: auto; font-weight: 600; text-align: right; min-width: 0; overflow-wrap: anywhere; }
  .qsm-row .qsm-t { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .qsm-row .qsm-t b { font-weight: 600; } .qsm-row .qsm-t small { color: var(--qs-muted); font-size: 12px; }
  .qsm-row .qsm-ok { width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; flex: none; background: color-mix(in srgb, var(--qs-ink) 10%, transparent); color: var(--qs-muted); }
  .qsm-row .qsm-ok.on { background: var(--qs-acc); color: var(--qs-acc-ink); }
  .qsm-row .qsm-ok svg { width: 13px; height: 13px; }
  .qsm-btn { height: 36px; padding: 0 14px; border: 0; border-radius: 10px; background: color-mix(in srgb, var(--qs-ink) 10%, transparent); color: var(--qs-ink); font: 600 12.5px system-ui, sans-serif; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 7px; flex: none; }
  .qsm-btn:hover { background: color-mix(in srgb, var(--qs-ink) 16%, transparent); }
  .qsm-btn.primary { background: var(--qs-acc); color: var(--qs-acc-ink); }
  .qsm-btn.primary:hover { filter: brightness(1.06); }
  .qsm-btn.wide { width: 100%; }
  .qsm-btn[disabled] { opacity: .5; cursor: default; }
  .qsm-btn svg { width: 15px; height: 15px; }
  .qsm-sw { position: relative; width: 42px; height: 24px; border-radius: 7px; border: 0; background: color-mix(in srgb, var(--qs-ink) 18%, transparent); cursor: pointer; flex: none; transition: background .15s; padding: 0; }
  .qsm-sw::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 5px; background: #fff; transition: transform .18s cubic-bezier(.2,.8,.2,1); }
  .qsm-sw[aria-checked="true"] { background: var(--qs-acc); } .qsm-sw[aria-checked="true"]::after { transform: translateX(18px); }
  .qsm-seg { display: inline-flex; gap: 2px; padding: 3px; border-radius: 10px; background: color-mix(in srgb, var(--qs-ink) 8%, transparent); margin-left: auto; }
  .qsm-seg button { height: 26px; padding: 0 9px; border: 0; border-radius: 7px; background: none; color: var(--qs-muted); font: 600 12px system-ui, sans-serif; cursor: pointer; }
  .qsm-seg button.on { background: var(--qs-acc); color: var(--qs-acc-ink); }
  .qsm-note { margin: 0; font-size: 12px; color: var(--qs-muted); line-height: 1.45; }
  .qsm-note kbd { font: 600 11px ui-monospace, Menlo, monospace; padding: 1px 6px; border-radius: 5px; background: color-mix(in srgb, var(--qs-ink) 12%, transparent); color: var(--qs-ink); }
  .qsm-warn { padding: 11px 13px; border-radius: 12px; background: color-mix(in srgb, #f0b35a 16%, transparent); color: color-mix(in srgb, #f0b35a 80%, var(--qs-ink)); font-size: 12.5px; }
  .qsm-dev { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-top: 1px solid color-mix(in srgb, var(--qs-ink) 8%, transparent); }
  .qsm-dev:first-of-type { border-top: 0; }
  .qsm-dev .qs-ic { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: color-mix(in srgb, var(--qs-ink) 10%, transparent); flex: none; }
  .qsm-dev .qs-ic svg { width: 16px; height: 16px; }
  .qsm-dev .qsm-t { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .qsm-dev .qsm-t b { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .qsm-dev .qsm-t small { color: var(--qs-muted); font-size: 12px; }
  .qsm-empty { padding: 8px 0 2px; color: var(--qs-muted); font-size: 12.5px; }
  .qsm-cellbig { --c: var(--qs-ink); width: 64px; height: 30px; border-radius: 9px; position: relative; flex: none; margin-right: 6px; background: linear-gradient(to right, var(--c) calc(var(--p, 1) * 100%), color-mix(in srgb, var(--qs-ink) 18%, transparent) 0); }
  .qsm-cellbig::after { content: ""; position: absolute; right: -6px; top: 50%; margin-top: -5px; width: 4px; height: 10px; border-radius: 0 2px 2px 0; background: color-mix(in srgb, var(--qs-ink) 40%, transparent); }
  .qsm-cellbig.charging { --c: var(--qs-acc); } .qsm-cellbig.low { --c: #ff6b6b; }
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
    { const g = el('button', 'qs-mini more', '<span>Battery</span>' + ICON.chev); g.type = 'button'; g.title = 'Battery and battery saver'; g.onclick = () => openModal('battery', send, opts); top.append(g); }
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
        nt.lastChild.textContent = 'Open Wi-Fi for how to sign in.';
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
    const tile = (key, icon, label, sub, on, onclick, disabled, opens) => {
      const t = el('button', 'qs-tile' + (on ? ' on' : ''));
      t.type = 'button'; if (!opens) t.setAttribute('aria-pressed', String(!!on)); else t.setAttribute('aria-haspopup', 'dialog');
      if (disabled) t.disabled = true;
      t.dataset.key = key;
      const tt = el('span', 'qs-t'); tt.append(text('b', '', label), text('small', '', sub));
      t.append(el('span', 'qs-ic', icon), tt);
      if (opens) t.append(el('span', 'qs-go', ICON.chev));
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
      tile('wifi', ICON[n.kind === 'off' ? 'wifiOff' : n.kind === 'ethernet' ? 'ethernet' : 'wifi'], n.kind === 'ethernet' ? 'Ethernet' : 'Wi-Fi', n.online ? 'Connected' : 'Not connected', n.online, () => openModal('wifi', send, opts), false, true),
      tile('bluetooth', ICON.bt, 'Bluetooth', bt == null ? 'Devices' : bt ? 'On' : 'Off', !!bt, () => openModal('bluetooth', send, opts), false, true)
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
  }

  /* ---------- Modals ---------- */
  const KEY = { cros: '<kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>S</kbd>' };
  let liveTimer = 0;
  function openModal(kind, send, opts = {}) {
    if (opts.beforeModal) opts.beforeModal();
    const host = (opts.modalHost && opts.modalHost()) || document.body;
    [...host.children].forEach((c) => c.classList && c.classList.contains('qsm-scrim') && c.remove());
    const scrim = el('div', 'qsm-scrim');
    const box = el('div', 'qsm'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    scrim.append(box);
    const close = () => { clearInterval(liveTimer); scrim.remove(); document.removeEventListener('keydown', onKey, true); if (opts.afterModal) opts.afterModal(); };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', onKey, true);
    scrim.addEventListener('mousedown', (e) => { if (e.target === scrim) close(); });
    host.append(scrim);
    const head = (icon, title, sub, off) => {
      const h = el('div', 'qsm-head');
      const ic = el('span', 'qs-ic' + (off ? ' off' : ''), icon);
      const t = el('div'); t.append(text('h3', '', title), text('p', '', sub));
      const x = el('button', 'qsm-x', ICON.close); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = close;
      h.append(ic, t, x); box.append(h); box.setAttribute('aria-label', title);
      setTimeout(() => x.focus(), 30);
      return { ic, t };
    };
    const ctx = { box, send, opts, head, close };
    ({ wifi: wifiModal, bluetooth: btModal, battery: batteryModal })[kind](ctx);
    return close;
  }
  const row = (label, value) => { const r = el('div', 'qsm-row'); r.append(text('span', '', label), text('b', '', value)); return r; };
  const btn = (label, cls, onclick, icon = '') => { const b = el('button', 'qsm-btn ' + (cls || ''), icon + `<span>${label}</span>`); b.type = 'button'; b.onclick = onclick; return b; };
  const sw = (on, onchange, label) => { const b = el('button', 'qsm-sw'); b.type = 'button'; b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(!!on)); if (label) b.setAttribute('aria-label', label); b.onclick = () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(v)); onchange(v); }; return b; };

  // Wi-Fi: the connection, a live latency line, speed test and addresses.
  async function wifiModal({ box, send, head }) {
    const n = netState();
    const st = await send({ type: 'qsGet' }) || {};
    const { ic, t } = head(ICON[n.kind === 'off' ? 'wifiOff' : n.kind === 'ethernet' ? 'ethernet' : 'wifi'], n.kind === 'ethernet' ? 'Ethernet' : 'Wi-Fi', n.online ? 'Checking the connection…' : 'Not connected', !n.online);
    const sub = t.lastChild;
    const card = el('div', 'qsm-card');
    const big = el('div', 'qsm-big');
    const bars = el('div', 'qsm-bars', '<i></i><i></i><i></i><i></i>');
    const bt = el('div'); bt.append(text('b', '', n.online ? '…' : 'Offline'), text('span', '', n.online ? 'Measuring' : 'No network connection'));
    big.append(bars, bt);
    const canvas = el('canvas', 'qsm-spark'); canvas.width = 800; canvas.height = 108;
    card.append(big, canvas);
    box.append(card);
    const warn = el('div', 'qsm-warn'); warn.hidden = true; box.append(warn);
    const info = el('div', 'qsm-card'); info.append(text('h4', '', 'CONNECTION'));
    const rows = el('div', 'qsm-rows');
    const rType = row('Type', n.kind === 'off' ? '—' : n.label === 'Connected' ? 'Not reported' : n.label), rLat = row('Response time', '…'), rEst = row('Estimated speed', n.speed ? n.speed.replace(/ · .*/, '').replace('about ', '') : '—'), rNet = row('Internet', '…');
    rows.append(rType, rNet, rLat, rEst); info.append(rows); box.append(info);
    const speedRow = row('Download speed', 'Not tested'); rows.append(speedRow);
    const test = btn('Test download speed', 'wide', async () => {
      test.disabled = true; test.querySelector('span').textContent = 'Testing…'; speedRow.lastChild.textContent = '…';
      const r = await send({ type: 'qsSpeed' });
      speedRow.lastChild.textContent = r && r.mbps != null ? `${r.mbps} Mbps` : (r && r.error) || 'Couldn’t test';
      if (r && r.mbps != null) speedRow.lastChild.title = `${r.mb} MB in ${r.sec} s`;
      test.disabled = false; test.querySelector('span').textContent = 'Test again';
    }, ICON.speed);
    if (n.online) box.append(test);
    // IP and MAC addresses where Chrome shares them (school-managed ChromeOS).
    send({ type: 'qsNetDetails' }).then((d) => {
      if (!d || !box.isConnected) return;
      if (d.ipv4) rows.append(row('IP address', d.ipv4));
      if (d.ipv6) rows.append(row('IPv6', d.ipv6));
      if (d.macAddress) rows.append(row('MAC address', d.macAddress));
    });
    box.append(el('p', 'qsm-note', st.os === 'cros'
      ? `To switch networks or turn Wi-Fi off, open ChromeOS quick settings with ${KEY.cros} and choose Wi-Fi. Chrome lets only ChromeOS change networks.`
      : 'To switch networks, use your computer’s Wi-Fi menu. Chrome lets only the system change networks.'));
    // Live: check every 2 seconds while the modal is open.
    const pts = [];
    const draw = () => {
      const c = canvas.getContext('2d'); const W = canvas.width, H = canvas.height;
      c.clearRect(0, 0, W, H);
      const acc = getComputedStyle(box).getPropertyValue('--qs-acc').trim() || '#9fd4ff';
      if (pts.length < 2) return;
      const max = Math.max(150, ...pts.filter((p) => p != null)) * 1.15;
      c.lineWidth = 4; c.strokeStyle = acc; c.lineJoin = 'round'; c.beginPath();
      // Newest point on the right; the line grows leftwards as checks come in.
      const xAt = (i) => W - (pts.length - 1 - i) * (W / 29);
      pts.forEach((p, i) => { const x = xAt(i), y = H - 6 - ((p == null ? max : p) / max) * (H - 12); i ? c.lineTo(x, y) : c.moveTo(x, y); });
      c.stroke();
      c.lineTo(W, H); c.lineTo(xAt(0), H); c.closePath();
      c.globalAlpha = 0.15; c.fillStyle = acc; c.fill(); c.globalAlpha = 1;
    };
    const tick = async () => {
      const r = await send({ type: 'qsNet' });
      if (!box.isConnected) return clearInterval(liveTimer);
      pts.push(r && r.online ? r.ms : null); if (pts.length > 30) pts.shift();
      draw();
      const ms = r && r.ms;
      const q = !r || !r.online ? 0 : ms < 60 ? 4 : ms < 150 ? 3 : ms < 400 ? 2 : 1;
      [...bars.children].forEach((b, i) => b.classList.toggle('on', i < q));
      bt.firstChild.textContent = r && r.portal ? 'Sign-in needed' : !r || !r.online ? 'No internet' : ['', 'Weak connection', 'Fair connection', 'Good connection', 'Great connection'][q];
      bt.lastChild.textContent = r && r.online ? `${ms} ms to Google` : r && r.portal ? 'This network wants you to sign in first' : 'Connected, but the internet isn’t reachable';
      sub.textContent = r && r.online ? 'Connected and online' : r && r.portal ? 'Waiting for sign-in' : n.online ? 'Connected, no internet' : 'Not connected';
      ic.classList.toggle('off', !(r && r.online));
      rLat.lastChild.textContent = r && r.online ? `${ms} ms` : '—';
      rNet.lastChild.textContent = r && r.online ? 'Online' : r && r.portal ? 'Needs sign-in' : 'Not reachable';
      warn.hidden = !(r && r.portal);
      if (r && r.portal) warn.innerHTML = st.os === 'cros' ? `This Wi-Fi needs you to sign in. ChromeOS usually opens the sign-in page by itself. If it doesn’t, press ${KEY.cros}, choose Wi-Fi, then the network, then <b>Sign in</b>.` : 'This Wi-Fi needs you to sign in. Use your computer’s network menu to open its sign-in page.';
    };
    clearInterval(liveTimer); tick(); liveTimer = setInterval(tick, 2000);
  }

  // Bluetooth: on or off, and Bluetooth LE devices cwOS can talk to (Web Bluetooth).
  async function btModal({ box, send, head, opts }) {
    const st = await send({ type: 'qsGet' }) || {};
    const avail = await btState();
    const inRos = location.protocol === 'chrome-extension:';
    const { ic, t } = head(ICON.bt, 'Bluetooth', avail == null ? 'Status not available' : avail ? 'On' : 'Off', !avail);
    const listCard = el('div', 'qsm-card'); listCard.append(text('h4', '', 'DEVICES'));
    const list = el('div'); listCard.append(list); box.append(listCard);
    const devices = async () => {
      list.replaceChildren();
      let devs = [];
      try { if (inRos && navigator.bluetooth && navigator.bluetooth.getDevices) devs = await navigator.bluetooth.getDevices(); } catch {}
      if (!devs.length) list.append(text('div', 'qsm-empty', inRos ? 'No devices added yet.' : 'Add and manage devices from cwOS Home.'));
      for (const d of devs) {
        const r = el('div', 'qsm-dev');
        const tt = el('span', 'qsm-t'); tt.append(text('b', '', d.name || 'Unnamed device'), text('small', '', d.gatt && d.gatt.connected ? 'Connected' : 'Not connected'));
        const conn = btn(d.gatt && d.gatt.connected ? 'Disconnect' : 'Connect', '', async () => {
          conn.disabled = true;
          try {
            if (d.gatt.connected) d.gatt.disconnect();
            else {
              const server = await d.gatt.connect();
              tt.lastChild.textContent = 'Connected';
              try { const svc = await server.getPrimaryService('battery_service'); const ch = await svc.getCharacteristic('battery_level'); const v = await ch.readValue(); tt.lastChild.textContent = `Connected · battery ${v.getUint8(0)}%`; } catch {}
            }
          } catch { tt.lastChild.textContent = 'Couldn’t connect. Is it on and nearby?'; }
          conn.disabled = false; conn.querySelector('span').textContent = d.gatt.connected ? 'Disconnect' : 'Connect';
          if (!d.gatt.connected) tt.lastChild.textContent = tt.lastChild.textContent.startsWith('Couldn') ? tt.lastChild.textContent : 'Not connected';
        });
        const forget = btn('Forget', '', async () => { try { if (d.forget) await d.forget(); } catch {} devices(); });
        r.append(el('span', 'qs-ic', ICON.bt), tt, conn, forget);
        list.append(r);
      }
    };
    devices();
    if (inRos) {
      const add = btn('Add a device', 'primary wide', async () => {
        try {
          await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: ['battery_service', 'device_information'] });
          devices();
        } catch (e) { if (e && e.name !== 'NotFoundError') t.lastChild.textContent = 'Couldn’t look for devices. Is Bluetooth on?'; }
      }, ICON.plus);
      if (!navigator.bluetooth || avail === false) add.disabled = true;
      box.append(add);
    } else if (opts.openHome) {
      box.append(btn('Manage devices in cwOS', 'primary wide', () => opts.openHome('bluetooth'), ICON.bt));
    }
    box.append(el('p', 'qsm-note', (avail === false ? 'Bluetooth is off. ' : '') + (st.os === 'cros'
      ? `To turn Bluetooth on or off, or to pair headphones, speakers, mice and keyboards, open ChromeOS quick settings with ${KEY.cros} and choose Bluetooth. Devices added here are Bluetooth LE devices (sensors, robots, micro:bits) that cwOS pages can talk to.`
      : 'To turn Bluetooth on or off, or to pair headphones and speakers, use your computer’s Bluetooth menu. Devices added here are Bluetooth LE devices cwOS pages can talk to.')));
    if (navigator.bluetooth && navigator.bluetooth.addEventListener) {
      const onAvail = (e) => { if (!box.isConnected) return navigator.bluetooth.removeEventListener('availabilitychanged', onAvail); t.lastChild.textContent = e.value ? 'On' : 'Off'; ic.classList.toggle('off', !e.value); };
      navigator.bluetooth.addEventListener('availabilitychanged', onAvail);
    }
  }

  // Battery: level, battery saver and exactly what it changes.
  async function batteryModal({ box, send, head }) {
    const draw = async () => {
      const [st, info, b] = await Promise.all([send({ type: 'qsGet' }), send({ type: 'qsSaverInfo' }), getBattery()]);
      box.replaceChildren();
      const has = realBattery(b, st && st.os);
      head(ICON.battery, 'Battery', has ? (b.charging ? 'Charging' : 'On battery') : 'Plugged in, no battery', !(st && st.saver));
      if (!st || st.error) { box.append(text('p', 'qsm-note', (st && st.why) || 'Not available right now.')); return; }
      if (has) {
        const pct = Math.round(b.level * 100);
        const card = el('div', 'qsm-card'); const big = el('div', 'qsm-big');
        const cell = el('div', 'qsm-cellbig' + (b.charging ? ' charging' : pct <= 20 ? ' low' : '')); cell.style.setProperty('--p', Math.max(0.04, b.level));
        const bt = el('div'); bt.append(text('b', '', pct + '%'), text('span', '', b.charging ? (b.level >= 1 ? 'Fully charged' : `Full in ${fmt(b.chargingTime) || 'a while'}`) : fmt(b.dischargingTime) ? `About ${fmt(b.dischargingTime)} left` : 'On battery'));
        big.append(cell, bt); card.append(big); box.append(card);
      }
      const set = async (key, value) => { await send({ type: 'qsSet', key, value }); draw(); };
      const saver = el('div', 'qsm-card');
      const r1 = el('div', 'qsm-row'); const t1 = el('span', 'qsm-t'); t1.append(text('b', '', 'Battery saver'), text('small', '', st.saver ? (st.saverByAuto ? 'On · turned on at 20%' : 'On') : 'Off'));
      r1.append(t1, sw(st.saver, (v) => set('saver', v), 'Battery saver'));
      const r2 = el('div', 'qsm-row'); const t2 = el('span', 'qsm-t'); t2.append(text('b', '', 'Turn on at 20%'), text('small', '', 'And off again when charging'));
      r2.append(t2, sw(st.saverAuto, (v) => set('saverAuto', v), 'Turn on at 20%'));
      const r3 = el('div', 'qsm-row'); const t3 = el('span', 'qsm-t'); t3.append(text('b', '', 'Sleep unused tabs after'), text('small', '', 'Tabs wake up when you open them'));
      const seg = el('div', 'qsm-seg');
      for (const m of [2, 5, 10, 15]) { const s = el('button', (st.saverSleepMin || 5) === m ? 'on' : ''); s.type = 'button'; s.textContent = m + 'm'; s.onclick = async () => { await send({ type: 'qsSleepMin', value: m }); draw(); }; seg.append(s); }
      r3.append(t3, seg);
      saver.append(r1, r2, r3); box.append(saver);
      // What saver changes, live.
      const what = el('div', 'qsm-card'); what.append(text('h4', '', st.saver ? 'BATTERY SAVER IS DOING' : 'BATTERY SAVER WILL'));
      const rows = el('div', 'qsm-rows');
      const item = (on, title, small, ctrl) => { const r = el('div', 'qsm-row'); const tt = el('span', 'qsm-t'); tt.append(text('b', '', title), text('small', '', small)); r.append(el('span', 'qsm-ok' + (on ? ' on' : ''), ICON.check), tt); if (ctrl) r.append(ctrl); rows.append(r); };
      const sleepNow = btn('Sleep now', '', async () => { sleepNow.disabled = true; const r = await send({ type: 'qsSleepNow' }); sleepNow.querySelector('span').textContent = r && r.slept ? `${r.slept} asleep` : 'Nothing to sleep'; setTimeout(draw, 1200); });
      item(st.saver, 'Unused tabs go to sleep', `${info ? info.asleep : 0} of ${info ? info.tabs : 0} tabs asleep now · after ${st.saverSleepMin || 5} min`, sleepNow);
      item(st.saver && st.saverVideo !== false, 'YouTube plays at 480p', info && info.youtube ? `${info.youtube} YouTube tab${info.youtube === 1 ? '' : 's'} open` : 'Saves the most battery while watching', sw(st.saverVideo !== false, (v) => set('saverVideo', v), 'YouTube at 480p'));
      item(st.saver && st.saverPauseBg !== false, 'Silent videos in the background pause', 'Videos with sound keep playing', sw(st.saverPauseBg !== false, (v) => set('saverPauseBg', v), 'Pause background videos'));
      item(st.saver, 'Stay awake turns off', st.keepAwake ? 'The screen can sleep again' : 'The screen sleeps as normal');
      item(st.saver, 'cwOS checks less often', 'Music, updates and the bar wake up less');
      what.append(rows); box.append(what);
      box.append(el('p', 'qsm-note', st.os === 'cros' ? `ChromeOS also has its own battery saver (screen brightness and more) in ChromeOS quick settings: ${KEY.cros}.` : 'Your computer’s own power settings stay as they are.'));
    };
    await draw();
  }

  // Night light and battery saver on a page: a warm layer over everything, and calmer motion.
  // Battery saver on websites: silent videos in a background tab pause after 20 seconds.
  let bgTimer = 0;
  function pauseSilentVideos(qs) {
    clearTimeout(bgTimer);
    if (!qs || !qs.saver || qs.saverPauseBg === false || !document.hidden || location.protocol === 'chrome-extension:') return;
    bgTimer = setTimeout(() => {
      if (!document.hidden) return;
      document.querySelectorAll('video').forEach((v) => { if (!v.paused && (v.muted || v.volume === 0)) { v.pause(); v.dataset.rosPaused = '1'; } });
    }, 20000);
  }
  let lastQs = null;
  document.addEventListener('visibilitychange', () => {
    pauseSilentVideos(lastQs);
    if (!document.hidden) document.querySelectorAll('video[data-ros-paused]').forEach((v) => { delete v.dataset.rosPaused; v.play().catch(() => {}); });
  });
  function applyPage(qs, layerParent, flagEl) {
    lastQs = qs;
    let layer = [...layerParent.children].find((e) => e.classList.contains('ros-night'));
    if (qs && qs.nightLight) {
      if (!layer) { layer = document.createElement('div'); layer.className = 'ros-night'; layerParent.append(layer); }
      const w = Math.min(1, Math.max(0.1, qs.nightWarmth || 0.5));
      layer.style.cssText = `position:fixed;inset:0;pointer-events:none;z-index:2147483645;mix-blend-mode:multiply;background:rgba(255,${Math.round(190 - 60 * w)},${Math.round(120 - 90 * w)},${(0.18 + 0.32 * w).toFixed(2)});transition:background .3s`;
    } else if (layer) layer.remove();
    if (flagEl) flagEl.classList.toggle('ros-saver', !!(qs && qs.saver));
  }

  self.rosQS = { css: CSS, icon: ICON, render, openModal, netState, getBattery, realBattery, applyPage };
})();
