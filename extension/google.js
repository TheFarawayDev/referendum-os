// cwOS Google guard. By TheFarawayDev.
// - Keeps Search on the plain Web results view (udm=14), which has no AI Overview,
//   and sends AI Mode back to it. Turns SafeSearch on.
// - Hides results for sites the student can't open, with a short notice.
(() => {
  const WEB_VIEW = '14';
  // Google's AI views by udm number; must match AI_VIEWS in policy.js (a unit test checks this).
  const AI_VIEWS = ['50', '51', '56', '57', '58'];
  const AI_LINK = 'a[href*="udm=50"], a[href*="udm=51"], a[href*="udm=56"], a[href*="udm=57"], a[href*="udm=58"], [data-udm="50"], [data-udm="51"], [data-udm="58"]';
  const AI_HEADING = /^ai overviews?$/i;
  const AI_MODE_TEXT = /^(ai mode|dive deeper in ai mode|ask ai mode|try ai mode|start ai mode|ask a follow-?up|show step-by-step|step-by-step answers?|web guide)$/i;
  // Recommendation blocks on the results page. Search results themselves stay.
  const RECOMMENDATION_HEADING = /^(people also ask|people also search(ed)? for|related searches|searches related to.*|things to know|trending searches|people also watch|others searched|also searched for|related topics|explore more|short videos|discussions and forums|what people are saying|more to ask|you might also like|recommended for you|popular on (youtube|tiktok|instagram)|also asked)$/i;
  const SEARCH_PAGE = /^\/(search)?$|^\/webhp$|^\/imghp$/;
  // Must match BYPASS_SEARCH_RE in policy.js (a unit test checks this).
  const BYPASS_SEARCH_RE = /\b(unblock(ed|er|ing)?\s+(games?|sites?|websites?|youtube|tiktok|discord|instagram|roblox|minecraft|everything|proxy|links?)|(games?|sites?|proxy|proxies|links?)\s+unblocked(?!\s+by)|unblocked\s*\d+|\b[\w.]+\s+unblocked(\s+(\d+|games?|online|free|at\s+school|for\s+school|wtf|ez))?\s*$|(bypass|get\s+(around|past)|disable|turn\s+off|uninstall|remove|kill|break|hack|delete|escape|evade|trick)\s+(the\s+|my\s+|a\s+)?(go\s*guardian|lightspeed|securly|hapara|linewize|gaggle|iboss|aristotle|blocksi|contentkeeper|cisco\s+umbrella|cwOS|classward|rOS|referendum(\s*os)?|school\s+(filter|blocker|block|wi-?fi|chromebook|admin|restrictions?)|chromebook\s+(filter|restrictions?|admin)|web\s*filter|content\s+filter|extension|admin\s+(block|restrictions?)|blocker|filter)|(proxy|proxies|vpn|unblocker)\s+(for|on|at|that\s+works\s+(on|at))\s+(school|chromebooks?|school\s+chromebooks?)|school\s*(proxy|proxies|vpn|unblocker|bypass)|(classroom|class)\s*6x|\b(ubg|ugs)\s*\d*\b|(chromebook|school\s+laptop)\s+(jailbreak|exploit|unenroll(ment)?|hack|devmode|dev\s+mode)|unenroll(ing)?\s+(a\s+|my\s+)?(school\s+)?chromebook|\b(sh1mmer|shimmer\s+exploit|ltbeef|ricemmer|badrecovery|e-?halcyon|kv5|cryptosmite|br1ck|icarus\s+exploit)\b|(titanium\s*network|holy\s*unblocker|interstellar\s+proxy|doge\s+unblocker|ultraviolet\s+proxy|rammerhead|womginx|alloy\s+proxy|incognito\s+proxy|space\s+proxy|nebula\s+proxy|kazwire|metallic\s+proxy))/i;
  const BLOCKED_PAGE = chrome.runtime.getURL('blocked.html');
  function bypassSearch(sw) {
    if (sw.blockBypassSearches === false) return false;
    const q = new URL(location.href).searchParams.get('q') || '';
    if (!q || !BYPASS_SEARCH_RE.test(q)) return false;
    location.replace(`${BLOCKED_PAGE}#!search!${encodeURIComponent(q.slice(0, 200))}`);
    return true;
  }

  function matches(host, d) {
    return host === d || host.endsWith('.' + d);
  }

  function fixUrl(sw) {
    const url = new URL(location.href);
    if (!url.searchParams.get('q')) return false;
    let changed = false;
    const udm = url.searchParams.get('udm');
    if ((sw.blockAiMode && AI_VIEWS.includes(udm)) || (sw.hideAiOverviews && !udm && !url.searchParams.get('tbm'))) {
      url.searchParams.set('udm', WEB_VIEW);
      changed = true;
    }
    if (sw.safeSearch !== false && url.searchParams.get('safe') !== 'active') {
      url.searchParams.set('safe', 'active');
      changed = true;
    }
    if (changed) location.replace(url.toString());
    return changed;
  }

  function resultHost(a) {
    try {
      let u = new URL(a.href, location.href);
      if (/(^|\.)google\.[a-z.]+$/.test(u.hostname) && u.pathname === '/url') {
        u = new URL(u.searchParams.get('q') || u.searchParams.get('url') || '');
      }
      return u.hostname.toLowerCase();
    } catch {
      return '';
    }
  }

  function resultBlock(a, rso) {
    const known = a.closest('.MjjYud, .g, [data-sokoban-container]');
    if (known && rso.contains(known)) return known;
    let el = a;
    while (el.parentElement && el.parentElement !== rso) el = el.parentElement;
    return el;
  }

  // Lens: the camera button in the search box and "Search with Google Lens" links.
  function hideLens(root) {
    root.querySelectorAll('[aria-label="Search by image"], [aria-label*="Google Lens" i], [aria-label*="Search with Lens" i], a[href*="lens.google"], [jsname][data-base-lens-url], [data-lens-url]')
      .forEach((el) => (el.closest('[role="button"], button, a') || el).setAttribute('data-ros-hide', ''));
  }

  function hideRecommendations(root) {
    root.querySelectorAll('h2, h3, [role="heading"], span[role="heading"], div[aria-level]').forEach((el) => {
      if (el.hasAttribute('data-ros-rec')) return;
      el.setAttribute('data-ros-rec', '');
      if (!RECOMMENDATION_HEADING.test((el.textContent || '').trim())) return;
      let block = el;
      for (let i = 0; i < 12 && block.parentElement; i++) {
        const p = block.parentElement;
        if (p === document.body || ['rso', 'center_col', 'rcnt', 'search', 'botstuff', 'bres'].includes(p.id)) break;
        block = p;
        if (block.matches('.MjjYud, [data-hveid], [data-initq], #brs, .related-question-pair') && block.offsetHeight > 60) break;
      }
      if (!block.querySelector('#rso, textarea[name="q"], input[name="q"]')) block.setAttribute('data-ros-hide', '');
    });
    // Related searches at the bottom of the page
    ['#brs', '#bres', '[data-abe]', '.oIk2Cb', '[jsname="Cpkphb"]'].forEach((sel) =>
      root.querySelectorAll(sel).forEach((el) => { if (!el.querySelector('#rso')) el.setAttribute('data-ros-hide', ''); }));
  }

  // With an empty search box, Google's dropdown is all trending and suggested searches.
  function watchEmptyBox() {
    const sync = () => {
      const box = document.querySelector('textarea[name="q"], input[name="q"]');
      document.documentElement.classList.toggle('ros-empty-q', !box || !box.value.trim());
    };
    document.addEventListener('input', sync, true);
    document.addEventListener('focusin', sync, true);
    sync();
  }

  // AI Mode and the other AI views: their tabs, links and "Dive deeper" buttons.
  function hideAiMode(root) {
    root.querySelectorAll(AI_LINK).forEach((a) => a.setAttribute('data-ros-hide', ''));
    // Only elements not looked at before (the selector skips the rest without touching them).
    root.querySelectorAll('a:not([data-ros-ai]), button:not([data-ros-ai]), [role="button"]:not([data-ros-ai]), [role="link"]:not([data-ros-ai]), [role="tab"]:not([data-ros-ai])').forEach((el) => {
      el.setAttribute('data-ros-ai', '');
      if (AI_MODE_TEXT.test((el.textContent || el.getAttribute('aria-label') || '').trim())) el.setAttribute('data-ros-hide', '');
    });
  }
  // The AI Overview box at the top of the results.
  function hideAiOverview(root) {
    root.querySelectorAll('h1:not([data-ros-seen]), h2:not([data-ros-seen]), h3:not([data-ros-seen]), [role="heading"]:not([data-ros-seen])').forEach((el) => {
      el.setAttribute('data-ros-seen', '');
      if (!AI_HEADING.test((el.textContent || '').trim())) return;
      let block = el;
      for (let i = 0; i < 10 && block.parentElement; i++) {
        const p = block.parentElement;
        if (p === document.body || ['rso', 'center_col', 'rcnt', 'search'].includes(p.id)) break;
        block = p;
        if (block.matches('[data-hveid]') && block.offsetHeight > 120) break;
      }
      if (!block.querySelector('#rso, textarea[name="q"], input[name="q"]')) block.setAttribute('data-ros-hide', '');
    });
  }

  const hostCache = new Map();
  function filterResults(state) {
    const rso = document.getElementById('rso');
    if (!rso) return;
    const open = (host) => {
      if (hostCache.has(host)) return hostCache.get(host);
      const ok = !state.blocked.some((d) => matches(host, d)) && state.allowed.some((d) => matches(host, d));
      hostCache.set(host, ok);
      return ok;
    };
    rso.querySelectorAll('a[href]:not([data-ros-checked])').forEach((a) => {
      a.setAttribute('data-ros-checked', '');
      if (!a.querySelector('h3')) return;
      const host = resultHost(a);
      if (!host || open(host)) return;
      resultBlock(a, rso).setAttribute('data-ros-filtered', '');
    });
    const hidden = rso.querySelectorAll('[data-ros-filtered]').length;
    let note = document.getElementById('ros-note');
    if (!hidden) return note && note.remove();
    if (!note) {
      note = document.createElement('div');
      note.id = 'ros-note';
      rso.parentElement.insertBefore(note, rso);
    }
    note.textContent = `cwOS · ${hidden} result${hidden === 1 ? '' : 's'} hidden because ${hidden === 1 ? 'it is' : 'they are'} not on your approved list`;
  }

  chrome.storage.session.get('pageState').then(({ pageState: state }) => {
    if (!state || !state.switches || state.paused) return;
    if (!SEARCH_PAGE.test(location.pathname)) return; // Maps, Doodles and so on: nothing to do here
    const sw = state.switches;
    if (location.pathname === '/search') {
      if (bypassSearch(sw)) return;
      if (fixUrl(sw)) return;
    }
    const html = document.documentElement;
    html.classList.add('ros-google');
    if (sw.hideSearchRecommendations !== false) { html.classList.add('ros-norecs'); watchEmptyBox(); }
    if (sw.closeGoogleLoopholes !== false) html.classList.add('ros-nolens');
    // Batch page changes into one pass per animation frame, and only look inside the results area.
    let queued = false;
    const run = () => {
      queued = false;
      const area = document.getElementById('rcnt') || document.getElementById('center_col') || document.body;
      if (!area) return;
      if (sw.blockAiMode) hideAiMode(document.body);
      if (sw.hideAiOverviews) hideAiOverview(document.body);
      if (sw.closeGoogleLoopholes !== false) hideLens(document.body);
      if (sw.hideSearchRecommendations !== false) hideRecommendations(area);
      if (sw.filterSearchResults && location.pathname === '/search') filterResults(state);
    };
    // At most one pass every 150 ms while Google builds the page, so typing and scrolling stay smooth.
    let last = 0;
    const schedule = () => {
      if (queued) return;
      queued = true;
      const wait = Math.max(0, 150 - (performance.now() - last));
      setTimeout(() => requestAnimationFrame(() => { last = performance.now(); run(); }), wait);
    };
    const start = () => {
      run();
      const obs = new MutationObserver(schedule);
      obs.observe(document.body, { childList: true, subtree: true });
      // Results are in place shortly after load; stop watching to save power. New results
      // (Google loads more as you scroll) still get one pass on scroll.
      addEventListener('load', () => setTimeout(() => { run(); obs.disconnect(); addEventListener('scroll', schedule, { passive: true }); }, 4000), { once: true });
    };
    if (document.body) start();
    else document.addEventListener('DOMContentLoaded', start, { once: true });
  });
})();
