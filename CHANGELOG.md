# Classward changelog

## New in 2.12.0

- **New name: Classward, cwOS for short.** The project was called Referendum OS (rOS), which was too close to ROS, the Robot Operating System that Open Robotics holds as a trademark.
  - **Renamed:** every screen, the extension's name, the website, the Console, the Sheet's menu and the docs.
  - **Unchanged:** the extension ID, the update URL, every policy key, saved settings, license keys and teacher codes, so nothing needs to be set up again.

## New in 2.11.0

- **Classward Console and website.** A site for schools at [thefarawaydev.github.io/referendum-os](https://thefarawaydev.github.io/referendum-os/), with the Classward Console at `/console/`. It runs in the admin's browser and only talks to the school's own Google Sheet.
  - **Get started:** four steps, with the extension ID and update URL ready to copy.
  - **Settings:** every switch in cwOS's own words, grouped, searchable, with a filter for changed ones.
  - **Sites and branding:**
    - school name, admin code with a strength check, and block or record-only mode
    - always-allowed and always-blocked sites
    - tiles pinned on Home
  - **Policy for Google Admin:** the finished JSON, copy or download. It includes only what differs from the defaults, so later defaults still reach you. It can also import a device's export.
  - **Google Sheet:** link once from the Sheet's new **cwOS** menu. Then edit groups, assignments, per-student sites, blocked sites, pins and the roster, and approve or deny site requests for one student or for everyone.
- **Plans.** A School, District or Pilot plan is a signed license key in policy (`licenseKey`). Each Chromebook checks it, with nothing looked up online. The IT and deployment card shows the plan. A lapsed plan never lowers protection.
- **Teacher codes (paid plans).** A 6-digit code from the Console pauses cwOS on one Chromebook for a class period (`teacherPauseMinutes`, 50 by default).
  - Codes change every 30 minutes.
  - Five wrong tries lock teacher codes for 10 minutes.
  - Each pause is logged.
  - Teachers get a link that shows only the current code.
- **Sheet backend v2.**
  - **New cwOS menu** in the Sheet: open the Console, set up the tabs, or make a new console key.
  - **Console key:** a secure API, so the Console can edit the tabs.
  - **Read key:** student names and photos now go only to devices with the school's read key.
  - **Updating an older Sheet:** paste the new script, deploy a new version, then copy the new policy from the Console, so devices get the read key.
- **More browser features on the cwOS bar.**
  - **Reading view:** the page's article in large, calm type, with bigger and smaller text.
  - **Read aloud:** reads the selection, the reading view or the article, a sentence at a time. A pill on the bar can pause or stop it, and reading view highlights each paragraph as it's read.
  - **Recently closed tabs:** the last five in the tab list. **Reopen closed tab** is in the ⋯ menu.
  - **Search your tabs:** a search box once you have six or more.
  - **History, Downloads and Help:** these cwOS pages are now in the ⋯ menu.
- **Simpler ⋯ menu.** The things you do most to a page (Bookmark, Copy link, Copy title, Shortcut, Print) are big tiles at the top. Below them come reading tools, then tabs, then cwOS pages.
- **Getting started on Home.** New students see four short tips until they press Got it.
- **Clearer settings everywhere.** Google Admin's policy descriptions now use the same plain words as cwOS's Controls page.

## New in 2.10.1

- **Corrected what cwOS says about Google's AI setting for schools.** 2.10.0 said Google had no way for schools to turn off AI Overviews. That was out of date. On December 16, 2026, as part of its FTC settlement, Google said K-12 admins will be able to choose a version of Search without AI Overviews, AI Mode or Lens, in the coming months, from the Admin console.
  - **IT and deployment card:** now reminds admins to set Google's Search experience to **Web** for student OUs when it arrives, and lists it with the other Google Admin settings to pair with cwOS.
  - **IT guide and switch descriptions:** explain how Google's setting and cwOS fit together. Google's setting follows the school account. cwOS works on the device, so it still covers:
    - the months before the rollout
    - signed-out and non-school accounts
    - Chrome on Windows
    - grades where a school allows AI Overviews but not AI Mode

## New in 2.10.0

- **AI Overviews and AI Mode are now separate switches.** Google still has no off switch for searchers: its June 2026 opt-out, rolled out to every site on August 31, 2026, only lets website owners keep their own pages out of AI answers. So cwOS keeps doing it on the device, and now lets schools choose each part.
  - **AI Overviews off** (`hideAiOverviews`) opens searches on Google's Web view and hides any AI Overview box.
  - **Block AI Mode** (`blockAiMode`, new) sends AI Mode, step-by-step homework answers, Web Guide and Google's other AI views (`udm=50`, `51`, `56`, `57`, `58`) back to normal results before the page loads. Before, only `udm=50` was caught. It also hides their tabs and "Dive deeper" buttons.
  - A school can allow AI Overviews and still block AI Mode. A policy from 2.9 or earlier that sets `hideAiOverviews: false` still allows both, as before.
  - Google Lens searches with typed words (`udm=24`), which show an AI Overview, are now closed with the other Lens loopholes.
- **IT and deployment card in Admin.**
  - **Checks:** lists what to fix before rolling cwOS out, worst first. It covers whether cwOS is force-installed, Google Admin policy, the default admin code, rules Chrome didn't install, the Sheet backend, updates, Incognito, and switches changed on that device only.
  - **Copy device report:** copies a plain-text report for help-desk tickets, with no student names, emails or history.
  - **Export as Google Admin policy:** turns everything set on the device (switches, lists, file types and school name) into "Policy for extensions" JSON you can paste in, or download as a file. The admin code is never exported.
  - **Google Admin settings to pair with cwOS:** Incognito, developer tools, guest mode, task manager, extensions and history.
- **Guide for IT departments** in `docs/FOR-IT.md`. It covers why to pick cwOS, a rollout plan, support and what cwOS doesn't do.
- **No more letter keys on quick actions.**
  - **Removed:** the sidebar's Alt + letter labels and the ⌥ numbers on Home's app tiles. The keys still work, and they're all listed on the Shortcuts page.
  - **Kept:** the shortcut shown for opening a new tab.
- **New tab in the bar's ⋯ menu**, labelled Ctrl T. The New tab buttons in the bar's tab list and on the Tabs page show the same key.

## New in 2.9.2

- **Type in the bar's address box.** Click the address on the cwOS bar, or press Ctrl+L, Alt+D or F6, to type a web address or a search.
  - **Suggestions:** go to the address, search Google, switch to an open tab, or open a bookmark or a page from history. Ones that are blocked are marked.
  - **Keys:** arrow keys choose a suggestion, Tab fills in an address, and Esc puts the page's address back. Enter goes to exactly what you typed unless you picked a suggestion.
  - **Same rules as the Home search:** SafeSearch, no AI Overviews, and only web addresses open; `javascript:`, `chrome://` and the like are refused.
  - **Typing stays private:** keys typed in the box never reach the page, so sites' own shortcuts don't fire.

## New in 2.9.1

- **Videos, News and Images in the cwOS layout.** Every search tab now uses the cwOS results page.
  - **Videos:** thumbnails with their length, the channel and the date.
  - **News:** the source, how long ago, and a picture.
  - **Images:** a grid of pictures, each labeled with its title and the site it's from.

  Results from sites the student can't open are hidden on every tab, and if cwOS can't read a tab, Google's own page shows instead.
- **The cwOS bar and the results page follow your cwOS theme.** Before, they had their own fixed dark colours. Now they use the same background, cards, text and accent as cwOS Home, light themes and the school's background colour included.
- **Split logo.** With a school logo set, the results page header and the bar's home button show the cwOS logo, a divider and the school logo, like cwOS Home.

## New in 2.9.0

- **cwOS results page.** Google web results now appear in cwOS's own layout:
  - a search box, tabs for Web, Images, Videos and News, and numbered pages;
  - "showing results for" corrections, and a note when results are hidden;
  - a **Protected search** card listing what's on.

  Google still does the searching. If cwOS can't read a results page (a Google layout it doesn't know yet), Google's own page shows instead. **Google's layout** switches back for that tab. New switch: `rosResults`.
- **YouTube embed workarounds are closed.**
  - With YouTube open, `youtube.com/embed/…`, `youtube-nocookie.com/embed/…` and `youtube.googleapis.com/v/…` opened as a page go to the normal watch page. That way Restricted Mode, the school filter and cwOS's YouTube settings all still apply. Playlist embeds open the playlist.
  - With YouTube blocked, those addresses are blocked, and so are YouTube videos embedded in other pages (a Doc, a Slides deck, a Google Site, an "unblocked" page) and direct video streams. Videos inside learning tools still play: Classroom, Khan Academy, Edpuzzle, Nearpod, Quizizz, Kahoot and similar.
  - Invidious, Piped and other YouTube look-alikes are blocked, including servers cwOS has never seen that are named like one.
  - New switches: `youtubeEmbedRedirect`, `youtubeInLearningApps`, `blockYouTubeFrontends`.
- **Wi-Fi, Bluetooth and Battery modals.** Quick settings no longer opens ChromeOS's Settings app (the `allowSystemSettings` switch is gone, and Settings stays locked).
  - **Wi-Fi:** shows whether you're online and a signal rating, with a live graph of how fast Google answers. It also has a download speed test, flags Wi-Fi that wants a sign-in page, and shows the IP and MAC address on school-managed ChromeOS.
  - **Bluetooth:** shows whether Bluetooth is on and lets cwOS Home add, connect and forget Bluetooth LE devices (sensors, robots, micro:bits), with their battery level.
  - **Battery:** shows the battery and battery saver, and lists what saver is doing right now.

  Chrome only lets kiosk apps switch networks or turn radios on and off, so each modal shows the ChromeOS shortcut (Alt + Shift + S) for that.
- **Battery saver now changes things you can see.**
  - Unused tabs sleep after 2, 5, 10 or 15 minutes, and **Sleep now** puts them to sleep straight away.
  - YouTube plays at 480p.
  - Silent videos in background tabs pause.
  - Stay awake turns off.
  - cwOS checks for music and updates less often.

  The YouTube and background-video parts each have their own switch, and the Battery modal shows live counts.
- **Results page polish:** move through results with ↑/↓ or J/K and open one with Enter. It also adds a copy-link button on each result, PDF / Word / Slides badges, placeholder cards while results load, and a back-to-top button.
- New permission: `enterprise.networkingAttributes`, which shows the IP and MAC address. It only works when cwOS is installed by Google Admin on ChromeOS; Chrome on Windows lists it as not applicable.
- **One bad site rule can't turn off the others.** Chrome rejects a whole rule set if one rule is invalid, and cwOS used to fall back to only its core blocks. Now it adds every rule it can and records the ones Chrome skipped. The tests also check every rule against Chrome's limits, so a bad one can't ship.

## New in 2.8.0

- **Automatic updates from GitHub.** Releases are signed and published here, and Chrome downloads them by itself on devices that installed cwOS from the update URL (see **Install and updates** in the README). cwOS checks every 6 hours and finishes installing while the device is idle or locked. New switch: `autoUpdateRestart` (on by default).
- **Settings › Updates** shows the installed version and whether a newer one is out. It has **Check for updates**, **Restart cwOS now** when an update is ready, and a link to the release notes. Copies loaded by hand get a **Download** button instead, since Chrome can't update them.
- **The extension ID stays the same everywhere.** The public key is in the manifest, so the ID is `gcngeicfjglpecednokkmlbijnekbhdi` whether cwOS is installed from Google Admin or loaded by hand.
- New permission: `idle`, so updates wait until nobody's using the device.

## New in 2.7.7

- **Quick settings on the bar fit their box.** The panel was taller than it was allowed to be, so the bottom note spilled out over the bar. Now it never grows past the space above (or below) the bar; it scrolls instead.
- **Tidier text:** the panel is a little wider, tile names stay on one line, and Keep screen on is now **Stay awake**. The network row keeps only **Test**, since the Wi-Fi tile already opens network settings.

## New in 2.7.6

- **Fast typing in the Home search bar.** If you typed quickly and pressed Enter, the search could go out with only the first letter ("u" instead of "ultimate"). Enter now always uses exactly what's in the box. A suggestion row opens only if you picked it with the arrow keys or the mouse.
- **Suggestions show up as you type.** They no longer wait for a pause; tabs, bookmarks and history fill in a moment later.

## New in 2.7.5

- **Animations play again with battery saver on.** Battery saver used to switch off every animation in cwOS and on the bar (startup, menus, hover effects, Home's moving grid). It also turned itself on silently at 20%. Now it only saves power by:
  - putting unused tabs to sleep,
  - making the bar check for music less often,
  - pausing the bar's sound bars.
- **Battery saver says when it switches on or off by itself.** It also turns itself off once the battery is back above 25%, not only when charging.

## New in 2.7.4

- **Quick settings, round two**
  - **Do not disturb:** the bar no longer pops up when a song changes, and the 20% and 10% battery warnings are skipped. The 5% warning still shows.
  - **Screenshot:** saves the page as a PNG in Downloads › cwOS Screenshots, taken after the panel closes so it isn't in the picture. New switch `allowScreenshots` (on by default) lets schools turn this off for tests.
  - **Alt+Q** opens quick settings on Home and on any page with the bar.
- **Low-battery warnings** at 20%, 10% and 5%, each shown once until the device charges again.
- **Offline notice** when the connection drops, and a "Back online" message when it returns.
- **Battery saver does more:** the bar checks for music less often and Home's moving grid stops.
- **Widgets:** a new **Quick settings** widget (75 widgets in all), and the **Battery** widget has the new battery look plus a battery saver button.

## New in 2.7.3

- **New battery look.** The battery is filled edge to edge like a phone's, with the percent inside. The number stays readable at any level. It shows the accent color with a bolt while charging, and red at 20% or lower.
- **Quick settings.** There's a status button showing the connection and battery in the Home header (between the tab count and Protected) and at the right end of the cwOS bar. It opens a panel like ChromeOS's:
  - **Battery and network:** the battery percent and time left (or time to full), and the connection type with an estimated speed. **Test** checks how fast Google responds.
  - **Battery saver** (cwOS's own): pauses animations, and tabs nobody has opened for 10 minutes go to sleep until they're opened again. It can turn on by itself at 20% and back off when charging.
  - **Keep screen on**, using Chrome's power API.
  - **Night light**, a warm tint on cwOS and on websites, with a warmth slider.
  - **Mute all tabs**, which also mutes tabs that start playing while it's on.
  - **Wi-Fi, Bluetooth and Power** buttons open ChromeOS's own settings pages for those, and only those pages. Chrome extensions can't turn Wi-Fi or Bluetooth on or off themselves; that only works for apps in ChromeOS kiosk sessions, so cwOS opens the ChromeOS pages instead.
  - New switches (policy and Controls): `quickSettings` and `allowSystemSettings`. Both are on by default.
- **Full screen no longer drops out on some sites.** Before deciding a page has no cwOS bar, cwOS now checks whether the bar is already there. That's what went wrong on YouTube, Docs and Classroom, which change pages without reloading. If the tab was open before cwOS started, cwOS adds the bar itself. Only pages that really can't have the bar leave full screen: another extension's page, the Web Store, and Chrome's PDF viewer.
- New permissions: `power` (for keep screen on) and `scripting` (to add the bar to tabs that were already open).

## New in 2.7.2

- **Battery in the Home header.** It sits between the tab count and the Protected status, with the percent inside the icon.
- **The ⋯ menu lines up with the bar.** Its right edge meets the bar's right edge, and the notch still points at the ⋯ button.
- **More polished widget editing:**
  - **S / M / Wide** size buttons on each widget. Sizes are remembered.
  - Widgets glide into their new spot when moved.
  - A bar shows where a dragged widget will land.
  - You can drag widgets straight from the panel onto Home.
  - An "Add a widget" tile sits at the end of the grid.
  - Hovering a widget in the panel's list highlights it on Home.
  - The header changes to "Editing your home" with tips.

## New in 2.7.1

- **The bar's ⋯ menu** now opens out of the ⋯ button itself. It lines up with the button's edge, points back at it, and its items spill out from the button's end.
- **Battery:** the percent now sits inside the battery icon. On the bar it's at the far right end, like a system tray. On Home it's under the big clock.
- **The Home header has no clock now.** The big clock on Home still shows the time.
- **Customize Home panel** replaces the old pop-up. It slides in from the right while Home stays visible beside it, so changes show up as you make them.
  - **Add widgets** has search, category chips and a colored icon for each category. One click adds a widget; clicking it again removes it.
  - **On Home** lets you drag widgets into a new order, move them with arrows, or remove them.
  - Removing a widget can be undone, and Undo puts it back in the same spot. Reset can be undone too.
  - Esc or **Done** closes the panel.
- **A better search bar:**
  - It is bigger, with a clear (×) button.
  - It can search **Web / Images / Videos / News**, all with SafeSearch, and remembers your choice.
  - It shows recent searches when you click into it, and you can remove them one at a time. They're encrypted on this device and not kept when history is off.

## New in 2.7

- **Widgets on Home.** Home is now a grid of widgets you choose. Press **Edit** to move (drag, or ‹ ›) and remove (×, with Undo) widgets. **Add widgets** opens a gallery of 74, with search and categories:
  - cwOS
  - Time
  - School
  - Math & science
  - Computer science
  - Fun
  - Wellbeing

  The old Home sections (Jump back in, the counters, Recent, Downloads) are widgets now, so they can be removed too. The search bar is fixed at the top and can't be removed. **Back to the standard home** restores the default layout.
- **Battery.** The bar and the top bar show a battery icon with the percent on Chromebooks and laptops. It is hidden on desktops that report no battery.
- **Seconds on the clock.** You can turn them off in Settings → Home.
- **Compact Activity panel.** The right panel now starts as a slim strip of icons. Click one to open the full panel; × folds it back. A badge shows today's blocks.
- **News pack** (on by default; switch `packNews`). This pack allows NYT, the Washington Post, WSJ, AP, Reuters, NPR, PBS, BBC, the Guardian, CNN, Fox, ABC, NBC, CBS, Axios, Bloomberg and other national outlets, along with Newsela, AllSides, Smithsonian, Science News and Fort Wayne and Indiana local news.
- **Faster Google search.** Web-only results and SafeSearch are now set before the page loads, so searches typed in Google's own box load once instead of twice. Images and the other Google tabs keep their own type. The page cleanup also runs fewer passes.
- **More on the bar.**
  - A star bookmarks the page.
  - A link button copies the address.
  - The **⋯** menu adds: copy title and link, add to cwOS shortcuts, find on page, print, duplicate tab, why this page opens, and close tab.

## New in 2.6

### The cwOS bar: play and pause fixed

- **Play/pause works.** Sites that play through the page (YouTube and most others) are paused and played directly. Sites that keep their audio elsewhere (Spotify, YouTube Music, Apple Music, Amazon Music, SoundCloud, Tidal, Pandora) are controlled with their own play button.
- **The icon is right.** It switches the moment you click, then follows what the site reports, read from the media itself, the site's media session, or its play button's label.
- **The song stays after pausing.** The chip keeps showing the last thing that played in the window for an hour, so you can press play again from the bar. Previously it vanished a few seconds after pausing.
- **First song of a session.** The site often shows a song before it has filled in the title and cover. The bar looks again 1.5 seconds later, refreshes when the tab's title changes (a new song), and keeps the chip up to date while it's on screen. Covers fade in, and a cover that fails to load falls back to the sound meter.

### Bar styles: Floating, Mounted or Island

**Settings › cwOS bar › Style:**

- **Floating:** a rounded bar above the page with space around it, as before.
- **Mounted:** full width along the edge, like a browser toolbar, with a wide address area.
- **Island:** centered on the edge and joined to it with curved corners, like a laptop's camera notch.

Mounted and Island make room for themselves (the page is padded) when auto-hide is off. All three work at the top or bottom.

### Chrome keyboard shortcuts blocked

New switch: **Controls › Students › Block Chrome keyboard shortcuts** (on by default; policy `blockChromeShortcuts`). It blocks:

- **Developer tools:** F12, Ctrl+Shift+I/J/C/K.
- **Page source and files:** view source (Ctrl+U), save page (Ctrl+S) and open file (Ctrl+O).
- **Browser pages:** History (Ctrl+H) and Downloads (Ctrl+J), which open cwOS's own pages from cwOS. Also clear browsing data and the bookmark shortcuts.
- **Chrome's controls:** the address bar (Ctrl+L, Alt+D, F6), tab search, the Chrome menu (Alt+E, Alt+F, F10), profile switching, the task manager (Shift+Esc) and caret browsing.

Only Chrome's own action is stopped, and the page still gets the key first. So Google Docs keeps Ctrl+H (find and replace), Ctrl+J and the rest, and Find (Ctrl+F) and Print (Ctrl+P) still work. Attempts at developer tools and view source are logged and count a little toward adaptive protection.

Chrome reserves a few shortcuts that no extension can stop: new window, new tab, incognito, close tab and switch tab. cwOS already handles what they open: new tabs open cwOS, and extra windows fold back into the cwOS window. Incognito windows are closed if Chrome lets cwOS see them. For complete coverage, set these in Google Admin's user policies:

| Google Admin setting | Value |
|---|---|
| Incognito mode | Disallow incognito mode |
| Developer tools | Never allow use of built-in developer tools |
| Browser guest mode | Prevent guest browser mode |
| Task manager | Block users from ending processes with the Chrome task manager |

### School branding

**Admin console › School branding:**

- **School name.** Shown on cwOS home, the startup and the blocked page. Policy `orgName` comes first; if it isn't set, the name entered here is used. It can also be changed from the **School** card at the top of Controls.
- **School logo.** Upload a PNG, JPG, SVG, GIF or WebP. cwOS trims see-through edges, fits it inside 480×160 and stores it as a PNG on the device. Or set `schoolLogoUrl` in Google Admin for every device. It's shown as **cwOS logo | divider | school logo** in the sidebar, on the blocked page, and at the top of the startup. On the startup the row is centered as a whole on its real width, and long names and wide logos shrink to fit.
- **School colors.** Choose a primary, a secondary and, optionally, a background. Text colors are worked out automatically:
  - Text on buttons and tiles is dark or light, whichever reads better.
  - A primary too close to the background is shown lighter or darker until it reads.
  - A light background switches the whole app to dark text.
  - A live preview shows the result before saving.
- **Students can pick their own colors.** When this is on, students get a **Use school colors** switch in Settings. When it's off, the school colors are fixed.
- **Policy keys:** `brandPrimary`, `brandSecondary`, `brandBackground` and `lockColors`.

Students' own **Settings › Colors** now has a primary color, a **secondary color** (8 presets or any color), and a **background** (4 tones or any custom color, light ones included).

### Site requests: cwOS form or Google Form

**Admin console › Site requests:**

- **cwOS form → Google Sheet.** The blocked page asks what it's for and, optionally, which class and how long. The request goes to the Requests tab of the cwOS Sheet with the student's name, email, the site and a reference number. Older Sheets get the new columns added automatically; update `apps-script/Code.gs`.
- **Google Form.** Paste the form's link and cwOS reads its questions. Each one is matched to what cwOS fills in: website address, site name, student email, name, the reason typed on the blocked page, class, or how long. Multiple-choice questions are left for the student. If the form can't be read (sign-in only), use **Get pre-filled link** in Google Forms, type `url`, `email`, `name`, `reason` or `class` into the matching questions, and paste that link instead. **Open a test** shows the filled-in form. On the blocked page, **Open request form** opens it in a new tab with everything filled in.
- **Off.**
- **Policy keys:** `requestMode`, `requestFormUrl`, `requestFormFields`, `requestAskClass` and `requestAskWhen`.

### Color fixes (2.6 update)

- **School logo backdrop.** The school logo sits on a white rounded backdrop, the same proportions everywhere, so dark logos show on dark screens. Options in **Admin console › School branding › Backdrop**, or policy `schoolLogoBackdrop`:
  - **White** (default).
  - **Dark**, for logos with white lettering.
  - **Auto**: cwOS checks which parts of the logo would disappear on white or on dark, and picks.
  - **None**.

  When a logo with white lettering is on the white backdrop, the console says so.
- **The cwOS cube follows the school.** Its faces use the secondary color (the primary if there's no secondary), and the hexagon behind them comes from the background: light on light themes, dark on dark ones. Faces are lightened or darkened until they stand out. On the always-dark startup and cwOS bar it uses a dark version.
- **Light backgrounds.** Red and amber status colors (the paused banner, the Paused pill, warnings, adaptive protection) get deeper shades that read on white. The hero grid's moving lines are toned down so they don't look like stray marks.
- **Extension icons** sit in the same padded tile and are fitted whole instead of being clipped by rounded corners.

- **Everything lines up.**
  - Rows of buttons fill their space with equal-width buttons, so they end at card edges: pausing cwOS, logo actions, saving, confirm dialogs, the blocked page, and the admin bar.
  - Segmented choices that sit on their own line run the full width with equal parts. That covers every Settings choice, the logo backdrop, how requests are sent, and admin session length.
  - Buttons beside a text box are the same height as the box.
  - The code boxes on the admin sign-in match the keypad's width.
  - The Controls section chips and "Quick add" buttons fill each row.
  - Empty messages span their card.
- **Sidebar logo.** The school logo's white backdrop fills the rest of the sidebar row, lining up with the menu's edge.

- **School logo size.** Logos that come with a wide white (or single-color) border are cropped to the logo itself, so it fills its backdrop instead of shrinking to a dot. This applies to new uploads, logos already saved on a device, and `schoolLogoUrl` links (except SVG). The backdrop's height is the same everywhere it's used, including the blocked page header, which had been shrinking it.

### Toolbar mini window and icon (2.6 update)

- **cwOS's button in Chrome's toolbar** opens a proper mini window. It used to show only the admin keypad, cut off, and then the whole Controls page squeezed into 380px. It now shows:
  - **School and status:** the school's logo and name, and whether cwOS is Protected, Paused (until when) or in Audit mode.
  - **This page:** whether the current site opens or is blocked, and why. On a blocked page it describes the blocked site.
  - **Check a site:** type any address to see if it opens.
  - **Quick links:** Home, Tabs, Sites and Settings. Each switches to the cwOS tab in that window instead of opening another.
  - **Admin:** sign in with the code right there to get Pause 15 min, Pause 1 hour (or Resume), Controls, Console and Lock, with a live timer.
- **The toolbar icon** is drawn in the school's colors (secondary on a dark hexagon), matching the cube inside cwOS, and it updates when the colors change.

### Startup in the app's colors

The startup now uses the same colors as the rest of cwOS: background, cards, text, status colors and the cube. A white school background gives a white startup with dark text. The logo row spans the card's width, with the school logo's backdrop filling the rest of the row, and the welcome facts share their row equally.

### Startup and welcome

- **No typing.** The cwOS logo, with the school's beside it if there is one, settles in with the school's name under it.
- **The checks card slides out from behind the logo.** Every check is listed up front and fills in with its real result, with a plain "4 of 12" count.
- **The same card turns into the welcome:** a greeting for the time of day ("Good afternoon, Marshall."), the round photo, the date and school, and a few facts (protection on, sites ready, your group). It then tucks back behind the logo and cwOS fades up.
- The logo stays still the whole time, and it's about 9 seconds in total. Only Esc skips.

## New in 2.5

### Admin console

After the admin code is entered, the Admin page becomes a console instead of a few buttons:

- **Session timer.** A ring counts down to when admin locks again, with **+ time** (adds a whole session, up to an hour) and **Lock now**.
- **At a glance:** whether protection is on, audit-only or paused; how many settings are changed on this device; the adaptive protection level; and blocks today, including attempts to get around cwOS.
- **Pause cwOS** for 15 minutes, an hour or until Chrome restarts. While paused, it shows until when, with **Resume now**.
- **Go to:** Controls, Extensions, Approved sites (to check any address) and Refresh lists.
- **Changed on this device.** Every switch that differs from school policy, shown as *school → here* (for example On → Off), with **Use school setting** on each and **Restore all**. Download type changes are listed too.
- **Admin code.** Change the code for this device. The current code is asked for again, and the new one must be 6 to 12 digits and not easy to guess (not the published default, a repeated digit, a run like 123456, a repeated pattern or a date). Wrong current codes count toward the same 5-try lockout as the keypad, and a lockout ends the session. **Use default code** puts it back. If `adminCode` is set in Google Admin, that code is used on every device and can't be changed here.
- **Admin session length:** 5, 10, 20 or 30 minutes.
- **Admin activity.** A log of unlocks, wrong codes, lockouts, switch changes, pauses, code changes and resets on this device. It's encrypted with the rest of cwOS's data and only shown while admin is unlocked.

### Controls

- The admin bar stays pinned at the top while scrolling, and links to the console.
- **Show:** All, **Changed here** (with a count) or **Off**, next to the search box.
- **Jump chips** for each section (Access, Content, Protection, Search, YouTube and so on). A dot marks sections with local changes.
- Changed switches are marked with a bar and say what the school has ("Changed here · school has it on").
- **Confirm before turning off key protections:** auto-block, take over Chrome, lockdown, the kiosk, browser page lock, proxy and hidden-page blocking, SafeSearch, risky download blocking and AI Overviews. The dialog says what turning it off opens up.
- **Undo.** Every change shows a toast with Undo for 6 seconds.
- Turning a switch back to what the school has removes the local change, instead of keeping a copy that would hide later policy changes.
- Unlocking in another cwOS tab now takes a waiting tab straight on to the page it asked for.

### A calmer startup (replaced in 2.6, see above)

The startup no longer looks like a game. There's no glitching, scrambled text, scanlines, node IDs, session codes, "ACCESS GRANTED" or sliding bars. It's about 10 seconds instead of 17:

1. The cwOS logo fades in. "REFERENDUM", then "cwOS", are typed with a blinking cursor, and "Secure classroom environment" fades in.
2. **Starting cwOS.** One card lists every check up front, then fills them in with real results (network, school policy, class lists, sites, rules, protection, search filters, classroom tools, profile, apps, recent pages), with a thin progress bar. The card doesn't move while it fills.
3. **Welcome.** The student's photo in a circle (or initials), "Welcome, Name." and the date and school. Then cwOS fades in.

The background is a faint, slow grid. Only Esc skips, and Full, Quick and Once a day still work.

### Profile photos are round

Google profile photos are cropped to a circle by Google (`=s192-cc`) at a sharper size, and cwOS also clips them to a circle, in the sidebar and on the welcome screen.

## New in 2.4

### Startup

The 2.4 startup was replaced in 2.5 (see above).

### Admin areas are hidden until an admin signs in

Students no longer see Controls or Extensions in the sidebar. The sidebar shows **Admin sign-in**. After the code is entered, Controls and Extensions appear, and the label shows the time left ("Admin · 8 min"). Going to `#controls` while locked opens the sign-in and then continues to Controls. When the session ends, from the timer, Lock or another tab, cwOS leaves the admin pages straight away.

### The cwOS bar

- **Auto-hide** (on by default). The bar slides off the edge while the student reads and leaves a small handle. It comes back when the pointer nears that edge, when the handle is tapped, on a new page, or when sound starts. It stays while the pointer is over it or the tab list is open.
- **Smoother movement:** a spring-in animation, press feedback on the buttons, and the site's icon in the address area.
- **New settings:** Auto-hide, Hide after (1.5, 3 or 6 seconds), Zoom buttons and Now playing.
- The bar follows the student's accent color.

### Smarter cwOS Search

Suggestions appear as the student types:

- **Typed addresses** show whether they open and why, for example "Blocked · Looks like a fake khanacademy.org" with "Did you mean khanacademy.org".
- **cwOS pages and actions:** "sett" offers Settings, and "focus" starts a 25-minute focus timer. Admin pages are only offered when unlocked.
- **Your own things:** approved sites, open tabs (switches to them), shortcuts, bookmarks and history. Blocked results are marked.
- **Browser and system addresses** like `chrome://` are refused straight away.

Arrow keys move, Enter opens, Tab completes an address and Esc closes. **Ctrl+K** (or `/`) jumps to search from anywhere in cwOS. Suggestions can be turned off in Settings.

### More settings and color customization

Settings is now four cards:

- **You:** a display name, and colors.
  - **Accent color:** 8 presets (Baby blue, Mint, Lilac, Peach, Rose, Lemon, Teal, Silver) or any color from a picker. Text on buttons switches between dark and light so it stays readable, and the logo is recolored too.
  - **Background:** Graphite, Midnight, Slate or Black.
  - **Corners:** Rounded or Square.
  - **Text size.**
- **Home screen:** 12- or 24-hour clock, and switches for the moving grid, focus timer, stats, Jump back in and More approved sites.
- **cwOS bar:** the settings above.
- **Browsing and startup:** page zoom, search suggestions, startup sequence, Play now, Reduce motion and Reset my settings.

The color and background carry over to the blocked page and the cwOS bar. All of these are saved encrypted on the device.

### Display name fixed

- **Joined-up emails:** an address like `marshalleastwood@…` is split into "Marshall Eastwood", using a list of about 475 common first names.
- **No first name to find:** addresses like `jsmith@…` or `meastwood@…` (an initial and a last name) now get "Welcome." instead of "Welcome, Jsmith."
- **A third way to read the Google account:** the account button on Google's own homepage, fetched in the background. This runs if the account list doesn't answer. cwOS now checks the account at every startup, not only when OAuth is set up.
- **Your name in Settings:** "Your name" lets a student choose what cwOS calls them, like "Marsh". Their account name (shown on the identity card) stays the same.

## New in 2.3

### Google loopholes closed (`closeGoogleLoopholes`, on)

cwOS has to keep google.com open for Search, Docs and sign-in, so these are closed one by one:

- **Google Lens** (lens.google.com and Lens results inside Search). The camera button in the search box is hidden too.
- **Google's AMP viewer** (`google.com/amp/s/…`), which shows other sites' pages from google.com.
- **Google's games:** Snake, Minesweeper, Solitaire and Pac-Man (`google.com/fbx`), playable Doodles (`google.com/logos/…`), Arts & Culture games and experiments, and Play Store games, movies and TV.
- **AI Mode** goes back to normal results before the page loads, and the AI Mode buttons on the Google homepage and results are hidden.
- **More AI sites restricted:** NotebookLM, Google Labs, Jules, Stitch and Microsoft 365 Copilot (with Gemini and AI Studio as before).

Blocked pages say "Google shortcut blocked" (R-13). Using one counts 1 point toward adaptive protection.

**Turn off Lens in Chrome itself too.** Chrome has its own Lens features (right-click "Search with Google Lens" and the Lens overlay) that run inside Chrome, outside any web page. In the Google Admin console, set `LensOverlaySettings` to disabled, and `LensRegionSearchEnabled`, `LensDesktopNTPSearchEnabled` and `LensCameraAssistedSearchEnabled` to false. `GenAiDefaultSettings` also turns off Chrome's other AI features, like Homework Help. In kiosk mode Chrome already hides the Lens overlay, because it doesn't run in full screen without the toolbar.

### Google recommendations hidden (`hideSearchRecommendations`, on)

People also ask, related searches, trending searches, things to know, short videos and forum carousels are hidden from results. The trending list that drops down from an empty search box on the Google homepage is hidden too. The results themselves stay, and typed suggestions still appear as soon as the student starts typing.

### The student's real name

cwOS now reads the name and photo from the student's Google account instead of guessing from the email address (marshall.eastwood@ → "Marshall Eastwood"). There are two ways, and neither needs the OAuth setup:

1. Google's own account list, the same one Chrome's account menu uses, read in the background.
2. The account button on any Google page the student opens (Search, Docs, Drive, Classroom, Gmail).

cwOS only accepts a name whose email matches the Chromebook's signed-in email, and only takes photos from Google's photo servers. OAuth (if set up) still comes first, and the email guess is only the last fallback. It is checked again during every cwOS startup.

### Sound on the cwOS bar

When a tab is playing sound, the bar shows what's playing, with play/pause and mute buttons. It shows the song or video title, artist and artwork where the site provides them, an animated level meter, and "+2 more" if several tabs are playing. Clicking the title jumps to that tab.

- Play/pause uses the site's own button (Spotify, YouTube, YouTube Music, Apple Music, Amazon Music, SoundCloud) or the page's audio and video. Pages cwOS can't reach, like another extension's page, get muted instead.
- The bar's tab list and the cwOS Tabs page show which tabs are playing, each with a mute button.

Chrome's own media button can't be removed by an extension or admin policy. In kiosk mode Chrome's toolbar, and that button with it, is already hidden.

### Fixes

- **Hero grid:** the grid on the home screen sometimes didn't show. It was sized only when the window resized, so if cwOS opened on another view, or behind the startup screen, the grid was 0 pixels wide until the next resize. It now sizes itself from the canvas whenever the canvas changes size. With "Reduce motion" on, the grid now shows without the moving pulses, instead of disappearing.

## New in 2.2

### Music, video, YouTube and shopping open by default

These categories now open out of the box, even with Auto-block on. Each closes only when its own switch is turned on, or the site is on the school's `alwaysBlock` list, or another filter on the device (Aristotle K12, Lightspeed and so on) blocks it. cwOS never overrides another filter.

| Category | Switch (default off) | Examples |
|---|---|---|
| Music streaming | `blockMusic` (new) | Spotify, Apple Music, YouTube Music, Amazon Music, Pandora, SoundCloud, Deezer, TIDAL, iHeart, Bandcamp |
| Video streaming | `blockStreaming` | Netflix, Hulu, Disney+, Max, Prime Video, Peacock, Paramount+, Twitch, Vimeo, Crunchyroll, Tubi, PBS |
| YouTube | `blockYouTube` | YouTube, YouTube Music, YouTube Kids, youtu.be links, embedded videos |
| Shopping | `blockShopping` | Amazon, eBay, Walmart, Target, Etsy, Best Buy, Costco, Temu, Shein and about 50 more |

- Music now has its own switch. Spotify and SoundCloud used to fall under "Block streaming", so a school that blocked streaming to stop Spotify should also turn on `blockMusic`.
- Blocking YouTube also blocks YouTube Music, and blocking music blocks YouTube Music and Amazon Music while leaving the rest of YouTube and Amazon open.
- The explicit-song filter, the YouTube comment, Shorts and Focus settings and Restricted Mode still apply.
- Check a site explains these, for example "Opens · Music streaming".

### The cwOS bar on more pages

- The bar now also shows on cwOS's own blocked page, so a student who lands there in kiosk mode can go back, switch tabs or go home.
- Chrome doesn't let an extension draw on another extension's pages, and a few other pages block it too (Chrome's PDF viewer, the Chrome Web Store, error pages). When one of these is the open tab in kiosk mode, cwOS steps out of full screen so Chrome's own back button and tabs are there. It goes back to full screen as soon as the student switches to a page with the bar. The keyboard shortcuts (Alt+Shift+H home, Alt+Shift+U tabs, Alt+Shift+Left back) work on every page.
- LockDown Browser and other windows that only show another extension are still left completely alone. Another extension's page opened as one tab in the cwOS window no longer stops cwOS from managing that window.

## New in 2.1

### Smarter catching

- **Proxy addresses on any site.** Proxies put the real address inside their own. Ultraviolet encodes `https://` as `hvtrs8/-`, and Scramjet and Rammerhead leave the address in the path. cwOS now blocks these address shapes on every site, including approved ones, before the page loads. Sign-in pages, which pass addresses in the query string, aren't affected.
- **Fake and mistyped sites** (`blockLookalikes`). Addresses made to look like an approved site are blocked as "Fake site blocked", with a button to the real site. Examples are `g00gle.com`, `khanacadmey.org`, `khanacademy-login.com`, look-alike letters and punycode. Plain typos like `desmos.co` get a "Did you mean desmos.com?" button. This works in audit mode too, because fake sites are used to steal passwords.
- **Searches for ways around the filter** (`blockBypassSearches`). Google and YouTube searches like "unblocked games 66", "bypass GoGuardian", "proxy for school chromebook", "minecraft unblocked" or Chromebook unenroll exploits (sh1mmer, LTBEEF, BadRecovery) are stopped with a "Search not allowed" page. Normal research like "proxy war causes", "VPN definition" or "how do firewalls work" isn't affected. That's tested with a list of real class topics.
- **More game detection on student pages.** Eaglercraft (Minecraft), web emulators (EmulatorJS, Ruffle Flash player, RetroArch), copies of well-known games (Slope, Retro Bowl, Drift Hunters, Moto X3M, Snow Rider and about 60 others) and hub pages that list three or more of them are caught. Students' own game-making projects with Unity or Godot web builds are not blocked.

### Adaptive protection (`adaptiveProtection`)

cwOS adapts to each student. Attempts to get around it add points on that Chromebook:

| Attempt | Points |
|---|---|
| Chromebook unenroll or exploit search | 4 |
| Proxy (site, code or address), hidden about:blank page | 3 |
| VPN site, unblocked-games page | 2 |
| Bypass search, Chrome settings or other browser page | 1 |
| Ordinary block (a site that just isn't on the list), downloads | 0 |

Points fade by half every 12 hours.

- **Heightened** (2.5 points or more): every page is checked for unblocked games and proxies, not just student-made pages. Google's own apps, like a student's Docs, Gmail or Classroom, are never checked. Fake-site and bypass-search blocking are forced on.
- **Strict** (7 points or more): downloads are paused, right-click is blocked, and no page can show unapproved sites inside it.

Protection steps back down on its own. One proxy attempt gives about 3 hours of Heightened protection. Three quick ones give Strict for a few hours.

Students are told honestly. The status pill says "Heightened protection" or "Strict protection", and blocked pages explain why things are tighter and that it goes back to normal.

Admins see an **Adaptive protection** card at the top of Controls. It shows the level, a meter, when it will step down and the recent attempts, and has a **Reset to Normal** button. Everything is stored encrypted on the device and never leaves it.

### CS Group

A built-in group for computer science, web development and cybersecurity classes, with about 170 sites, for example:

- **Courses:** CYBER.ORG, CodeHS, Code.org, CS50, Runestone/CSAwesome, Project STEM, freeCodeCamp, Cisco Networking Academy, CompTIA, Microsoft Learn, AWS Academy.
- **Editors and sandboxes:** GitHub, GitLab, VS Code for the Web, Replit, CodePen, JSFiddle, StackBlitz, CodeSandbox, Glitch, Python Tutor, Compiler Explorer, Jupyter, Kaggle, SQLBolt, regex101.
- **Practice:** LeetCode, HackerRank, Codewars, CodingBat, Exercism, Project Euler, Advent of Code, USACO.
- **Docs:** Python, Java, C++, Rust, Go, Node.js, MDN, React, Git, Stack Overflow.
- **Cybersecurity:** picoCTF, OverTheWire, TryHackMe, Hack The Box, CyberStart America, CyberPatriot, National Cyber League, CryptoHack, OWASP, PortSwigger Academy, CyberChef, NIST, CISA.
- **Student project hosts:** GitHub Pages, Replit apps, Glitch, Vercel, Netlify, Cloudflare Pages, Firebase. cwOS scans these for games and proxies, and they can't embed unapproved sites. A student's portfolio opens, and a copy of Slope on github.io doesn't.

How students get it:

- Any group named **CS**, **CS Group**, **Computer Science**, **AP CSA**/**AP CSP**, **Cyber**, **Cybersecurity**, **Coding**, **Programming** or **Web Dev**, whether it's in Google Admin `assignments` or the Sheet.
- `"csGroup": {"Value": true}` in Google Admin for a whole OU, like a CS lab.
- The **CS Group on this device** switch in Controls (admin code), for a lab cart.

AI chat sites stay restricted for the CS Group.

### More sites by default (each can be turned off)

- The main list adds about 60 more sites. These include assessment and course platforms (NWEA, i-Ready, Renaissance, Edgenuity, Imagine Learning, Apex, FLVS), class tools (Wordwall, Boom, Classkick, Mentimeter, Slido), news (AP, Reuters, NPR, BBC, PBS, NYT, WSJ, TIME), and government and civics sources (CDC, WHO, UN, USGS, Oyez, National Constitution Center).
- Three new site packs: **Math and science** (`packMathScience`), **Social studies** (`packSocialStudies`) and **Health and PE** (`packHealthPE`).

## New in 2.0

**More sites open by default.** The cwOS school list grew from about 60 sites to about 130. It now includes school systems (Infinite Campus, Skyward, StudentVUE, Naviance, ParentSquare, Remind, Seesaw, Zoom, Teams, OneDrive), more learning tools (Gizmos, Physics Classroom, LibreTexts, OpenStax, ALEKS, MATHia, Gimkit, Blooket, BrainPOP, ReadTheory, Membean, Vocabulary.com) and government and data sources. There are also seven **site packs**, each with its own switch (all on by default):

| Pack | Policy key | Examples |
|---|---|---|
| Coding | `packCoding` | CodeHS, Codecademy, W3Schools, MDN, Python, Trinket, MakeCode, micro:bit, Arduino, Wokwi, App Inventor, p5.js |
| Game making | `packGameMaking` | PICO-8, PICO-8 Education, Godot (and its downloads), GDevelop, Construct, GameMaker, Defold, LÖVE, Unity, TIC-80, OpenGameArt, Kenney, Piskel |
| Creative tools | `packCreative` | Adobe Express, WeVideo, Soundtrap, Flat, Noteflight, Photopea, Pixlr, Blender, Figma, Tinkercad, Onshape, Lucid, Miro |
| Languages | `packLanguages` | Duolingo, Conjuguemos, SpanishDict, WordReference, DeepL, Señor Wooly |
| Research and reading | `packResearch` | Project Gutenberg, LitCharts, SparkNotes, EasyBib, MyBib, Zotero, ProQuest, World Book |
| College and careers | `packCollege` | ACT, Common App, FAFSA, TestNav, PearsonAccess, Cambium (ILEARN), Ivy Tech, Purdue, PFW, IU |
| Robotics | `packRobotics` | FIRST, WPILib, Chief Delphi, The Blue Alliance, Statbotics, VEX, RobotEvents |

Approved sites has filter chips for each pack. The full lists are `DEFAULT_SITES` and `SITE_PACKS` in `policy.js`.

**Better detection.**

- **Proxy code is blocked on every site.** Before, cwOS spotted proxy code only after a page loaded it. Now the files that Ultraviolet, Scramjet, Rammerhead, bare-mux, Epoxy and libcurl proxies load are blocked as network requests, wherever they're hosted. cwOS also recognizes proxies that are set up with inline code rather than separate files.
- **Unblocked games pages are detected** (`scanStudentPages`). Published Google Sites, Apps Script web apps and published Docs are checked for unblocked-games and proxy hubs. That includes titles like "Unblocked Games 66" or "Classroom 6x", or headings like that plus links to game sites. A page with four or more links to game hosts also counts. Students' own Docs in the editor are never checked. In testing, a teacher's site with a "Games and probability" unit was left alone.
- **Sites hidden inside Google Sites are blocked** (`blockHiddenEmbeds`). Google Sites and Apps Script pages can't show unapproved sites inside them, which is how most unblocked-games sites work. YouTube embeds still play unless YouTube is blocked. A blocked embed shows a small "Embedded site blocked" card in its place.
- **Two new blocked-page reasons:** "Unblocked games page" (R-09) and "Embedded site blocked" (R-10). Both are logged in Activity.
- **Safer rules.** Chrome rejects all of cwOS's site rules if even one of them is invalid. If that happens, cwOS falls back to its core blocking rules instead of leaving the device open.

**New features.**

- **Check a site** (in Approved sites): type any address to see whether it opens on this device and why. For example: "Blocked · Game sites", "Opens · Coding pack" or "Opens · Approved download".
- **Focus timer** on the home screen: 15, 25 or 45 minutes, with a progress bar and a reminder to take a break when it ends.
- **Blocked download types redesigned.** Each type is a tile that says what it is, and the card shows a status (on, off, or all downloads blocked). Admins get quick-add presets (programs, scripts, archives, disk images, Android apps, Chrome extensions, torrents, PICO-8 carts), an "Add a type" field and a "Try a file name" tester.
- **Better site names** for the approved site tiles.

## New in 1.9.2

- **PICO-8 and Godot are allowed by default** (part of the cwOS default school sites):
  - PICO-8: lexaloffle.com (PICO-8 downloads, the manual and the cart BBS) and pico-8-edu.com (the free education edition that runs in the browser).
  - Godot: godotengine.org, including the docs, the asset library and the web editor at editor.godotengine.org.
  - Godot's downloads come from GitHub and Godot's own file storage. cwOS opens only those download links (`github.com/godotengine/…/releases/download/…`, GitHub's release file hosts, Godot's storage bucket and the old TuxFamily mirror). The rest of GitHub stays blocked.
  - `.p8` files (PICO-8 carts) are no longer on the blocked download list. To block them again, add `p8` to `extraBlockedFileTypes` or add it in Controls.
  - The lexaloffle BBS has playable PICO-8 games. To stop that, add `lexaloffle.com` to `alwaysBlock` and use the education edition.
- **Safer rules.** Chrome rejects all of cwOS's site rules if even one of them is invalid. If that ever happens, cwOS now falls back to its core blocking rules instead of leaving the device open, and records what went wrong.

## New in 1.9.1

- **"That change couldn't be saved" fixed.** If you update cwOS by replacing the files of an unpacked extension, Chrome can keep running the old background worker even after a restart. The new pages then ask it for settings it doesn't know, so those switches show as off and can't be saved. cwOS now notices this and shows a **"cwOS is half updated"** banner in Controls with a **Finish update** button (admin code needed), which reloads cwOS.
- **How to update an unpacked install:** replace the folder, then either press **Finish update** in Controls, or pause cwOS in Admin, open `chrome://extensions` and press **Reload** on cwOS. If cwOS doesn't come back after a reload, turn it back on in `chrome://extensions`. Installs pushed through Google Admin or the Chrome Web Store don't have this problem, because Chrome installs each version fresh.
- **Faster switches.** Saving a switch no longer waits for the Sheet backend. It reuses the last copy, and the next scheduled refresh picks up any Sheet changes.
- **Clearer errors.** A failed save now says which setting and why.
- **The message popup is centered.** Its fade-in animation was overriding the centering.

## New in 1.9

- **Controls switches fixed.** Two timing bugs could make a switch flip back or a change get lost. If a student or admin clicked switches quickly, an older screen refresh could finish last and draw the old setting over the new one, and two changes saved at the same moment could overwrite each other. Changes are now saved one at a time, the screen draws from the setting that was actually saved, and a switch ignores clicks while its change is still saving. All 36 switches were tested one by one and with rapid clicks.
- **New settings** (all in Controls and in Google Admin):
  - Content: block web messaging and random-chat sites, shopping, VPN and unblocker sites, Google Sites, and Google Translate used as a proxy.
  - Search: block other search engines, or force strict safe search on Bing, DuckDuckGo and Yahoo if they're allowed.
  - YouTube: block it completely, hide comments, hide Shorts (Shorts links open as normal videos) and Focus mode (no recommendations).
  - Music: hide explicit songs on Spotify, YouTube Music, Apple Music and Amazon Music (explicit tracks are hidden in lists and skipped if one starts playing), and hide lyrics panels and lyrics sites.
    The YouTube and music settings work by reading each site's page, so if one of those sites changes its layout, a setting may stop working until cwOS is updated. For guaranteed blocking, block the site.
  - Each group shows how many of its switches are on, and a **Find a setting** box filters the list.
- **A spare cwOS tab.** Every cwOS window keeps one cwOS tab ready. If a student closes every other tab, cwOS is still there. "New tab" (Ctrl+T, the cwOS bar or the Tabs page) switches to that spare instead of opening another, and once the student leaves it for a website, a fresh spare is made.
- **Encrypted on each device.** Everything cwOS saves (activity logs, the admin log, shortcuts, settings, the student's name and photo, cached class lists and admin changes) is encrypted with AES-GCM 256 before it's written. The key is made on that Chromebook or PC, can't be read or copied out of Chrome, and never leaves the device, so a copy of the data is unreadable anywhere else. Data saved by older versions is encrypted when 1.9 installs. Content scripts on websites only get the rules they need (no names or email), kept in memory and cleared when Chrome closes.
- **Web addresses in cwOS Search.** Typing `khanacademy.org` or a full link opens it (cwOS's rules still apply). Addresses that could get around cwOS, such as `chrome://`, `about:`, `file://`, `view-source:`, `javascript:`, `data:` and `chrome-extension://`, are refused.

