// cwOS themes: primary (accent) and secondary colours, background and corner style, shared by
// cwOS home, the blocked page and the cwOS bar. Text colours are worked out from whatever is
// picked, so any combination stays readable. By TheFarawayDev.
(() => {
  const ACCENTS = {
    baby: '#9fd4ff', mint: '#8ff0c6', lilac: '#c7b3ff', peach: '#ffc59a',
    rose: '#ffa8c5', lemon: '#f3e38a', teal: '#7fe0f0', silver: '#d4dae2'
  };
  const SECONDARIES = {
    gray: '#dfe3e8', sand: '#efe2c8', sky: '#cfe3f7', sage: '#cfe5d3', blush: '#f2d3dc', gold: '#f4c95d', navy: '#2b4a7a', maroon: '#7a2b3a'
  };
  const SURFACES = {
    graphite: { bg: '#1d1f22', side: '#191b1e', card: '#25282c', card2: '#2d3136', hover: '#30343a' },
    midnight: { bg: '#121621', side: '#0f121b', card: '#1a1f2b', card2: '#222838', hover: '#283044' },
    black:    { bg: '#000000', side: '#050506', card: '#111214', card2: '#18191c', hover: '#1f2124' },
    slate:    { bg: '#262a31', side: '#21252b', card: '#2f343c', card2: '#383e47', hover: '#3f4650' }
  };
  const isHex = (h) => /^#[0-9a-f]{6}$/i.test(String(h || '').trim());
  const hexRgb = (h) => {
    const m = String(h || '').trim().match(/^#?([0-9a-f]{6})$/i);
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  };
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const toHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
  const lum = ([r, g, b]) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const BLACKISH = [10, 16, 24], WHITE = [255, 255, 255];
  // Dark or light text, whichever reads better on this colour.
  const inkOn = (rgb) => (contrast(rgb, WHITE) >= contrast(rgb, BLACKISH) ? '#ffffff' : toHex(mix(rgb, BLACKISH, 0.9)));

  /** Background tones from one colour, light or dark. */
  function surfaceFrom(hex) {
    const bg = hexRgb(hex) || hexRgb('#1d1f22');
    const light = lum(bg) > 0.45;
    if (light) {
      return { light, bg: toHex(bg), side: toHex(mix(bg, [0, 0, 0], 0.035)), card: toHex(mix(bg, WHITE, 0.75)),
        card2: toHex(mix(bg, [0, 0, 0], 0.05)), hover: toHex(mix(bg, [0, 0, 0], 0.085)) };
    }
    return { light, bg: toHex(bg), side: toHex(mix(bg, [0, 0, 0], 0.14)), card: toHex(mix(bg, WHITE, 0.045)),
      card2: toHex(mix(bg, WHITE, 0.085)), hover: toHex(mix(bg, WHITE, 0.115)) };
  }

  /** Everything a page needs to draw in the primary colour, readable on the given background. */
  function palette(accent, bgHex) {
    let rgb = hexRgb(ACCENTS[accent] || accent) || hexRgb(ACCENTS.baby);
    const bg = hexRgb(bgHex) || hexRgb('#1d1f22');
    const lightBg = lum(bg) > 0.45;
    // Nudge the colour darker (light backgrounds) or lighter (dark ones) until it reads as text.
    for (let i = 0; i < 12 && contrast(rgb, bg) < 3; i++) rgb = mix(rgb, lightBg ? [0, 0, 0] : WHITE, 0.12);
    return {
      accent: toHex(rgb),
      rgb: rgb.join(', '),
      light: lightBg ? toHex(mix(rgb, [0, 0, 0], 0.2)) : toHex(mix(rgb, WHITE, 0.35)),
      pale: lightBg ? toHex(mix(rgb, WHITE, 0.82)) : toHex(mix(rgb, WHITE, 0.6)),
      deep: toHex(mix(rgb, [20, 30, 45], 0.35)),
      ink: inkOn(rgb),
      paleInk: inkOn(lightBg ? mix(rgb, WHITE, 0.82) : mix(rgb, WHITE, 0.6))
    };
  }

  /**
   * The cwOS cube: faces in the secondary colour (the primary if there's no secondary), the
   * hexagon's base taken from the background. Faces are nudged until they stand out from the
   * base, so the cube reads on any background.
   */
  function logoColors(faceHex, baseHex, ringHex) {
    const base = hexRgb(baseHex) || hexRgb('#16181b');
    const lightBase = lum(base) > 0.45;
    let face = hexRgb(faceHex) || hexRgb(ACCENTS.baby);
    for (let i = 0; i < 14 && contrast(face, base) < 2.4; i++) face = mix(face, lightBase ? [0, 0, 0] : WHITE, 0.12);
    const ring = hexRgb(ringHex) || face;
    return {
      base: toHex(base),
      face: toHex(face),
      top: toHex(mix(face, WHITE, lightBase ? 0.3 : 0.45)),
      side: toHex(mix(face, [8, 12, 20], 0.32)),
      ring: `rgba(${ring.join(', ')}, ${lightBase ? '.55' : '.4'})`
    };
  }

  /**
   * The colours actually used: the school's (when set and the student hasn't switched to
   * their own, or the school locks them) or the student's.
   */
  function resolve(prefs = {}, brand = {}) {
    brand = brand || {};
    const hasSchool = isHex(brand.primary) || isHex(brand.secondary) || isHex(brand.background);
    const school = hasSchool && (brand.lock || prefs.useSchoolColors !== false);
    const pick = (k, fallback) => (school && isHex(brand[k]) ? brand[k] : fallback);
    const surface = school && isHex(brand.background) ? 'custom' : (prefs.surface || 'graphite');
    return {
      accent: pick('primary', prefs.accent || 'baby'),
      secondary: school ? (isHex(brand.secondary) ? brand.secondary : '') : (prefs.secondary || ''),
      surface,
      surfaceHex: school && isHex(brand.background) ? brand.background : (prefs.surfaceHex || ''),
      corners: prefs.corners || 'round',
      school: !!school
    };
  }

  // Status colours (stop/warn) are lighter on dark backgrounds and deeper on light ones.
  const DARK_INK = { '--stop': '#ff7a7a', '--stop-soft': 'rgba(255, 122, 122, .12)', '--stop-line': 'rgba(255, 122, 122, .35)', '--stop-ink': '#ffc4c4', '--warn': '#ffd27a', '--warn-soft': 'rgba(255, 210, 122, .12)', '--warn-line': 'rgba(255, 210, 122, .25)', '--ink': '#eef1f4', '--ink-2': '#c5cbd3', '--muted': '#8e959f', '--faint': '#60666f', '--line': 'rgba(255, 255, 255, .07)', '--line-2': 'rgba(255, 255, 255, .12)', '--off': '#474c54' };
  const LIGHT_INK = { '--stop': '#c0392b', '--stop-soft': 'rgba(192, 57, 43, .09)', '--stop-line': 'rgba(192, 57, 43, .3)', '--stop-ink': '#9b2c20', '--warn': '#9a6400', '--warn-soft': 'rgba(214, 150, 20, .13)', '--warn-line': 'rgba(214, 150, 20, .35)', '--ink': '#15191e', '--ink-2': '#38404a', '--muted': '#5f6874', '--faint': '#8a929c', '--line': 'rgba(0, 0, 0, .08)', '--line-2': 'rgba(0, 0, 0, .14)', '--off': '#c3c9d1' };

  function apply(theme = {}, root = document.documentElement) {
    const s = theme.surface === 'custom' && isHex(theme.surfaceHex)
      ? surfaceFrom(theme.surfaceHex)
      : { ...(SURFACES[theme.surface] || SURFACES.graphite), light: false };
    const p = palette(theme.accent || 'baby', s.bg);
    const st = root.style;
    st.setProperty('--baby', p.accent);
    st.setProperty('--baby-rgb', p.rgb);
    st.setProperty('--baby-2', p.light);
    st.setProperty('--baby-card', p.pale);
    st.setProperty('--baby-deep', p.deep);
    st.setProperty('--baby-soft', `rgba(${p.rgb}, ${s.light ? '.14' : '.12'})`);
    st.setProperty('--on-ink', p.ink);
    st.setProperty('--on-pale', p.paleInk);
    // Secondary: the second tile on Home, badges and other supporting accents.
    const sec = hexRgb(theme.secondary) || (s.light ? hexRgb('#e6e9ee') : hexRgb('#dfe3e8'));
    st.setProperty('--gray-card', toHex(sec));
    st.setProperty('--sec-rgb', sec.join(', '));
    st.setProperty('--on-sec', inkOn(sec));
    // The cube, for this background, and for always-dark places (startup, cwOS bar).
    const face = isHex(theme.secondary) ? theme.secondary : p.accent;
    const logoBase = s.light ? toHex(mix(hexRgb(s.side), [0, 0, 0], 0.06)) : toHex(mix(hexRgb(s.side), [0, 0, 0], 0.32));
    const lg = logoColors(face, logoBase, p.accent);
    const ld = logoColors(face, '#16181b', p.accent);
    for (const [k, v] of Object.entries(lg)) st.setProperty('--logo-' + k, v);
    for (const [k, v] of Object.entries(ld)) st.setProperty('--logo-d-' + k, v);
    st.setProperty('--bg', s.bg); st.setProperty('--side', s.side); st.setProperty('--card', s.card);
    st.setProperty('--card-2', s.card2); st.setProperty('--hover', s.hover);
    for (const [k, v] of Object.entries(s.light ? LIGHT_INK : DARK_INK)) st.setProperty(k, v);
    st.setProperty('color-scheme', s.light ? 'light' : 'dark');
    const square = theme.corners === 'square';
    st.setProperty('--r', square ? '6px' : '16px');
    st.setProperty('--r-m', square ? '5px' : '12px');
    st.setProperty('--r-s', square ? '4px' : '8px');
    root.dataset.surface = theme.surface || 'graphite';
    root.dataset.tone = s.light ? 'light' : 'dark';
  }
  /** The theme as plain colours, for places that can't use these CSS variables (the cwOS bar
   *  inside websites, the cwOS results page). Same surfaces, inks and accent as cwOS Home. */
  function tokens(theme = {}) {
    const s = theme.surface === 'custom' && isHex(theme.surfaceHex)
      ? surfaceFrom(theme.surfaceHex)
      : { ...(SURFACES[theme.surface] || SURFACES.graphite), light: false };
    const p = palette(theme.accent || 'baby', s.bg);
    const ink = s.light ? LIGHT_INK : DARK_INK;
    const face = isHex(theme.secondary) ? theme.secondary : p.accent;
    const logoBase = s.light ? toHex(mix(hexRgb(s.side), [0, 0, 0], 0.06)) : toHex(mix(hexRgb(s.side), [0, 0, 0], 0.32));
    return {
      light: !!s.light, bg: s.bg, side: s.side, card: s.card, card2: s.card2, hover: s.hover,
      ink: ink['--ink'], ink2: ink['--ink-2'], muted: ink['--muted'], faint: ink['--faint'], line: ink['--line'], line2: ink['--line-2'], stop: ink['--stop'],
      accent: p.accent, rgb: p.rgb, onAccent: p.ink, accentLight: p.light, bgRgb: hexRgb(s.bg).join(', '), sideRgb: hexRgb(s.side).join(', '),
      corners: theme.corners === 'square' ? 'square' : 'round',
      logo: logoColors(face, logoBase, p.accent)
    };
  }
  self.rosTheme = { ACCENTS, SECONDARIES, SURFACES, isHex, palette, resolve, tokens, apply, surfaceFrom, logoColors, contrast: (a, b) => contrast(hexRgb(a), hexRgb(b)), inkOn: (h) => inkOn(hexRgb(h)) };
})();
