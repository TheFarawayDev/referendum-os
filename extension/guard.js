// cwOS page guard: stops about:blank / blob: cloaking and in-browser proxies.
// Built to stay light: it only looks at nodes as they are added, never rescans the page.
// By TheFarawayDev.
(() => {
  const proto = location.protocol;
  const isTop = window.top === window;
  const cloakFrame = isTop && (proto === 'about:' || proto === 'blob:');
  const webPage = proto === 'http:' || proto === 'https:';
  if (!cloakFrame && !webPage) return;

  const BLOCKED_PAGE = chrome.runtime.getURL('blocked.html');
  // Code that web proxies / unblockers load (Ultraviolet, Scramjet, Rammerhead, bare-mux, CroxyProxy).
  const PROXY_RE = /\/uv\.(bundle|handler|config|sw|client)\.js|\/uv\/(service|sw)|scramjet\.(all|bundle|worker|sync|wasm|codecs|shared|controller)|\/scram(jet)?\/(service|sw)|rammerhead|bare-?mux|(epoxy|libcurl)-transport|\/baremod\/|__cpo|cpo\.min\.js/i;
  // The same proxies set up inline. These names only appear in proxy code.
  const PROXY_INLINE_RE = /__uv\$config|UVServiceWorker|new\s+Ultraviolet|ScramjetController|\$scramjetLoadController|\$scramjet\b|BareMux\.(BareMuxConnection|SetTransport)|setTransport\(\s*["'][^"']*(epoxy|libcurl)|rammerhead|wisp:\/\/|\/wisp\/["'`]/;
  // Must match GAME_PAGE_RE in policy.js (a unit test checks this).
  const GAME_PAGE_RE = /\b(unblocked\s*games?|games?\s*unblocked|unblocked\s*(hub|site|apps?)|unblocker|bypass\s+(the\s+)?(school\s+)?(filter|blocker|goguardian|lightspeed|securly)|school\s*(hacks?|bypass)|(ugs|ubg|ubg\d+)\b|(games?\s*)?(66|76|77|911|99)\s*(ez|games?)\b|cl(a|@)ssroom\s*6x)/i;
  // Hosts that serve games to embed. Links or frames to them on a student page count as signs.
  const GAME_HOST_RE = /(^|\.)(gamedistribution\.com|gamepix\.com|gamemonetize\.com|poki\.com|poki-gdn\.com|crazygames\.com|y8\.com|itch\.zone|itch\.io|coolmathgames\.com|kizi\.com|friv\.com|1v1\.lol|now\.gg|ubg\d*\.[a-z]+|[a-z0-9-]*unblocked[a-z0-9-]*\.[a-z.]+)$/i;
  // Game code that's never schoolwork: Eaglercraft (Minecraft), and emulators / Flash players
  // (only on student-made pages, since museums and archives use them too).
  const GAME_CODE_RE = /eaglercraft|\/eagler[a-z0-9_-]*\.js|1v1[._-]?lol/i;
  const EMULATOR_RE = /emulatorjs|\/ruffle(\.min)?\.js|ruffle-rs|\/webretro|retroarch|\/jsnes|\/gba(\.min)?\.js|nostalgist|\/emulator\.min\.js|\/loader\.js.*\bEJS_|\bEJS_core/i;
  // Well-known games copied onto student pages. A page title naming one, with a game
  // canvas or frame, or a page listing three or more of them, counts.
  const POPULAR_GAME_RE = /\b(slope\s*(game|2|3|unblocked)|run\s*3|retro\s*bowl|subway\s*surfers|geometry\s*dash|drift\s*hunters|moto\s*x3m|1v1\.?lol|eaglercraft|cookie\s*clicker|bitlife|krunker|shell\s*shockers|basketball\s*stars|smash\s*karts|tunnel\s*rush|minecraft\s*classic|five\s*nights(\s*at\s*freddy'?s)?|fnaf|happy\s*wheels|paper\.io|slither\.io|agar\.io|stickman\s*hook|vex\s*[3-8]|getting\s*over\s*it|baldi'?s?\s*basics|snow\s*rider(\s*3d)?|cut\s*the\s*rope|fireboy\s*(and|&)\s*watergirl|bloons(\s*td)?|crossy\s*road|temple\s*run|flappy\s*bird|super\s*mario|pokemon|sonic|pac-?man|tetris\s*(online)?|chrome\s*dino|doge\s*miner|a\s*dark\s*room|candy\s*clicker|idle\s*breakout|soccer\s*random|basket\s*random|volley\s*random|boxing\s*random|ovo|vex\s*challenges|rooftop\s*snipers|madalin\s*stunt\s*cars|ragdoll\s*hit|stick\s*merge|monkey\s*mart|ducklife|duck\s*life|papa'?s\s*\w+ia)\b/gi;
  const USER_PAGE_RE = /(^|\.)(sites\.google\.com|googleusercontent\.com|script\.google\.com|docs\.google\.com)$/i;

  let stopped = false;
  function stop(reason) {
    if (stopped) return;
    stopped = true;
    const where = cloakFrame ? proto : location.href;
    try { window.stop(); } catch {}
    location.replace(`${BLOCKED_PAGE}#!${reason}!${where}`);
  }

  function watchCloaking() {
    if (proto === 'blob:' && document.contentType === 'text/html') return stop('cloak');
    const FRAME = /^(IFRAME|FRAME|EMBED|OBJECT)$/;
    if (document.querySelector('iframe, frame, embed, object')) return stop('cloak');
    const obs = new MutationObserver((records) => {
      for (const r of records) for (const n of r.addedNodes) {
        if (n.nodeType === 1 && (FRAME.test(n.nodeName) || (n.firstElementChild && n.querySelector('iframe, frame, embed, object')))) {
          obs.disconnect();
          return stop('cloak');
        }
      }
    });
    obs.observe(document, { childList: true, subtree: true });
  }

  let checkEmulators = false, checkGameCode = false, checkProxies = true;
  function watchProxies() {
    const check = (s) => {
      if (s.src && checkGameCode && (GAME_CODE_RE.test(s.src) || (checkEmulators && EMULATOR_RE.test(s.src)))) return stop('games');
      if (s.src) return checkProxies && PROXY_RE.test(s.src) && stop('proxy');
      // Inline code: only the first 20 KB, which is where proxy setup lives.
      const text = s.textContent;
      if (!text || text.length <= 20) return false;
      const head = text.slice(0, 20000);
      if (checkEmulators && /\bEJS_(core|gameUrl|player)\b|RufflePlayer|window\.eaglercraftXOpts|eaglercraftOpts/.test(head)) return stop('games');
      return checkProxies && PROXY_INLINE_RE.test(head) && stop('proxy');
    };
    // Scripts that are already on the page.
    for (const s of document.scripts) if (check(s)) return;
    // Only new <script> elements, not every change on the page.
    const obs = new MutationObserver((records) => {
      for (const r of records) for (const n of r.addedNodes) {
        if (n.nodeName === 'SCRIPT' && check(n)) { obs.disconnect(); return; }
      }
    });
    obs.observe(document, { childList: true, subtree: true });
    // Stop watching once the page has settled; proxies load their code up front.
    addEventListener('load', () => setTimeout(() => obs.disconnect(), 8000), { once: true });

    // Proxy service workers, checked once when the browser is idle.
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500));
    idle(() => {
      if (!navigator.serviceWorker || !navigator.serviceWorker.getRegistrations) return;
      navigator.serviceWorker.getRegistrations().then((regs) => {
        for (const r of regs) {
          const w = r.active || r.waiting || r.installing;
          if (w && PROXY_RE.test(w.scriptURL)) { r.unregister(); stop('proxy'); }
        }
      }).catch(() => {});
    });
  }

  // Only pages people publish, never a student's own doc in the editor.
  function isPublishedPage() {
    const h = location.hostname, p = location.pathname;
    if (!USER_PAGE_RE.test(h)) return false;
    if (/(^|\.)docs\.google\.com$/i.test(h)) return /\/(pub|pubhtml)\b|\/d\/e\//.test(p);
    if (/(^|\.)script\.google\.com$/i.test(h)) return /\/macros\//.test(p);
    return true;
  }

  // Student-made pages (Google Sites, Apps Script web apps, published Docs) are a common
  // place to hide unblocked games. Checked twice: when the page is ready and once it settles.
  function scanStudentPage(madeByStudents) {
    let done = false;
    const hostOf = (u) => { try { return new URL(u, location.href).hostname; } catch { return ''; } };
    const scan = () => {
      if (done || stopped) return;
      const title = document.title || '';
      if (GAME_PAGE_RE.test(title)) { done = true; return stop('games'); }
      const heads = [...document.querySelectorAll('h1, h2, h3, [role="heading"]')].slice(0, 30).map((h) => h.textContent.slice(0, 120)).join(' | ');
      const headSign = GAME_PAGE_RE.test(heads);
      let gameLinks = 0;
      for (const el of document.querySelectorAll('iframe[src], a[href], embed[src], object[data]')) {
        const h = hostOf(el.src || el.href || el.data);
        if (h && GAME_HOST_RE.test(h)) gameLinks++;
        if (gameLinks >= 4) break;
      }
      if ((headSign && gameLinks >= 1) || gameLinks >= 4) { done = true; return stop('games'); }
      // The checks below are only for pages students publish themselves, never for normal
      // sites checked while protection is raised (a Khan Academy lesson called "Slope").
      if (!madeByStudents) return;
      // A copy of a well-known game: its name in the title plus something to play it in.
      const titleGames = title.match(POPULAR_GAME_RE) || [];
      if (titleGames.length && document.querySelector('canvas, iframe, embed, object, ruffle-player, ruffle-embed')) { done = true; return stop('games'); }
      // A hub listing many of them.
      const text = (heads + ' | ' + [...document.querySelectorAll('a, button, [role="link"]')].slice(0, 300).map((a) => (a.textContent || '').slice(0, 60)).join(' | '));
      const names = new Set((text.match(POPULAR_GAME_RE) || []).map((n) => n.toLowerCase().replace(/\s+/g, ' ')));
      if (names.size >= 3) { done = true; stop('games'); }
    };
    if (document.readyState === 'loading') addEventListener('DOMContentLoaded', scan, { once: true }); else scan();
    addEventListener('load', () => setTimeout(scan, 2500), { once: true });
  }

  chrome.storage.session.get('pageState').then(({ pageState: state }) => {
    if (state && state.paused) return;
    const sw = (state && state.switches) || { blockCloaking: true, blockProxies: true };
    if (cloakFrame && sw.blockCloaking) watchCloaking();
    // Student-made pages: Google Sites and friends, free project hosts that are open to this
    // student (CS Group), or every page while adaptive protection is raised.
    const onProjectHost = !!(state && (state.projectHosts || []).some((d) => location.hostname === d || location.hostname.endsWith('.' + d)));
    // While protection is raised every page is checked, except Google's own apps (a student's
    // Doc, Gmail or Classroom), where only published pages ever count.
    const googleApp = /(^|\.)google\.com$/i.test(location.hostname) && !isPublishedPage();
    const studentPage = isPublishedPage() || onProjectHost || (!!(state && state.scanAll) && !googleApp);
    const scanning = webPage && sw.scanStudentPages !== false && state && state.mode === 'enforce';
    checkGameCode = !!scanning;
    checkEmulators = !!scanning && studentPage;
    checkProxies = !!sw.blockProxies;
    if (webPage && (sw.blockProxies || checkGameCode)) watchProxies();
    if (scanning && isTop && studentPage) scanStudentPage(isPublishedPage() || onProjectHost);
    if (webPage && isTop && sw.blockRightClick) {
      addEventListener('contextmenu', (e) => e.preventDefault(), true);
    }
  });

  // Sound controls for the cwOS bar: what's playing, whether it's playing, and play/pause.
  // Audio and video on the page are used directly when there are any (YouTube, most sites).
  // Sites that keep their audio outside the page (Spotify and others) are driven through
  // their own play button, whose label also tells us whether it's playing.
  const SITE_BUTTONS = [
    '[data-testid="control-button-playpause"]',                       // Spotify
    '#play-pause-button',                                              // YouTube Music
    '.ytp-play-button',                                                // YouTube
    '[data-testid="playback-play"], [data-testid="playback-pause"], button.playback-play__play, button.playback-play__pause', // Apple Music
    'music-button[icon-name="pause"], music-button[icon-name="play"]', // Amazon Music
    '.playControls__play, .playControl',                               // SoundCloud
    '[data-test="play-button"], [data-test="pause-button"]',           // Tidal
    'button[aria-label="Pause"], button[aria-label="Play"]'            // Pandora and others
  ];
  const mediaEls = () => [...document.querySelectorAll('video, audio')].filter((m) => m.currentTime > 0 || !m.paused);
  const label = (b) => `${b.getAttribute('aria-label') || ''} ${b.getAttribute('title') || ''} ${b.getAttribute('data-title-no-tooltip') || ''} ${b.getAttribute('icon-name') || ''} ${b.getAttribute('data-testid') || ''} ${b.getAttribute('data-test') || ''} ${b.className || ''}`.toLowerCase();
  function siteButton() {
    for (const sel of SITE_BUTTONS) {
      const found = [...document.querySelectorAll(sel)].filter((b) => b.getClientRects().length);
      if (found.length) return found;
    }
    return [];
  }
  // true / false when we can tell, undefined when we can't.
  function playState() {
    const els = mediaEls();
    if (els.length) return els.some((m) => !m.paused && !m.ended);
    const ps = navigator.mediaSession && navigator.mediaSession.playbackState;
    if (ps === 'playing') return true;
    if (ps === 'paused') return false;
    const btns = siteButton();
    if (btns.length) {
      // The label on the button is what it would do: "Pause" means it's playing now.
      const l = label(btns[0]).replace(/playpause|play-pause|playback-play\b/g, '');
      if (/\bpause\b|__pause|playback-pause|pause-button|\bplaying\b/.test(l)) return true;
      if (/\bplay\b|play_arrow|playback-play__play|play-button/.test(l)) return false;
    }
    return undefined;
  }
  chrome.runtime.onMessage.addListener((msg, sender, reply) => {
    if (!msg || msg.type !== 'rosMedia') return false;
    const meta = navigator.mediaSession && navigator.mediaSession.metadata;
    const hasMedia = !!(meta && meta.title) || mediaEls().length > 0 || siteButton().length > 0;
    // Only frames with something to play answer, so an embedded player isn't hidden by its page.
    if (!hasMedia) return false;
    if (msg.action === 'info') {
      const art = meta && meta.artwork && meta.artwork.length ? meta.artwork[meta.artwork.length - 1].src : '';
      reply({ has: true, title: meta ? meta.title : '', artist: meta ? meta.artist : '', art, playing: playState() });
      return false;
    }
    if (msg.action === 'toggle') {
      let was = playState();
      if (was === undefined) was = !!msg.audible;
      const els = mediaEls();
      let acted = false;
      if (els.length) {
        if (was) els.forEach((m) => { if (!m.paused) m.pause(); });
        else { const m = els.find((x) => x.currentTime > 0) || els[0]; m.play().catch(() => {}); }
        acted = true;
      } else {
        const btns = siteButton();
        // Pick the button that does what we want when a site shows separate Play and Pause buttons.
        const want = was ? /pause/ : /play/;
        const btn = btns.find((b) => want.test(label(b))) || btns[0];
        if (btn) { btn.click(); acted = true; }
      }
      if (!acted) { reply({ ok: false }); return false; }
      setTimeout(() => { const now = playState(); reply({ ok: true, playing: now === undefined ? !was : now }); }, 350);
      return true;
    }
    return false;
  });
})();
