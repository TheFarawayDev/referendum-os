// rOS dock: the bar on every page while rOS locks down Chrome. It stands in for the
// tab strip and address bar, which are hidden in the locked full-screen window.
// By TheFarawayDev.
(() => {
  if (window.top !== window) return;
  // rOS may put the bar in itself (a tab that was open before rOS started): only once.
  if (window.__rosDockLoaded) return;
  window.__rosDockLoaded = true;
  // "Is the bar here?" from rOS, so full screen isn't dropped on single-page sites.
  chrome.runtime.onMessage.addListener((m, _s, reply) => { if (m && m.type === 'rosDockPing') reply({ ok: true }); });
  // Web pages, plus rOS's own pages (the blocked page). rOS home has its own navigation.
  const OWN = location.href.startsWith(chrome.runtime.getURL(''));
  if (!/^https?:$/.test(location.protocol) && !OWN) return;
  if (OWN && !/\/blocked\.html$/.test(location.pathname)) return;

  const LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><polygon points="32,3.5 56.7,17.75 56.7,46.25 32,60.5 7.3,46.25 7.3,17.75" fill="#16181b" stroke="#16181b" stroke-width="3" stroke-linejoin="round"/><polygon points="32,6.6 54,19.3 54,44.7 32,57.4 10,44.7 10,19.3" fill="none" stroke="#9fd4ff" stroke-opacity=".35" stroke-width="1.2"/><polygon points="32,14 47.6,23 32,32 16.4,23" fill="#d7ecff"/><polygon points="32,19.5 38.1,23 32,26.5 25.9,23" fill="#9fd4ff"/><polygon points="16.4,23 32,32 32,50 16.4,41" fill="#9fd4ff"/><polygon points="32,32 47.6,23 47.6,41 32,50" fill="#5f9fd6"/><polygon points="40.6,36.8 47.6,32.8 47.6,41 40.6,45" fill="#16181b"/></svg>';
  const I = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
  const ICON = {
    back: I('<path d="M15 5l-7 7 7 7"/>'),
    fwd: I('<path d="M9 5l7 7-7 7"/>'),
    reload: I('<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/>'),
    sSearch: I('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    sGlobe: I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
    sTab: I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18"/>'),
    sStar: I('<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>'),
    sClock: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    sBlock: I('<circle cx="12" cy="12" r="8.5"/><path d="m6 6 12 12"/>'),
    lock: I('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    tabs: I('<rect x="3.5" y="6" width="17" height="13" rx="2"/><path d="M3.5 10h17M8 6V4.5h8V6"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>'),
    minus: I('<path d="M5 12h14"/>'),
    x: I('<path d="M6 6l12 12M18 6 6 18"/>'),
    down: I('<path d="M6 9l6 6 6-6"/>'),
    play: I('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>'),
    pause: I('<rect x="7" y="5.5" width="3.5" height="13" rx="1" fill="currentColor" stroke="none"/><rect x="13.5" y="5.5" width="3.5" height="13" rx="1" fill="currentColor" stroke="none"/>'),
    sound: I('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
    star: I('<path d="m12 3.8 2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4-3.9 5.6-.8z"/>'),
    starOn: I('<path d="m12 3.8 2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4-3.9 5.6-.8z" fill="currentColor"/>'),
    link: I('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    more: I('<circle cx="5.5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor"/>'),
    copy: I('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
    printer: I('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="7" rx="1.5"/><path d="M7 14h10v6H7z"/>'),
    find: I('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
    dup: I('<rect x="4" y="7" width="12" height="13" rx="2"/><path d="M8 4h10a2 2 0 0 1 2 2v12"/>'),
    info: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.1"/>'),
    shortcut: I('<path d="M12 5v14M5 12h14"/><rect x="3" y="3" width="18" height="18" rx="4"/>'),
    close: I('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m9 9 6 6M15 9l-6 6"/>'),
    muted: I('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>')
  };

  const host = document.createElement('ros-dock');
  const root = host.attachShadow({ mode: 'closed' });
  root.innerHTML = `
<style>
  :host { all: initial; --acc: #9fd4ff; --acc2: #c4e5ff; --acc-ink: #0d2236; --acc-rgb: 159, 212, 255; }
  * { box-sizing: border-box; font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  .dock { position: fixed; left: 50%; transform: translateX(-50%); z-index: 2147483646; display: flex; align-items: center; gap: 4px;
    height: 50px; padding: 0 6px; border-radius: 14px; background: var(--d-glass, rgba(29,31,34,.94)); border: 1px solid var(--d-line, rgba(255,255,255,.1));
    box-shadow: 0 10px 30px rgba(0,0,0,.35); backdrop-filter: blur(14px); color: var(--d-ink, #eef1f4); font-size: 13px;
    transition: opacity .32s ease, transform .42s cubic-bezier(.2,.9,.25,1.12), box-shadow .3s; animation: dockIn .5s cubic-bezier(.2,.9,.25,1.1) both; }
  @keyframes dockIn { from { opacity: 0; transform: translateX(-50%) translateY(18px) scale(.96); } }
  .dock.top { animation-name: dockInTop; }
  @keyframes dockInTop { from { opacity: 0; transform: translateX(-50%) translateY(-18px) scale(.96); } }
  /* Auto-hide: slides off the edge, leaving a small handle to bring it back. */
  .dock.away { opacity: 0; pointer-events: none; transform: translateX(-50%) translateY(calc(100% + 28px)) scale(.98); }
  .dock.top.away { transform: translateX(-50%) translateY(calc(-100% - 28px)) scale(.98); }
  .peek { position: fixed; left: 50%; z-index: 2147483646; width: 64px; height: 18px; transform: translateX(-50%); border: 0; padding: 0; background: none; cursor: pointer;
    display: grid; place-items: center; opacity: 0; pointer-events: none; transition: opacity .3s .15s; }
  .peek i { width: 44px; height: 5px; border-radius: 3px; background: rgba(var(--acc-rgb), .7); box-shadow: 0 2px 10px rgba(0,0,0,.4); transition: width .2s, background .2s; }
  .peek:hover i { width: 60px; background: var(--acc); }
  .peek.bottom { bottom: 4px; } .peek.top { top: 4px; }
  .peek.on { opacity: 1; pointer-events: auto; }
  /* Split logo on the home button: rOS cube | divider | school logo. */
  .b.logo .lk-div, .b.logo .lk-school { display: none; }
  .b.logo.split { width: auto; padding: 0 8px 0 6px; gap: 7px; display: flex; align-items: center; }
  :host(.light) .bat { --bon: #fff; }
  .b.logo.split .lk-div { display: block; width: 1px; height: 20px; background: var(--d-line2, rgba(255,255,255,.12)); }
  .b.logo.split .lk-school { display: block; height: 24px; max-width: 86px; object-fit: contain; border-radius: 6px; padding: 2px 5px; box-sizing: border-box; }
  .lk-school[data-plate="white"] { background: #fff; } .lk-school[data-plate="dark"] { background: #15171a; } .lk-school[data-plate="none"] { padding: 0; }
  :host(.light) .dock { box-shadow: 0 10px 30px rgba(0,0,0,.14); }
  :host(.light) .pop, :host(.light) .menu { box-shadow: 0 16px 40px rgba(0,0,0,.16); }
  .b { transition: background .15s, color .15s, transform .12s; }
  .b:active { transform: scale(.92); }
  .addr .fav { width: 16px; height: 16px; border-radius: 4px; flex: none; }
  [fill="#9fd4ff"] { fill: var(--acc); } [fill="#d7ecff"] { fill: var(--acc2); } [stroke="#9fd4ff"] { stroke: var(--acc); }
  /* The rOS cube in the school's secondary color. */
  polygon[fill="#9fd4ff"] { fill: var(--lg-face, var(--acc)); } polygon[fill="#d7ecff"] { fill: var(--lg-top, var(--acc2)); }
  polygon[fill="#5f9fd6"] { fill: var(--lg-side, #5f9fd6); } polygon[stroke="#9fd4ff"] { stroke: var(--lg-ring, var(--acc)); stroke-opacity: 1; }
  polygon[fill="#16181b"] { fill: var(--lg-base, #16181b); } polygon[stroke="#16181b"] { stroke: var(--lg-base, #16181b); }
  .dock.bottom { bottom: 14px; } .dock.top { top: 14px; }
  .b { width: 36px; height: 36px; border: 0; border-radius: 9px; background: none; color: var(--d-ink2, #c5cbd3); display: grid; place-items: center; cursor: pointer; padding: 0; }
  .b:hover { background: var(--d-hover, #30343a); color: #fff; }
  .b svg { width: 18px; height: 18px; }
  .logo { width: 40px; } .logo svg { width: 26px; height: 26px; }
  .sep { width: 1px; height: 22px; background: var(--d-line, rgba(255,255,255,.1)); margin: 0 4px; }
  .addr { display: flex; align-items: center; gap: 8px; height: 36px; padding: 0 12px; border-radius: 9px; background: var(--d-card, #25282c); min-width: 220px; max-width: 360px; }
  .addr svg { width: 14px; height: 14px; color: var(--acc); flex: none; }
  .addr .h { font-weight: 600; white-space: nowrap; }
  /* The address box: click (or Ctrl+L) to type an address or a search. */
  .addr { cursor: text; transition: max-width .25s cubic-bezier(.2,.8,.2,1), min-width .25s cubic-bezier(.2,.8,.2,1), box-shadow .15s, background .15s; }
  .addr:hover { background: var(--d-hover, #30343a); }
  .addr.editing { min-width: min(560px, 52vw); max-width: min(560px, 52vw); background: var(--d-card, #25282c); box-shadow: 0 0 0 2px rgba(var(--acc-rgb), .55); }
  .dock.mounted .addr.editing { max-width: none; }
  .addr.editing .h, .addr.editing .t, .addr.editing .fav { display: none; }
  .addr input { flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: none; color: var(--d-ink, #eef1f4); font: 500 13.5px "Inter", system-ui, sans-serif; padding: 0; }
  .addr input::selection { background: rgba(var(--acc-rgb), .35); }
  .pop.addrsugg { width: 520px; padding: 6px; left: var(--ax, 50%); transform: none; animation: popUp .16s ease; }
  .pop.addrsugg.top { animation-name: popDown; }
  @keyframes popUp { from { opacity: 0; transform: translateY(6px); } } @keyframes popDown { from { opacity: 0; transform: translateY(-6px); } }
  .sg { display: flex; align-items: center; gap: 11px; padding: 8px 10px; border-radius: 9px; cursor: pointer; min-width: 0; }
  .sg.sel { background: rgba(var(--acc-rgb), .14); }
  .sg .si { width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; background: var(--d-card2, #2d3136); color: var(--d-ink2, #c5cbd3); flex: none; }
  .sg.sel .si { background: var(--acc); color: var(--acc-ink); }
  .sg .si svg { width: 15px; height: 15px; }
  .sg .st { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .sg .st b { font-weight: 600; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--d-ink, #eef1f4); }
  .sg .st span { font-size: 11.5px; color: var(--d-muted, #8e959f); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sg .sk { font-size: 11px; color: var(--d-muted, #8e959f); flex: none; }
  .sg.blocked .st b { color: var(--d-muted, #8e959f); } .sg.blocked .sk { color: #ff8a8a; }
  .addr .t { color: var(--d-muted, #8e959f); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .count { position: relative; }
  .count i { position: absolute; top: 4px; right: 3px; min-width: 15px; height: 15px; padding: 0 4px; border-radius: 8px; background: var(--acc); color: var(--acc-ink); font: 700 10px/15px system-ui; font-style: normal; }
  .np { display: flex; align-items: center; gap: 2px; height: 36px; padding: 0 2px 0 4px; border-radius: 9px; background: var(--d-card, #25282c); max-width: 280px; }
  .np-open { display: flex; align-items: center; gap: 8px; min-width: 0; height: 32px; padding: 0 6px; border: 0; border-radius: 7px; background: none; color: inherit; cursor: pointer; font: inherit; text-align: left; }
  .np-open:hover { background: var(--d-hover, #30343a); }
  .np-art { width: 24px; height: 24px; border-radius: 5px; object-fit: cover; flex: none; background: var(--d-hover, #30343a); }
  .eq { display: flex; align-items: flex-end; gap: 2px; width: 12px; height: 12px; flex: none; }
  .eq i { width: 3px; height: 4px; border-radius: 1px; background: var(--acc); }
  .np.on .eq i { animation: eq 0.9s ease-in-out infinite; }
  .np.on .eq i:nth-child(2) { animation-delay: -.3s; } .np.on .eq i:nth-child(3) { animation-delay: -.6s; }
  @keyframes eq { 0%, 100% { height: 3px; } 50% { height: 12px; } }
  .np-t { min-width: 0; display: flex; flex-direction: column; line-height: 1.15; }
  .np-t b { font-size: 12px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 150px; }
  .np-t span { font-size: 11px; color: var(--d-muted, #8e959f); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 150px; }
  .np .b { width: 30px; height: 30px; }
  .np .b svg { width: 17px; height: 17px; }
  .row .snd { width: 30px; height: 30px; color: var(--acc); }
  .row .snd.m { color: var(--d-muted, #8e959f); }
  .row .snd svg { width: 15px; height: 15px; }
  .zoom { font: 12px ui-monospace, Menlo, monospace; color: var(--d-muted, #8e959f); min-width: 42px; text-align: center; cursor: pointer; border: 0; background: none; padding: 0; height: 36px; }
  .zoom:hover { color: #fff; }
  .pop { position: fixed; left: 50%; transform: translateX(-50%); z-index: 2147483647; width: 400px; max-height: min(60vh, 520px); display: flex; flex-direction: column;
    background: var(--d-glass2, rgba(29,31,34,.98)); border: 1px solid var(--d-line2, rgba(255,255,255,.12)); border-radius: 16px; box-shadow: 0 24px 60px rgba(0,0,0,.5); color: var(--d-ink, #eef1f4); font-size: 13px;
    animation: popIn .18s cubic-bezier(.2,.7,.2,1); overflow: hidden; }
  .pop.bottom { bottom: 74px; transform-origin: 50% 100%; } .pop.top { top: 74px; transform-origin: 50% 0; }
  @keyframes popIn { from { opacity: 0; transform: translateX(-50%) translateY(6px) scale(.98); } }
  .pop-head { display: flex; align-items: center; gap: 10px; padding: 12px 12px 10px 16px; border-bottom: 1px solid var(--d-line0, rgba(255,255,255,.07)); flex: none; }
  .pop-head b { font-size: 13px; font-weight: 650; }
  .pop-head .n { font: 600 11px ui-monospace, Menlo, monospace; color: var(--acc-ink); background: var(--acc); border-radius: 6px; padding: 1px 6px; }
  .pop-head .sp { flex: 1; }
  .pop-new { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 10px; border: 0; border-radius: 8px; background: var(--acc); color: var(--acc-ink); font: 650 12.5px system-ui, sans-serif; cursor: pointer; }
  .pop-new:hover { background: var(--acc2); }
  .pop-new svg { width: 14px; height: 14px; }
  .pop-new kbd { margin-left: 4px; font: 600 10.5px ui-monospace, Menlo, monospace; opacity: .7; }
  .pop-list { overflow-y: auto; padding: 6px; display: flex; flex-direction: column; }
  .pop.bottom .pop-list { flex-direction: column; }
  .row { display: flex; align-items: center; gap: 10px; height: 48px; padding: 0 6px 0 10px; border-radius: 10px; cursor: pointer; flex: none;
    transition: height .22s cubic-bezier(.2,.7,.2,1), opacity .18s ease, background .12s; overflow: hidden; }
  .row:hover { background: var(--d-card2, #2d3136); }
  .row.on { background: rgba(var(--acc-rgb), .12); }
  .row.leaving { height: 0 !important; opacity: 0; pointer-events: none; }
  .row img, .row .fi { width: 18px; height: 18px; border-radius: 4px; flex: none; }
  .row .fi { background: var(--d-card2, #2d3136); }
  .row .tt { flex: 1; min-width: 0; }
  .row b { display: block; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .row span.h2 { display: block; font-size: 11.5px; color: var(--d-muted, #8e959f); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .row .cur { font: 600 10.5px system-ui, sans-serif; color: var(--acc); flex: none; }
  .row .cl { width: 30px; height: 30px; color: var(--d-muted, #8e959f); }
  .row .cl:hover { background: var(--d-hover2, #3a3f46); color: #fff; }
  .row .cl svg { width: 14px; height: 14px; }
  .mini { position: fixed; right: 14px; z-index: 2147483646; width: 44px; height: 44px; border-radius: 12px; border: 1px solid var(--d-line, rgba(255,255,255,.1));
    background: var(--d-glass, rgba(29,31,34,.94)); display: grid; place-items: center; cursor: pointer; box-shadow: 0 8px 24px rgba(0,0,0,.35); padding: 0; }
  .mini.bottom { bottom: 14px; } .mini.top { top: 14px; }
  .mini svg { width: 28px; height: 28px; }
  .np.paused .eq i { height: 3px; opacity: .5; }
  .np-art { opacity: 0; transition: opacity .25s; } .np-art.ok { opacity: 1; }
  /* Mounted: a full-width bar fixed to the edge, like a browser toolbar. */
  .dock.mounted { left: 0; right: 0; transform: none; border-radius: 0; height: 48px; padding: 0 10px; border-left: 0; border-right: 0; animation-name: dockInM; }
  .dock.mounted.bottom { bottom: 0; border-bottom: 0; box-shadow: 0 -6px 20px rgba(0,0,0,.25); }
  .dock.mounted.top { top: 0; border-top: 0; box-shadow: 0 6px 20px rgba(0,0,0,.25); animation-name: dockInMT; }
  @keyframes dockInM { from { opacity: 0; transform: translateY(100%); } }
  @keyframes dockInMT { from { opacity: 0; transform: translateY(-100%); } }
  .dock.mounted.away { transform: translateY(calc(100% + 4px)); }
  .dock.mounted.top.away { transform: translateY(calc(-100% - 4px)); }
  .dock.mounted .addr { flex: 1; max-width: none; }
  .dock.mounted .np { max-width: 320px; }
  .pop.mounted.bottom { bottom: 58px; } .pop.mounted.top { top: 58px; }
  .mini.mounted.bottom { bottom: 8px; } .mini.mounted.top { top: 8px; }
  /* Island: centered and joined to the screen edge like a camera notch, with curved fillets
     where it meets the edge. */
  .dock.island { --isl: var(--d-side, #1b1d20); background: var(--isl); border: 0; backdrop-filter: none; height: 46px; padding: 0 12px; animation-name: dockInI; }
  .dock.island.bottom { bottom: 0; border-radius: 18px 18px 0 0; box-shadow: 0 -8px 24px rgba(0,0,0,.28); }
  .dock.island.top { top: 0; border-radius: 0 0 18px 18px; box-shadow: 0 8px 24px rgba(0,0,0,.28); animation-name: dockInIT; }
  .dock.island::before, .dock.island::after { content: ""; position: absolute; width: 16px; height: 16px; pointer-events: none; }
  .dock.island.bottom::before { left: -16px; bottom: 0; background: radial-gradient(circle at 0 0, transparent 15.5px, var(--isl) 16px); }
  .dock.island.bottom::after { right: -16px; bottom: 0; background: radial-gradient(circle at 100% 0, transparent 15.5px, var(--isl) 16px); }
  .dock.island.top::before { left: -16px; top: 0; background: radial-gradient(circle at 0 100%, transparent 15.5px, var(--isl) 16px); }
  .dock.island.top::after { right: -16px; top: 0; background: radial-gradient(circle at 100% 100%, transparent 15.5px, var(--isl) 16px); }
  @keyframes dockInI { from { opacity: 0; transform: translateX(-50%) translateY(100%); } }
  @keyframes dockInIT { from { opacity: 0; transform: translateX(-50%) translateY(-100%); } }
  .dock.island.away { transform: translateX(-50%) translateY(calc(100% + 4px)); }
  .dock.island.top.away { transform: translateX(-50%) translateY(calc(-100% - 4px)); }
  .dock.island .addr, .dock.island .np { background: var(--d-card, #26292d); }
  .pop.island.bottom { bottom: 56px; } .pop.island.top { top: 56px; }
  .mini.island.bottom { bottom: 8px; } .mini.island.top { top: 8px; }
  .b.star.on { color: #ffd27a; }
  /* Battery with the percent inside it, filled edge to edge like a phone's: the empty part is
     a soft track and the level is a solid fill. The number is drawn twice in the same box,
     dark over the fill and light over the track, so it reads at every level. */
  .bat { display: flex; align-items: center; gap: 3px; color: var(--d-ink, #e7eaee); --bfill: var(--d-ink, #eef1f4); --bon: #16181b; }
  .bat .bi { position: relative; width: 30px; height: 15px; border-radius: 4.5px; overflow: hidden; background: color-mix(in srgb, currentColor 26%, transparent); }
  .bat .cap { width: 2px; height: 5px; border-radius: 0 1.5px 1.5px 0; background: color-mix(in srgb, currentColor 40%, transparent); margin-left: 1px; }
  .bat .fill { position: absolute; left: 0; top: 0; bottom: 0; width: calc(100% * var(--p, 1)); background: var(--bfill); transition: width .4s ease; }
  .bat .n { position: absolute; inset: 0; display: grid; place-items: center; font: 700 10px/1 system-ui, -apple-system, "Segoe UI", sans-serif; letter-spacing: -.2px; font-variant-numeric: tabular-nums; color: currentColor; }
  .bat .n.on { color: var(--bon); clip-path: inset(0 calc(100% - var(--p, 1) * 100%) 0 0); }
  .bat .cap { margin-left: -2px; }
  .bat .bolt { width: 11px; height: 11px; display: none; color: var(--acc); }
  /* Status button: connection + battery, opens quick settings (like ChromeOS's corner). */
  .b.stat { width: auto; padding: 0 9px; gap: 7px; display: flex; align-items: center; }
  .b.stat .net svg { width: 16px; height: 16px; display: block; }
  .b.stat .net.off { color: #ff8a8a; }
  .b.stat.open { background: rgba(var(--acc-rgb), .16); }
  .pop.menu.qsp { width: 360px; max-height: none; padding: 0; --qs-acc: var(--acc); --qs-acc-ink: var(--acc-ink); --qs-ink: var(--d-ink, #eef1f4); --qs-muted: var(--d-muted, #8e959f); --qs-card: var(--d-card, #25282c); }
  .pop.menu.qsp > * { animation: none; }
  .qsm-scrim { --qs-acc: var(--acc); --qs-acc-ink: var(--acc-ink); --qs-ink: var(--d-ink, #eef1f4); --qs-muted: var(--d-muted, #8e959f); --qs-card: var(--d-card, #25282c); --qs-bg: var(--d-side, #1b1d21); pointer-events: auto; }
  /* Never taller than the space above (or below) the bar: it scrolls instead. */
  .pop.menu.qsp > .qs { width: 100%; max-height: calc(100vh - 120px); overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }
  :host(.ros-saver) .np.on .eq i { animation-play-state: paused; }
  .bat.charging { --bfill: var(--acc); --bon: var(--acc-ink); } .bat.charging .bolt { display: block; }
  .bat.low { --bfill: #ff6b6b; --bon: #fff; }
  /* The More menu spills out of the ⋯ button: lined up with the button's side and growing
     from it, with a small notch pointing back at it. */
  .pop.menu { width: 290px; padding: 6px; left: var(--mx, 50%); transform: none; overflow: visible;
    transform-origin: var(--ox, 100%) 100%; animation: spill .3s cubic-bezier(.2,.8,.2,1); }
  .pop.menu.top { transform-origin: var(--ox, 100%) 0; animation-name: spillT; }
  @keyframes spill { from { opacity: 0; transform: translateY(10px) scale(.6); clip-path: inset(70% 0 0 60% round 16px); } to { clip-path: inset(0 0 0 0 round 16px); } }
  @keyframes spillT { from { opacity: 0; transform: translateY(-10px) scale(.6); clip-path: inset(0 0 70% 60% round 16px); } to { clip-path: inset(0 0 0 0 round 16px); } }
  .pop.menu::after { content: ""; position: absolute; left: calc(var(--ox, 100%) - 7px); width: 14px; height: 14px; background: var(--d-glass2, rgba(29,31,34,.98)); transform: rotate(45deg); }
  .pop.menu.bottom::after { bottom: -8px; border-right: 1px solid var(--d-line2, rgba(255,255,255,.12)); border-bottom: 1px solid var(--d-line2, rgba(255,255,255,.12)); border-radius: 0 0 4px 0; }
  .pop.menu.top::after { top: -8px; border-left: 1px solid var(--d-line2, rgba(255,255,255,.12)); border-top: 1px solid var(--d-line2, rgba(255,255,255,.12)); border-radius: 4px 0 0 0; }
  .pop.menu > * { animation: miIn .28s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--k, 0) * 22ms + 30ms); }
  @keyframes miIn { from { opacity: 0; transform: translateY(var(--dy, 10px)) scale(.96); } }
  .pop.menu.top > * { --dy: -10px; }
  .b.open { background: rgba(var(--acc-rgb), .16); color: var(--acc); }
  .mi { display: flex; align-items: center; gap: 10px; width: 100%; height: 38px; padding: 0 10px; border: 0; border-radius: 9px; background: none; color: var(--d-ink, #eef1f4); font: 500 13px system-ui, sans-serif; cursor: pointer; text-align: left; }
  .mi:hover { background: var(--d-card2, #2d3136); }
  .mi svg { width: 16px; height: 16px; color: var(--d-muted, #8e959f); flex: none; }
  .mi span { flex: 1; }
  .mi kbd { font: 11px ui-monospace, Menlo, monospace; color: var(--d-muted, #8e959f); padding: 2px 6px; border-radius: 5px; background: var(--d-card2, rgba(255,255,255,.06)); }
  .msep { height: 1px; background: var(--d-line0, rgba(255,255,255,.07)); margin: 4px 6px; }
  .mfind { display: flex; gap: 6px; padding: 4px 6px 6px; }
  .mfind input { flex: 1; min-width: 0; height: 32px; border-radius: 8px; border: 1px solid var(--d-line2, rgba(255,255,255,.12)); background: var(--d-card, #25282c); color: var(--d-ink, #eef1f4); padding: 0 10px; font: 13px system-ui, sans-serif; outline: 0; }
  .mfind input:focus { border-color: var(--acc); }
  .minfo { padding: 8px 10px; font: 12.5px/1.45 system-ui, sans-serif; color: var(--d-ink2, #c5cbd3); }
  .minfo b { display: block; color: #fff; margin-bottom: 2px; }
  .tip { position: fixed; left: 50%; transform: translateX(-50%); z-index: 2147483647; padding: 8px 14px; border-radius: 10px; background: var(--d-ink, #eef1f4); color: #1d1f22; font: 600 12.5px system-ui, sans-serif; box-shadow: 0 10px 30px rgba(0,0,0,.35); pointer-events: none; animation: popIn .18s ease; }
  .tip.bottom { bottom: 76px; } .tip.top { top: 76px; }
  [hidden] { display: none !important; }
  @media print { .dock, .pop, .mini { display: none !important; } }
</style>
<div class="dock bottom" id="dock" hidden>
  <button class="b logo" id="home" title="rOS home">${LOGO}<i class="lk-div"></i><img class="lk-school" id="schoolLogo" alt=""></button>
  <div class="sep"></div>
  <button class="b" id="back" title="Back">${ICON.back}</button>
  <button class="b" id="fwd" title="Forward">${ICON.fwd}</button>
  <button class="b" id="reload" title="Reload">${ICON.reload}</button>
  <div class="addr" id="addr" title="Search or type a web address (Ctrl+L)" role="button" tabindex="0"><img class="fav" id="fav" alt="" hidden><span id="lockIco">${ICON.lock}</span><span class="h" id="hostName"></span><span class="t" id="pageTitle"></span><input id="addrIn" type="text" spellcheck="false" autocomplete="off" aria-label="Search or type a web address" hidden></div>
  <button class="b star" id="starBtn" title="Bookmark this page">${ICON.star}</button>
  <button class="b" id="copyBtn" title="Copy link">${ICON.link}</button>
  <div class="np" id="np" hidden>
    <button class="np-open" id="npOpen" title="Go to the tab that's playing"><img class="np-art" id="npArt" alt="" hidden><span class="eq" id="npEq"><i></i><i></i><i></i></span><span class="np-t"><b id="npTitle"></b><span id="npSub"></span></span></button>
    <button class="b" id="npPlay" title="Pause">${ICON.pause}</button>
    <button class="b" id="npMute" title="Mute">${ICON.sound}</button>
  </div>
  <button class="b count" id="tabsBtn" title="Tabs">${ICON.tabs}<i id="tabCount">1</i></button>
  <div class="sep"></div>
  <span id="zoomGroup" style="display:contents">
  <button class="b" id="zOut" title="Zoom out">${ICON.minus}</button>
  <button class="zoom" id="zReset" title="Reset zoom">100%</button>
  <button class="b" id="zIn" title="Zoom in">${ICON.plus}</button>
  <div class="sep"></div>
  </span>
  <button class="b" id="moreBtn" title="More" aria-haspopup="menu" aria-expanded="false">${ICON.more}</button>
  <button class="b" id="hide" title="Hide bar">${ICON.down}</button>
  <div class="sep" id="batSep"></div>
  <button class="b stat" id="statBtn" title="Quick settings" aria-haspopup="dialog" aria-expanded="false"><span class="net" id="netIco"></span><span class="bat" id="bat" hidden><svg class="bolt" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg><span class="bi" id="batIco"><i class="fill"></i><span class="n" id="batPct"></span><span class="n on" id="batPct2"></span></span><i class="cap"></i></span></button>
</div>
<div class="pop bottom" id="pop" hidden></div>
<div class="pop bottom menu" id="menu" hidden></div>
<div class="pop bottom menu qsp" id="qs" role="dialog" aria-label="Quick settings" hidden></div>
<div class="pop bottom addrsugg" id="addrSugg" role="listbox" hidden></div>
<div class="tip bottom" id="tip" hidden></div>
<button class="mini bottom" id="mini" title="Show rOS bar" hidden>${LOGO}</button>
<button class="peek bottom" id="peek" title="Show the rOS bar" aria-label="Show the rOS bar"><i></i></button>`;

  const $ = (id) => root.getElementById(id);
  const send = (msg) => chrome.runtime.sendMessage(msg).catch(() => null);
  let info = null;
  let collapsed = false;
  let wanted = false;

  function place(pos, style) {
    for (const id of ['dock', 'pop', 'menu', 'qs', 'addrSugg', 'tip', 'mini', 'peek']) {
      $(id).classList.toggle('top', pos === 'top');
      $(id).classList.toggle('bottom', pos !== 'top');
      $(id).classList.toggle('mounted', style === 'mounted');
      $(id).classList.toggle('island', style === 'island');
    }
  }
  // A mounted bar that doesn't auto-hide gets its own space, so the end (or top) of the
  // page isn't stuck under it.
  let spacer = null;
  function reserveSpace(on, pos) {
    if (!on) { if (spacer) { spacer.remove(); spacer = null; } return; }
    if (!spacer) { spacer = document.createElement('style'); spacer.id = 'ros-bar-space'; }
    spacer.textContent = `html { padding-${pos === 'top' ? 'top' : 'bottom'}: 48px !important; }`;
    if (!spacer.isConnected) (document.head || document.documentElement).appendChild(spacer);
  }

  let refresh = async function () {
    info = await send({ type: 'dockInfo' });
    wanted = !!(info && info.show);
    if (!wanted) { host.remove(); reserveSpace(false); return; }
    attach();
    place(info.position, info.style);
    $('dock').hidden = collapsed;
    $('mini').hidden = !collapsed;
    $('hostName').textContent = OWN ? 'rOS' : location.hostname.replace(/^www\./, '');
    if (info.theme) applyTheme(info.theme);
    const fav = $('fav');
    if (!OWN && !fav.dataset.set) {
      fav.dataset.set = '1';
      fav.src = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(location.hostname)}&sz=32`;
      fav.onload = () => { fav.hidden = false; $('lockIco').hidden = true; };
    }
    $('zoomGroup').hidden = info.showZoom === false;
    $('zoomGroup').style.display = info.showZoom === false ? 'none' : 'contents';
    autoHide = info.autoHide !== false;
    hideDelay = Math.max(800, Number(info.hideDelay || 3) * 1000);
    if (!autoHide) showBar(); else armHide();
    reserveSpace((info.style === 'mounted' || info.style === 'island') && !autoHide && !collapsed, info.position);
    $('pageTitle').textContent = document.title ? '· ' + document.title : '';
    $('tabCount').textContent = String(info.tabs.length);
    setStar(!!info.bookmarked);
    $('starBtn').hidden = $('copyBtn').hidden = OWN;
    os = info.os || os;
    battery();
    $('zReset').textContent = Math.round((info.zoom || 1) * 100) + '%';
    renderMedia(info.showMedia === false ? null : info.media);
  }
  let refreshing = null;
  const refreshRaw = refresh;
  // Several triggers can land together (song change, poll, click): one request at a time.
  refresh = function () { if (!refreshing) refreshing = refreshRaw().finally(() => { refreshing = null; }); return refreshing; };

  /* ---------- Auto-hide ----------
   * The bar slides away while the student reads and comes back when the pointer
   * nears its edge, when the handle is tapped, on a new page, or when sound starts.
   */
  let autoHide = true, hideDelay = 3000, hideTimer = 0, away = false, overBar = false;
  function showBar() {
    clearTimeout(hideTimer);
    if (away) { away = false; $('dock').classList.remove('away'); $('peek').classList.remove('on'); }
  }
  function hideBar() {
    if (!autoHide || collapsed || overBar || !$('pop').hidden || !$('menu').hidden || !$('qs').hidden || editing || !wanted) return;
    away = true;
    $('dock').classList.add('away');
    $('peek').classList.add('on');
  }
  function armHide(ms) {
    clearTimeout(hideTimer);
    if (autoHide) hideTimer = setTimeout(hideBar, ms || hideDelay);
  }
  const atEdge = (y) => {
    const top = $('dock').classList.contains('top');
    return top ? y < 64 : y > innerHeight - 64;
  };
  let lastMove = 0;
  addEventListener('mousemove', (e) => {
    if (!autoHide || !wanted) return;
    const now = performance.now();
    if (now - lastMove < 60) return;
    lastMove = now;
    if (atEdge(e.clientY)) { showBar(); armHide(); }
  }, { passive: true, capture: true });
  addEventListener('touchstart', (e) => { if (autoHide && wanted && e.touches[0] && atEdge(e.touches[0].clientY)) { showBar(); armHide(); } }, { passive: true, capture: true });
  host.addEventListener('mouseenter', () => { overBar = true; showBar(); });
  host.addEventListener('mouseleave', () => { overBar = false; armHide(); });
  host.addEventListener('focusin', () => showBar());

  // What's playing: shown in the bar so Chrome's own media controls aren't needed.
  // It stays after pausing, so the song can be played again from here.
  let mediaPlaying = false, mediaKey = '', mediaPoll = 0, toggling = false;
  function setPlayIcon(playing) {
    mediaPlaying = playing;
    const btn = $('npPlay');
    const want = playing ? 'pause' : 'play';
    if (btn.dataset.icon !== want) { btn.dataset.icon = want; btn.innerHTML = playing ? ICON.pause : ICON.play; }
    btn.title = playing ? 'Pause' : 'Play';
    btn.setAttribute('aria-label', btn.title);
    $('np').classList.toggle('paused', !playing);
    $('np').classList.toggle('on', playing && !$('np').dataset.muted);
  }
  function renderMedia(m) {
    const np = $('np');
    np.hidden = !m;
    clearTimeout(mediaPoll);
    if (!m) { mediaKey = ''; return; }
    let hostName = '';
    try { hostName = new URL(m.url).hostname.replace(/^www\./, ''); } catch {}
    np.dataset.tab = m.tabId;
    np.dataset.muted = m.muted ? '1' : '';
    $('npTitle').textContent = m.title || hostName || 'Playing';
    $('npSub').textContent = [m.artist || hostName, m.others ? `+${m.others} more` : ''].filter(Boolean).join(' · ');
    const art = $('npArt');
    if (m.art) {
      if (art.dataset.src !== m.art) {
        art.dataset.src = m.art;
        art.classList.remove('ok');
        art.onload = () => art.classList.add('ok');
        art.onerror = () => { art.hidden = true; $('npEq').hidden = false; };
        art.src = m.art;
      }
      art.hidden = false;
      $('npEq').hidden = true;
    } else { art.hidden = true; art.dataset.src = ''; $('npEq').hidden = false; }
    if (!toggling) setPlayIcon(!!m.playing);
    const mi = m.muted ? 'muted' : 'sound';
    if ($('npMute').dataset.icon !== mi) { $('npMute').dataset.icon = mi; $('npMute').innerHTML = m.muted ? ICON.muted : ICON.sound; }
    $('npMute').title = m.muted ? 'Unmute' : 'Mute';
    // A new song often shows before the site fills in its name and cover: look again shortly,
    // then keep the chip current while it's on screen.
    const key = `${m.tabId}|${m.title}`;
    const fresh = key !== mediaKey;
    mediaKey = key;
    mediaPoll = setTimeout(() => { if (!document.hidden && wanted) refresh(); }, fresh ? 1500 : qsNow.saver ? 15000 : 6000);
  }
  $('npOpen').addEventListener('click', () => send({ type: 'dockSwitch', tabId: Number($('np').dataset.tab) }));
  $('npPlay').addEventListener('click', async () => {
    if (toggling) return;
    toggling = true;
    const next = !mediaPlaying;
    setPlayIcon(next); // switch the icon straight away
    const r = await send({ type: 'dockMedia', tabId: Number($('np').dataset.tab) });
    if (r && typeof r.playing === 'boolean') setPlayIcon(r.playing);
    else if (r && typeof r.muted === 'boolean') { setPlayIcon(!r.muted); }
    else if (!r) setPlayIcon(!next);
    toggling = false;
    setTimeout(refresh, 900);
  });
  $('npMute').addEventListener('click', async () => { await send({ type: 'dockMute', tabId: Number($('np').dataset.tab), muted: !$('np').dataset.muted }); setTimeout(refresh, 150); });
  chrome.runtime.onMessage.addListener((msg) => {
    if (!msg || msg.type !== 'rosDockRefresh' || !wanted) return;
    // Only pop the bar up when sound starts, not for every song change.
    refresh().then(() => { if (msg.reveal && !qsNow.dnd) { showBar(); armHide(hideDelay + 1500); } });
  });
  $('peek').addEventListener('click', () => { showBar(); armHide(hideDelay + 2000); });

  function favicon(url) {
    try { return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(new URL(url).hostname)}&sz=32`; } catch { return ''; }
  }

  // Tab list: closing a tab collapses its row in place, so the list never jumps and the
  // next tab's close button lands under the pointer. The popover stays open.
  function tabRow(t) {
    const row = document.createElement('div');
    row.className = 'row' + (t.active ? ' on' : '');
    let ico;
    if (t.url.startsWith(chrome.runtime.getURL(''))) {
      ico = document.createElement('span'); ico.className = 'fi'; ico.style.background = 'none'; ico.innerHTML = LOGO;
      ico.firstChild.style.cssText = 'width:18px;height:18px;display:block';
    } else if (/^https?:/.test(t.url)) {
      ico = document.createElement('img'); ico.src = favicon(t.url);
      ico.onerror = () => ico.replaceWith(Object.assign(document.createElement('span'), { className: 'fi' }));
    } else { ico = document.createElement('span'); ico.className = 'fi'; }
    let hostName = '';
    try { hostName = new URL(t.url).hostname.replace(/^www\./, ''); } catch {}
    if (t.url.startsWith('chrome-extension://')) hostName = 'rOS';
    const tt = document.createElement('div'); tt.className = 'tt';
    const b = document.createElement('b'); b.textContent = t.title || hostName || 'New tab';
    const h = document.createElement('span'); h.className = 'h2'; h.textContent = hostName;
    tt.append(b, h);
    row.append(ico, tt);
    if (t.active) { const c = document.createElement('span'); c.className = 'cur'; c.textContent = 'This tab'; row.append(c); }
    if (t.audible) {
      const snd = document.createElement('button');
      snd.className = 'b snd' + (t.muted ? ' m' : '');
      snd.title = t.muted ? 'Unmute tab' : 'Mute tab';
      snd.innerHTML = t.muted ? ICON.muted : ICON.sound;
      snd.addEventListener('click', (e) => {
        e.stopPropagation();
        t.muted = !t.muted;
        send({ type: 'dockMute', tabId: t.id, muted: t.muted });
        snd.className = 'b snd' + (t.muted ? ' m' : '');
        snd.innerHTML = t.muted ? ICON.muted : ICON.sound;
        snd.title = t.muted ? 'Unmute tab' : 'Mute tab';
      });
      row.append(snd);
    }
    const cl = document.createElement('button');
    cl.className = 'b cl'; cl.title = 'Close tab'; cl.innerHTML = ICON.x;
    cl.addEventListener('click', (e) => {
      e.stopPropagation();
      row.style.height = row.offsetHeight + 'px';
      requestAnimationFrame(() => row.classList.add('leaving'));
      send({ type: 'dockClose', tabId: t.id });
      setTimeout(() => { row.remove(); updateCount(-1); }, 230);
    });
    row.append(cl);
    row.addEventListener('click', () => { send({ type: 'dockSwitch', tabId: t.id }); $('pop').hidden = true; });
    return row;
  }

  function updateCount(delta) {
    const n = Math.max(1, (parseInt($('tabCount').textContent, 10) || 1) + delta);
    $('tabCount').textContent = String(n);
    const head = $('pop').querySelector('.n');
    if (head) head.textContent = String($('pop').querySelectorAll('.row:not(.leaving)').length);
  }

  async function showTabs() {
    const pop = $('pop');
    if (!pop.hidden) { pop.hidden = true; return; }
    await refresh();
    pop.replaceChildren();
    const head = document.createElement('div');
    head.className = 'pop-head';
    head.innerHTML = `<b>Open tabs</b><span class="n">${info.tabs.length}</span><span class="sp"></span>`;
    const nb = document.createElement('button');
    nb.className = 'pop-new';
    nb.innerHTML = ICON.plus + `New tab<kbd>${NEWTAB_KEY}</kbd>`;
    nb.addEventListener('click', () => { send({ type: 'dockNewTab' }); pop.hidden = true; });
    head.append(nb);
    const list = document.createElement('div');
    list.className = 'pop-list';
    list.append(...info.tabs.map(tabRow));
    pop.append(head, list);
    pop.hidden = false;
    // Start scrolled so the current tab is in view.
    const on = list.querySelector('.row.on');
    if (on) on.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- Bookmark, copy link and the More menu ---------- */
  let tipTimer = 0, os = '';
  function tip(text) {
    const t = $('tip'); t.textContent = text; t.hidden = false;
    clearTimeout(tipTimer); tipTimer = setTimeout(() => { t.hidden = true; }, 1800);
  }
  function setStar(on) {
    const b = $('starBtn');
    b.classList.toggle('on', on);
    b.innerHTML = on ? ICON.starOn : ICON.star;
    b.title = on ? 'Remove bookmark' : 'Bookmark this page';
  }
  async function toggleBookmark() {
    const r = await send({ type: 'dockBookmark' });
    if (r && r.ok) { setStar(r.bookmarked); if (info) info.bookmarked = r.bookmarked; tip(r.bookmarked ? 'Bookmarked' : 'Bookmark removed'); }
  }
  async function copyText(text, done) {
    try { await navigator.clipboard.writeText(text); }
    catch {
      // Some pages block the clipboard API: fall back to a hidden text box.
      const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0;top:0';
      root.append(ta); ta.select(); try { document.execCommand('copy'); } catch {} ta.remove();
    }
    tip(done);
  }
  $('starBtn').addEventListener('click', toggleBookmark);
  $('copyBtn').addEventListener('click', () => copyText(location.href, 'Link copied'));

  // The one key shown in menus: new tab (Chrome reserves it, and it opens rOS).
  const NEWTAB_KEY = /Mac/.test(navigator.platform) ? '⌘T' : 'Ctrl T';
  function menuItem(icon, label, fn, key) {
    const b = document.createElement('button');
    b.className = 'mi'; b.type = 'button';
    b.innerHTML = icon + `<span></span>` + (key ? `<kbd>${key}</kbd>` : '');
    b.querySelector('span').textContent = label;
    b.addEventListener('click', fn);
    return b;
  }
  const sep = () => Object.assign(document.createElement('div'), { className: 'msep' });
  function closeMenu() { $('menu').hidden = true; $('moreBtn').classList.remove('open'); $('moreBtn').setAttribute('aria-expanded', 'false'); armHide(); }
  // The menu's right edge lines up with the bar's right edge (inset for a full-width bar),
  // and its notch points at the ⋯ button it came out of.
  function anchorMenu(m = $('menu'), btn = $('moreBtn')) {
    const r = btn.getBoundingClientRect(), dr = $('dock').getBoundingClientRect(), w = m.offsetWidth || 290;
    const mounted = $('dock').classList.contains('mounted');
    let left = (mounted ? dr.right - 8 : dr.right) - w;
    left = Math.max(8, Math.min(left, innerWidth - w - 8));
    m.style.setProperty('--mx', left + 'px');
    m.style.setProperty('--ox', Math.round(Math.max(20, Math.min(w - 20, r.left + r.width / 2 - left))) + 'px');
    if (m.classList.contains('top')) { m.style.top = (dr.bottom + 10) + 'px'; m.style.bottom = 'auto'; }
    else { m.style.bottom = (innerHeight - dr.top + 10) + 'px'; m.style.top = 'auto'; }
  }
  /* ---------- Address box ----------
   * Click the address (or press Ctrl+L, Alt+D or F6) to type a web address or a search.
   * Suggestions: go to the address, search Google, open tabs, bookmarks and history (blocked
   * ones are marked). Enter goes to exactly what's typed unless a suggestion was picked with
   * the arrows or the mouse; Esc puts the address back. Keys typed here never reach the page.
   */
  let editing = false, sugItems = [], sugSel = 0, sugPicked = false, sugSeq = 0, sugTimer = 0;
  const KIND_ICON = { go: 'sGlobe', search: 'sSearch', tab: 'sTab', bookmark: 'sStar', history: 'sClock', blocked: 'sBlock' };
  const KIND_LABEL = { go: 'Go', search: 'Search', tab: 'Tab', bookmark: 'Bookmark', history: 'History', blocked: 'Blocked' };
  function startEdit() {
    if (editing || !wanted) return;
    editing = true;
    closeMenu(); closeQs(); $('pop').hidden = true;
    const box = $('addr'), input = $('addrIn');
    box.classList.add('editing'); input.hidden = false;
    input.value = OWN ? '' : location.href;
    input.placeholder = 'Search Google or type a web address';
    showBar();
    requestAnimationFrame(() => { input.focus(); input.select(); });
  }
  function endEdit() {
    if (!editing) return;
    editing = false;
    clearTimeout(sugTimer); sugSeq++;
    $('addr').classList.remove('editing'); $('addrIn').hidden = true; $('addrSugg').hidden = true;
    armHide();
  }
  function placeSugg() {
    const m = $('addrSugg'), a = $('addr').getBoundingClientRect(), dr = $('dock').getBoundingClientRect();
    const w = Math.min(Math.max(a.width, 420), innerWidth - 16);
    m.style.width = w + 'px';
    m.style.setProperty('--ax', Math.max(8, Math.min(a.left, innerWidth - w - 8)) + 'px');
    const top = $('dock').classList.contains('top');
    m.classList.toggle('top', top); m.classList.toggle('bottom', !top);
    if (top) { m.style.top = (dr.bottom + 8) + 'px'; m.style.bottom = 'auto'; } else { m.style.bottom = (innerHeight - dr.top + 8) + 'px'; m.style.top = 'auto'; }
  }
  function drawSugg() {
    const m = $('addrSugg');
    if (!editing || !sugItems.length) { m.hidden = true; return; }
    m.replaceChildren(...sugItems.map((it, i) => {
      const row = document.createElement('div');
      row.className = 'sg' + (i === sugSel ? ' sel' : '') + (it.blocked ? ' blocked' : '');
      row.setAttribute('role', 'option');
      row.innerHTML = `<span class="si">${ICON[KIND_ICON[it.kind]] || ICON.sGlobe}</span><span class="st"><b></b><span></span></span><span class="sk"></span>`;
      row.querySelector('b').textContent = it.title;
      row.querySelector('.st span').textContent = it.sub || '';
      row.querySelector('.sk').textContent = it.blocked && it.kind !== 'blocked' ? 'Blocked' : KIND_LABEL[it.kind] || '';
      row.addEventListener('mousemove', () => { if (sugSel !== i) { sugSel = i; sugPicked = true; drawSugg(); } });
      row.addEventListener('mousedown', (e) => { e.preventDefault(); go(it); });
      return row;
    }));
    m.hidden = false; placeSugg();
  }
  async function go(it) {
    const text = $('addrIn').value.trim();
    if (it && it.kind === 'blocked') return tip('Browser and system addresses can’t be opened in rOS');
    const msg = it ? (it.tabId ? { type: 'dockGo', tabId: it.tabId } : { type: 'dockGo', text: it.kind === 'search' ? it.title : it.url }) : { type: 'dockGo', text };
    if (!msg.text && !msg.tabId) return;
    const r = await send(msg);
    if (r && r.error === 'blocked') return tip(r.why);
    endEdit();
  }
  function suggest() {
    const text = $('addrIn').value, seq = ++sugSeq;
    clearTimeout(sugTimer);
    if (!text.trim()) { sugItems = []; drawSugg(); return; }
    sugTimer = setTimeout(async () => {
      const r = await send({ type: 'dockSuggest', text });
      if (seq !== sugSeq || !editing) return;
      sugItems = (r && r.items) || []; sugSel = 0; sugPicked = false; drawSugg();
    }, 60);
  }
  $('addr').addEventListener('mousedown', (e) => { if (!editing && e.target !== $('addrIn')) { e.preventDefault(); startEdit(); } });
  $('addr').addEventListener('keydown', (e) => { if (!editing && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); startEdit(); } });
  const input = $('addrIn');
  input.addEventListener('input', () => { sugPicked = false; suggest(); });
  input.addEventListener('blur', () => setTimeout(() => { if (editing && root.activeElement !== input) endEdit(); }, 120));
  input.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); endEdit(); input.blur(); }
    else if (e.key === 'ArrowDown' && sugItems.length) { e.preventDefault(); sugSel = (sugSel + 1) % sugItems.length; sugPicked = true; drawSugg(); }
    else if (e.key === 'ArrowUp' && sugItems.length) { e.preventDefault(); sugSel = (sugSel - 1 + sugItems.length) % sugItems.length; sugPicked = true; drawSugg(); }
    else if (e.key === 'Enter') { e.preventDefault(); go(sugPicked && !$('addrSugg').hidden ? sugItems[sugSel] : null); }
    else if (e.key === 'Tab' && sugItems[sugSel] && sugItems[sugSel].kind === 'go') { e.preventDefault(); input.value = sugItems[sugSel].title; suggest(); }
  });
  // Typing here never reaches the page (sites' own shortcuts stay quiet).
  for (const ev of ['keyup', 'keypress', 'input', 'beforeinput']) input.addEventListener(ev, (e) => e.stopPropagation());
  document.addEventListener('keydown', (e) => {
    if (!wanted || editing) return;
    const k = (e.key || '').toLowerCase();
    if (((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && k === 'l') || (e.altKey && !e.ctrlKey && k === 'd') || e.key === 'F6') { e.preventDefault(); e.stopPropagation(); startEdit(); }
  }, true);
  addEventListener('resize', () => { if (editing && !$('addrSugg').hidden) placeSugg(); });

  /* The bar takes rOS's theme: surfaces, text, accent and cube colours, the same as rOS Home.
     With a school logo, the home button shows the split logo (rOS | school). */
  function applyTheme(t) {
    const set = (k, v) => v && host.style.setProperty(k, v);
    set('--acc', t.accent); set('--acc2', t.accentLight); set('--acc-ink', t.onAccent); set('--acc-rgb', t.rgb);
    if (t.bg) {
      set('--d-glass', `rgba(${t.sideRgb}, ${t.light ? '.93' : '.94'})`); set('--d-glass2', `rgba(${t.sideRgb}, .98)`);
      set('--d-side', t.side); set('--d-card', t.card); set('--d-card2', t.card2); set('--d-hover', t.hover); set('--d-hover2', t.hover);
      set('--d-ink', t.ink); set('--d-ink2', t.ink2); set('--d-muted', t.muted);
      set('--d-line', t.line2); set('--d-line2', t.line2); set('--d-line0', t.line);
      host.classList.toggle('light', !!t.light);
    }
    const lg = t.logo || {};
    for (const k of ['base', 'face', 'top', 'side', 'ring']) if (lg[k]) host.style.setProperty('--lg-' + k, lg[k]);
    const sch = t.school || {};
    const img = $('schoolLogo');
    if (sch.logo) { if (img.getAttribute('src') !== sch.logo) img.src = sch.logo; img.alt = sch.name || 'School'; img.dataset.plate = sch.plate || 'white'; }
    $('home').classList.toggle('split', !!sch.logo);
  }
  async function showMenu() {
    const m = $('menu');
    if (!m.hidden) { closeMenu(); return; }
    $('pop').hidden = true; closeQs();
    m.replaceChildren();
    const web = !OWN;
    if (web) {
      m.append(
        menuItem(info && info.bookmarked ? ICON.starOn : ICON.star, info && info.bookmarked ? 'Remove bookmark' : 'Bookmark this page', async () => { closeMenu(); await toggleBookmark(); refresh(); }),
        menuItem(ICON.link, 'Copy link', () => { closeMenu(); copyText(location.href, 'Link copied'); }),
        menuItem(ICON.copy, 'Copy title and link', () => { closeMenu(); copyText(`${document.title}\n${location.href}`, 'Title and link copied'); }));
      if (info && info.canShortcut) m.append(menuItem(ICON.shortcut, 'Add to rOS shortcuts', async () => {
        closeMenu();
        const r = await send({ type: 'dockShortcut' });
        tip(r && r.ok ? (r.already ? 'Already in your shortcuts' : 'Added to your rOS shortcuts') : (r && r.why) || 'Couldn’t add it');
      }));
      m.append(sep());
      // Find on page, right in the menu.
      const f = document.createElement('div'); f.className = 'mfind';
      const fi = Object.assign(document.createElement('input'), { placeholder: 'Find on this page', type: 'search' });
      const go = (back) => { if (fi.value && !window.find(fi.value, false, back, true)) tip('Not found'); };
      fi.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(e.shiftKey); } if (e.key === 'Escape') closeMenu(); });
      const fb = menuItem(ICON.find, '', () => go(false)); fb.style.cssText = 'width:38px;padding:0;justify-content:center';
      f.append(fi, fb);
      m.append(f,
        menuItem(ICON.printer, 'Print', () => { closeMenu(); setTimeout(() => window.print(), 50); }),
        menuItem(ICON.dup, 'Duplicate tab', () => { closeMenu(); send({ type: 'dockDuplicate' }); }));
    }
    m.append(menuItem(ICON.plus, 'New tab', () => { closeMenu(); send({ type: 'dockNewTab' }); }, NEWTAB_KEY));
    m.append(menuItem(ICON.info, 'Why this page opens', async () => {
      const r = await send({ type: 'dockPageInfo' });
      const box = document.createElement('div'); box.className = 'minfo';
      const t = document.createElement('b'); t.textContent = r ? (r.verdict === 'blocked' ? 'Blocked: ' : '') + r.title : 'Browser page';
      box.append(t, document.createTextNode((r && r.detail) || ''));
      m.querySelector('.minfo')?.remove();
      m.append(box);
    }), sep(), menuItem(ICON.close, 'Close tab', () => send({ type: 'dockCloseTab' })));
    // Items spill out in order from the button's end of the menu.
    const kids = [...m.children], up = !m.classList.contains('top');
    kids.forEach((c, k) => c.style.setProperty('--k', up ? kids.length - 1 - k : k));
    m.hidden = false;
    anchorMenu();
    $('moreBtn').classList.add('open'); $('moreBtn').setAttribute('aria-expanded', 'true');
    showBar();
  }
  $('moreBtn').addEventListener('click', showMenu);
  document.addEventListener('click', (e) => { if (!e.composedPath().includes(host) && !$('menu').hidden) closeMenu(); }, true);
  addEventListener('resize', () => { if (!$('menu').hidden) anchorMenu(); if (!$('qs').hidden) anchorMenu($('qs'), $('statBtn')); });

  /* ---------- Quick settings, network icon, night light and battery saver ---------- */
  const QS = self.rosQS;
  if (QS) { const st = document.createElement('style'); st.textContent = QS.css; root.append(st); }
  const qsSend = (msg) => send(msg).then((r) => { if (msg.type === 'qsOpen' && r && r.ok) closeQs(); return r; });
  const qsOpts = {
    beforeShot: () => { closeQs(); $('dock').hidden = true; }, notify: (t) => { if (!collapsed) $('dock').hidden = false; tip(t); },
    modalHost: () => root, beforeModal: () => closeQs(), afterModal: () => armHide(),
    openHome: (hash) => send({ type: 'dockHome', hash })
  };
  function closeQs() { $('qs').hidden = true; $('statBtn').classList.remove('open'); $('statBtn').setAttribute('aria-expanded', 'false'); }
  async function showQs() {
    const m = $('qs');
    if (!m.hidden) { closeQs(); armHide(); return; }
    if (!QS) return;
    closeMenu(); $('pop').hidden = true;
    await QS.render(m, qsSend, qsOpts);
    m.hidden = false; anchorMenu(m, $('statBtn'));
    $('statBtn').classList.add('open'); $('statBtn').setAttribute('aria-expanded', 'true');
    showBar();
  }
  $('statBtn').addEventListener('click', showQs);
  document.addEventListener('click', (e) => { if (!e.composedPath().includes(host) && !$('qs').hidden) closeQs(); }, true);
  function drawNet() {
    if (!QS) return;
    const n = QS.netState();
    $('netIco').innerHTML = QS.icon[n.kind === 'off' ? 'wifiOff' : n.kind];
    $('netIco').classList.toggle('off', !n.online);
    $('statBtn').title = `${n.label}${n.speed ? ' · ' + n.speed : ''} · Quick settings`;
  }
  addEventListener('online', drawNet); addEventListener('offline', drawNet);
  if (navigator.connection) navigator.connection.addEventListener('change', drawNet);
  drawNet();
  let qsNow = {};
  const applyQs = (qs) => { qsNow = qs || {}; if (QS) QS.applyPage(qs, root, host); };
  // Alt+Q opens quick settings from any page with the bar.
  document.addEventListener('keydown', (e) => {
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && (e.key || '').toLowerCase() === 'q' && wanted && QS) { e.preventDefault(); e.stopPropagation(); showQs(); }
    if (e.key === 'Escape' && !$('qs').hidden) closeQs();
  }, true);
  addEventListener('offline', () => wanted && (showBar(), tip('You’re offline. Pages load again when you reconnect.')));
  addEventListener('online', () => wanted && tip('Back online'));
  chrome.storage.local.get('qs').then(({ qs }) => applyQs(qs));
  chrome.storage.onChanged.addListener((c, area) => {
    if (area !== 'local' || !c.qs) return;
    applyQs(c.qs.newValue);
    if (!$('qs').hidden && QS) QS.render($('qs'), qsSend, qsOpts).then(() => anchorMenu($('qs'), $('statBtn')));
  });

  /* ---------- Battery ---------- */
  let batt = null;
  function battery() {
    if (!navigator.getBattery) return;
    const draw = () => {
      if (!batt) return;
      const pct = Math.round(batt.level * 100);
      // Desktops report a "battery" that's always full and charging: only show real ones.
      const real = os === 'cros' || !(batt.charging && batt.level === 1 && batt.chargingTime === 0);
      $('bat').hidden = !real;
      if (real) send({ type: 'qsBattery', level: batt.level, charging: batt.charging }).then((r) => { if (r && r.alert) { showBar(); tip(r.alert); } });
      $('batPct').textContent = $('batPct2').textContent = pct;
      $('batIco').style.setProperty('--p', Math.max(0.04, pct / 100));
      $('bat').classList.toggle('charging', batt.charging);
      $('bat').classList.toggle('low', !batt.charging && pct <= 20);
      $('bat').title = (batt.charging ? 'Charging · ' : 'Battery · ') + pct + '%';
    };
    if (batt) return draw();
    navigator.getBattery().then((b) => { batt = b; ['levelchange', 'chargingchange', 'chargingtimechange'].forEach((ev) => b.addEventListener(ev, draw)); draw(); }).catch(() => {});
  }

  $('home').addEventListener('click', () => send({ type: 'dockHome' }));
  $('back').addEventListener('click', () => history.back());
  $('fwd').addEventListener('click', () => history.forward());
  $('reload').addEventListener('click', () => location.reload());
  $('tabsBtn').addEventListener('click', showTabs);
  $('zIn').addEventListener('click', async () => { const r = await send({ type: 'dockZoom', dir: 1 }); if (r) $('zReset').textContent = Math.round(r.zoom * 100) + '%'; });
  $('zOut').addEventListener('click', async () => { const r = await send({ type: 'dockZoom', dir: -1 }); if (r) $('zReset').textContent = Math.round(r.zoom * 100) + '%'; });
  $('zReset').addEventListener('click', async () => { const r = await send({ type: 'dockZoom', dir: 0 }); if (r) $('zReset').textContent = '100%'; });
  $('hide').addEventListener('click', () => { collapsed = true; $('pop').hidden = true; chrome.storage.local.set({ dockCollapsed: true }); refresh(); });
  $('mini').addEventListener('click', () => { collapsed = false; chrome.storage.local.set({ dockCollapsed: false }); refresh(); });
  document.addEventListener('click', (e) => { if (!e.composedPath().includes(host)) $('pop').hidden = true; }, true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });

  // Keep the dock on the page even if the page tries to remove it.
  const attach = () => { if (wanted && !host.isConnected) (document.body || document.documentElement).appendChild(host); };

  chrome.storage.local.get('dockCollapsed').then(({ dockCollapsed }) => {
    collapsed = !!dockCollapsed;
    refresh().then(() => {
      // Put the bar back if the page removes it (only watches the body's direct children).
      if (wanted) new MutationObserver(attach).observe(document.body || document.documentElement, { childList: true });
    });
  });
})();
