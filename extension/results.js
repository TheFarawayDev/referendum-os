// cwOS results page: Google's Web, Images, Videos and News results shown in cwOS's own layout.
// Google still does the searching; this reads the results off Google's page and shows them
// as cwOS cards, with the scope tabs, a "did you mean", pages, and the cwOS protections in view.
// If Google's page can't be read (a layout cwOS doesn't know yet), Google's own page shows.
// Switch: rosResults. Students can flip back to Google's layout from the page.
// By TheFarawayDev.
(() => {
  if (window.top !== window || location.pathname !== '/search') return;
  const url = new URL(location.href);
  const q = (url.searchParams.get('q') || '').trim();
  // Which tab: Web (udm=14), Images (udm=2), Videos (udm=7) or News (tbm=nws).
  const SCOPE = url.searchParams.get('tbm') === 'nws' || url.searchParams.get('udm') === '12' ? 'news'
    : url.searchParams.get('udm') === '2' || url.searchParams.get('tbm') === 'isch' ? 'images'
    : url.searchParams.get('udm') === '7' || url.searchParams.get('tbm') === 'vid' ? 'videos'
    : url.searchParams.get('udm') === '14' && !url.searchParams.get('tbm') ? 'web' : '';
  if (!q || !SCOPE) return;
  if (sessionStorage.getItem('rosGoogleLayout') === '1') return;
  const html = document.documentElement;
  // Hide Google's page straight away so it doesn't flash; shown again if cwOS can't read it.
  html.classList.add('ros-results');
  const giveUp = () => { html.classList.remove('ros-results'); host && host.remove(); };
  const failSafe = setTimeout(giveUp, 9000);

  const LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><polygon points="32,3.5 56.7,17.75 56.7,46.25 32,60.5 7.3,46.25 7.3,17.75" fill="#16181b" stroke="#16181b" stroke-width="3" stroke-linejoin="round"/><polygon points="32,6.6 54,19.3 54,44.7 32,57.4 10,44.7 10,19.3" fill="none" stroke="#9fd4ff" stroke-opacity=".35" stroke-width="1.2"/><polygon points="32,14 47.6,23 32,32 16.4,23" fill="#d7ecff"/><polygon points="32,19.5 38.1,23 32,26.5 25.9,23" fill="#9fd4ff"/><polygon points="16.4,23 32,32 32,50 16.4,41" fill="#9fd4ff"/><polygon points="32,32 47.6,23 47.6,41 32,50" fill="#5f9fd6"/><polygon points="40.6,36.8 47.6,32.8 47.6,41 40.6,45" fill="#16181b"/></svg>';
  const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICON = {
    search: I('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    clear: I('<path d="M7 7l10 10M17 7 7 17"/>'),
    shield: I('<path d="M12 3 5 6v6c0 4.4 3 8 7 9 4-1 7-4.6 7-9V6z"/><path d="m9 12 2 2 4-4"/>'),
    left: I('<path d="m15 6-6 6 6 6"/>'),
    right: I('<path d="m9 6 6 6-6 6"/>'),
    layout: I('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h16M9 9v11"/>'),
    lock: I('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    link: I('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    check: I('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    up: I('<path d="m6 14 6-6 6 6"/>')
  };

  const CSS = `
  :host { all: initial; display: block; min-height: 100vh; background: var(--bg); color: var(--ink); font: 14px/1.5 "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    --bg: #16181b; --side: #1b1d21; --card: #1f2226; --card2: #262a2f; --line: rgba(255,255,255,.07); --line2: rgba(255,255,255,.12);
    --ink: #e9ecef; --ink2: #c3c8cf; --muted: #8f97a1; --faint: #646c76; --acc: #9fd4ff; --acc-ink: #0d1b26; --acc-rgb: 159,212,255; --link: #a8d8ff; --visited: #c8b6ff; }
  * { box-sizing: border-box; }
  a { color: inherit; text-decoration: none; }
  .top { position: sticky; top: 0; z-index: 5; background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(14px); border-bottom: 1px solid var(--line); }
  /* Header, tabs, results and footer share one grid: logo | results (search box above) | side. */
  .bar, .tabs, main, footer { max-width: 1320px; margin: 0 auto; padding: 0 28px; display: grid; grid-template-columns: 190px minmax(0, 720px) minmax(240px, 280px); column-gap: 36px; }
  .bar { padding-top: 14px; align-items: center; }
  .bar .glayout { justify-self: start; }
  .brand { display: flex; align-items: center; gap: 10px; font-weight: 700; letter-spacing: -.01em; }
  .brand svg { width: 34px; height: 34px; display: block; flex: none; }
  .brand .lk-div { width: 1px; height: 28px; background: var(--line2); flex: none; }
  .brand .lk-school { height: 34px; max-width: 120px; object-fit: contain; flex: none; border-radius: 9px; padding: 4px 9px; box-sizing: border-box; }
  .lk-school[data-plate="white"] { background: #fff; box-shadow: 0 0 0 1px rgba(0,0,0,.08); } .lk-school[data-plate="dark"] { background: #15171a; box-shadow: 0 0 0 1px rgba(255,255,255,.1); } .lk-school[data-plate="none"] { padding: 0; }
  .brand.split > div { display: none; }
  .brand small { display: block; font-weight: 500; font-size: 11.5px; color: var(--muted); letter-spacing: 0; }
  polygon[fill="#9fd4ff"] { fill: var(--lg-face, var(--acc)); } polygon[fill="#d7ecff"] { fill: var(--lg-top, #d7ecff); }
  polygon[fill="#5f9fd6"] { fill: var(--lg-side, #5f9fd6); } polygon[stroke="#9fd4ff"] { stroke: var(--lg-ring, var(--acc)); stroke-opacity: 1; }
  form { display: flex; align-items: center; gap: 10px; height: 48px; padding: 0 6px 0 16px; border-radius: 14px; background: var(--card); border: 1px solid var(--line2); transition: border-color .2s, box-shadow .2s; }
  form:focus-within { border-color: rgba(var(--acc-rgb), .6); box-shadow: 0 0 0 4px rgba(var(--acc-rgb), .12); }
  form > svg { width: 18px; height: 18px; color: var(--acc); flex: none; }
  input { flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: none; color: var(--ink); font: 16px "Inter", system-ui, sans-serif; }
  input::-webkit-search-cancel-button { display: none; }
  .x { width: 30px; height: 30px; border: 0; border-radius: 8px; background: none; color: var(--muted); display: grid; place-items: center; cursor: pointer; }
  .x:hover { background: var(--card2); color: var(--ink); } .x svg { width: 14px; height: 14px; }
  .go { height: 36px; padding: 0 16px; border: 0; border-radius: 10px; background: var(--acc); color: var(--acc-ink); font: 650 13.5px system-ui, sans-serif; cursor: pointer; }
  .go:hover { filter: brightness(1.06); }
  .glayout { display: inline-flex; align-items: center; gap: 7px; height: 34px; padding: 0 12px; border-radius: 10px; border: 1px solid var(--line2); color: var(--ink2); font-size: 12.5px; cursor: pointer; background: none; font-family: inherit; white-space: nowrap; }
  .glayout:hover { background: var(--card); color: var(--ink); } .glayout svg { width: 15px; height: 15px; }
  .tabs { padding-top: 8px; } .tabs > div { grid-column: 2; display: flex; gap: 4px; }
  .tabs a { position: relative; padding: 8px 14px 12px; color: var(--muted); font-weight: 600; font-size: 13px; border-radius: 8px 8px 0 0; }
  .tabs a:hover { color: var(--ink); background: var(--card); }
  .tabs a.on { color: var(--acc); }
  .tabs a.on::after { content: ""; position: absolute; left: 10px; right: 10px; bottom: -1px; height: 3px; border-radius: 3px 3px 0 0; background: var(--acc); }
  main { padding-top: 22px; padding-bottom: 60px; } main > .list { grid-column: 2; } main > aside { grid-column: 3; }
  .meta { color: var(--muted); font-size: 12.5px; margin: 0 0 14px; display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; }
  .fix { padding: 12px 14px; border-radius: 12px; background: var(--card); border: 1px solid var(--line); margin-bottom: 16px; font-size: 14px; color: var(--ink2); }
  .fix a { color: var(--link); font-weight: 600; } .fix a:hover { text-decoration: underline; }
  .note { display: flex; align-items: center; gap: 10px; padding: 10px 14px; margin-bottom: 16px; border-radius: 12px; background: rgba(var(--acc-rgb), .08); border: 1px solid rgba(var(--acc-rgb), .22); color: var(--ink2); font-size: 13px; }
  .note svg { width: 17px; height: 17px; color: var(--acc); flex: none; }
  ol { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
  li { padding: 14px 16px 15px; border-radius: 14px; background: var(--card); border: 1px solid var(--line); transition: border-color .15s, transform .15s, background .15s; animation: in .35s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--i, 0) * 28ms); }
  @keyframes in { from { opacity: 0; transform: translateY(6px); } }
  li:hover { border-color: rgba(var(--acc-rgb), .35); background: color-mix(in srgb, var(--card) 85%, var(--card2)); }
  :host(.light) li, :host(.light) .card, :host(.light) form { box-shadow: 0 1px 2px rgba(0,0,0,.05); }
  /* Videos and News: a picture beside each result. */
  li.media { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 16px; align-items: start; }
  li.media.news { grid-template-columns: minmax(0, 1fr) 132px; }
  li.media.news .thumb { order: 2; aspect-ratio: 1; }
  .thumb { position: relative; display: block; width: 100%; aspect-ratio: 16 / 9; border-radius: 10px; overflow: hidden; background: var(--card2); }
  .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .thumb .dur { position: absolute; right: 6px; bottom: 6px; padding: 1px 6px; border-radius: 6px; background: rgba(0,0,0,.78); color: #fff; font: 600 11.5px system-ui, sans-serif; }
  .thumb .play { position: absolute; inset: 0; display: grid; place-items: center; color: #fff; opacity: 0; transition: opacity .15s; background: rgba(0,0,0,.25); }
  li:hover .thumb .play { opacity: 1; } .thumb .play svg { width: 34px; height: 34px; }
  .when { color: var(--muted); font-size: 12.5px; margin: 0 0 4px; }
  li.media.news .acts { right: 160px; }
  li.media h3 { font-size: 17px; }
  /* Images: a grid of pictures. */
  ol.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 12px; }
  ol.grid li { padding: 0; overflow: hidden; display: flex; flex-direction: column; }
  ol.grid li a.pic { display: block; aspect-ratio: 4 / 3; background: var(--card2); overflow: hidden; }
  ol.grid li a.pic img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .25s; }
  ol.grid li:hover a.pic img { transform: scale(1.04); }
  ol.grid li .cap { padding: 9px 11px 11px; min-width: 0; }
  ol.grid li .cap b { display: block; font-size: 12.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  ol.grid li .cap span { display: block; font-size: 11.5px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  ol.grid li .acts { top: 8px; right: 8px; }
  main.wide > .list { grid-column: 2 / span 2; }
  main.wide > aside { display: none; }
  .site { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; min-width: 0; }
  .fav { width: 26px; height: 26px; border-radius: 8px; background: var(--card2); display: grid; place-items: center; flex: none; overflow: hidden; }
  .fav img { width: 16px; height: 16px; display: block; }
  .site b { display: block; font-size: 13px; font-weight: 600; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .site span { display: block; font-size: 12px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .site > div { min-width: 0; }
  h3 { margin: 0 0 4px; font-size: 18px; line-height: 1.35; font-weight: 600; letter-spacing: -.01em; }
  h3 a { color: var(--link); } h3 a:visited { color: var(--visited); } h3 a:hover { text-decoration: underline; text-underline-offset: 3px; }
  p.snip { margin: 0; color: var(--ink2); font-size: 14px; line-height: 1.55; }
  li { position: relative; outline: none; }
  li.kb { border-color: rgba(var(--acc-rgb), .7); box-shadow: 0 0 0 3px rgba(var(--acc-rgb), .16); }
  .acts { position: absolute; top: 12px; right: 12px; display: flex; gap: 4px; opacity: 0; transition: opacity .15s; }
  li:hover .acts, li.kb .acts, .acts:focus-within { opacity: 1; }
  .acts button { width: 30px; height: 30px; border: 0; border-radius: 9px; background: var(--card2); color: var(--ink2); display: grid; place-items: center; cursor: pointer; }
  .acts button:hover { color: var(--ink); background: color-mix(in srgb, var(--card2) 70%, var(--ink) 12%); }
  .acts button svg { width: 15px; height: 15px; }
  .acts button.done { color: #5fd38d; }
  .ftype { display: inline-block; margin-right: 8px; padding: 1px 6px; border-radius: 6px; font: 700 10.5px system-ui, sans-serif; letter-spacing: .03em; background: var(--card2); color: var(--ink2); vertical-align: 2px; }
  .skel { height: 118px; border-radius: 14px; border: 1px solid var(--line); background: linear-gradient(100deg, var(--card) 30%, var(--card2) 50%, var(--card) 70%); background-size: 300% 100%; animation: shimmer 1.3s linear infinite; }
  @keyframes shimmer { from { background-position: 100% 0; } to { background-position: -50% 0; } }
  .totop { position: fixed; right: 24px; bottom: 110px; width: 44px; height: 44px; border-radius: 14px; border: 1px solid var(--line2); background: var(--card); color: var(--ink); display: grid; place-items: center; cursor: pointer; box-shadow: 0 10px 30px rgba(0,0,0,.35); opacity: 0; transform: translateY(10px); pointer-events: none; transition: opacity .2s, transform .2s; }
  .totop.show { opacity: 1; transform: none; pointer-events: auto; }
  .totop svg { width: 18px; height: 18px; }
  .keys { color: var(--faint); font-size: 12px; } .keys kbd { font: 600 11px ui-monospace, Menlo, monospace; padding: 1px 5px; border-radius: 5px; background: var(--card2); color: var(--ink2); }
  .badge { display: inline-block; margin-left: 8px; padding: 1px 8px; border-radius: 999px; font: 600 11px system-ui, sans-serif; background: rgba(255,107,107,.14); color: #ff9a9a; vertical-align: 2px; }
  li.blocked h3 a { color: var(--muted); }
  .pages { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 26px; flex-wrap: wrap; }
  .pages a, .pages span { min-width: 38px; height: 38px; padding: 0 12px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; border-radius: 10px; border: 1px solid var(--line2); color: var(--ink2); font-weight: 600; font-size: 13px; }
  .pages a:hover { background: var(--card); color: var(--ink); }
  .pages span.on { background: var(--acc); color: var(--acc-ink); border-color: transparent; }
  .pages svg { width: 15px; height: 15px; }
  aside { display: flex; flex-direction: column; gap: 12px; }
  .card { padding: 16px; border-radius: 14px; background: var(--side); border: 1px solid var(--line); }
  .card h4 { margin: 0 0 10px; font-size: 12px; text-transform: none; color: var(--muted); font-weight: 600; letter-spacing: .02em; }
  .prot { display: flex; flex-direction: column; gap: 9px; font-size: 13px; color: var(--ink2); }
  .prot div { display: flex; align-items: center; gap: 9px; }
  .prot i { width: 8px; height: 8px; border-radius: 50%; background: #5fd38d; flex: none; }
  .prot i.off { background: var(--faint); }
  .related { display: flex; flex-wrap: wrap; gap: 6px; }
  .related a { padding: 6px 11px; border-radius: 999px; background: var(--card); border: 1px solid var(--line); font-size: 12.5px; color: var(--ink2); }
  .related a:hover { border-color: rgba(var(--acc-rgb), .4); color: var(--ink); }
  .empty { padding: 40px 24px; text-align: center; color: var(--muted); border-radius: 14px; background: var(--card); border: 1px solid var(--line); }
  .empty b { display: block; color: var(--ink); font-size: 17px; margin-bottom: 6px; }
  footer { padding-bottom: 40px; color: var(--faint); font-size: 12px; } footer > span { grid-column: 2; }
  .fav b { font: 700 12px system-ui, sans-serif; color: var(--ink2); }
  @media (max-width: 1180px) {
    .bar { grid-template-columns: auto minmax(0, 1fr) auto; column-gap: 16px; }
    .tabs, main, footer { grid-template-columns: minmax(0, 1fr); }
    .tabs > div, main > .list, footer > span { grid-column: 1; } aside { display: none; }
  }
  @media (max-width: 700px) { .brand small, .glayout span { display: none; } }
  `;

  let host = null, root = null;
  function build(theme, state) {
    host = document.createElement('ros-results');
    host.style.cssText = 'display:block;position:relative;z-index:1';
    root = host.attachShadow({ mode: 'closed' });
    const st = document.createElement('style'); st.textContent = CSS; root.append(st);
    // cwOS's theme: the same background, cards, text and accent as cwOS Home.
    if (theme) {
      const set = (k, v) => v && host.style.setProperty(k, v);
      set('--bg', theme.bg); set('--side', theme.side); set('--card', theme.card); set('--card2', theme.card2);
      set('--line', theme.line); set('--line2', theme.line2); set('--ink', theme.ink); set('--ink2', theme.ink2);
      set('--muted', theme.muted); set('--faint', theme.faint);
      set('--acc', theme.accent); set('--link', theme.accent); set('--acc-ink', theme.onAccent); set('--acc-rgb', theme.rgb);
      set('--visited', theme.light ? '#6b4fbf' : '#c8b6ff');
      if (theme.bg) { document.documentElement.style.setProperty('background', theme.bg, 'important'); if (document.body) document.body.style.setProperty('background', theme.bg, 'important'); }
      host.classList.toggle('light', !!theme.light);
      const lg = theme.logo || {};
      for (const k of ['base', 'face', 'top', 'side', 'ring']) if (lg[k]) host.style.setProperty('--lg-' + k, lg[k]);
    }
    const school = (theme && theme.school) || {};
    const sw = (state && state.switches) || {};
    const scopes = [['Web', { udm: '14' }], ['Images', { udm: '2' }], ['Videos', { udm: '7' }], ['News', { tbm: 'nws' }]];
    const scopeUrl = (p) => { const u = new URL('https://www.google.com/search'); u.searchParams.set('q', q); u.searchParams.set('safe', 'active'); for (const [k, v] of Object.entries(p)) u.searchParams.set(k, v); return u.toString(); };
    root.innerHTML += `
      <header class="top">
        <div class="bar">
          <a class="brand${school.logo ? ' split' : ''}" href="https://www.google.com/webhp?udm=14" title="cwOS Search · new search">${LOGO}${school.logo ? `<i class="lk-div"></i><img class="lk-school" alt="${esc(school.name || 'School')}" data-plate="${esc(school.plate || 'white')}" src="${esc(school.logo)}">` : ''}<div>cwOS Search<small>${esc((state && state.orgName) || 'Results from Google')}</small></div></a>
          <form role="search" action="https://www.google.com/search">
            ${ICON.search}
            <input name="q" type="search" value="${esc(q)}" aria-label="Search" autocomplete="off" spellcheck="false">
            ${SCOPE === 'news' ? '<input type="hidden" name="tbm" value="nws">' : `<input type="hidden" name="udm" value="${{ web: '14', images: '2', videos: '7' }[SCOPE]}">`}<input type="hidden" name="safe" value="active">
            <button class="x" type="button" aria-label="Clear">${ICON.clear}</button>
            <button class="go" type="submit">Search</button>
          </form>
          <button class="glayout" type="button" title="Show Google’s own layout for this tab">${ICON.layout}<span>Google’s layout</span></button>
        </div>
        <nav class="tabs"><div>${scopes.map(([n, p]) => `<a href="${esc(scopeUrl(p))}" class="${n.toLowerCase() === SCOPE ? 'on' : ''}">${n}</a>`).join('')}</div></nav>
      </header>
      <main class="${SCOPE === 'images' ? 'wide' : ''}">
        <section class="list"><div class="meta"></div><div class="fixes"></div><div class="notes"></div><ol aria-live="polite" class="${SCOPE === 'images' ? 'grid' : ''}"><div class="skel"></div><div class="skel"></div><div class="skel"></div></ol><nav class="pages"></nav></section>
        <aside>
          <div class="card"><h4>Protected search</h4><div class="prot">
            <div><i class="${sw.safeSearch !== false ? '' : 'off'}"></i>SafeSearch ${sw.safeSearch !== false ? 'on' : 'off'}</div>
            <div><i class="${sw.hideAiOverviews ? '' : 'off'}"></i>AI Overviews ${sw.hideAiOverviews ? 'off' : 'shown'}</div>
            <div><i class="${sw.blockAiMode ? '' : 'off'}"></i>AI Mode ${sw.blockAiMode ? 'off' : 'allowed'}</div>
            <div><i class="${sw.filterSearchResults ? '' : 'off'}"></i>${sw.filterSearchResults ? 'Only sites you can open' : 'All results shown'}</div>
            <div><i class="${sw.hideSearchRecommendations !== false ? '' : 'off'}"></i>${sw.hideSearchRecommendations !== false ? 'No suggested searches' : 'Suggested searches shown'}</div>
          </div></div>
          <div class="card rel" hidden><h4>Related</h4><div class="related"></div></div>
          <div class="card keys"><h4>Keys</h4><kbd>/</kbd> search · <kbd>↑</kbd> <kbd>↓</kbd> or <kbd>J</kbd> <kbd>K</kbd> move · <kbd>Enter</kbd> open</div>
        </aside>
      </main>
      <footer><span>Results from Google · shown by cwOS</span></footer>
      <button class="totop" type="button" aria-label="Back to top">${ICON.up}</button>`;
    const form = root.querySelector('form'), input = root.querySelector('input[name=q]');
    root.querySelector('.x').onclick = () => { input.value = ''; input.focus(); };
    form.addEventListener('submit', (e) => { if (!input.value.trim()) e.preventDefault(); });
    root.querySelector('.glayout').onclick = () => { sessionStorage.setItem('rosGoogleLayout', '1'); giveUp(); };
    // Keys: / searches again, arrows or J/K move between results, Enter opens one.
    let kb = -1;
    const items = () => [...root.querySelectorAll('ol > li')];
    const mark = (i) => {
      const all = items(); if (!all.length) return;
      kb = Math.max(0, Math.min(all.length - 1, i));
      all.forEach((li, k) => li.classList.toggle('kb', k === kb));
      all[kb].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    document.addEventListener('keydown', (e) => {
      const inField = /input|textarea/i.test((e.composedPath()[0] || {}).tagName || '');
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === '/' && !inField) { e.preventDefault(); input.focus(); input.select(); }
      else if (e.key === 'Escape' && inField) input.blur();
      else if (!inField && (e.key === 'ArrowDown' || e.key === 'j')) { e.preventDefault(); mark(kb + 1); }
      else if (!inField && (e.key === 'ArrowUp' || e.key === 'k')) { e.preventDefault(); mark(kb - 1); }
      else if (!inField && e.key === 'Enter' && kb >= 0) { const a = items()[kb] && items()[kb].querySelector('h3 a'); if (a) { e.preventDefault(); location.href = a.href; } }
    });
    // Copy link on each result.
    root.addEventListener('click', async (e) => {
      const b = e.target.closest && e.target.closest('button[data-copy]'); if (!b) return;
      try { await navigator.clipboard.writeText(b.dataset.copy); } catch { const ta = document.createElement('textarea'); ta.value = b.dataset.copy; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
      b.classList.add('done'); b.innerHTML = ICON.check; setTimeout(() => { b.classList.remove('done'); b.innerHTML = ICON.link; }, 1400);
    });
    const top = root.querySelector('.totop');
    top.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
    addEventListener('scroll', () => top.classList.toggle('show', scrollY > 600), { passive: true });
    // A site icon that doesn't load shows the site's first letter instead.
    root.addEventListener('error', (e) => {
      const img = e.target;
      if (img && img.tagName === 'IMG' && img.parentElement) img.parentElement.innerHTML = `<b>${esc((img.dataset.l || '?').toUpperCase())}</b>`;
    }, true);
    (document.body || document.documentElement).prepend(host);
  }

  function ftype(u) {
    const m = /\.(pdf|docx?|pptx?|xlsx?|csv|txt)(?:[?#]|$)/i.exec(u);
    if (!m) return '';
    const k = m[1].toLowerCase();
    return `<span class="ftype">${{ doc: 'WORD', docx: 'WORD', ppt: 'SLIDES', pptx: 'SLIDES', xls: 'SHEET', xlsx: 'SHEET' }[k] || k.toUpperCase()}</span>`;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  const matches = (h, d) => h === d || h.endsWith('.' + d);
  function realUrl(a) {
    try {
      let u = new URL(a.href, location.href);
      if (/(^|\.)google\.[a-z.]+$/.test(u.hostname) && u.pathname === '/url') u = new URL(u.searchParams.get('q') || u.searchParams.get('url') || '');
      return /^https?:$/.test(u.protocol) ? u : null;
    } catch { return null; }
  }
  const AREA = () => document.getElementById('rso') || document.getElementById('islrg') || document.getElementById('search') || document.getElementById('center_col');
  const DUR_RE = /^\d{1,2}:\d{2}(:\d{2})?$/;
  const WHEN_RE = /(\d+\s+(sec|min|minute|hour|day|week|month|year)s?\s+ago|\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2},\s+\d{4}|yesterday)/i;
  const goodImg = (img) => {
    if (!img) return '';
    const src = img.currentSrc || img.src || img.dataset.src || img.getAttribute('data-src') || '';
    if (!src || /^data:image\/gif/.test(src)) return '';
    const w = img.naturalWidth || img.width || parseInt(img.getAttribute('width') || '0', 10);
    return w && w < 40 ? '' : src;
  };
  // Videos and News: a link with a heading, plus the picture, source and time around it.
  function readMedia() {
    const area = AREA(); if (!area) return null;
    const seen = new Set(), out = [];
    area.querySelectorAll('a[href]').forEach((a) => {
      const h = a.querySelector('h3, [role="heading"]'); if (!h) return;
      const u = realUrl(a); if (!u || (/(^|\.)google\.[a-z.]+$/.test(u.hostname) && /^\/(search|url)$/.test(u.pathname))) return;
      const key = u.href.split('#')[0]; if (seen.has(key)) return; seen.add(key);
      const block = a.closest('.MjjYud, .g, .SoaBEf, [data-hveid], [data-news-doc-id]') || a;
      // Google's page is hidden, so read the text piece by piece (innerText has no line breaks there).
      const lines = [...block.querySelectorAll('span, div, time, cite')].filter((e) => !e.children.length || e.tagName === 'TIME').map((e) => e.textContent.trim()).filter(Boolean);
      const title = h.textContent.trim();
      const dur = lines.find((x) => DUR_RE.test(x)) || '';
      const when = WHEN_RE.exec(block.textContent || '');
      const src = [...block.querySelectorAll('img')].map(goodImg).find(Boolean) || '';
      const sourceEl = block.querySelector('.MgUUmf, .NUnG9d, .CEMjEf, .VuuXrf, cite');
      const source = (sourceEl ? sourceEl.textContent : lines.find((x) => x !== title && x.length < 40 && !DUR_RE.test(x)) || '').replace(/\s*›.*$/, '').trim();
      const snipEl = block.querySelector('.GI74Re, .VwiC3b, .ITZIwc, [data-sncf]');
      const snip = (snipEl ? snipEl.textContent : lines.filter((x) => x !== title && x.length > 60).sort((x, y) => y.length - x.length)[0] || '').trim();
      out.push({ url: u.href, host: u.hostname.replace(/^www\./, ''), title, snip: snip.slice(0, 240), site: source || u.hostname.replace(/^www\./, ''), thumb: src, dur, when: when ? when[0] : '' });
    });
    return out;
  }
  // Images: each picture and the page it's on.
  function readImages() {
    const area = AREA(); if (!area) return null;
    const seen = new Set(), out = [];
    const take = (img, pageUrl, title) => {
      const src = goodImg(img); if (!src || !pageUrl) return;
      let u; try { u = new URL(pageUrl, location.href); } catch { return; }
      if (/(^|\.)google\.[a-z.]+$/.test(u.hostname)) {
        const real = u.searchParams.get('imgrefurl') || u.searchParams.get('url') || u.searchParams.get('q');
        if (!real) return; try { u = new URL(real); } catch { return; }
      }
      if (!/^https?:$/.test(u.protocol) || seen.has(u.href)) return; seen.add(u.href);
      out.push({ url: u.href, host: u.hostname.replace(/^www\./, ''), title: (title || img.alt || '').trim() || u.hostname, thumb: src });
    };
    area.querySelectorAll('[data-lpage]').forEach((el) => take(el.querySelector('img'), el.getAttribute('data-lpage'), (el.querySelector('[role="heading"], h3') || {}).textContent));
    if (out.length < 4) area.querySelectorAll('a[href] img').forEach((img) => { const a = img.closest('a'); const block = a.closest('[data-ri], [jsname], div') || a; take(img, a.getAttribute('href'), (block.querySelector('[role="heading"], h3') || {}).textContent || img.alt); });
    return out;
  }
  // Read the results off Google's page.
  function read() {
    if (SCOPE === 'images') return readImages();
    if (SCOPE === 'videos' || SCOPE === 'news') return readMedia();
    const rso = document.getElementById('rso') || document.getElementById('search');
    if (!rso) return null;
    const seen = new Set(), out = [];
    rso.querySelectorAll('a[href]').forEach((a) => {
      const h3 = a.querySelector('h3'); if (!h3) return;
      const u = realUrl(a); if (!u || /(^|\.)google\.[a-z.]+$/.test(u.hostname) && /^\/(search|url)$/.test(u.pathname)) return;
      const key = u.href.split('#')[0]; if (seen.has(key)) return; seen.add(key);
      const block = a.closest('.MjjYud, .g, [data-hveid], [data-sokoban-container]') || a.parentElement;
      let snip = '';
      const sn = block && block.querySelector('.VwiC3b, [data-sncf] span, [style*="-webkit-line-clamp"], .ITZIwc, .lEBKkf');
      if (sn) snip = sn.textContent.trim();
      if (!snip && block) {
        const t = [...block.querySelectorAll('span, div')].filter((e) => !e.children.length).map((e) => e.textContent.trim()).filter((x) => x && x !== h3.textContent.trim() && !x.includes(u.hostname) && !/^https?:|›/.test(x));
        snip = t.sort((x, y) => y.length - x.length)[0] || '';
      }
      const site = (block && block.querySelector('.VuuXrf, .CA5RN, [data-dtld]') || {}).textContent || '';
      out.push({ url: u.href, host: u.hostname.replace(/^www\./, ''), title: h3.textContent.trim(), snip: snip.slice(0, 320), site: site.trim(), crumbs: decodeURIComponent(u.pathname).split('/').filter(Boolean).slice(0, 3).join(' › ') });
    });
    return out;
  }
  function readExtras() {
    const ex = { stats: '', fix: null, pages: [], next: null, prev: null, related: [], none: false };
    const stats = document.getElementById('result-stats'); if (stats) ex.stats = stats.textContent.replace(/\s*\(.*\)\s*$/, '').trim();
    const fx = document.querySelector('#fprs, #taw a[href*="spell=1"], a.gL9Hy');
    if (fx) {
      const box = fx.closest('#fprs, #taw p, #taw div') || fx.parentElement;
      const link = box && box.querySelector('a[href*="/search"]');
      if (link) ex.fix = { text: (box.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 160), linkText: link.textContent.trim(), href: link.href };
    }
    document.querySelectorAll('a[aria-label^="Page "], table a.fl, #botstuff td a[href*="start="]').forEach((a) => {
      const n = parseInt((a.getAttribute('aria-label') || a.textContent).replace(/\D+/g, ''), 10);
      if (n && !ex.pages.some((p) => p.n === n)) ex.pages.push({ n, href: a.href });
    });
    const next = document.getElementById('pnnext') || document.querySelector('a[aria-label="Next page"], a[aria-label="More results"]');
    const prev = document.getElementById('pnprev') || document.querySelector('a[aria-label="Previous page"]');
    if (next) ex.next = next.href; if (prev) ex.prev = prev.href;
    document.querySelectorAll('#brs a[href*="/search"], #bres a[href*="/search"]').forEach((a) => {
      const t = a.textContent.trim(); if (t && ex.related.length < 8 && !ex.related.some((r) => r.t === t)) ex.related.push({ t, href: a.href });
    });
    const top = (document.getElementById('topstuff') || {}).textContent || '';
    ex.none = /did not match any documents|no results found/i.test(top + ((document.querySelector('.card-section') || {}).textContent || ''));
    return ex;
  }

  let lastCount = -1;
  function render(state, final) {
    const results = read();
    if (results == null) return false;
    const ex = readExtras();
    const sw = (state && state.switches) || {};
    const open = (h) => !state || (!state.blocked.some((d) => matches(h, d)) && state.allowed.some((d) => matches(h, d)));
    const shown = [], hidden = [];
    for (const r of results) (open(r.host) ? shown : hidden).push(r);
    const list = sw.filterSearchResults ? shown : results;
    if (!list.length && !ex.none && !final) return false;
    if (list.length === lastCount && !final) return true;
    lastCount = list.length;
    const ol = root.querySelector('ol');
    const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>';
    const copyBtn = (u) => `<div class="acts"><button type="button" data-copy="${esc(u)}" title="Copy link" aria-label="Copy link">${ICON.link}</button></div>`;
    ol.innerHTML = list.map((r, i) => {
      const blocked = !open(r.host);
      if (SCOPE === 'images') return `<li class="${blocked ? 'blocked' : ''}" style="--i:${Math.min(i, 24)}">
        <a class="pic" href="${esc(r.url)}" title="${esc(r.title)}"><img alt="${esc(r.title)}" loading="lazy" src="${esc(r.thumb)}"></a>
        <div class="cap"><b>${esc(r.title)}</b><span>${esc(r.host)}${blocked ? ' · not on your list' : ''}</span></div>${copyBtn(r.url)}</li>`;
      if (SCOPE === 'videos' || SCOPE === 'news') return `<li class="media ${SCOPE}${blocked ? ' blocked' : ''}" style="--i:${i}">
        ${r.thumb ? `<a class="thumb" href="${esc(r.url)}" tabindex="-1" aria-hidden="true"><img alt="" loading="lazy" src="${esc(r.thumb)}">${r.dur ? `<span class="dur">${esc(r.dur)}</span>` : ''}${SCOPE === 'videos' ? `<span class="play">${PLAY}</span>` : ''}</a>` : '<span class="thumb"></span>'}
        <div><div class="site"><span class="fav"><img alt="" loading="lazy" data-l="${esc((r.site || r.host)[0] || '?')}" src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(r.host)}&sz=32"></span><div><b>${esc(r.site)}</b><span>${esc(r.host)}</span></div></div>
        <h3><a href="${esc(r.url)}">${esc(r.title)}</a>${blocked ? '<span class="badge">Not on your list</span>' : ''}</h3>
        ${r.when ? `<p class="when">${esc(r.when)}</p>` : ''}${r.snip ? `<p class="snip">${esc(r.snip)}</p>` : ''}</div>${copyBtn(r.url)}</li>`;
      return `<li class="${blocked ? 'blocked' : ''}" style="--i:${i}">
        <div class="site"><span class="fav"><img alt="" loading="lazy" data-l="${esc((r.site || r.host)[0] || '?')}" src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(r.host)}&sz=32"></span>
          <div><b>${esc(r.site || r.host)}</b><span>${esc(r.host)}${r.crumbs ? ' › ' + esc(r.crumbs) : ''}</span></div></div>
        <h3>${ftype(r.url)}<a href="${esc(r.url)}">${esc(r.title)}</a>${blocked ? '<span class="badge">Not on your list</span>' : ''}</h3>
        <div class="acts"><button type="button" data-copy="${esc(r.url)}" title="Copy link" aria-label="Copy link">${ICON.link}</button></div>
        ${r.snip ? `<p class="snip">${esc(r.snip)}</p>` : ''}
      </li>`;
    }).join('');
    if (!list.length) ol.innerHTML = `<div class="empty"><b>No results for “${esc(q)}”</b>${hidden.length ? `${hidden.length} result${hidden.length === 1 ? ' was' : 's were'} hidden because ${hidden.length === 1 ? 'it isn’t' : 'they aren’t'} on your approved list.` : 'Try different words, or fewer of them.'}</div>`;
    root.querySelector('.meta').textContent = [ex.stats, hidden.length && sw.filterSearchResults ? `${hidden.length} hidden` : ''].filter(Boolean).join(' · ');
    root.querySelector('.fixes').innerHTML = ex.fix ? `<div class="fix">${esc(ex.fix.text.replace(ex.fix.linkText, '').trim())} <a href="${esc(ex.fix.href)}">${esc(ex.fix.linkText)}</a></div>` : '';
    root.querySelector('.notes').innerHTML = hidden.length && sw.filterSearchResults && list.length
      ? `<div class="note">${ICON.shield}<span>${hidden.length} result${hidden.length === 1 ? '' : 's'} hidden because ${hidden.length === 1 ? 'it isn’t' : 'they aren’t'} on your approved list.</span></div>` : '';
    const pages = root.querySelector('.pages');
    const cur = Math.floor((parseInt(url.searchParams.get('start') || '0', 10) || 0) / 10) + 1;
    const nums = [...ex.pages, { n: cur, here: true }].filter((p, i, a) => a.findIndex((x) => x.n === p.n) === i).sort((a, b) => a.n - b.n).slice(0, 10);
    pages.innerHTML = (ex.prev ? `<a href="${esc(ex.prev)}">${ICON.left}Previous</a>` : '') +
      (nums.length > 1 ? nums.map((p) => (p.here ? `<span class="on">${p.n}</span>` : `<a href="${esc(p.href)}">${p.n}</a>`)).join('') : '') +
      (ex.next ? `<a href="${esc(ex.next)}">Next${ICON.right}</a>` : '');
    const rel = root.querySelector('.rel');
    if (ex.related.length && sw.hideSearchRecommendations === false) {
      rel.hidden = false;
      rel.querySelector('.related').innerHTML = ex.related.map((r) => `<a href="${esc(r.href)}">${esc(r.t)}</a>`).join('');
    }
    clearTimeout(failSafe);
    return true;
  }

  Promise.all([
    chrome.storage.session.get('pageState').then((r) => r.pageState).catch(() => null),
    chrome.runtime.sendMessage({ type: 'pageTheme' }).catch(() => null)
  ]).then(([state, theme]) => {
    if (!state || !state.switches || state.paused || state.switches.rosResults === false) return giveUp();
    const start = () => {
      build(theme, state);
      let ok = render(state, false);
      const obs = new MutationObserver(() => { ok = render(state, false) || ok; });
      obs.observe(document.body, { childList: true, subtree: true });
      const finish = () => setTimeout(() => {
        // Images keep arriving as Google loads them; watch a little longer there.
        if (SCOPE !== 'images') obs.disconnect(); else setTimeout(() => obs.disconnect(), 6000);
        if (!render(state, true) || (lastCount === 0 && !readExtras().none && !(read() || []).length)) giveUp();
      }, 600);
      if (document.readyState === 'complete') finish(); else addEventListener('load', finish, { once: true });
    };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start, { once: true });
  });
})();
