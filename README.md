# Classward (cwOS)

By TheFarawayDev. Formerly Referendum OS (rOS).

cwOS is a Chrome extension that takes over school Chromebooks. When Chrome opens, cwOS opens with it, keeps the window full screen and becomes the student's home screen. Students can only reach approved sites. Google Search runs without AI Overviews. Chrome's own History, Downloads and Extensions pages open inside cwOS, and its settings and developer pages are locked. The only way out is the admin code.

cwOS runs alongside the school's web filter. It does not replace it.

**Website and Console:** [thefarawaydev.github.io/referendum-os](https://thefarawaydev.github.io/referendum-os/). The [Classward Console](https://thefarawaydev.github.io/referendum-os/console/) walks a school through setup, writes the Google Admin policy, and manages a linked Google Sheet's lists and site requests.

**For IT departments:** [docs/FOR-IT.md](docs/FOR-IT.md) covers why schools pick cwOS (free, no student data leaves the device, no proxy or certificate, works next to GoGuardian, Securly, Lightspeed and others), how to roll it out from Google Admin, and what it doesn't do. In cwOS, **Admin › IT and deployment** checks a device and exports its settings as Google Admin policy.

## What's in here

| Path | What it is |
|---|---|
| `extension/` | The Chrome extension (Manifest V3). |
| `admin-policy-sample.json` | A sample to paste into Google Admin under **Policy for extensions**. |
| `apps-script/Code.gs` | An optional Google Sheet backend: lists, names and site requests. |
| `previews/` | Screenshots of every screen, including the cwOS bar on a real site. |
| `extension/icons/logo.svg` | The hexagon logo (vector). |
| `docs/FOR-IT.md` | The guide for IT departments: why, rollout, the Console, plans, support and limits. |
| `site/` | The website and the Classward Console, published to GitHub Pages by `.github/workflows/pages.yml`. |
| `extension/license.js` | Plan license keys and teacher codes, checked on the device. |
| `tools/issue-license.mjs` | Issues a signed plan key. The signing key is kept offline, never in the repo. |
| `tools/build-site.mjs` | Builds the website and Console into `_site/`. |
| `CHANGELOG.md` | What changed in each version. |
| `tools/pack-crx.mjs` | Builds the signed `.crx` and `updates.xml` (used by the release workflow). |
| `.github/workflows/release.yml` | Publishes a GitHub release whenever the version in `extension/manifest.json` goes up. |

## Install and updates

cwOS updates itself from this repository's [releases](https://github.com/TheFarawayDev/referendum-os/releases).

| | |
|---|---|
| Extension ID | `gcngeicfjglpecednokkmlbijnekbhdi` |
| Update URL | `https://github.com/TheFarawayDev/referendum-os/releases/latest/download/updates.xml` |

**Google Admin (recommended).** Go to **Devices › Chrome › Apps & extensions › Users & browsers**, pick the student OU, then **+ › Add Chrome app or extension by ID**. Enter the ID above, choose **From a custom URL**, and paste the update URL. Set it to **Force install + pin**, then add your policy (see below). Chrome downloads new versions by itself, usually within a few hours of a release. cwOS also asks Chrome to check every 6 hours. Once a new version has downloaded, cwOS restarts itself while the device is idle or locked, so a class isn't interrupted. The `autoUpdateRestart` switch turns that off; updates then wait for the next Chrome restart.

**By hand (testing).** Download `referendum-os.zip` from the latest release, unzip it and use **Load unpacked** on `chrome://extensions`. The ID stays the same because the manifest carries the public key. Chrome can't update unpacked copies, so cwOS shows the admin a **Download** button in **Settings › Updates** when a newer version is out.

**Publishing a new version.**
1. Raise `version` in `extension/manifest.json`. Also update `VERSION` in `background.js` and `ROS_VERSION` in `home.js`.
2. Add a `## New in X.Y.Z` section to `CHANGELOG.md`.
3. Push to `main`. The release workflow runs the tests, signs the `.crx` with the `CRX_PRIVATE_KEY` secret, and publishes release `vX.Y.Z` with the `.crx`, the `.zip` and `updates.xml`.

The private key that signs releases is kept only as the repository secret `CRX_PRIVATE_KEY` and must never be committed. If it's lost, the extension ID changes and every device has to be moved to the new ID.

See [CHANGELOG.md](CHANGELOG.md) for what changed in each version.

## Lockdown environment (new in 1.4)

Overriding Chrome's new tab page isn't enough on its own, because Chrome's own controls are still there. With **Lockdown environment** on (default), cwOS works more like LockDown Browser:

- **One locked window.** cwOS opens when Chrome starts. Any new window a student opens is folded back into the cwOS window. If every window is closed, cwOS opens again.
- **Full-screen kiosk with the cwOS bar** (`kioskFullscreen`, on by default). The window stays full screen, with no address bar or tab strip. If a student leaves full screen, cwOS puts it back. The cwOS bar replaces Chrome's toolbar: a floating bar on every website gives Home (the hexagon), Back, Forward, Reload, the current site, a tab switcher (closing a tab collapses its row in place and the list stays open, so the next tab's close button ends up under the pointer), page zoom, and a button to tuck the bar into a small hexagon. The bar is drawn in a closed shadow root and comes back if a page removes it.
- **Hands off for testing and classroom tools.** cwOS never folds, full-screens or puts its bar on windows that belong to LockDown Browser, to another extension's own pages, or to Lightspeed, GoGuardian, Securly, Hapara, Linewize, Gaggle or iboss sites. Their domains are allowed by default, so block pages, teacher tools and sign-ins load. Add other extension IDs to `trustedExtensions`.
- **Keyboard shortcuts** work on pages where the bar can't appear, like PDFs and Chrome error pages: Alt+Shift+H goes to cwOS home, Alt+Shift+U opens Tabs, and Alt+Shift+Left goes back.
- **Exiting** only works through Admin with the code ("Exit cwOS on this Chromebook": 15 minutes, 1 hour, or until Chrome restarts).
- **New tabs and the footer:** cwOS no longer uses Chrome's new-tab override, because Chrome adds a footer to any extension's new tab page, with a "Customize Chrome" button and a "Show footer" setting. Instead, every new tab (`chrome://newtab`) is sent straight to cwOS, so the footer never appears. As a backup, set **Show footer on New Tab page** to off in Google Admin (Devices > Chrome > Settings > User experience). Also set the `NTPFooterExtensionAttributionEnabled` and `NTPFooterManagementNoticeEnabled` policies to false.
- **Customize Chrome:** cwOS replaces the new tab page, so Google's Customize button never shows. On ChromeOS, full screen can still slide the toolbar in when a student moves the pointer to the top edge or presses Ctrl+L. An extension can't turn that off. Nothing reachable there gets around cwOS's rules, because blocked sites are still blocked, chrome:// pages are closed, and Incognito and Guest are off through Admin. To hide that menu completely, the only option is a ChromeOS kiosk or locked-mode app, which Google only allows for approved exam apps like LockDown Browser.

## What students see

- **Startup:** plays every time Chrome starts, whenever cwOS opens a new window and after the screen is unlocked. Students can also replay it from Settings ("Play now"). It's deliberately calm:
  - A dark square grid fades in, with thin pulses of light running along the lines and turning at the corners.
  - The logo draws itself.
  - REFERENDUM and cwOS type out at an uneven, human pace, with a blinking cursor.
  - **Secure Boot** then runs real checks. Each line shows what it actually found and how long it took: network, school policy, Sheet sync, approved sites and groups, active site rules, shields, search and video filters, installed classroom tools, the student's profile, app icons (preloaded), recent pages (preloaded) and session state. There's a running timer and a progress bar.
  - "Welcome, Name." follows, then the dashboard opens.
  - Only **Esc** skips it. With reduced motion on, the grid and typing are skipped, but the checks still run.
- **Home:** a hero card with the greeting, the student's groups, a large clock and cwOS Search. Below that is an app launcher (school pins, the student's shortcuts and popular approved sites as large app icons), then stat cards, "Jump back in" (recent pages), recent downloads and more approved sites. The top bar has an open-tabs button.
- **Approved sites:** every site the student can open, with a filter.
- **Shortcuts:** the student's own quick links, limited to approved sites, plus keyboard shortcuts. `/` jumps to search, Alt+H/S/K/Y/J switches views, and Alt+1 to Alt+9 opens a shortcut.
- **History and Downloads:** the student's own history (last 30 days) and downloads, inside cwOS. `chrome://history` and `chrome://downloads` open these views.
- **Extensions:** shows the total installed, how many are turned on, how many the school installed and how many work with cwOS, with search and filters (All, Classroom tools, School, Off). Extensions are grouped as cwOS, classroom and safety tools, other extensions and apps. Each card shows the version, status, plain-English permissions, site access and ID, plus an Options button where the extension has one. It's read-only. `chrome://extensions` opens this view.
- **Tabs:** open tabs, with switch, close and bookmark (approved pages only), plus a new tab button.
- **Bookmarks:** the school's managed bookmarks and the student's own. Bookmarks to sites that aren't approved are shown locked.
- **Settings (personal and limited):** text size, starting page zoom, where the cwOS bar sits, and reduce motion. A "Managed by your school" list shows what students can't change.
- **Controls:** square switches. Locked switches show a lock in the knob. Clicking one opens the admin keypad, and after the code is entered the change is applied. While unlocked, a bar shows the time left, with **+10 min**, **Restore all** and **Lock** buttons. Switches changed on this device are tagged, each with a "Use school setting" reset. Lockdown and kiosk show "Needs Take over Chrome" when takeover is off. Unlocking in one cwOS tab unlocks Controls in every tab. Each one is locked and shows a lock in the knob unless an admin unlocks Controls.
- **Admin:** a keypad for the admin code.
- **Blocked screen:** gives the reason, the site, what the student can do next, a "Search this topic" button, a request box (if the Sheet backend is set up) and a reference number.

## Default lists

- **Always allowed:** Google (Search, Classroom, Docs, Drive and sign-in), Respondus LockDown Browser and Microsoft sign-in.
- **Allowed by default:** about 130 common school sites, plus seven site packs (see New in 2.0). These include Canvas, Schoology, PowerSchool, Clever, Khan Academy, Desmos, IXL, Wikipedia, Britannica, CommonLit, Newsela, JSTOR, Quizlet, Edpuzzle, Nearpod, Kahoot!, Code.org and College Board. The full list is `DEFAULT_SITES` in `policy.js`. Set `useDefaultSites` to false to turn this list off.
- **Restricted by default:** AI chat sites (ChatGPT, Claude, Gemini, AI Studio, Perplexity, Character.AI, Poe, Copilot, DeepSeek, Grok and Meta AI). Set `useDefaultRestricted` to false to turn this list off.
- On top of these come your own `alwaysAllow`, `alwaysBlock`, groups, per-student sites and the Sheet backend.

## Performance

- Scrollbars are hidden throughout cwOS. Pages still scroll with the wheel, the trackpad or the keyboard.
- The grid animation only runs while it's on screen. It pauses when you leave Home or switch tabs, and stops once the startup ends.

- Page checks only look at elements as they're added. They never rescan the whole page, and they stop watching once a page has settled.
- Google Search changes are batched into one pass per frame and limited to the results area.
- The background keeps settings in memory instead of reading storage on every tab change.
- The cwOS bar isn't added to pages at all unless it's showing.
- Site icons come from Google's favicon service, so they show even for sites the student hasn't visited yet. Chrome's own icon cache and a letter are the fallbacks.

## Names and profile pictures

- **Names:** cwOS shows full names with spaces, for example "Marshall Eastwood". It takes the name from the student's Google account first, then from the Sheet's Roster tab, then from their email (`marshall.eastwood24@…` becomes Marshall Eastwood, and `m.eastwood@…` becomes M. Eastwood). Names in all capitals or all lowercase are tidied up.
- **Profile pictures:** Chrome doesn't let extensions read the profile picture directly. To show each student's Google photo in the sidebar and on the welcome screen, set this up once:
  1. In Google Cloud, create an OAuth client of type **Chrome extension** with the cwOS extension ID, and enable the scopes `openid`, `email` and `profile`.
  2. Put that client ID in `manifest.json` under `oauth2.client_id`, replacing `YOUR_CLIENT_ID…`.
  3. In Google Admin, go to Security > API controls and mark that client **Trusted**, so students never see a sign-in prompt.

  cwOS then reads the signed-in student's name and photo quietly, and refreshes them every 12 hours. Without this setup it uses a **Photo URL** column in the Sheet's Roster tab, and if that's empty it shows the student's initials.

## Switches

| Switch | Policy key | Default | What it does |
|---|---|---|---|
| Auto-block unlisted sites | `autoBlock` / `mode` | on | Blocks anything that isn't on the lists. When it's off (audit), cwOS only records what it would have blocked. |
| Take over Chrome | `takeover` | on | Opens cwOS when Chrome starts. |
| Lockdown environment | `lockdown` | on | One cwOS window: new windows fold back in, and cwOS reopens if it's closed. Needs takeover. |
| Full-screen kiosk | `kioskFullscreen` | on | No address bar or tab strip. The cwOS bar replaces them. Turning it off brings back Chrome's normal toolbar and window size. |
| Lock browser pages | `lockBrowserPages` | on | Closes chrome:// settings and flags, view-source, devtools, file:// and data: pages. Sends History, Downloads and Extensions to cwOS. |
| Block proxies and unblockers | `blockProxies` | on | Blocks known proxy sites, plus pages running proxy code (Ultraviolet, Scramjet, Rammerhead, bare-mux). |
| Block hidden pages | `blockCloaking` | on | Closes about:blank tabs that load a site in a frame, and blob: HTML pages. |
| Block risky downloads | `blockDownloads` | on | Cancels downloads that open as web pages (.html, .svg, .mhtml and similar). |
| AI Overviews off | `hideAiOverviews` | on | Opens Google searches on the Web view, which has no AI Overview, and hides any AI Overview box. Works with Google's coming school setting for Search without AI, and covers signed-out or non-school accounts. |
| Block AI Mode | `blockAiMode` | on | AI Mode, step-by-step homework answers and Web Guide go back to normal results. Separate from AI Overviews. If not set, follows `hideAiOverviews`. |
| Limit Google results | `filterSearchResults` | on | Hides search results for sites the student can't open. |
| Startup sequence | `bootAnimation` | on | Plays the startup sequence. |

More switches (all can be set in Google Admin, or changed on one device in Admin mode):

| Switch | Policy key | Default |
|---|---|---|
| cwOS default school sites | `defaultSites` | on |
| Block AI chat sites | `blockAiChat` | on |
| Block social media | `blockSocial` | on |
| Block game sites | `blockGames` | on |
| Block music streaming | `blockMusic` | off |
| Block video streaming | `blockStreaming` | off |
| Block all downloads | `blockAllDownloads` | off |
| Force SafeSearch | `safeSearch` | on |
| YouTube Restricted Mode (strict, using the YouTube-Restrict header) | `youtubeRestricted` | on |
| YouTube embed links open as YouTube (or are blocked when YouTube is) | `youtubeEmbedRedirect` | on |
| YouTube videos still play in learning tools when YouTube is blocked | `youtubeInLearningApps` | on |
| Block YouTube look-alikes (Invidious, Piped and similar) | `blockYouTubeFrontends` | on |
| cwOS results page for Google web results | `rosResults` | on |
| Quick settings | `quickSettings` | on |
| Screenshots from quick settings | `allowScreenshots` | on |
| Install updates when the device is idle | `autoUpdateRestart` | on |
| Students can request sites | `allowRequests` | on |
| Students can add shortcuts | `studentShortcuts` | on |
| Show History and Downloads | `showHistory` | on |
| Block right-click on websites | `blockRightClick` | off |
| Block sites hidden in Google Sites | `blockHiddenEmbeds` | on |
| Close Google loopholes | `closeGoogleLoopholes` | on |
| Hide Google recommendations | `hideSearchRecommendations` | on |
| Detect unblocked games pages | `scanStudentPages` | on |
| Adaptive protection | `adaptiveProtection` | on |
| Block fake and mistyped sites | `blockLookalikes` | on |
| Stop searches for ways around the filter | `blockBypassSearches` | on |
| CS Group for everyone the policy applies to | `csGroup` | off |
| Block web messaging and random chat | `blockMessaging` | on |
| Block shopping | `blockShopping` | off |
| Block VPN and unblocker sites | `blockVpn` | on |
| Block Google Sites (sites.google.com) | `blockGoogleSites` | off |
| Block Google Translate as a proxy | `blockTranslateProxy` | on |
| Block other search engines | `blockOtherSearch` | on |
| Strict safe search on other engines | `strictOtherSearch` | on |
| Block YouTube | `blockYouTube` | off |
| YouTube: hide comments | `youtubeHideComments` | on |
| YouTube: hide Shorts | `youtubeHideShorts` | on |
| YouTube: Focus mode | `youtubeFocus` | off |
| Music: hide explicit songs | `musicNoExplicit` | on |
| Music: hide lyrics | `musicHideLyrics` | off |

Category blocks (AI, social, games, streaming, messaging, shopping, VPN, other search engines, YouTube) give way to sites the school explicitly allows. For example, `alwaysAllow: ["chess.com"]` keeps chess.com open even when game sites are blocked.

### Blocked download types

Only the listed file types are blocked. The default list is `html, htm, xhtml, shtml, mhtml, mht, svg, hta, xht`. (`p8` was on it before 1.9.2; PICO-8 carts now download.) To change it:

- `allowedFileTypes` unblocks types, for example `["svg"]`.
- `extraBlockedFileTypes` adds types, for example `["exe", "msi"]` or `["p8"]`.
- `blockedFileTypes` replaces the whole list.

In Admin mode, the Controls page lets you remove a type (×) or add one on that device, and "Use school list" puts the school's list back.

cwOS also stops anyone from opening its own code files (for example `chrome-extension://…/background.js`), so students can't read how it works.

## Admin code

- The built-in code is the one you chose (6 digits). The extension stores only a PBKDF2 hash of it, never the code itself.
- To use a different code, set `adminCode` (4 to 12 digits) in the Admin policy. **Change it before you roll cwOS out**, because anyone who has seen the built-in code can use it on every device.
- An admin can also change the code on a single device in **Admin console › Admin code**. The policy `adminCode` always wins over a code set on a device.
- After 5 wrong tries, the keypad locks for 5 minutes, and each wrong try is logged.
- An unlock lasts 10 minutes. During that time an admin can pause cwOS (15 minutes, 1 hour, or until Chrome restarts), change switches on that one device, restore defaults or lock again.
- A restart always ends a pause and an admin unlock.

## Making cwOS as hard as possible to get around

The extension covers everything it can from inside Chrome. The rest has to come from Google Admin, so set **all** of these for the student OU:

1. Force-install cwOS and pin it. A force-installed extension can't be turned off or removed.
2. Set Developer mode / Developer tools to **never allowed**, and confirm ChromeOS developer mode is blocked. This is what "no dev mode" depends on.
3. Turn off Incognito, Guest mode, adding other people and browser sign-in to other accounts. cwOS doesn't run in Incognito or other profiles.
4. Allow extensions only from your own list. Block the Chrome Web Store for students.
5. URL blocklist: `chrome://*` (with `chrome://newtab`, `chrome://print` and `chrome://new-tab-page` as exceptions), `javascript://*`, `view-source:*`, `file://*` and `data:*`. This covers bookmarklets, which an extension can't stop.
6. Turn off deleting browser history.
7. Set Pages to load on startup to `chrome-extension://<cwOS ID>/home.html`.
8. Allow full screen. The takeover switch needs it.
9. Keep the school's filter (Aristotle K12) running. cwOS checks main pages, but content embedded inside a page is left to the filter.

Even with all of this, nothing is truly impossible to get around. Someone with physical access to a device that isn't enrolled or managed, or a brand-new unblocker that isn't on any list yet, could still get through. Treat cwOS as one strong layer among several, and keep the proxy list and `alwaysBlock` up to date.

## Chrome on Windows

cwOS works the same in Chrome on Windows, macOS and Linux. On those systems, cwOS calls the device a "computer" instead of a "Chromebook". To set it up on Windows:

1. Manage Chrome with **Chrome Enterprise Core** (in the Google Admin console). Or use Group Policy: force-install with `ExtensionInstallForcelist`, and put the cwOS policy under `HKLM\Software\Policies\Google\Chrome\3rdparty\extensions\<cwOS ID>\policy`.
2. Allow **background apps** (`BackgroundModeEnabled` = true). cwOS asks to run in the background, so Chrome keeps running after the last window closes, and cwOS can open again. Without this setting, closing every window quits Chrome on Windows.
3. Set `IncognitoModeAvailability` = 1 (off), `BrowserGuestModeEnabled` = false, `BrowserAddPersonEnabled` = false, `DeveloperToolsAvailability` = 2 and `RestoreOnStartup` / `RestoreOnStartupURLs` to the cwOS home page. Also use the URL blocklist from the ChromeOS list above.
4. Full-screen kiosk works with Chrome on Windows (F11 is undone). Windows itself can still switch apps with Alt+Tab or the Windows key. To lock the whole PC to Chrome, use Windows **Assigned Access (kiosk mode)** or Shell Launcher with Chrome as the only app.
5. The student's name comes from the Google account signed in to Chrome. If nobody is signed in, the welcome screen just says "Welcome."

## Setup in Google Admin

1. Go to **Devices > Chrome > Apps & extensions > Users & browsers** and choose the student OU. Add the extension by ID (`gcngeicfjglpecednokkmlbijnekbhdi`) **From a custom URL**, using the update URL in **Install and updates**, and set it to **Force install + pin**. You can also publish it privately on the Chrome Web Store instead; that build gets a different ID and updates through the Web Store.
3. In **Policy for extensions**, paste your edited copy of `admin-policy-sample.json` and add your own `adminCode`.
4. Apply the lockdown settings listed above.
5. Test on one Chromebook in a test OU before rolling it out. Check the takeover and the hidden-page block with your school's own apps and LockDown Browser.

## Sheet backend (optional)

The [Classward Console](https://thefarawaydev.github.io/referendum-os/console/#/link) walks you through this.
1. Make a Sheet and open **Extensions > Apps Script**.
2. Paste in `apps-script/Code.gs` and deploy it as a web app, with **Execute as: Me** and **Who has access: Anyone**.
3. Reload the Sheet and choose **cwOS > Open Classward Console**. The Console opens linked to the Sheet, edits its tabs and adds the right `remoteConfigUrl` to your policy.

The Sheet has these tabs:

- Groups
- Assignments
- Students (extra sites for one student)
- Blocked
- Pinned
- Roster (names for the welcome screen)
- Requests (filled in by students)

Without a Roster entry, cwOS guesses the student's first name from their email (`marshall.eastwood@…` becomes Marshall). If it can't guess, the welcome screen just says "Welcome."

## Testing

There is no developer or test mode. On a test device, load the extension and use the admin code to unlock Controls and change switches. The policy logic tests are in `policy.test.mjs` (run them with `node`).
