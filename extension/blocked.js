// cwOS access-restricted page. By TheFarawayDev.
(() => {
  const $ = (id) => document.getElementById(id);
  const ICONS = {
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.5 19 6v5.5c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6z"/><path d="M9.5 9.5l5 5M14.5 9.5l-5 5" stroke-linecap="round"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h5"/><circle cx="16.5" cy="16.5" r="3.5" fill="var(--card)"/><path d="m15 15 3 3"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13 3.5V8h5M10 13l4 4M14 13l-4 4" stroke-linecap="round"/></svg>'
  };

  const REASONS = {
    list: {
      code: 'R-01', icon: 'list', title: 'Not on your approved list',
      why: 'Your school uses cwOS, which only opens sites approved for you or your class.',
      todo: ['Check the spelling, or find it from cwOS Search', 'Look for it under Approved sites on cwOS home', 'Ask your teacher to approve it if you need it for class'],
      request: true, search: true
    },
    restricted: {
      code: 'R-02', icon: 'shield', title: 'Restricted by your school',
      why: 'This site is blocked for every student, even if a class list includes it.',
      todo: ['Use the sources your teacher gave you', 'Talk to your teacher if this blocks an assignment']
    },
    proxy: {
      code: 'R-03', icon: 'shield', title: 'Proxy blocked',
      why: 'This page tries to load other sites through a proxy or unblocker, so cwOS closed it.',
      todo: ['Proxies and unblockers can’t be used on school devices', 'Blocked attempts are recorded on this device']
    },
    cloak: {
      code: 'R-04', icon: 'shield', title: 'Hidden page blocked',
      why: 'This tab was hiding another site inside a blank or blob: page, so cwOS closed it.',
      todo: ['Open sites directly from cwOS instead', 'Blocked attempts are recorded on this device']
    },
    system: {
      code: 'R-05', icon: 'lock', title: 'Browser page locked',
      why: 'Chrome’s settings and developer pages are locked on this device. History, Downloads and Extensions open inside cwOS.',
      todo: ['Open History, Downloads or Extensions from the cwOS sidebar', 'Ask a teacher or admin if you need a setting changed']
    },
    local: {
      code: 'R-06', icon: 'file', title: 'Local file blocked',
      why: 'Web pages saved on this device can’t be opened, because they could get around cwOS.',
      todo: ['Open Google Docs, Slides and Sheets from Drive instead', 'PDFs and images still open normally from Files']
    },
    source: {
      code: 'R-07', icon: 'lock', title: 'cwOS files are protected',
      why: 'cwOS’s own code and settings can’t be opened or viewed.',
      todo: ['Use the cwOS home screen instead']
    },
    games: {
      code: 'R-09', icon: 'shield', title: 'Unblocked games page',
      why: 'This page looks like an unblocked games or proxy site made to get around school filters, so cwOS closed it.',
      todo: ['Pages like this can’t be used on school devices', 'If this is a real class page, ask your teacher to report it', 'Blocked attempts are recorded on this device']
    },
    embed: {
      code: 'R-10', icon: 'shield', title: 'Embedded site blocked',
      why: 'This page tried to show a site that isn’t approved inside it.',
      todo: ['Open approved sites directly from cwOS', 'Ask your teacher if this is part of an assignment']
    },
    search: {
      code: 'R-11', icon: 'shield', title: 'Search not allowed',
      why: 'This search looks for ways around school filters, so cwOS stopped it.',
      todo: ['Search for what you need for class instead', 'If this was for a class topic, try different words', 'Searches like this are recorded on this device']
    },
    lookalike: {
      code: 'R-12', icon: 'shield', title: 'Fake site blocked',
      why: 'This address is made to look like a site you use. Copies like this are used to steal passwords.',
      todo: ['Check the spelling of the address', 'Never enter your school password on a site you don’t recognize'], request: false
    },
    loophole: {
      code: 'R-13', icon: 'shield', title: 'Google shortcut blocked',
      why: 'This part of Google (Lens, Google’s games, or a page from another site shown through Google) is closed on school devices.',
      todo: ['Use Google Search, Docs and the sites your teacher gave you', 'Ask your teacher if you need this for an assignment']
    },
    download: {
      code: 'R-08', icon: 'file', title: 'Download blocked',
      why: 'This file would open as a web page, which could get around cwOS, so the download was cancelled.',
      todo: ['Documents, PDFs and images download normally', 'Ask your teacher to share it in Google Drive instead']
    }
  };

  let raw = location.hash.slice(1);
  let reason = 'list';
  const m = raw.match(/^!(\w+)!(.*)$/s);
  if (m) { reason = REASONS[m[1]] ? m[1] : 'list'; raw = m[2]; }
  let target = raw;
  let host = '';
  if (['list', 'restricted', 'proxy', 'games', 'embed', 'lookalike', 'loophole'].includes(reason)) {
    try { host = new URL(target).hostname; } catch {
      try { target = decodeURIComponent(raw); host = new URL(target).hostname; } catch {}
    }
  }
  if (!host) { try { host = decodeURIComponent(raw); } catch { host = raw; } }
  host = host.replace(/^www\./, '').slice(0, 80);

  const r = REASONS[reason];
  // Shown inside another page (a blocked embed): a compact card instead of the full screen.
  if (window.top !== window) document.documentElement.classList.add('framed');
  const refId = `${r.code}-${Date.now().toString(36).slice(-5).toUpperCase()}`;
  document.title = `${r.title} · cwOS`;
  $('gate').className = 'gate ' + reason;
  $('icon').innerHTML = ICONS[r.icon];
  $('code').textContent = `ACCESS CONTROL · ${r.code}`;
  $('title').textContent = r.title;
  $('why').textContent = r.why;
  $('host').textContent = reason === 'search' ? `“${host}”` : (host || 'this page');
  $('todo').replaceChildren(...r.todo.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
  $('home').href = chrome.runtime.getURL('home.html');
  $('ref').textContent = `Ref ${refId}`;
  $('when').textContent = new Date().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  $('searchInstead').hidden = !r.search;

  $('back').addEventListener('click', () => {
    if (history.length > 1) history.back();
    else location.href = chrome.runtime.getURL('home.html');
  });
  $('searchInstead').addEventListener('click', () => {
    const topic = host.split('.').slice(0, -1).join(' ') || host;
    const url = new URL('https://www.google.com/search');
    url.searchParams.set('q', topic);
    url.searchParams.set('udm', '14');
    url.searchParams.set('safe', 'active');
    location.href = url.toString();
  });

  // Blocks that come from network rules are logged here; tab/download blocks log themselves.
  if (['list', 'restricted', 'proxy', 'cloak', 'games', 'embed', 'search', 'lookalike', 'loophole'].includes(reason)) {
    chrome.runtime.sendMessage({ type: 'logBlock', reason, host });
  }

  // Smarter help: a mistyped or fake address gets pointed at the real site.
  function showSuggest(real, fake) {
    if (!real) return;
    const box = $('suggest');
    box.hidden = false;
    box.className = 'suggest' + (fake ? ' fake' : '');
    $('suggestText').textContent = fake ? `This isn’t ${real}. Did you mean to go there?` : `Did you mean ${real}?`;
    $('suggestGo').textContent = `Go to ${real}`;
    $('suggestGo').href = 'https://' + real + '/';
  }
  if (['list', 'lookalike'].includes(reason) && host) {
    chrome.runtime.sendMessage({ type: 'explainUrl', url: target }).then((res) => {
      if (!res) return;
      if (reason === 'list' && /^Looks like a fake|^Unusual characters/.test(res.title || '')) {
        // A fake copy of a real site: say so instead of "not on the list".
        $('title').textContent = REASONS.lookalike.title;
        $('why').textContent = res.detail;
        $('todo').replaceChildren(...REASONS.lookalike.todo.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
        $('requestBox').hidden = true;
        chrome.runtime.sendMessage({ type: 'logBlock', reason: 'lookalike', host });
      }
      showSuggest(res.suggest, /^Looks like a fake/.test(res.title || '') || reason === 'lookalike');
    }).catch(() => {});
  }

  chrome.runtime.sendMessage({ type: 'getState' }).then((res) => {
    if (!res || !res.state) return;
    $('orgName').textContent = res.state.orgName;
    $('who').textContent = res.state.email || '';
    if (res.theme && self.rosTheme) rosTheme.apply(res.theme);
    // School logo beside the cwOS logo.
    const logo = res.branding && res.branding.logo;
    document.querySelectorAll('.school-logo').forEach((img) => { img.hidden = !logo; if (logo) { img.src = logo; img.alt = res.state.orgName || 'School logo'; } });
    document.querySelectorAll('.lock-div').forEach((d) => { d.hidden = !logo; });
    document.documentElement.dataset.logoPlate = (res.branding && res.branding.plate) || 'white';
    // Requests: cwOS's own form (to the school's Sheet) or the school's Google Form.
    const rq = res.requests || { mode: res.state.hasBackend ? 'sheet' : 'off' };
    reqMode = rq.mode;
    $('requestBox').hidden = !(r.request && rq.mode !== 'off' && res.state.switches.allowRequests !== false);
    $('reqClass').hidden = !(rq.mode === 'sheet' && rq.askClass);
    $('reqWhen').hidden = !(rq.mode === 'sheet' && rq.askWhen);
    if (rq.mode === 'form') {
      $('send').textContent = 'Open request form';
      $('reqHint').textContent = 'Opens your school’s request form with this site filled in.';
      if (!rq.reasonInForm) { $('reason').hidden = true; $('reqLabel').textContent = 'Need it for class? Ask your teacher to approve it.'; }
    } else {
      $('reqHint').textContent = 'Goes to your teacher with your name and this address.';
    }
    // Adaptive protection: tell the student honestly when, and why, things are tighter.
    const ad = res.state.adaptive;
    if (ad && ad.level > 0) {
      $('adaptiveNote').hidden = false;
      $('adaptiveNote').textContent = ad.level === 2
        ? 'Strict protection is on because of repeated attempts to get around cwOS. Downloads are paused. It goes back to normal on its own.'
        : 'Protection is turned up for a while because of attempts to get around cwOS. It goes back to normal on its own.';
    }
  });

  let reqMode = 'off';
  $('send').addEventListener('click', async () => {
    const status = $('status');
    const reason = $('reason').value.trim();
    if (reqMode === 'form') {
      const res = await chrome.runtime.sendMessage({ type: 'requestFormLink', url: target, reason, cls: '', when: '' });
      if (res && res.link) { window.open(res.link, '_blank'); status.className = 'status-msg ok'; status.textContent = 'The request form opened in a new tab.'; }
      else { status.className = 'status-msg err'; status.textContent = 'The request form isn’t set up. Ask your teacher directly.'; }
      return;
    }
    if (reason.length < 3) { status.className = 'status-msg err'; status.textContent = 'Say what you need it for, so your teacher can decide.'; $('reason').focus(); return; }
    $('send').disabled = true;
    status.className = 'status-msg';
    status.textContent = 'Sending…';
    const res = await chrome.runtime.sendMessage({ type: 'request', url: target, reason, cls: $('reqClass').hidden ? '' : $('reqClass').value.trim(), when: $('reqWhen').hidden ? '' : $('reqWhen').value, ref: refId });
    if (res && res.ok) {
      status.className = 'status-msg ok';
      status.textContent = `Sent. Your teacher will see it with reference ${refId}. You can open the site once it’s approved.`;
      $('send').textContent = 'Request sent';
    } else {
      status.className = 'status-msg err';
      status.textContent = res && res.error === 'limit' ? 'You’ve sent a lot of requests today. Ask your teacher directly.' : 'Couldn’t send. Ask your teacher directly.';
      $('send').disabled = false;
    }
  });
})();
