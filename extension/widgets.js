// cwOS Home widgets: add, remove and arrange widgets under the search bar.
// The search bar stays put. Everything else is a widget: cwOS's own sections (your apps,
// counters, recent pages, downloads, more sites) and 60 more. Widget data (notes, to-dos,
// schedules...) is kept encrypted on the device. By TheFarawayDev.
(() => {
  /* ---------- tiny DOM helper ---------- */
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    if (props) for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'style') e.style.cssText = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : String(k));
    return e;
  }
  const btn = (text, onclick, cls = 'btn sm') => h('button', { class: cls, type: 'button', onclick }, text);
  const input = (props) => h('input', { class: 'field', ...props });
  const row = (...kids) => h('div', { class: 'w-row' }, ...kids);
  const pad = (n) => String(n).padStart(2, '0');
  const today = () => new Date().toDateString();
  const dayIndex = () => Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
  const copy = async (t, ctx) => { try { await navigator.clipboard.writeText(t); ctx.toast('Copied'); } catch { ctx.toast('Couldn’t copy', true); } };
  const beep = () => {
    try {
      const a = new AudioContext(); const o = a.createOscillator(); const g = a.createGain();
      o.connect(g); g.connect(a.destination); o.frequency.value = 880; g.gain.value = 0.08;
      o.start(); o.stop(a.currentTime + 0.6); setTimeout(() => a.close(), 900);
    } catch {}
  };
  const rand = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };

  /* ---------- safe maths (no eval) ---------- */
  const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, sqrt: Math.sqrt, abs: Math.abs,
    log: Math.log10, ln: Math.log, round: Math.round, floor: Math.floor, ceil: Math.ceil, exp: Math.exp };
  function evaluate(src, vars = {}, deg = false) {
    const toks = String(src).toLowerCase().replace(/×/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi').match(/\d*\.?\d+(e[+-]?\d+)?|[a-z]+|\*\*|[-+*/^%(),!]/g) || [];
    let i = 0;
    const peek = () => toks[i], next = () => toks[i++];
    const trig = (f) => (deg && ['sin', 'cos', 'tan'].includes(f) ? (x) => FN[f](x * Math.PI / 180) : deg && ['asin', 'acos', 'atan'].includes(f) ? (x) => FN[f](x) * 180 / Math.PI : FN[f]);
    function prim() {
      const t = next();
      if (t === undefined) throw new Error('end');
      if (t === '(') { const v = expr(); if (next() !== ')') throw new Error(')'); return v; }
      if (t === '-') return -factor();
      if (t === '+') return factor();
      if (/^\d|^\./.test(t)) return parseFloat(t);
      if (t === 'pi') return Math.PI;
      if (t === 'e') return Math.E;
      if (t in vars) return vars[t];
      if (FN[t]) { const v = peek() === '(' ? prim() : factor(); return trig(t)(v); }
      throw new Error('?' + t);
    }
    function post() { let v = prim(); while (peek() === '!') { next(); let r = 1; for (let k = 2; k <= Math.round(v); k++) r *= k; v = r; } return v; }
    function factor() { const b = post(); if (peek() === '^' || peek() === '**') { next(); return Math.pow(b, factor()); } return b; }
    function term() {
      let v = factor();
      for (;;) {
        const t = peek();
        if (t === '*' || t === '/' || t === '%') { next(); const r = factor(); v = t === '*' ? v * r : t === '/' ? v / r : v % r; }
        else if (t && (t === '(' || /^[a-z\d.]/.test(t))) v *= factor(); // 2pi, 3(4)
        else return v;
      }
    }
    function expr() { let v = term(); while (peek() === '+' || peek() === '-') { const t = next(); const r = term(); v = t === '+' ? v + r : v - r; } return v; }
    const v = expr();
    if (i < toks.length) throw new Error('extra');
    return v;
  }
  const fmt = (n) => (Number.isFinite(n) ? String(Math.abs(n) > 1e12 || (Math.abs(n) < 1e-6 && n) ? n.toExponential(6) : +n.toFixed(10)) : 'Error');

  /* ---------- reference data ---------- */
  const ELEMENTS = 'H Hydrogen 1.008|He Helium 4.003|Li Lithium 6.94|Be Beryllium 9.012|B Boron 10.81|C Carbon 12.011|N Nitrogen 14.007|O Oxygen 15.999|F Fluorine 18.998|Ne Neon 20.180|Na Sodium 22.990|Mg Magnesium 24.305|Al Aluminium 26.982|Si Silicon 28.085|P Phosphorus 30.974|S Sulfur 32.06|Cl Chlorine 35.45|Ar Argon 39.95|K Potassium 39.098|Ca Calcium 40.078|Sc Scandium 44.956|Ti Titanium 47.867|V Vanadium 50.942|Cr Chromium 51.996|Mn Manganese 54.938|Fe Iron 55.845|Co Cobalt 58.933|Ni Nickel 58.693|Cu Copper 63.546|Zn Zinc 65.38|Ga Gallium 69.723|Ge Germanium 72.630|As Arsenic 74.922|Se Selenium 78.971|Br Bromine 79.904|Kr Krypton 83.798|Rb Rubidium 85.468|Sr Strontium 87.62|Y Yttrium 88.906|Zr Zirconium 91.224|Nb Niobium 92.906|Mo Molybdenum 95.95|Tc Technetium 98|Ru Ruthenium 101.07|Rh Rhodium 102.91|Pd Palladium 106.42|Ag Silver 107.87|Cd Cadmium 112.41|In Indium 114.82|Sn Tin 118.71|Sb Antimony 121.76|Te Tellurium 127.60|I Iodine 126.90|Xe Xenon 131.29|Cs Caesium 132.91|Ba Barium 137.33|La Lanthanum 138.91|Ce Cerium 140.12|Pr Praseodymium 140.91|Nd Neodymium 144.24|Pm Promethium 145|Sm Samarium 150.36|Eu Europium 151.96|Gd Gadolinium 157.25|Tb Terbium 158.93|Dy Dysprosium 162.50|Ho Holmium 164.93|Er Erbium 167.26|Tm Thulium 168.93|Yb Ytterbium 173.05|Lu Lutetium 174.97|Hf Hafnium 178.49|Ta Tantalum 180.95|W Tungsten 183.84|Re Rhenium 186.21|Os Osmium 190.23|Ir Iridium 192.22|Pt Platinum 195.08|Au Gold 196.97|Hg Mercury 200.59|Tl Thallium 204.38|Pb Lead 207.2|Bi Bismuth 208.98|Po Polonium 209|At Astatine 210|Rn Radon 222|Fr Francium 223|Ra Radium 226|Ac Actinium 227|Th Thorium 232.04|Pa Protactinium 231.04|U Uranium 238.03|Np Neptunium 237|Pu Plutonium 244|Am Americium 243|Cm Curium 247|Bk Berkelium 247|Cf Californium 251|Es Einsteinium 252|Fm Fermium 257|Md Mendelevium 258|No Nobelium 259|Lr Lawrencium 266|Rf Rutherfordium 267|Db Dubnium 268|Sg Seaborgium 269|Bh Bohrium 270|Hs Hassium 277|Mt Meitnerium 278|Ds Darmstadtium 281|Rg Roentgenium 282|Cn Copernicium 285|Nh Nihonium 286|Fl Flerovium 289|Mc Moscovium 290|Lv Livermorium 293|Ts Tennessine 294|Og Oganesson 294'
    .split('|').map((s, i) => { const [sym, name, mass] = s.split(' '); return { n: i + 1, sym, name, mass }; });
  const WORDS = [
    ['Ubiquitous', 'Found everywhere.'], ['Meticulous', 'Very careful about small details.'], ['Ephemeral', 'Lasting a very short time.'],
    ['Pragmatic', 'Dealing with things in a practical way.'], ['Resilient', 'Able to recover quickly from setbacks.'], ['Candid', 'Honest and direct.'],
    ['Diligent', 'Showing steady, careful effort.'], ['Ambiguous', 'Open to more than one meaning.'], ['Concise', 'Saying a lot in few words.'],
    ['Benevolent', 'Kind and wanting to help.'], ['Tenacious', 'Holding on firmly; not giving up.'], ['Lucid', 'Clear and easy to understand.'],
    ['Inevitable', 'Certain to happen.'], ['Scrutinize', 'To examine closely.'], ['Mitigate', 'To make less severe.'], ['Plausible', 'Seeming reasonable or likely.'],
    ['Profound', 'Very deep or far-reaching.'], ['Eloquent', 'Fluent and persuasive in speaking or writing.'], ['Arbitrary', 'Based on chance rather than reason.'],
    ['Cohesive', 'Fitting together well as a whole.'], ['Empirical', 'Based on observation or experiment.'], ['Hypothesis', 'A testable explanation.'],
    ['Inference', 'A conclusion reached from evidence.'], ['Juxtapose', 'To place side by side for contrast.'], ['Lethargic', 'Slow and lacking energy.'],
    ['Novice', 'A beginner.'], ['Obsolete', 'No longer used.'], ['Paradox', 'A statement that seems to contradict itself but may be true.'],
    ['Quintessential', 'The most perfect example of something.'], ['Reciprocate', 'To give back in return.'], ['Synthesize', 'To combine into a whole.'],
    ['Tangible', 'Able to be touched; real.'], ['Unprecedented', 'Never done or known before.'], ['Verbose', 'Using more words than needed.'],
    ['Zealous', 'Full of energy and enthusiasm.'], ['Analogy', 'A comparison that explains one thing by another.'], ['Bias', 'An unfair leaning for or against something.'],
    ['Catalyst', 'Something that speeds up a change.'], ['Discern', 'To notice or understand clearly.'], ['Emulate', 'To copy in order to equal or beat.']
  ];
  const QUOTES = [
    'Small steps every day add up to big results.', 'Finished is better than perfect. Then make it better.', 'Ask the question. Someone else is wondering too.',
    'Mistakes are proof you’re trying.', 'Start with the hardest task while your mind is fresh.', 'Reading for ten minutes beats reading for zero.',
    'You don’t have to see the whole staircase. Take the next step.', 'Practice makes progress.', 'Be the classmate you’d want to work with.',
    'Write it down. Your future self will thank you.', 'A break is part of the work, not a pause from it.', 'Curiosity is a superpower. Use it.',
    'Today’s effort is tomorrow’s confidence.', 'Check your work once more than you think you need to.', 'Kindness is free and always in fashion.',
    'Every expert was once a beginner.', 'Focus on what you can control.', 'If it’s hard, it’s worth learning.', 'Plan the work, then work the plan.',
    'Your pace is fine. Keep going.', 'Notes you make yourself stick better.', 'Sleep is a study tool too.', 'Help someone today; you’ll learn it twice.',
    'Progress, not perfection.', 'Good questions beat quick answers.', 'One page at a time.', 'Show up, even on slow days.', 'Teach it to learn it.',
    'Start before you feel ready.', 'Be proud of how far you’ve come.'
  ];
  const FACTS = [
    'Light from the Sun takes about 8 minutes and 20 seconds to reach Earth.', 'A day on Venus is longer than its year.', 'Octopuses have three hearts.',
    'Water expands by about 9% when it freezes.', 'Honey found in ancient Egyptian tombs was still edible.', 'Bananas are berries, but strawberries aren’t.',
    'The human body has 206 bones as an adult.', 'Sound travels about four times faster in water than in air.', 'Jupiter has the shortest day of any planet, about 10 hours.',
    'Diamonds and graphite are both made only of carbon.', 'Sharks existed before trees.', 'A bolt of lightning is hotter than the surface of the Sun.',
    'Hummingbirds can fly backwards.', 'Earth’s inner core is about as hot as the surface of the Sun.', 'Your brain uses about 20% of your body’s energy.',
    'Venus spins in the opposite direction to most planets.', 'There are more possible chess games than atoms in the observable universe.',
    'A teaspoon of a neutron star would weigh billions of tons.', 'Saturn would float in water if there were a bathtub big enough.',
    'DNA in one human cell would stretch about 2 meters if uncoiled.', 'The Great Pyramid was the tallest human-made structure for about 3,800 years.',
    'Some metals, like gallium, melt in your hand.', 'The speed of light is about 299,792 kilometers per second.', 'Koalas sleep up to 22 hours a day.',
    'The Moon is moving away from Earth by about 3.8 cm a year.', 'Mount Everest grows a few millimeters each year.', 'Butterflies taste with their feet.',
    'Antarctica is the largest desert on Earth.', 'A group of flamingos is called a flamboyance.', 'The first computer programmer is often said to be Ada Lovelace.'
  ];
  const CHARS = '° ± × ÷ ≈ ≠ ≤ ≥ √ ∞ π Σ Δ θ λ μ Ω α β γ ² ³ ½ ¼ ¾ → ← ↑ ↓ • … — – © ® ™ ¢ € £ ¥ § ¶ ✓ ✗ ★ ♥ ♪ ∴ ∵ ∠ ⊥ ∥ ∈ ∩ ∪'.split(' ');
  const MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..',
    0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.', '.': '.-.-.-', ',': '--..--', '?': '..--..', '/': '-..-.', '!': '-.-.--' };
  const UNITS = {
    Length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254 },
    Mass: { kg: 1, g: 0.001, mg: 1e-6, lb: 0.45359237, oz: 0.028349523, 't (metric)': 1000 },
    Volume: { L: 1, mL: 0.001, gal: 3.785411784, qt: 0.946352946, cup: 0.2365882365, 'fl oz': 0.0295735296, 'm³': 1000 },
    Speed: { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704, knot: 0.514444 },
    Time: { s: 1, min: 60, h: 3600, day: 86400, week: 604800 },
    Temperature: { '°C': 'c', '°F': 'f', K: 'k' }
  };
  function usHolidays(y) {
    const nth = (m, wd, n) => { const d = new Date(y, m, 1); const off = (wd - d.getDay() + 7) % 7; return new Date(y, m, 1 + off + (n - 1) * 7); };
    const last = (m, wd) => { const d = new Date(y, m + 1, 0); return new Date(y, m, d.getDate() - ((d.getDay() - wd + 7) % 7)); };
    return [['New Year’s Day', new Date(y, 0, 1)], ['Martin Luther King Jr. Day', nth(0, 1, 3)], ['Presidents’ Day', nth(1, 1, 3)], ['Memorial Day', last(4, 1)],
      ['Juneteenth', new Date(y, 5, 19)], ['Independence Day', new Date(y, 6, 4)], ['Labor Day', nth(8, 1, 1)], ['Indigenous Peoples’ Day', nth(9, 1, 2)],
      ['Veterans Day', new Date(y, 10, 11)], ['Thanksgiving', nth(10, 4, 4)], ['Christmas Day', new Date(y, 11, 25)]];
  }
  const daysUntil = (d) => Math.ceil((new Date(d).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5);

  /* ---------- the widgets ---------- */
  // size: s = 1 column, m = 2 columns, l = full width. builtin: an existing cwOS section moved in.
  const W = [];
  const def = (id, name, cat, size, desc, render, extra = {}) => W.push({ id, name, cat, size, desc, render, ...extra });

  // cwOS's own sections
  def('apps', 'Your apps', 'cwOS', 'l', 'Pinned apps and your shortcuts.', null, { builtin: true });
  def('stat-sites', 'Approved sites count', 'cwOS', 's', 'How many sites you can open.', null, { builtin: true });
  def('stat-blocked', 'Blocked today', 'cwOS', 's', 'Sites blocked today.', null, { builtin: true });
  def('stat-visited', 'Pages visited today', 'cwOS', 's', 'How many pages you opened today.', null, { builtin: true });
  def('stat-protection', 'Protection', 'cwOS', 's', 'How many protections are on.', null, { builtin: true });
  def('recent', 'Jump back in', 'cwOS', 'm', 'Pages you opened recently.', null, { builtin: true });
  def('downloads', 'Recent downloads', 'cwOS', 'm', 'Files you downloaded.', null, { builtin: true });
  def('moresites', 'More approved sites', 'cwOS', 'l', 'A few more sites you can open.', null, { builtin: true });

  def('sitecheck', 'Check a site', 'cwOS', 'm', 'See if a site opens, and why.', (b, ctx) => {
    const out = h('p', { class: 'w-note' });
    const inp = input({ placeholder: 'e.g. desmos.com', maxlength: 300 });
    const run = async () => {
      const r = await ctx.send({ type: 'explainUrl', url: inp.value.trim() });
      out.className = 'w-note ' + (r && r.verdict === 'blocked' ? 'bad' : 'ok');
      out.textContent = r ? `${r.verdict === 'blocked' ? 'Blocked' : 'Opens'}: ${r.title}${r.suggest ? `. Did you mean ${r.suggest}?` : ''}` : 'That isn’t a web address.';
    };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(); });
    b.append(row(inp, btn('Check', run)), out);
  });
  def('tabs', 'Open tabs', 'cwOS', 'm', 'Switch to a tab.', (b, ctx) => {
    const list = h('div', { class: 'w-list' });
    const draw = async () => {
      const tabs = await chrome.tabs.query({ currentWindow: true }).catch(() => []);
      list.replaceChildren(...tabs.slice(0, 6).map((t) => h('button', { class: 'w-item', type: 'button', onclick: () => chrome.tabs.update(t.id, { active: true }) },
        h('img', { src: /^https?:/.test(t.url || '') ? ctx.favicon(t.url) : 'icons/16.png', alt: '' }), h('span', { text: t.title || t.url }))));
    };
    draw();
    b.append(list);
    return { update: draw };
  });
  def('bookmarks', 'Bookmarks', 'cwOS', 'm', 'Your newest bookmarks.', (b, ctx) => {
    const list = h('div', { class: 'w-list' });
    chrome.bookmarks.getRecent(6).then((bm) => {
      list.replaceChildren(...(bm.length ? bm.map((x) => h('a', { class: 'w-item', href: x.url }, h('img', { src: ctx.favicon(x.url), alt: '' }), h('span', { text: x.title || x.url })))
        : [h('p', { class: 'w-note', text: 'No bookmarks yet. Use the star on the cwOS bar.' })]));
    }).catch(() => {});
    b.append(list);
  });
  def('mostvisited', 'Most visited today', 'cwOS', 'm', 'The sites you used most today.', (b, ctx) => {
    const list = h('div', { class: 'w-list' });
    const draw = async () => {
      const items = await chrome.history.search({ text: '', startTime: new Date().setHours(0, 0, 0, 0), maxResults: 300 }).catch(() => []);
      const count = {};
      for (const it of items) { if (!/^https?:/.test(it.url || '')) continue; try { const host = new URL(it.url).hostname.replace(/^www\./, ''); count[host] = (count[host] || 0) + (it.visitCount || 1); } catch {} }
      const top = Object.entries(count).sort((a, z) => z[1] - a[1]).slice(0, 5);
      list.replaceChildren(...(top.length ? top.map(([host, n]) => h('div', { class: 'w-item' }, h('img', { src: ctx.favicon('https://' + host), alt: '' }), h('span', { text: host }), h('b', { text: String(n) })))
        : [h('p', { class: 'w-note', text: 'Nothing yet today.' })]));
    };
    draw();
    b.append(list);
    return { update: draw };
  });
  def('groups', 'Your groups', 'cwOS', 's', 'The class groups you’re in.', (b, ctx) => {
    const draw = () => { const g = ctx.state().groups; b.replaceChildren(g.length ? h('div', { class: 'w-chips' }, g.map((x) => h('span', { class: 'tag baby', text: x }))) : h('p', { class: 'w-note', text: 'Not in any groups.' })); };
    draw();
    return { update: draw };
  });
  def('activity', 'Recent blocks', 'cwOS', 'm', 'What cwOS blocked lately.', (b, ctx) => {
    const draw = () => {
      const log = (ctx.data().blockLog || []).slice(0, 5);
      b.replaceChildren(log.length ? h('div', { class: 'w-list' }, log.map((x) => h('div', { class: 'w-item' }, h('span', { text: x.host }), h('small', { text: ctx.ago(x.at) })))) : h('p', { class: 'w-note', text: 'Nothing blocked lately.' }));
    };
    draw();
    return { update: draw };
  });
  def('adaptive', 'Protection level', 'cwOS', 's', 'Normal, Heightened or Strict.', (b, ctx) => {
    const draw = () => { const ad = ctx.state().adaptive || { level: 0 }; b.replaceChildren(h('div', { class: 'w-big', text: ['Normal', 'Heightened', 'Strict'][ad.level || 0] }), h('p', { class: 'w-note', text: ad.level ? 'Goes back to normal on its own.' : 'No recent attempts to get around cwOS.' })); };
    draw();
    return { update: draw };
  });
  def('battery', 'Battery', 'cwOS', 's', 'Charge level, time left and battery saver.', (b, ctx) => {
    const cell = h('div', { class: 'w-batt' }), big = h('div', { class: 'w-big' }), note = h('p', { class: 'w-note' });
    const saver = btn('Battery saver', async () => { const st = await ctx.send({ type: 'qsGet' }); await ctx.send({ type: 'qsSet', key: 'saver', value: !(st && st.saver) }); sync(); });
    const sync = async () => { const st = await ctx.send({ type: 'qsGet' }); saver.classList.toggle('primary', !!(st && st.saver)); saver.textContent = st && st.saver ? 'Battery saver on' : 'Battery saver'; };
    b.append(h('div', { class: 'w-row' }, cell, big), note, saver);
    if (!navigator.getBattery) { big.textContent = '—'; note.textContent = 'Not available.'; return; }
    navigator.getBattery().then((bt) => {
      const draw = () => {
        const pct = Math.round(bt.level * 100);
        big.textContent = pct + '%';
        cell.style.setProperty('--p', Math.max(0.04, bt.level));
        cell.classList.toggle('low', pct <= 20 && !bt.charging);
        cell.classList.toggle('charging', bt.charging);
        const t = bt.charging ? bt.chargingTime : bt.dischargingTime;
        note.textContent = bt.charging ? (pct >= 100 ? 'Charged' : `Charging${Number.isFinite(t) && t > 0 ? ` · full in ${Math.round(t / 60)} min` : ''}`) : (Number.isFinite(t) ? `About ${Math.floor(t / 3600)} h ${Math.round((t % 3600) / 60)} min left` : 'On battery');
      };
      draw(); sync();
      ['levelchange', 'chargingchange', 'dischargingtimechange', 'chargingtimechange'].forEach((ev) => bt.addEventListener(ev, draw));
    });
  });
  def('quick', 'Quick settings', 'cwOS', 'm', 'Battery saver, night light, keep screen on, mute, screenshots and network.', (b, ctx) => {
    if (!self.rosQS) { b.append(h('p', { class: 'w-note', text: 'Not available.' })); return; }
    b.classList.add('w-qs');
    const opts = { beforeShot: () => {}, notify: (t) => ctx.toast(t) };
    const draw = () => self.rosQS.render(b, ctx.send, opts);
    const onChange = (c, area) => { if (area === 'local' && c.qs) draw(); };
    chrome.storage.onChanged.addListener(onChange);
    draw();
    return { destroy: () => chrome.storage.onChanged.removeListener(onChange) };
  });
  def('network', 'Connection', 'cwOS', 's', 'Online status and speed.', (b) => {
    const big = h('div', { class: 'w-big' }), note = h('p', { class: 'w-note' });
    const test = async () => {
      if (!navigator.onLine) { big.textContent = 'Offline'; note.textContent = 'Saved lists still apply.'; return; }
      const t = performance.now();
      try { await fetch('https://www.google.com/generate_204', { mode: 'no-cors', cache: 'no-store' }); const ms = Math.round(performance.now() - t); big.textContent = ms + ' ms'; note.textContent = ms < 80 ? 'Fast' : ms < 250 ? 'OK' : 'Slow'; }
      catch { big.textContent = 'No internet'; note.textContent = 'Check the Wi-Fi.'; }
    };
    test();
    b.append(big, note, btn('Test again', test));
  });

  // Time
  def('clock', 'Clock', 'Time', 's', 'Time with seconds.', (b) => {
    const t = h('div', { class: 'w-big mono' }), d = h('p', { class: 'w-note' });
    b.append(t, d);
    return { tick: () => { const n = new Date(); t.textContent = n.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' }); d.textContent = n.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' }); } };
  });
  def('analog', 'Analog clock', 'Time', 's', 'A clock face.', (b) => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('class', 'w-analog');
    svg.innerHTML = '<circle cx="50" cy="50" r="46" class="face"/>' + Array.from({ length: 12 }, (_, i) => `<line x1="50" y1="8" x2="50" y2="${i % 3 ? 13 : 16}" class="tick" transform="rotate(${i * 30} 50 50)"/>`).join('') +
      '<line id="hh" x1="50" y1="50" x2="50" y2="28" class="hh"/><line id="mh" x1="50" y1="50" x2="50" y2="16" class="mh"/><line id="sh" x1="50" y1="56" x2="50" y2="12" class="sh"/><circle cx="50" cy="50" r="3" class="hub"/>';
    b.append(svg);
    const set = (id, deg) => svg.querySelector('#' + id).setAttribute('transform', `rotate(${deg} 50 50)`);
    return { tick: () => { const n = new Date(); set('sh', n.getSeconds() * 6); set('mh', n.getMinutes() * 6 + n.getSeconds() / 10); set('hh', (n.getHours() % 12) * 30 + n.getMinutes() / 2); } };
  });
  def('world', 'World clocks', 'Time', 'm', 'The time in other cities.', (b) => {
    const zones = [['New York', 'America/New_York'], ['Los Angeles', 'America/Los_Angeles'], ['London', 'Europe/London'], ['Paris', 'Europe/Paris'], ['Tokyo', 'Asia/Tokyo'], ['Sydney', 'Australia/Sydney']];
    const cells = zones.map(([city]) => { const t = h('b'); b.append(h('div', { class: 'w-kv' }, h('span', { text: city }), t)); return t; });
    b.classList.add('w-grid2');
    return { tick: () => zones.forEach(([, tz], i) => { cells[i].textContent = new Date().toLocaleTimeString([], { timeZone: tz, hour: 'numeric', minute: '2-digit' }); }) };
  });
  def('calendar', 'Calendar', 'Time', 'm', 'This month, with today marked.', (b) => {
    let off = 0;
    const draw = () => {
      const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + off);
      const first = new Date(base.getFullYear(), base.getMonth(), 1).getDay();
      const days = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
      const t = new Date();
      const cells = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((x) => h('span', { class: 'cal-h', text: x }));
      for (let i = 0; i < first; i++) cells.push(h('span'));
      for (let d = 1; d <= days; d++) cells.push(h('span', { class: off === 0 && d === t.getDate() ? 'on' : '', text: String(d) }));
      b.replaceChildren(h('div', { class: 'w-row cal-top' }, btn('‹', () => { off--; draw(); }), h('b', { text: base.toLocaleDateString([], { month: 'long', year: 'numeric' }) }), btn('›', () => { off++; draw(); })), h('div', { class: 'cal' }, cells));
    };
    draw();
  });
  def('progress', 'Progress', 'Time', 'm', 'How far through the day, week, month and year.', (b) => {
    const bars = ['Day', 'Week', 'Month', 'Year'].map((k) => { const i = h('i'), v = h('small'); b.append(h('div', { class: 'w-prog' }, h('span', { text: k }), h('div', { class: 'w-meter' }, i), v)); return [i, v]; });
    return { tick: () => {
      const n = new Date();
      const day = (n - new Date(n).setHours(0, 0, 0, 0)) / 864e5;
      const week = (((n.getDay() + 6) % 7) + day) / 7;
      const month = (n.getDate() - 1 + day) / new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate();
      const y0 = new Date(n.getFullYear(), 0, 1), y1 = new Date(n.getFullYear() + 1, 0, 1);
      [day, week, month, (n - y0) / (y1 - y0)].forEach((f, i) => { bars[i][0].style.width = (f * 100).toFixed(1) + '%'; bars[i][1].textContent = Math.floor(f * 100) + '%'; });
    } };
  });
  def('schoolday', 'School day', 'Time', 's', 'Time left in the school day.', (b, ctx, d) => {
    d.start = d.start || '07:45'; d.end = d.end || '14:45';
    const big = h('div', { class: 'w-big' }), note = h('p', { class: 'w-note' }), bar = h('div', { class: 'w-meter' }, h('i'));
    const s = input({ type: 'time', value: d.start }), e = input({ type: 'time', value: d.end });
    s.onchange = () => { d.start = s.value; ctx.save(); }; e.onchange = () => { d.end = e.value; ctx.save(); };
    b.append(big, bar, note, h('details', { class: 'w-more' }, h('summary', { text: 'Times' }), row(s, e)));
    const at = (hm) => { const [hh, mm] = hm.split(':').map(Number); return new Date().setHours(hh, mm, 0, 0); };
    return { tick: () => {
      const now = Date.now(), a = at(d.start), z = at(d.end);
      const f = Math.max(0, Math.min(1, (now - a) / (z - a)));
      bar.firstChild.style.width = f * 100 + '%';
      if (now < a) { big.textContent = 'Not yet'; note.textContent = `Starts at ${new Date(a).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`; }
      else if (now > z) { big.textContent = 'Done'; note.textContent = 'School’s out for today.'; }
      else { const left = Math.round((z - now) / 60000); big.textContent = `${Math.floor(left / 60)}h ${left % 60}m`; note.textContent = 'left today'; }
    } };
  });
  def('countdown', 'Countdown', 'Time', 's', 'Days until a date you pick.', (b, ctx, d) => {
    d.title = d.title || 'Finals'; d.date = d.date || new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
    const big = h('div', { class: 'w-big' }), note = h('p', { class: 'w-note' });
    const ti = input({ value: d.title, maxlength: 40 }), di = input({ type: 'date', value: d.date });
    const draw = () => { const n = daysUntil(d.date + 'T00:00'); big.textContent = n < 0 ? 'Passed' : n === 0 ? 'Today' : `${n} day${n === 1 ? '' : 's'}`; note.textContent = d.title; };
    ti.oninput = () => { d.title = ti.value; ctx.save(); draw(); }; di.onchange = () => { d.date = di.value; ctx.save(); draw(); };
    b.append(big, note, h('details', { class: 'w-more' }, h('summary', { text: 'Change' }), ti, di));
    draw();
  });
  def('weekend', 'Weekend', 'Time', 's', 'How long until the weekend.', (b) => {
    const big = h('div', { class: 'w-big' }), note = h('p', { class: 'w-note' });
    b.append(big, note);
    return { tick: () => {
      const n = new Date();
      if (n.getDay() === 0 || n.getDay() === 6) { big.textContent = 'It’s here'; note.textContent = 'Enjoy the weekend.'; return; }
      const sat = new Date(n); sat.setDate(n.getDate() + (6 - n.getDay())); sat.setHours(0, 0, 0, 0);
      const ms = sat - n; big.textContent = `${Math.floor(ms / 864e5)}d ${Math.floor(ms / 36e5) % 24}h`; note.textContent = 'until Saturday';
    } };
  });
  def('holiday', 'Next holiday', 'Time', 's', 'The next US holiday.', (b) => {
    const y = new Date().getFullYear();
    const next = [...usHolidays(y), ...usHolidays(y + 1)].find(([, d]) => daysUntil(d) >= 0);
    const n = daysUntil(next[1]);
    b.append(h('div', { class: 'w-big', text: n === 0 ? 'Today' : `${n} day${n === 1 ? '' : 's'}` }), h('p', { class: 'w-note', text: `${next[0]} · ${next[1].toLocaleDateString([], { month: 'short', day: 'numeric' })}` }));
  });
  def('summer', 'Summer break', 'Time', 's', 'Days until the last day of school.', (b, ctx, d) => {
    const y = new Date().getMonth() > 5 ? new Date().getFullYear() + 1 : new Date().getFullYear();
    d.date = d.date || `${y}-05-29`;
    const big = h('div', { class: 'w-big' }), di = input({ type: 'date', value: d.date });
    const draw = () => { const n = daysUntil(d.date + 'T00:00'); big.textContent = n <= 0 ? 'Summer!' : `${n} days`; };
    di.onchange = () => { d.date = di.value; ctx.save(); draw(); };
    b.append(big, h('details', { class: 'w-more' }, h('summary', { text: 'Last day of school' }), di));
    draw();
  });
  def('stopwatch', 'Stopwatch', 'Time', 's', 'Start, stop and laps.', (b) => {
    let start = 0, acc = 0, laps = [];
    const big = h('div', { class: 'w-big mono', text: '0:00.0' }), lapsEl = h('div', { class: 'w-laps' });
    const elapsed = () => acc + (start ? Date.now() - start : 0);
    const show = (ms) => `${Math.floor(ms / 60000)}:${pad(Math.floor(ms / 1000) % 60)}.${Math.floor(ms / 100) % 10}`;
    const go = btn('Start', () => { if (start) { acc += Date.now() - start; start = 0; go.textContent = 'Start'; } else { start = Date.now(); go.textContent = 'Stop'; } });
    b.append(big, row(go, btn('Lap', () => { if (start) { laps.unshift(show(elapsed())); lapsEl.textContent = laps.slice(0, 3).join('  ·  '); } }), btn('Reset', () => { start = 0; acc = 0; laps = []; lapsEl.textContent = ''; go.textContent = 'Start'; big.textContent = '0:00.0'; })), lapsEl);
    const iv = setInterval(() => { if (start) big.textContent = show(elapsed()); }, 100);
    return { destroy: () => clearInterval(iv) };
  });
  def('timer', 'Timer', 'Time', 's', 'Count down and beep.', (b) => {
    let end = 0;
    const big = h('div', { class: 'w-big mono', text: '5:00' }), mins = input({ type: 'number', min: 1, max: 180, value: 5 });
    const startBtn = btn('Start', () => { if (end) { end = 0; startBtn.textContent = 'Start'; return; } end = Date.now() + (Number(mins.value) || 5) * 60000; startBtn.textContent = 'Stop'; });
    b.append(big, row(mins, startBtn));
    return { tick: () => {
      if (!end) { big.textContent = `${Number(mins.value) || 5}:00`; return; }
      const left = Math.max(0, end - Date.now());
      big.textContent = `${Math.floor(left / 60000)}:${pad(Math.floor(left / 1000) % 60)}`;
      if (!left) { end = 0; startBtn.textContent = 'Start'; beep(); big.textContent = 'Done'; }
    } };
  });
  def('pomodoro', 'Pomodoro', 'Time', 's', '25 minutes of work, 5 of rest.', (b) => {
    let end = 0, work = true, count = 0;
    const big = h('div', { class: 'w-big mono', text: '25:00' }), note = h('p', { class: 'w-note', text: 'Ready' });
    const go = btn('Start', () => { if (end) { end = 0; go.textContent = 'Start'; note.textContent = 'Paused'; } else { end = Date.now() + (work ? 25 : 5) * 60000; go.textContent = 'Pause'; } });
    b.append(big, note, row(go, btn('Reset', () => { end = 0; work = true; go.textContent = 'Start'; big.textContent = '25:00'; note.textContent = 'Ready'; })));
    return { tick: () => {
      if (!end) return;
      const left = Math.max(0, end - Date.now());
      big.textContent = `${Math.floor(left / 60000)}:${pad(Math.floor(left / 1000) % 60)}`;
      note.textContent = work ? `Focus · round ${count + 1}` : 'Break';
      if (!left) { beep(); if (work) count++; work = !work; end = Date.now() + (work ? 25 : 5) * 60000; }
    } };
  });
  def('moon', 'Moon phase', 'Time', 's', 'Tonight’s moon.', (b) => {
    const age = (((Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % 29.530588853 + 29.530588853) % 29.530588853;
    const names = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];
    const i = Math.round(age / 29.530588853 * 8) % 8;
    const lit = Math.round((1 - Math.cos(2 * Math.PI * age / 29.530588853)) / 2 * 100);
    b.append(h('div', { class: 'w-big', text: ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'][i] }), h('p', { class: 'w-note', text: `${names[i]} · ${lit}% lit` }));
  });

  // School
  def('todo', 'To-do list', 'School', 'm', 'Homework and tasks.', (b, ctx, d) => {
    d.items = d.items || [];
    const list = h('div', { class: 'w-todo' }), inp = input({ placeholder: 'Add a task', maxlength: 120 });
    const draw = () => list.replaceChildren(...d.items.map((it, i) => h('label', { class: 'w-check' + (it.done ? ' done' : '') },
      h('input', { type: 'checkbox', checked: it.done, onchange: () => { it.done = !it.done; ctx.save(); draw(); } }), h('span', { text: it.t }),
      h('button', { class: 'w-x', type: 'button', 'aria-label': 'Remove', onclick: (e) => { e.preventDefault(); d.items.splice(i, 1); ctx.save(); draw(); } }, '×'))));
    const add = () => { if (inp.value.trim()) { d.items.push({ t: inp.value.trim(), done: false }); inp.value = ''; ctx.save(); draw(); } };
    inp.onkeydown = (e) => { if (e.key === 'Enter') add(); };
    b.append(row(inp, btn('Add', add)), list);
    draw();
  });
  def('notes', 'Notes', 'School', 'm', 'A sticky note that saves itself.', (b, ctx, d) => {
    const ta = h('textarea', { class: 'field w-text', placeholder: 'Write anything…', maxlength: 4000 });
    ta.value = d.text || '';
    ta.oninput = () => { d.text = ta.value; ctx.save(); };
    b.append(ta);
  });
  def('schedule', 'Class schedule', 'School', 'm', 'Your periods, with the current one marked.', (b, ctx, d) => {
    d.rows = d.rows || [['1', 'English', '07:50', '08:45'], ['2', 'Math', '08:50', '09:45'], ['3', 'Science', '09:50', '10:45']];
    const body = h('div', { class: 'w-sched' });
    const draw = () => {
      const nowM = new Date().getHours() * 60 + new Date().getMinutes();
      const toM = (t) => { const [a, z] = (t || '0:0').split(':').map(Number); return a * 60 + z; };
      body.replaceChildren(...d.rows.map((r, i) => h('div', { class: 'w-sched-row' + (nowM >= toM(r[2]) && nowM < toM(r[3]) ? ' on' : '') },
        ...[0, 1, 2, 3].map((k) => { const f = input({ value: r[k], type: k > 1 ? 'time' : 'text', maxlength: 30 }); f.onchange = () => { r[k] = f.value; ctx.save(); draw(); }; return f; }),
        h('button', { class: 'w-x', type: 'button', onclick: () => { d.rows.splice(i, 1); ctx.save(); draw(); } }, '×'))));
    };
    b.append(body, btn('Add period', () => { d.rows.push([String(d.rows.length + 1), '', '', '']); ctx.save(); draw(); }));
    draw();
    return { tick: () => { if (new Date().getSeconds() === 0) draw(); } };
  });
  def('due', 'Due dates', 'School', 'm', 'Assignments and how many days are left.', (b, ctx, d) => {
    d.items = d.items || [];
    const list = h('div', { class: 'w-list' }), t = input({ placeholder: 'Assignment', maxlength: 80 }), dt = input({ type: 'date' });
    const draw = () => {
      d.items.sort((a, z) => a.d.localeCompare(z.d));
      list.replaceChildren(...(d.items.length ? d.items.map((it, i) => { const n = daysUntil(it.d + 'T00:00'); return h('div', { class: 'w-item' + (n < 0 ? ' late' : n <= 1 ? ' soon' : '') }, h('span', { text: it.t }), h('b', { text: n < 0 ? 'Late' : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `${n} days` }), h('button', { class: 'w-x', type: 'button', onclick: () => { d.items.splice(i, 1); ctx.save(); draw(); } }, '×')); }) : [h('p', { class: 'w-note', text: 'Nothing due.' })]));
    };
    b.append(row(t, dt, btn('Add', () => { if (t.value.trim() && dt.value) { d.items.push({ t: t.value.trim(), d: dt.value }); t.value = ''; ctx.save(); draw(); } })), list);
    draw();
  });
  def('grades', 'Grade calculator', 'School', 'm', 'Weighted average from your scores.', (b, ctx, d) => {
    d.rows = d.rows || [['Tests', 88, 50], ['Homework', 95, 30], ['Quizzes', 82, 20]];
    const out = h('div', { class: 'w-big' }), body = h('div', { class: 'w-sched' });
    const calc = () => { let s = 0, w = 0; d.rows.forEach(([, sc, wt]) => { if (+wt) { s += +sc * +wt; w += +wt; } }); const v = w ? s / w : 0; out.textContent = w ? `${v.toFixed(1)}% · ${v >= 90 ? 'A' : v >= 80 ? 'B' : v >= 70 ? 'C' : v >= 60 ? 'D' : 'F'}` : '—'; };
    const draw = () => { body.replaceChildren(...d.rows.map((r, i) => h('div', { class: 'w-sched-row g3' }, ...[0, 1, 2].map((k) => { const f = input({ value: r[k], type: k ? 'number' : 'text', placeholder: ['Category', 'Score %', 'Weight %'][k] }); f.oninput = () => { r[k] = k ? +f.value : f.value; ctx.save(); calc(); }; return f; }), h('button', { class: 'w-x', type: 'button', onclick: () => { d.rows.splice(i, 1); ctx.save(); draw(); } }, '×')))); calc(); };
    b.append(out, body, btn('Add category', () => { d.rows.push(['', 0, 0]); ctx.save(); draw(); }));
    draw();
  });
  def('gpa', 'GPA calculator', 'School', 'm', 'Letter grades to a 4.0 GPA.', (b, ctx, d) => {
    const P = { 'A+': 4, A: 4, 'A-': 3.7, 'B+': 3.3, B: 3, 'B-': 2.7, 'C+': 2.3, C: 2, 'C-': 1.7, 'D+': 1.3, D: 1, F: 0 };
    d.rows = d.rows || [['English', 'A', 1], ['Math', 'B+', 1]];
    const out = h('div', { class: 'w-big' }), body = h('div', { class: 'w-sched' });
    const calc = () => { let s = 0, c = 0; d.rows.forEach(([, g, cr]) => { if (g in P) { s += P[g] * +cr; c += +cr; } }); out.textContent = c ? `GPA ${(s / c).toFixed(2)}` : '—'; };
    const draw = () => {
      body.replaceChildren(...d.rows.map((r, i) => {
        const name = input({ value: r[0], placeholder: 'Class' }); name.oninput = () => { r[0] = name.value; ctx.save(); };
        const sel = h('select', { class: 'field' }, Object.keys(P).map((g) => h('option', { value: g, selected: g === r[1], text: g }))); sel.onchange = () => { r[1] = sel.value; ctx.save(); calc(); };
        const cr = input({ type: 'number', min: 0, step: 0.5, value: r[2] }); cr.oninput = () => { r[2] = +cr.value; ctx.save(); calc(); };
        return h('div', { class: 'w-sched-row g3' }, name, sel, cr, h('button', { class: 'w-x', type: 'button', onclick: () => { d.rows.splice(i, 1); ctx.save(); draw(); } }, '×'));
      }));
      calc();
    };
    b.append(out, body, btn('Add class', () => { d.rows.push(['', 'A', 1]); ctx.save(); draw(); }));
    draw();
  });
  def('flashcards', 'Flashcards', 'School', 'm', 'Make cards and quiz yourself.', (b, ctx, d) => {
    d.cards = d.cards || [['Mitochondria', 'Where cells make most of their energy (ATP).'], ['Photosynthesis', 'Plants turning light, water and CO₂ into sugar and oxygen.']];
    let i = 0, flipped = false;
    const card = h('button', { class: 'w-card', type: 'button' }), count = h('small', { class: 'w-note' });
    const draw = () => { if (!d.cards.length) { card.textContent = 'Add a card below.'; count.textContent = ''; return; } i = (i + d.cards.length) % d.cards.length; card.textContent = d.cards[i][flipped ? 1 : 0]; card.classList.toggle('back', flipped); count.textContent = `${i + 1} of ${d.cards.length} · tap to flip`; };
    card.onclick = () => { flipped = !flipped; draw(); };
    const q = input({ placeholder: 'Front', maxlength: 120 }), a = input({ placeholder: 'Back', maxlength: 240 });
    b.append(card, h('div', { class: 'w-row' }, btn('‹ Back', () => { i--; flipped = false; draw(); }), count, btn('Next ›', () => { i++; flipped = false; draw(); })),
      h('details', { class: 'w-more' }, h('summary', { text: 'Add or remove' }), row(q, a), row(btn('Add card', () => { if (q.value && a.value) { d.cards.push([q.value, a.value]); q.value = a.value = ''; ctx.save(); i = d.cards.length - 1; draw(); } }), btn('Remove this card', () => { d.cards.splice(i, 1); ctx.save(); draw(); }))));
    draw();
  });
  def('word', 'Word of the day', 'School', 's', 'A new vocabulary word each day.', (b) => { const [w, m] = WORDS[dayIndex() % WORDS.length]; b.append(h('div', { class: 'w-big', text: w }), h('p', { class: 'w-note', text: m })); });
  def('streak', 'Study streak', 'School', 's', 'Days in a row you’ve opened cwOS.', (b, ctx, d) => {
    d.days = d.days || [];
    if (!d.days.includes(today())) { d.days.push(today()); d.days = d.days.slice(-400); ctx.save(); }
    let s = 0; const c = new Date();
    while (d.days.includes(c.toDateString())) { s++; c.setDate(c.getDate() - 1); }
    b.append(h('div', { class: 'w-big', text: `${s} day${s === 1 ? '' : 's'}` }), h('p', { class: 'w-note', text: s > 1 ? 'Keep it going.' : 'Come back tomorrow to start a streak.' }));
  });
  def('reading', 'Reading log', 'School', 's', 'Minutes read this week.', (b, ctx, d) => {
    d.log = d.log || {};
    const big = h('div', { class: 'w-big' }), mins = input({ type: 'number', min: 1, max: 600, placeholder: 'Minutes' });
    const draw = () => { const wk = Array.from({ length: 7 }, (_, k) => { const x = new Date(); x.setDate(x.getDate() - k); return d.log[x.toDateString()] || 0; }).reduce((a, z) => a + z, 0); big.textContent = `${wk} min`; };
    b.append(big, h('p', { class: 'w-note', text: 'in the last 7 days' }), row(mins, btn('Log', () => { const n = Math.max(0, Math.min(600, +mins.value || 0)); if (n) { d.log[today()] = (d.log[today()] || 0) + n; mins.value = ''; ctx.save(); draw(); } })));
    draw();
  });
  def('cite', 'Citation helper', 'School', 'm', 'Make an MLA web citation.', (b, ctx) => {
    const f = { a: input({ placeholder: 'Author (Last, First)' }), t: input({ placeholder: 'Page title' }), s: input({ placeholder: 'Website name' }), d: input({ placeholder: 'Published (e.g. 3 Mar. 2025)' }), u: input({ placeholder: 'URL' }) };
    const out = h('p', { class: 'w-cite' });
    const draw = () => { const acc = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).replace(/(\w{3})\w*/, '$1.'); out.textContent = [f.a.value && f.a.value + '.', f.t.value && `“${f.t.value}.”`, f.s.value && f.s.value + ',', f.d.value && f.d.value + ',', f.u.value && f.u.value.replace(/^https?:\/\//, '') + '.', `Accessed ${acc}`].filter(Boolean).join(' ') + '.'; };
    Object.values(f).forEach((x) => { x.oninput = draw; });
    b.append(h('div', { class: 'w-grid2' }, Object.values(f)), out, btn('Copy citation', () => copy(out.textContent, ctx)));
    draw();
  });
  def('wordcount', 'Word counter', 'School', 'm', 'Words, characters and reading time.', (b) => {
    const ta = h('textarea', { class: 'field w-text', placeholder: 'Paste or type text…' }), out = h('p', { class: 'w-note' });
    ta.oninput = () => { const t = ta.value.trim(); const w = t ? t.split(/\s+/).length : 0; out.textContent = `${w} words · ${ta.value.length} characters · ${(t.match(/[.!?]+(\s|$)/g) || []).length} sentences · ${Math.max(1, Math.round(w / 230))} min read`; };
    b.append(ta, out); ta.oninput();
  });
  def('picker', 'Name picker', 'School', 'm', 'Pick a name or make groups.', (b, ctx, d) => {
    const ta = h('textarea', { class: 'field w-text short', placeholder: 'One name per line' }); ta.value = d.names || '';
    const out = h('div', { class: 'w-note' });
    const names = () => ta.value.split('\n').map((x) => x.trim()).filter(Boolean);
    ta.oninput = () => { d.names = ta.value; ctx.save(); };
    b.append(ta, row(btn('Pick one', () => { const n = names(); out.textContent = n.length ? `🎯 ${n[rand(n.length)]}` : 'Add some names.'; }), btn('Groups of 3', () => {
      const n = names(); for (let i = n.length - 1; i > 0; i--) { const j = rand(i + 1); [n[i], n[j]] = [n[j], n[i]]; }
      const g = []; for (let i = 0; i < n.length; i += 3) g.push(n.slice(i, i + 3).join(', '));
      out.textContent = g.map((x, i) => `${i + 1}: ${x}`).join('   ');
    })), out);
  });

  // Math & science
  def('calc', 'Calculator', 'Math & science', 'm', 'Type a sum, or use the keys. Knows sin, sqrt, log, π.', (b) => {
    const disp = input({ placeholder: '0', class: 'field w-calc-in' }), res = h('div', { class: 'w-big mono', text: '0' });
    let deg = true;
    const run = () => { try { res.textContent = fmt(evaluate(disp.value || '0', {}, deg)); } catch { res.textContent = '…'; } };
    disp.oninput = run;
    disp.onkeydown = (e) => { if (e.key === 'Enter') { disp.value = res.textContent === 'Error' || res.textContent === '…' ? disp.value : res.textContent; } };
    const keys = ['7', '8', '9', '÷', '(', '4', '5', '6', '×', ')', '1', '2', '3', '-', '^', '0', '.', '=', '+', '√', 'sin', 'cos', 'tan', 'π', 'C'];
    const pad = h('div', { class: 'w-keys' }, keys.map((k) => h('button', { type: 'button', class: 'w-key' + ('=C'.includes(k) ? ' op' : ''), text: k, onclick: () => {
      if (k === 'C') disp.value = ''; else if (k === '=') disp.value = res.textContent; else if (k === '√') disp.value += 'sqrt('; else if (['sin', 'cos', 'tan'].includes(k)) disp.value += k + '('; else disp.value += k;
      run();
    } })));
    const mode = btn('Degrees', () => { deg = !deg; mode.textContent = deg ? 'Degrees' : 'Radians'; run(); });
    b.append(res, row(disp, mode), pad);
  });
  def('graph', 'Graph', 'Math & science', 'm', 'Plot y = f(x).', (b) => {
    const fx = input({ value: 'sin(x)*3', placeholder: 'y = …' });
    const cv = h('canvas', { class: 'w-graph', width: 520, height: 260 });
    const draw = () => {
      const c = cv.getContext('2d'), W2 = cv.width, H2 = cv.height, s = 26;
      const cs = getComputedStyle(document.documentElement);
      c.clearRect(0, 0, W2, H2); c.lineWidth = 1; c.strokeStyle = cs.getPropertyValue('--line-2');
      for (let x = W2 / 2 % s; x < W2; x += s) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H2); c.stroke(); }
      for (let y = H2 / 2 % s; y < H2; y += s) { c.beginPath(); c.moveTo(0, y); c.lineTo(W2, y); c.stroke(); }
      c.strokeStyle = cs.getPropertyValue('--muted'); c.beginPath(); c.moveTo(W2 / 2, 0); c.lineTo(W2 / 2, H2); c.moveTo(0, H2 / 2); c.lineTo(W2, H2 / 2); c.stroke();
      c.strokeStyle = cs.getPropertyValue('--baby'); c.lineWidth = 2; c.beginPath(); let on = false;
      for (let px = 0; px <= W2; px++) { let y; try { y = evaluate(fx.value, { x: (px - W2 / 2) / s }); } catch { return; } const py = H2 / 2 - y * s; if (!Number.isFinite(py) || Math.abs(py) > H2 * 4) { on = false; continue; } on ? c.lineTo(px, py) : c.moveTo(px, py); on = true; }
      c.stroke();
    };
    fx.oninput = draw;
    b.append(row(h('span', { class: 'w-note', text: 'y =' }), fx), cv);
    requestAnimationFrame(draw);
  });
  def('units', 'Unit converter', 'Math & science', 'm', 'Length, mass, volume, speed, time, temperature.', (b) => {
    const kind = h('select', { class: 'field' }, Object.keys(UNITS).map((k) => h('option', { text: k })));
    const from = h('select', { class: 'field' }), to = h('select', { class: 'field' }), val = input({ type: 'number', value: 1 }), out = h('div', { class: 'w-big' });
    const fill = () => { const u = Object.keys(UNITS[kind.value]); from.replaceChildren(...u.map((x) => h('option', { text: x }))); to.replaceChildren(...u.map((x) => h('option', { text: x }))); to.selectedIndex = 1; calc(); };
    const calc = () => {
      const U = UNITS[kind.value], v = +val.value;
      let r;
      if (kind.value === 'Temperature') { const c = from.value === '°C' ? v : from.value === '°F' ? (v - 32) * 5 / 9 : v - 273.15; r = to.value === '°C' ? c : to.value === '°F' ? c * 9 / 5 + 32 : c + 273.15; }
      else r = v * U[from.value] / U[to.value];
      out.textContent = `${fmt(+r.toPrecision(8))} ${to.value}`;
    };
    kind.onchange = fill; [from, to].forEach((x) => { x.onchange = calc; }); val.oninput = calc;
    b.append(row(kind, val), row(from, h('span', { text: '→' }), to), out);
    fill();
  });
  def('percent', 'Percentages', 'Math & science', 's', 'x% of y, and percent change.', (b) => {
    const a = input({ type: 'number', value: 15 }), z = input({ type: 'number', value: 80 }), out = h('p', { class: 'w-note' });
    const r2 = (n) => (Number.isFinite(n) ? String(+n.toFixed(2)) : '—');
    const calc = () => { const x = +a.value, y = +z.value; out.textContent = `${x}% of ${y} = ${r2(x * y / 100)} · ${x} is ${r2(x / y * 100)}% of ${y} · ${x} → ${y} is a ${r2((y - x) / x * 100)}% change`; };
    a.oninput = z.oninput = calc;
    b.append(row(a, z), out); calc();
  });
  def('fraction', 'Fractions', 'Math & science', 's', 'Simplify, or turn a decimal into a fraction.', (b) => {
    const inp = input({ value: '0.375', placeholder: '18/24 or 0.375' }), out = h('div', { class: 'w-big' });
    const g = (a, z) => (z ? g(z, a % z) : Math.abs(a));
    const calc = () => {
      const t = inp.value.trim(); let n, d;
      if (t.includes('/')) [n, d] = t.split('/').map(Number);
      else { const dec = (t.split('.')[1] || '').length; d = 10 ** Math.min(dec, 9); n = Math.round(+t * d); }
      if (!Number.isFinite(n) || !d) { out.textContent = '—'; return; }
      const k = g(n, d); out.textContent = `${n / k}/${d / k} = ${fmt(n / d)}`;
    };
    inp.oninput = calc; b.append(inp, out); calc();
  });
  def('primes', 'Prime factors', 'Math & science', 's', 'Is it prime? Its factors.', (b) => {
    const inp = input({ type: 'number', value: 360 }), out = h('p', { class: 'w-note' });
    const calc = () => { let n = Math.floor(Math.abs(+inp.value)); if (n < 2 || n > 1e12) { out.textContent = 'Enter a whole number from 2 to 10¹².'; return; } const f = []; for (let p = 2; p * p <= n; p++) while (n % p === 0) { f.push(p); n /= p; } if (n > 1) f.push(n); out.textContent = f.length === 1 ? 'Prime' : `${f.join(' × ')}`; };
    inp.oninput = calc; b.append(inp, out); calc();
  });
  def('periodic', 'Periodic table lookup', 'Math & science', 's', 'Find an element by name, symbol or number.', (b) => {
    const inp = input({ placeholder: 'Fe, iron or 26' }), out = h('div', { class: 'w-elem' });
    const find = () => {
      const q = inp.value.trim().toLowerCase();
      const e = ELEMENTS.find((x) => String(x.n) === q || x.sym.toLowerCase() === q || x.name.toLowerCase() === q) || ELEMENTS.find((x) => q && x.name.toLowerCase().startsWith(q));
      out.replaceChildren(...(e ? [h('b', { text: e.sym }), h('span', { text: `${e.name} · #${e.n} · ${e.mass} u` })] : [h('span', { class: 'w-note', text: 'Type an element.' })]));
    };
    inp.oninput = find; b.append(inp, out); find();
  });
  def('constants', 'Science constants', 'Math & science', 'm', 'Common constants to copy.', (b, ctx) => {
    [['Speed of light c', '299 792 458 m/s'], ['Gravity g', '9.81 m/s²'], ['Gravitational G', '6.674×10⁻¹¹ N·m²/kg²'], ['Planck h', '6.626×10⁻³⁴ J·s'],
      ['Avogadro Nₐ', '6.022×10²³ /mol'], ['Gas constant R', '8.314 J/(mol·K)'], ['Electron charge e', '1.602×10⁻¹⁹ C'], ['Boltzmann k', '1.381×10⁻²³ J/K']]
      .forEach(([k, v]) => b.append(h('button', { class: 'w-kv btnish', type: 'button', onclick: () => copy(v, ctx) }, h('span', { text: k }), h('b', { text: v }))));
  });
  def('formulas', 'Formula sheet', 'Math & science', 'm', 'Area, volume, algebra and trig formulas.', (b) => {
    [['Circle area', 'A = πr²'], ['Circumference', 'C = 2πr'], ['Sphere volume', 'V = 4⁄3 πr³'], ['Cylinder volume', 'V = πr²h'], ['Slope', 'm = (y₂ − y₁) / (x₂ − x₁)'],
      ['Quadratic formula', 'x = (−b ± √(b² − 4ac)) / 2a'], ['Pythagorean', 'a² + b² = c²'], ['SOH CAH TOA', 'sin = o/h · cos = a/h · tan = o/a'], ['Speed', 'v = d / t'], ['Force', 'F = ma']]
      .forEach(([k, v]) => b.append(h('div', { class: 'w-kv' }, h('span', { text: k }), h('b', { text: v }))));
  });

  // Computer science
  def('base', 'Number bases', 'Computer science', 'm', 'Binary, octal, decimal and hex.', (b) => {
    const f = [['Binary', 2], ['Octal', 8], ['Decimal', 10], ['Hex', 16]].map(([name, base]) => { const i = input({ placeholder: name }); i.dataset.base = base; return [name, i]; });
    const set = (src) => { let n; try { n = BigInt(src.dataset.base === '10' ? src.value : (src.dataset.base === '16' ? '0x' : src.dataset.base === '8' ? '0o' : '0b') + src.value); } catch { return; } f.forEach(([, i]) => { if (i !== src) i.value = n.toString(+i.dataset.base).toUpperCase(); }); };
    f.forEach(([name, i]) => { i.oninput = () => set(i); b.append(h('label', { class: 'w-field' }, h('span', { text: name }), i)); });
    f[2][1].value = '2026'; set(f[2][1]);
  });
  def('ascii', 'Text ↔ binary', 'Computer science', 'm', 'See text as bytes.', (b) => {
    const t = input({ value: 'Hi', placeholder: 'Text' }), o = h('textarea', { class: 'field w-text short mono' });
    t.oninput = () => { o.value = [...new TextEncoder().encode(t.value)].map((x) => x.toString(2).padStart(8, '0')).join(' '); };
    o.oninput = () => { try { t.value = new TextDecoder().decode(new Uint8Array(o.value.trim().split(/\s+/).map((x) => parseInt(x, 2)))); } catch {} };
    b.append(t, o); t.oninput();
  });
  def('morse', 'Morse code', 'Computer science', 'm', 'Text to Morse and back.', (b) => {
    const t = input({ value: 'SOS', placeholder: 'Text' }), o = input({ placeholder: '... --- ...', class: 'field mono' });
    const rev = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
    t.oninput = () => { o.value = t.value.toLowerCase().split('').map((c) => (c === ' ' ? '/' : MORSE[c] || '')).filter(Boolean).join(' '); };
    o.oninput = () => { t.value = o.value.trim().split(' ').map((c) => (c === '/' ? ' ' : rev[c] || '')).join('').toUpperCase(); };
    b.append(t, o); t.oninput();
  });
  def('color', 'Color picker', 'Computer science', 's', 'HEX, RGB and HSL, ready to copy.', (b, ctx) => {
    const pick = input({ type: 'color', value: '#4f8fc4', class: 'w-color' }), out = h('div', { class: 'w-list' });
    const draw = () => {
      const x = parseInt(pick.value.slice(1), 16), r = x >> 16, g = (x >> 8) & 255, bl = x & 255;
      const mx = Math.max(r, g, bl) / 255, mn = Math.min(r, g, bl) / 255, l = (mx + mn) / 2, dd = mx - mn;
      const s = dd ? dd / (1 - Math.abs(2 * l - 1)) : 0;
      let hh = 0; if (dd) { const R = r / 255, G = g / 255, B = bl / 255; hh = mx === R ? ((G - B) / dd) % 6 : mx === G ? (B - R) / dd + 2 : (R - G) / dd + 4; hh = Math.round(hh * 60 + 360) % 360; }
      out.replaceChildren(...[pick.value.toUpperCase(), `rgb(${r}, ${g}, ${bl})`, `hsl(${hh}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`].map((v) => h('button', { class: 'w-item mono', type: 'button', text: v, onclick: () => copy(v, ctx) })));
    };
    pick.oninput = draw; b.append(pick, out); draw();
  });
  def('json', 'JSON formatter', 'Computer science', 'm', 'Check and tidy JSON.', (b) => {
    const ta = h('textarea', { class: 'field w-text mono', placeholder: '{"paste": "JSON here"}' }), out = h('p', { class: 'w-note' });
    b.append(ta, row(btn('Format', () => { try { ta.value = JSON.stringify(JSON.parse(ta.value), null, 2); out.className = 'w-note ok'; out.textContent = 'Valid JSON.'; } catch (e) { out.className = 'w-note bad'; out.textContent = e.message; } }), btn('Minify', () => { try { ta.value = JSON.stringify(JSON.parse(ta.value)); out.textContent = ''; } catch (e) { out.className = 'w-note bad'; out.textContent = e.message; } })), out);
  });
  def('chars', 'Special characters', 'Computer science', 'm', 'Click to copy symbols like ° ± π √.', (b, ctx) => {
    b.append(h('div', { class: 'w-chars' }, CHARS.map((c) => h('button', { type: 'button', class: 'w-key', text: c, onclick: () => copy(c, ctx) }))));
  });
  def('password', 'Password maker', 'Computer science', 's', 'Strong passwords, made on this device.', (b, ctx) => {
    const out = h('div', { class: 'w-big mono small' }), len = input({ type: 'range', min: 10, max: 32, value: 16 });
    const make = () => { const cs = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?'; out.textContent = Array.from({ length: +len.value }, () => cs[rand(cs.length)]).join(''); };
    len.oninput = make;
    b.append(out, len, row(btn('New', make), btn('Copy', () => copy(out.textContent, ctx))));
    make();
  });
  def('docskeys', 'Google Docs shortcuts', 'Computer science', 'm', 'Handy keyboard shortcuts.', (b) => {
    [['Bold / italic / underline', 'Ctrl+B / I / U'], ['Insert link', 'Ctrl+K'], ['Find and replace', 'Ctrl+H'], ['Word count', 'Ctrl+Shift+C'], ['Strikethrough', 'Alt+Shift+5'],
      ['Clear formatting', 'Ctrl+\\'], ['Comment', 'Ctrl+Alt+M'], ['Voice typing', 'Ctrl+Shift+S'], ['Heading 1 / 2', 'Ctrl+Alt+1 / 2'], ['Numbered list', 'Ctrl+Shift+7']]
      .forEach(([k, v]) => b.append(h('div', { class: 'w-kv' }, h('span', { text: k }), h('b', { class: 'mono', text: v }))));
  });

  // Fun
  def('dice', 'Dice', 'Fun', 's', 'Roll a d6 or d20.', (b) => {
    const big = h('div', { class: 'w-big', text: '🎲' });
    b.append(big, row(btn('d6', () => { big.textContent = String(rand(6) + 1); }), btn('2d6', () => { const a = rand(6) + 1, z = rand(6) + 1; big.textContent = `${a} + ${z} = ${a + z}`; }), btn('d20', () => { big.textContent = String(rand(20) + 1); })));
  });
  def('coin', 'Coin flip', 'Fun', 's', 'Heads or tails.', (b) => { const big = h('div', { class: 'w-big', text: '🪙' }); b.append(big, btn('Flip', () => { big.textContent = rand(2) ? 'Heads' : 'Tails'; })); });
  def('random', 'Random number', 'Fun', 's', 'A random number in a range.', (b) => {
    const lo = input({ type: 'number', value: 1 }), hi = input({ type: 'number', value: 100 }), big = h('div', { class: 'w-big', text: '—' });
    b.append(big, row(lo, hi), btn('Go', () => { const a = Math.ceil(+lo.value), z = Math.floor(+hi.value); big.textContent = z >= a ? String(a + rand(z - a + 1)) : '—'; }));
  });
  def('tally', 'Tally counter', 'Fun', 's', 'Count anything.', (b, ctx, d) => {
    d.n = d.n || 0; const big = h('div', { class: 'w-big', text: String(d.n) });
    const set = (n) => { d.n = Math.max(0, n); big.textContent = String(d.n); ctx.save(); };
    b.append(big, row(btn('−', () => set(d.n - 1)), btn('+', () => set(d.n + 1)), btn('Reset', () => set(0))));
  });
  def('score', 'Scoreboard', 'Fun', 'm', 'Two teams, two scores.', (b, ctx, d) => {
    d.t = d.t || [['Team A', 0], ['Team B', 0]];
    const draw = () => b.replaceChildren(h('div', { class: 'w-score' }, d.t.map((tm, i) => {
      const name = input({ value: tm[0], maxlength: 20 }); name.oninput = () => { tm[0] = name.value; ctx.save(); };
      return h('div', {}, name, h('div', { class: 'w-big', text: String(tm[1]) }), row(btn('−', () => { tm[1] = Math.max(0, tm[1] - 1); ctx.save(); draw(); }), btn('+', () => { tm[1]++; ctx.save(); draw(); })));
    })), btn('Reset scores', () => { d.t.forEach((x) => { x[1] = 0; }); ctx.save(); draw(); }));
    draw();
  });
  def('quote', 'Thought of the day', 'Fun', 'm', 'A short note to start the day.', (b) => { b.append(h('p', { class: 'w-quote', text: QUOTES[dayIndex() % QUOTES.length] })); });
  def('fact', 'Science fact', 'Fun', 'm', 'A new fact every day.', (b) => {
    let i = dayIndex() % FACTS.length;
    const p = h('p', { class: 'w-quote', text: FACTS[i] });
    b.append(p, btn('Another', () => { i = (i + 1) % FACTS.length; p.textContent = FACTS[i]; }));
  });
  def('typing', 'Typing test', 'Fun', 'm', 'How many words a minute can you type?', (b) => {
    const lines = ['The quick brown fox jumps over the lazy dog.', 'Practice makes progress, one key at a time.', 'Curious minds ask good questions every day.', 'Science is a way of thinking, not just facts.'];
    let target = lines[0], start = 0;
    const show = h('p', { class: 'w-quote', text: target }), inp = input({ placeholder: 'Type the sentence above' }), out = h('p', { class: 'w-note' });
    inp.oninput = () => {
      if (!start) start = Date.now();
      const ok = target.startsWith(inp.value); inp.classList.toggle('bad', !ok);
      if (inp.value === target) { const min = (Date.now() - start) / 60000; out.textContent = `${Math.round(target.split(' ').length / min)} words per minute`; start = 0; target = lines[rand(lines.length)]; show.textContent = target; inp.value = ''; }
    };
    b.append(show, inp, out);
  });
  def('ttt', 'Tic-tac-toe', 'Fun', 's', 'Play against the computer.', (b) => {
    let g;
    const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    const win = (p) => lines.some((l) => l.every((i) => g[i] === p));
    const note = h('p', { class: 'w-note' }), board = h('div', { class: 'w-ttt' });
    const draw = () => board.replaceChildren(...g.map((v, i) => h('button', { type: 'button', text: v, onclick: () => play(i) })));
    const best = () => { for (const p of ['O', 'X']) for (const l of lines) { const e = l.filter((i) => !g[i]); if (e.length === 1 && l.filter((i) => g[i] === p).length === 2) return e[0]; } if (!g[4]) return 4; const free = g.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); return free[rand(free.length)]; };
    const play = (i) => {
      if (g[i] || note.textContent.includes('!')) return;
      g[i] = 'X'; if (win('X')) { note.textContent = 'You win!'; return draw(); }
      if (g.every(Boolean)) { note.textContent = 'Draw!'; return draw(); }
      g[best()] = 'O'; if (win('O')) note.textContent = 'Computer wins!'; else if (g.every(Boolean)) note.textContent = 'Draw!';
      draw();
    };
    const reset = () => { g = Array(9).fill(''); note.textContent = 'You are X.'; draw(); };
    b.append(board, note, btn('New game', reset)); reset();
  });

  // Wellbeing
  def('breathe', 'Breathe', 'Wellbeing', 's', 'A calm 4-4-4 breathing guide.', (b) => {
    const ring = h('div', { class: 'w-breathe' }), note = h('p', { class: 'w-note', text: 'Tap to start' });
    let on = false, t0 = 0;
    ring.onclick = () => { on = !on; t0 = Date.now(); note.textContent = on ? '' : 'Tap to start'; ring.className = 'w-breathe'; };
    b.append(ring, note);
    return { tick: () => { if (!on) return; const phase = Math.floor((Date.now() - t0) / 4000) % 3; ring.className = 'w-breathe ' + ['in', 'hold', 'out'][phase]; note.textContent = ['Breathe in', 'Hold', 'Breathe out'][phase]; } };
  });
  def('water', 'Water', 'Wellbeing', 's', 'Glasses of water today.', (b, ctx, d) => {
    if (d.day !== today()) { d.day = today(); d.n = 0; }
    const big = h('div', { class: 'w-big' }), note = h('p', { class: 'w-note' });
    const draw = () => { big.textContent = '💧'.repeat(Math.min(d.n, 8)) || '—'; note.textContent = `${d.n} of 8 glasses`; };
    b.append(big, note, row(btn('−', () => { d.n = Math.max(0, d.n - 1); ctx.save(); draw(); }), btn('+ Glass', () => { d.n++; ctx.save(); draw(); })));
    draw();
  });
  def('stretch', 'Stretch break', 'Wellbeing', 's', 'A reminder to look away and stretch.', (b, ctx, d) => {
    d.every = d.every || 30; let next = Date.now() + d.every * 60000;
    const big = h('div', { class: 'w-big mono' }), sel = h('select', { class: 'field' }, [20, 30, 45, 60].map((m) => h('option', { value: m, selected: m === d.every, text: `Every ${m} min` })));
    sel.onchange = () => { d.every = +sel.value; next = Date.now() + d.every * 60000; ctx.save(); };
    b.append(big, sel);
    return { tick: () => { const left = next - Date.now(); if (left <= 0) { ctx.toast('Stretch break: look 20 feet away for 20 seconds and roll your shoulders.'); beep(); next = Date.now() + d.every * 60000; } big.textContent = `${Math.floor(Math.max(0, left) / 60000)}:${pad(Math.floor(Math.max(0, left) / 1000) % 60)}`; } };
  });
  def('habits', 'Habit tracker', 'Wellbeing', 'm', 'Tick off habits this week.', (b, ctx, d) => {
    d.habits = d.habits || ['Read', 'Exercise', 'Sleep 8 h']; d.done = d.done || {};
    const days = Array.from({ length: 7 }, (_, k) => { const x = new Date(); x.setDate(x.getDate() - (6 - k)); return x; });
    const draw = () => b.replaceChildren(h('div', { class: 'w-habits' },
      h('span'), ...days.map((x) => h('small', { text: x.toLocaleDateString([], { weekday: 'narrow' }) })),
      ...d.habits.flatMap((hb) => [h('span', { text: hb }), ...days.map((x) => { const key = hb + '|' + x.toDateString(); return h('button', { type: 'button', class: d.done[key] ? 'on' : '', onclick: () => { d.done[key] = !d.done[key]; ctx.save(); draw(); } }); })])),
    row(input({ placeholder: 'New habit', maxlength: 24, onkeydown: (e) => { if (e.key === 'Enter' && e.target.value.trim()) { d.habits.push(e.target.value.trim()); ctx.save(); draw(); } } }), btn('Clear week', () => { d.done = {}; ctx.save(); draw(); })));
    draw();
  });

  const DEFAULT_LAYOUT = ['apps', 'stat-sites', 'stat-blocked', 'stat-visited', 'stat-protection', 'recent', 'downloads', 'moresites'];
  const CATS = ['cwOS', 'Time', 'School', 'Math & science', 'Computer science', 'Fun', 'Wellbeing'];
  const BY_ID = Object.fromEntries(W.map((w) => [w.id, w]));

  /* ---------- layout, edit mode and the Customize Home panel ---------- */
  let ctx = null, layout = [], store = {}, mounted = new Map(), editing = false, saveTimer = 0;
  const saveStore = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => ctx.setData(store), 400); };
  const saveLayout = () => ctx.setLayout(layout.slice());
  const SIZE = { s: 'Small', m: 'Medium', l: 'Wide' };
  const GRIP = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>';
  // One glyph and tint per category, used in the panel.
  const CAT_ICON = {
    'cwOS': '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M12 12 20 7.5M12 12v9M12 12 4 7.5"/>',
    'Time': '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    'School': '<path d="M3 9 12 5l9 4-9 4z"/><path d="M7 11v4.5c3 2 7 2 10 0V11"/>',
    'Math & science': '<path d="M5 7h6M8 4v6M13.5 7H19M5 16.5l5 0M14 14l5 5M19 14l-5 5"/>',
    'Computer science': '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5.5l-3 13"/>',
    'Fun': '<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/>',
    'Wellbeing': '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    'All': '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'
  };
  const CAT_HUE = { 'cwOS': 205, 'Time': 38, 'School': 145, 'Math & science': 265, 'Computer science': 180, 'Fun': 330, 'Wellbeing': 100, 'All': 215 };
  const ico = (cat) => h('span', { class: 'wd-ico', style: `--hue:${CAT_HUE[cat] ?? 215}`, html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${CAT_ICON[cat] || CAT_ICON.All}</svg>` });

  // Sizes can be changed per widget; wide built-ins (your apps, more sites) stay medium or wide.
  const sizeOf = (w) => (store.__sizes && store.__sizes[w.id]) || w.size;
  const sizesFor = (w) => (w.builtin && w.size === 'l' ? ['m', 'l'] : ['s', 'm', 'l']);
  function setSize(id, size) {
    store.__sizes = { ...(store.__sizes || {}) };
    if (size === BY_ID[id].size) delete store.__sizes[id]; else store.__sizes[id] = size;
    saveStore(); render(); flash(id, false);
  }
  // Drops: a widget dragged on the grid, or a new one dragged in from the panel.
  function dropOn(beforeId, e) {
    const dt = e.dataTransfer, from = dt.getData('text/x-ros-widget'), fresh = dt.getData('text/x-ros-new');
    const id = from || fresh; if (!id || !BY_ID[id] || id === beforeId) return;
    if (layout.includes(id)) layout.splice(layout.indexOf(id), 1);
    const at = beforeId ? layout.indexOf(beforeId) : -1;
    if (at < 0) layout.push(id); else layout.splice(at, 0, id);
    saveLayout(); render(); flash(id, !!fresh);
  }
  let dragging = false;
  function frame(w) {
    const size = sizeOf(w);
    const box = h('div', { class: `w w-${size}` + (w.builtin ? ' w-builtin' : ''), 'data-wid': w.id });
    const sizes = sizesFor(w);
    const tools = h('div', { class: 'w-tools' },
      h('span', { class: 'w-grip', title: 'Drag to move', html: GRIP }),
      h('span', { class: 'w-name', text: w.name }),
      h('span', { class: 'w-sizes', role: 'group', 'aria-label': `Size of ${w.name}` }, ...sizes.map((z) =>
        h('button', { type: 'button', class: 'w-size' + (z === size ? ' on' : ''), title: { s: 'Small', m: 'Medium', l: 'Wide' }[z], 'aria-pressed': String(z === size), onclick: () => z !== size && setSize(w.id, z) }, z.toUpperCase()))),
      h('button', { type: 'button', class: 'w-tool x', title: `Remove ${w.name}`, 'aria-label': `Remove ${w.name}`, onclick: () => remove(w.id), html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 7l10 10M17 7 7 17"/></svg>' }));
    box.append(tools);
    if (w.builtin) {
      const node = document.querySelector(`[data-w="${w.id}"]`);
      if (node) box.append(node);
    } else {
      const body = h('div', { class: 'w-body' });
      box.append(h('section', { class: 'card w-card-wrap' }, h('div', { class: 'w-head' }, h('h2', { class: 'h', text: w.name })), body));
      store[w.id] = store[w.id] || {};
      const api = { ...ctx, save: saveStore };
      try { mounted.set(w.id, w.render(body, api, store[w.id]) || {}); } catch (e) { body.append(h('p', { class: 'w-note bad', text: 'This widget couldn’t load.' })); console.warn(w.id, e); }
    }
    box.addEventListener('dragstart', (e) => {
      if (!editing) return e.preventDefault();
      e.dataTransfer.setData('text/x-ros-widget', w.id); e.dataTransfer.effectAllowed = 'move';
      dragging = true; document.body.classList.add('w-dragging');
      requestAnimationFrame(() => box.classList.add('dragging'));
    });
    box.addEventListener('dragend', () => { dragging = false; box.classList.remove('dragging'); document.body.classList.remove('w-dragging'); });
    box.addEventListener('dragover', (e) => { if (editing) { e.preventDefault(); box.classList.add('over'); } });
    box.addEventListener('dragleave', (e) => { if (!box.contains(e.relatedTarget)) box.classList.remove('over'); });
    box.addEventListener('drop', (e) => { e.preventDefault(); box.classList.remove('over'); dropOn(w.id, e); });
    // Hovering a widget points it out in the panel's list, and the other way round.
    box.addEventListener('mouseenter', () => editing && document.querySelector(`#wdMineList li[data-id="${w.id}"]`)?.classList.add('hl'));
    box.addEventListener('mouseleave', () => document.querySelector(`#wdMineList li[data-id="${w.id}"]`)?.classList.remove('hl'));
    return box;
  }
  // An "Add widget" tile at the end of the grid while editing; new widgets can be dropped on it.
  function addTile() {
    const t = h('button', { type: 'button', class: 'w w-s w-addtile', onclick: () => { tab = 'add'; drawPanel(); $p('wgSearch').focus(); } },
      h('span', { class: 'w-addtile-in' }, h('span', { class: 'w-addtile-plus', html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>' }), h('b', { text: 'Add a widget' }), h('small', { text: 'or drag one here' })));
    t.addEventListener('dragover', (e) => { e.preventDefault(); t.classList.add('over'); });
    t.addEventListener('dragleave', () => t.classList.remove('over'));
    t.addEventListener('drop', (e) => { e.preventDefault(); t.classList.remove('over'); dropOn(null, e); });
    return t;
  }
  function render() {
    for (const m of mounted.values()) try { m.destroy && m.destroy(); } catch {}
    mounted = new Map();
    const stash = document.getElementById('wStash');
    // Put built-in sections back in the stash before rebuilding.
    document.querySelectorAll('#wGrid [data-w]').forEach((n) => stash.append(n));
    const grid = document.getElementById('wGrid');
    // Remember where each widget was, so moves glide instead of jumping (FLIP).
    const before = new Map();
    if (editing && !matchMedia('(prefers-reduced-motion: reduce)').matches) grid.querySelectorAll('.w[data-wid]').forEach((n) => before.set(n.dataset.wid, n.getBoundingClientRect()));
    grid.replaceChildren(...layout.filter((id) => BY_ID[id]).map((id) => frame(BY_ID[id])), ...(editing ? [addTile()] : []));
    for (const n of grid.querySelectorAll('.w[data-wid]')) {
      const a = before.get(n.dataset.wid); if (!a) continue;
      const b = n.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
      if (!dx && !dy) continue;
      n.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    grid.querySelectorAll('.w').forEach((x) => { x.draggable = editing; });
    document.getElementById('wEmpty').hidden = layout.length > 0;
    tick();
    if (editing) drawPanel();
  }
  function flash(id, scroll = true) {
    const n = document.querySelector(`#wGrid [data-wid="${id}"]`); if (!n) return;
    if (scroll) n.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    n.classList.remove('w-new'); void n.offsetWidth; n.classList.add('w-new');
  }
  function move(id, dir) { const i = layout.indexOf(id), j = i + dir; if (j < 0 || j >= layout.length) return; [layout[i], layout[j]] = [layout[j], layout[i]]; saveLayout(); render(); flash(id, false); }
  function remove(id) {
    const at = layout.indexOf(id); if (at < 0) return;
    layout.splice(at, 1); saveLayout(); render();
    ctx.toast(`${BY_ID[id].name} removed`, false, { label: 'Undo', fn: () => { if (!layout.includes(id)) { layout.splice(Math.min(at, layout.length), 0, id); saveLayout(); render(); flash(id); } } });
  }
  function add(id) { if (!layout.includes(id)) { layout.push(id); saveLayout(); render(); flash(id); } }

  /* The panel slides in from the right; the Home grid stays visible beside it so every
     change shows up straight away. Two tabs: Add widgets, and On Home (order and remove). */
  let tab = 'add', cat = 'All', q = '';
  const $p = (id) => document.getElementById(id);
  function setEditing(on, which) {
    editing = on;
    if (which) tab = which;
    document.body.classList.toggle('w-editing', on);
    $p('wDrawer').hidden = !on;
    $p('wEdit').textContent = on ? 'Done' : 'Edit';
    document.querySelectorAll('#wGrid .w').forEach((x) => { x.draggable = on; });
    const t = document.getElementById('wBarTitle'), st = document.getElementById('wBarSub');
    if (t) t.textContent = on ? 'Editing your home' : 'Your home';
    if (st) st.textContent = on ? 'Drag widgets to move them, pick a size (S, M, Wide), or remove them. Changes save as you go.' : 'Add, remove and move widgets. The search bar always stays.';
    const grid = document.getElementById('wGrid');
    grid.querySelector('.w-addtile')?.remove();
    if (on) grid.append(addTile());
    if (on) { drawPanel(); if (tab === 'add') setTimeout(() => $p('wgSearch').focus(), 60); }
  }
  function drawPanel() {
    $p('wgCount').textContent = `${layout.length} on Home · ${W.length} to choose from`;
    $p('wdMineN').textContent = String(layout.length);
    document.querySelectorAll('#wdTabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === tab));
    $p('wdAdd').hidden = tab !== 'add'; $p('wdMine').hidden = tab !== 'mine';
    if (tab === 'add') drawAdd(); else drawMine();
  }
  function drawAdd() {
    const chips = $p('wgCats'), list = $p('wgList');
    chips.replaceChildren(...['All', ...CATS].map((c) => h('button', { type: 'button', class: 'chip' + (c === cat ? ' on' : ''), onclick: () => { cat = c; drawAdd(); } },
      c, h('small', { text: String(c === 'All' ? W.length : W.filter((w) => w.cat === c).length) }))));
    const shown = W.filter((w) => (cat === 'All' || w.cat === cat) && (!q || `${w.name} ${w.desc} ${w.cat}`.toLowerCase().includes(q)));
    const groups = cat === 'All' && !q ? CATS.map((c) => [c, shown.filter((w) => w.cat === c)]) : [[null, shown]];
    const out = [];
    for (const [c, ws] of groups) {
      if (!ws.length) continue;
      if (c) out.push(h('div', { class: 'wd-group' }, ico(c), h('b', { text: c }), h('small', { text: String(ws.length) })));
      for (const w of ws) {
        const on = layout.includes(w.id);
        out.push(h('button', { type: 'button', class: 'wd-item' + (on ? ' on' : ''), 'data-id': w.id, title: on ? `Remove ${w.name} from Home` : `Add ${w.name} to Home`,
          draggable: on ? null : 'true',
          ondragstart: (e) => { e.dataTransfer.setData('text/x-ros-new', w.id); e.dataTransfer.effectAllowed = 'copy'; document.body.classList.add('w-dragging'); },
          ondragend: () => document.body.classList.remove('w-dragging'),
          onclick: () => { on ? remove(w.id) : add(w.id); drawAdd(); } },
          ico(w.cat),
          h('span', { class: 'wd-t' }, h('b', { text: w.name }), h('span', { text: w.desc })),
          h('span', { class: 'wd-size', text: SIZE[w.size] }),
          h('span', { class: 'wd-act', html: on ? '<svg class="ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg><svg class="rm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 7l10 10M17 7 7 17"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>' })));
      }
    }
    list.replaceChildren(...(out.length ? out : [h('p', { class: 'wd-none', text: `No widgets match “${q}”.` })]));
    $p('wgCount').textContent = `${layout.length} on Home · ${W.length} to choose from`;
    $p('wdMineN').textContent = String(layout.length);
  }
  function drawMine() {
    const list = $p('wdMineList');
    let dragId = null;
    list.replaceChildren(...layout.map((id, i) => {
      const w = BY_ID[id];
      const r = h('li', { class: 'wd-row', draggable: 'true', 'data-id': id },
        h('span', { class: 'w-grip', html: GRIP }),
        ico(w.cat),
        h('span', { class: 'wd-t' }, h('b', { text: w.name }), h('span', { text: `${w.cat} · ${SIZE[sizeOf(w)]}` })),
        h('button', { type: 'button', class: 'w-tool', title: 'Move up', 'aria-label': `Move ${w.name} up`, disabled: i === 0, onclick: () => move(id, -1), html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 14 6-6 6 6"/></svg>' }),
        h('button', { type: 'button', class: 'w-tool', title: 'Move down', 'aria-label': `Move ${w.name} down`, disabled: i === layout.length - 1, onclick: () => move(id, 1), html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 10 6 6 6-6"/></svg>' }),
        h('button', { type: 'button', class: 'w-tool x', title: 'Remove', 'aria-label': `Remove ${w.name}`, onclick: () => remove(id), html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 7l10 10M17 7 7 17"/></svg>' }));
      r.addEventListener('dragstart', (e) => { dragId = id; e.dataTransfer.setData('text/x-ros-widget', id); r.classList.add('dragging'); });
      r.addEventListener('mouseenter', () => { const n = document.querySelector(`#wGrid [data-wid="${id}"]`); if (n) { n.classList.add('w-hl'); n.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } });
      r.addEventListener('mouseleave', () => document.querySelector(`#wGrid [data-wid="${id}"]`)?.classList.remove('w-hl'));
      r.addEventListener('dragend', () => r.classList.remove('dragging'));
      r.addEventListener('dragover', (e) => { e.preventDefault(); r.classList.add('over'); });
      r.addEventListener('dragleave', () => r.classList.remove('over'));
      r.addEventListener('drop', (e) => {
        e.preventDefault(); r.classList.remove('over');
        const from = dragId || e.dataTransfer.getData('text/x-ros-widget'); if (!from || from === id || !layout.includes(from)) return;
        layout.splice(layout.indexOf(from), 1); layout.splice(layout.indexOf(id), 0, from); saveLayout(); render(); flash(from);
      });
      return r;
    }));
    if (!layout.length) list.append(h('li', { class: 'wd-none', text: 'Nothing on Home yet. Add some widgets.' }));
  }
  function gallery() { setEditing(true, 'add'); }
  function tick() { for (const m of mounted.values()) if (m.tick) try { m.tick(); } catch {} }
  setInterval(() => { if (!document.hidden && document.getElementById('wGrid') && document.getElementById('wGrid').offsetParent) tick(); }, 1000);

  self.rosWidgets = {
    count: W.length,
    ids: W.map((w) => w.id),
    async start(c) {
      ctx = c;
      layout = Array.isArray(c.getLayout()) ? c.getLayout().filter((id) => BY_ID[id]) : DEFAULT_LAYOUT.slice();
      store = (await c.getData()) || {};
      $p('wEdit').onclick = () => setEditing(!editing, 'mine');
      $p('wAdd').onclick = () => (editing && tab === 'add' ? setEditing(false) : setEditing(true, 'add'));
      $p('wEmptyAdd').onclick = gallery;
      $p('wgClose').onclick = () => setEditing(false);
      document.querySelectorAll('#wdTabs button').forEach((b) => { b.onclick = () => { tab = b.dataset.t; drawPanel(); }; });
      $p('wgSearch').oninput = () => { q = $p('wgSearch').value.trim().toLowerCase(); drawAdd(); };
      $p('wgSearch').onkeydown = (e) => { if (e.key === 'Enter') { const first = $p('wgList').querySelector('.wd-item:not(.on)'); if (first) first.click(); } };
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && editing && !document.querySelector('.modal-scrim:not([hidden])')) setEditing(false); });
      $p('wgReset').onclick = () => {
        const before = layout.slice();
        layout = DEFAULT_LAYOUT.slice(); saveLayout(); render();
        ctx.toast('Back to the standard home', false, { label: 'Undo', fn: () => { layout = before; saveLayout(); render(); } });
      };
      render();
    },
    update() { for (const m of mounted.values()) if (m.update) try { m.update(); } catch {} },
    edit: (on, which) => setEditing(on, which),
    DEFAULT_LAYOUT
  };
})();
