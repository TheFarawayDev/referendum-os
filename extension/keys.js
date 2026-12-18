// cwOS: blocks Chrome's own keyboard shortcuts that open browser tools or get around cwOS
// (developer tools, view source, history, downloads, bookmarks, the Chrome menu and so on).
// By TheFarawayDev.
//
// Only Chrome's default action is stopped. The page still gets the key first, so Google Docs
// keeps Ctrl+H (find and replace), Ctrl+J (justify) and the rest: if the page handles the
// key itself, cwOS leaves it alone.
//
// Chrome reserves a few shortcuts that no extension can stop (new window, new tab,
// incognito, close tab, switch tab). cwOS deals with what those open instead: new tabs open
// cwOS, extra windows fold back into the cwOS window, and incognito is turned off by policy.
(() => {
  if (window.__rosKeys) return;
  window.__rosKeys = true;

  const own = location.protocol === 'chrome-extension:';
  let on = true;
  const read = () => chrome.storage.session.get('pageState').then(({ pageState: st }) => {
    on = !(st && st.paused) && !(st && st.switches && st.switches.blockChromeShortcuts === false);
  }).catch(() => {});
  read();
  chrome.storage.onChanged.addListener((c, area) => { if (area === 'session' && c.pageState) read(); });

  // [key, ctrl/cmd, shift, alt, what it does in Chrome]
  const BLOCK = [
    ['F12', 0, 0, 0, 'developer tools'],
    ['I', 1, 1, 0, 'developer tools'], ['J', 1, 1, 0, 'console'], ['C', 1, 1, 0, 'inspect element'], ['K', 1, 1, 0, 'console'],
    ['U', 1, 0, 0, 'view source'],
    ['S', 1, 0, 0, 'save page'],
    ['O', 1, 0, 0, 'open a file'],
    ['H', 1, 0, 0, 'history'],
    ['J', 1, 0, 0, 'downloads'],
    ['DELETE', 1, 1, 0, 'clear browsing data'], ['BACKSPACE', 1, 1, 0, 'clear browsing data'],
    ['B', 1, 1, 0, 'bookmarks bar'], ['O', 1, 1, 0, 'bookmark manager'],
    ['D', 1, 0, 0, 'bookmark this page'], ['D', 1, 1, 0, 'bookmark all tabs'],
    ['L', 1, 0, 0, 'address bar'], ['D', 0, 0, 1, 'address bar'], ['F6', 0, 0, 0, 'address bar'],
    ['A', 1, 1, 0, 'tab search'],
    ['E', 0, 0, 1, 'Chrome menu'], ['F', 0, 0, 1, 'Chrome menu'], ['F10', 0, 0, 0, 'Chrome menu'],
    ['M', 1, 1, 0, 'switch profile'],
    ['ESCAPE', 0, 1, 0, 'task manager'],
    ['F7', 0, 0, 0, 'caret browsing']
  ];
  const match = (e) => {
    const k = (e.key || '').length === 1 ? e.key.toUpperCase() : (e.key || '').toUpperCase();
    const ctrl = e.ctrlKey || e.metaKey;
    return BLOCK.find(([key, c, s, a]) => key === k && !!c === ctrl && !!s === e.shiftKey && !!a === e.altKey);
  };

  const TOOLS = ['developer tools', 'console', 'inspect element', 'view source', 'clear browsing data', 'task manager'];
  let lastNote = 0;
  // Last in line: runs after the page's own handlers, and only stops Chrome's default.
  addEventListener('keydown', (e) => {
    if (!on || e.defaultPrevented || !e.isTrusted) return;
    const hit = match(e);
    if (!hit) return;
    e.preventDefault();
    // cwOS has its own History and Downloads pages: take the student there instead.
    if (own && (hit[4] === 'history' || hit[4] === 'downloads')) {
      const view = hit[4] === 'history' ? 'history' : 'downloads';
      if (location.pathname.endsWith('/home.html')) location.hash = '#' + view;
      else location.href = chrome.runtime.getURL('home.html') + '?noboot=1#' + view;
      return;
    }
    // Only tries at browser tools are logged, not everyday keys like Ctrl+S.
    if (TOOLS.includes(hit[4]) && Date.now() - lastNote > 4000 && window.top === window) {
      lastNote = Date.now();
      try { chrome.runtime.sendMessage({ type: 'logBlock', reason: 'shortcut', host: hit[4] }); } catch {}
    }
  }, false);
})();
