// cwOS account name: reads the student's name and photo from the account button on
// Google pages (Search, Docs, Drive, Classroom, Gmail), so cwOS can greet them by the
// name on their Google account instead of guessing it from their email address.
// cwOS only keeps it if the email on the button is the Chromebook's signed-in email.
// By TheFarawayDev.
(() => {
  if (window.top !== window) return;
  let sent = '';
  const look = () => {
    const el = document.querySelector('a[aria-label^="Google Account"], [aria-label^="Google Account:"], a[href^="https://accounts.google.com/SignOutOptions"]');
    if (!el) return false;
    const label = el.getAttribute('aria-label') || '';
    const img = el.querySelector('img');
    const key = label + '|' + (img ? img.src : '');
    if (!label || key === sent) return true;
    sent = key;
    chrome.runtime.sendMessage({ type: 'googleAccount', label, photo: img ? img.src : '' }).catch(() => {});
    return true;
  };
  const start = () => {
    if (look()) return;
    // The account button is drawn a moment after the page loads.
    let tries = 0;
    const t = setInterval(() => { if (look() || ++tries > 10) clearInterval(t); }, 1000);
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start, { once: true }); else start();
})();
