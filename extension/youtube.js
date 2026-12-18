// cwOS YouTube settings: hide comments, hide Shorts (and open them as normal videos),
// and focus mode (no recommendations). Restricted Mode itself is a network rule.
// By TheFarawayDev.
(() => {
  chrome.storage.session.get('pageState').then(({ pageState: state }) => {
    if (!state || state.paused || !state.switches) return;
    const sw = state.switches;
    const html = document.documentElement;
    // Searches for ways around the filter (same list as Google; must match policy.js).
    const BYPASS_SEARCH_RE = /\b(unblock(ed|er|ing)?\s+(games?|sites?|websites?|youtube|tiktok|discord|instagram|roblox|minecraft|everything|proxy|links?)|(games?|sites?|proxy|proxies|links?)\s+unblocked(?!\s+by)|unblocked\s*\d+|\b[\w.]+\s+unblocked(\s+(\d+|games?|online|free|at\s+school|for\s+school|wtf|ez))?\s*$|(bypass|get\s+(around|past)|disable|turn\s+off|uninstall|remove|kill|break|hack|delete|escape|evade|trick)\s+(the\s+|my\s+|a\s+)?(go\s*guardian|lightspeed|securly|hapara|linewize|gaggle|iboss|aristotle|blocksi|contentkeeper|cisco\s+umbrella|cwOS|classward|rOS|referendum(\s*os)?|school\s+(filter|blocker|block|wi-?fi|chromebook|admin|restrictions?)|chromebook\s+(filter|restrictions?|admin)|web\s*filter|content\s+filter|extension|admin\s+(block|restrictions?)|blocker|filter)|(proxy|proxies|vpn|unblocker)\s+(for|on|at|that\s+works\s+(on|at))\s+(school|chromebooks?|school\s+chromebooks?)|school\s*(proxy|proxies|vpn|unblocker|bypass)|(classroom|class)\s*6x|\b(ubg|ugs)\s*\d*\b|(chromebook|school\s+laptop)\s+(jailbreak|exploit|unenroll(ment)?|hack|devmode|dev\s+mode)|unenroll(ing)?\s+(a\s+|my\s+)?(school\s+)?chromebook|\b(sh1mmer|shimmer\s+exploit|ltbeef|ricemmer|badrecovery|e-?halcyon|kv5|cryptosmite|br1ck|icarus\s+exploit)\b|(titanium\s*network|holy\s*unblocker|interstellar\s+proxy|doge\s+unblocker|ultraviolet\s+proxy|rammerhead|womginx|alloy\s+proxy|incognito\s+proxy|space\s+proxy|nebula\s+proxy|kazwire|metallic\s+proxy))/i;
    const checkSearch = () => {
      if (sw.blockBypassSearches === false || location.pathname !== '/results') return;
      const q = new URL(location.href).searchParams.get('search_query') || '';
      if (q && BYPASS_SEARCH_RE.test(q)) location.replace(`${chrome.runtime.getURL('blocked.html')}#!search!${encodeURIComponent(q.slice(0, 200))}`);
    };
    checkSearch();
    addEventListener('yt-navigate-finish', checkSearch);
    if (sw.youtubeHideComments) html.classList.add('ros-yt-nocomments');
    if (sw.youtubeFocus) html.classList.add('ros-yt-focus');
    if (!sw.youtubeHideShorts) return;
    html.classList.add('ros-yt-noshorts');
    // A Shorts link opens as an ordinary video page instead of the endless Shorts feed.
    const fixShorts = () => {
      const m = location.pathname.match(/^\/shorts\/([\w-]{6,})/);
      if (m) location.replace(`/watch?v=${m[1]}`);
    };
    fixShorts();
    addEventListener('yt-navigate-start', fixShorts);
    addEventListener('yt-navigate-finish', fixShorts);
    addEventListener('popstate', fixShorts);
  });
})();
