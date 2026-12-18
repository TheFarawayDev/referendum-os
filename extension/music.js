// cwOS music settings for Spotify, YouTube Music, Apple Music and Amazon Music web players:
// hide explicit songs (and skip one if it starts playing) and hide lyrics.
// These players mark explicit tracks with an "Explicit" badge, which is what cwOS looks for.
// By TheFarawayDev.
(() => {
  const BADGE = '[aria-label="Explicit" i], [title="Explicit" i], [data-testid="explicit-badge"], .explicit-badge, [aria-label^="Explicit " i][role="img"]';
  const ROW = '[role="row"], [data-testid="tracklist-row"], ytmusic-responsive-list-item-renderer, ytmusic-two-row-item-renderer, ytmusic-player-queue-item, ytmusic-carousel-item, [data-encore-id="card"], .songs-list-row, music-image-row, music-horizontal-item, li';
  const PLAYER = '[data-testid="now-playing-widget"], ytmusic-player-bar, amp-chrome-player, .playback-controls__metadata, music-sticky-player';
  const NEXT = '[data-testid="control-button-skip-forward"], ytmusic-player-bar .next-button, button[aria-label="Next" i], button[aria-label="Skip forward" i], music-button[icon-name="next"]';
  const LYRICS_BUTTONS = '[data-testid="lyrics-button"], button[aria-label="Lyrics" i], [data-testid="fullscreen-lyric"], .lyrics, .lyrics__container';

  chrome.storage.session.get('pageState').then(({ pageState: state }) => {
    if (!state || state.paused || !state.switches) return;
    const sw = state.switches;
    if (!sw.musicNoExplicit && !sw.musicHideLyrics) return;
    const html = document.documentElement;
    if (sw.musicNoExplicit) html.classList.add('ros-no-explicit');
    if (sw.musicHideLyrics) html.classList.add('ros-no-lyrics');

    const hideExplicit = (root) => {
      root.querySelectorAll(BADGE).forEach((badge) => {
        if (badge.closest(PLAYER)) return; // the player is handled by skipping instead
        const row = badge.closest(ROW);
        if (row) row.setAttribute('data-ros-explicit', '');
      });
    };
    const hideLyrics = () => {
      // YouTube Music and some players label the lyrics tab only with text.
      document.querySelectorAll('tp-yt-paper-tab, [role="tab"]').forEach((t) => {
        if ((t.textContent || '').trim().toLowerCase() === 'lyrics') t.setAttribute('data-ros-lyrics', '');
      });
    };
    let lastSkip = 0;
    const checkPlayer = () => {
      if (!sw.musicNoExplicit) return;
      const player = document.querySelector(PLAYER);
      if (!player || !player.querySelector(BADGE) || Date.now() - lastSkip < 2500) return;
      const next = document.querySelector(NEXT);
      if (next) { lastSkip = Date.now(); next.click(); }
    };

    let queued = false;
    const run = () => {
      queued = false;
      if (sw.musicNoExplicit) hideExplicit(document);
      if (sw.musicHideLyrics) hideLyrics();
      checkPlayer();
    };
    const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
    const start = () => {
      run();
      new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
      setInterval(checkPlayer, 1500);
    };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start, { once: true });
  });
})();
