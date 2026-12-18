# cwOS for IT departments

Classward (cwOS) is a Chrome extension that turns a managed Chromebook (or Chrome on Windows) into a locked-down school browser. It controls which sites students can open, keeps Google Search free of AI answers, blocks proxies and other ways around the filter, and gives students a clean home screen. This page covers why a tech department might pick it, how to roll it out, and what it doesn't do.

## Why IT teams pick cwOS

**Every protection is free.** The Community plan has all of cwOS's filtering and lockdown, with no license count, renewal or quote to approve before you try it. Paid [School and District plans](https://thefarawaydev.github.io/referendum-os/#plans) add teacher codes, support and the paperwork districts need. If a plan lapses, devices keep every protection.

**Student data stays on the device.** cwOS does all its filtering inside Chrome. Browsing history, block logs and admin activity are encrypted on the Chromebook and never sent to a vendor. Besides the pages students open, cwOS only contacts:
- GitHub, for its own updates
- Google, for the student's account name and picture
- your school's own Google Sheet, if you set one up
- Google's connection check and Cloudflare, when a student opens the Wi-Fi panel or runs a speed test

That makes privacy reviews and data agreements short: there's no third party holding student browsing data.

**Nothing runs between the device and the internet.** There's no proxy, PAC file, VPN or SSL inspection certificate. Rules are checked by Chrome itself before each page loads, so pages aren't slowed down and nothing breaks when a student takes the Chromebook home.

**It works alongside the filter you already have.** Keep GoGuardian, Securly, Lightspeed, Linewize, Aristotle K12 or whatever you run today. cwOS leaves trusted extensions alone and adds the things network and DNS filters usually miss:
- Google AI Overviews, AI Mode and step-by-step homework answers (see below)
- web proxies and unblocked-games sites hosted on Google Sites, Apps Script and free hosts, including ones it has never seen, found by what's on the page
- about:blank and blob: pages that hide other sites
- YouTube embeds used to get around a YouTube block, and alternate YouTube front ends
- searches like "unblocked games" or "bypass GoGuardian"
- Chrome's own escape routes: developer tools shortcuts, view-source, chrome:// pages, extra windows

**It's set up the way you already manage Chrome.** Every setting is a Google Admin "Policy for extensions" key, so OUs, testing groups and rollouts work the same way as the rest of your Chrome policy. You can also try settings on one Chromebook with the admin code and export them as policy JSON (see below).

**Updates are automatic and signed.** Each release is signed with the cwOS key and published on GitHub. Chromebooks pick it up from the update URL and install it when the device is idle, so students aren't interrupted.

**You can read every line.** The code is public on GitHub. Your team can audit exactly what it does before it goes on a single device.

## Google AI Overviews and AI Mode

**Google's own setting is coming.** On December 16, 2026, as part of its settlement with the FTC, Google said K-12 admins will be able to choose a version of Search without AI Overviews, AI Mode or Lens. That version keeps the Web, Images, Videos, News and Books tabs. It's due "in the coming months" and will be a Google Search experience setting in the Admin console, with these options:
- Standard
- Enhanced learning (beta)
- Web
- Blocked

When it reaches your domain, set student OUs to **Web**. That's the source-level fix, and cwOS works with it.

(Don't confuse this with Google's June 2026 Search Console opt-out. That one is for website owners and doesn't change what students see.)

**Why keep cwOS's switches on too?** Google's setting follows the student's school Google account. cwOS works on the device, so it covers:
- the months before Google's setting rolls out
- searches made while signed out, or signed in to another account
- Chrome on Windows devices that aren't signed in to a school account
- OUs where you picked Standard or Enhanced learning, but still want AI Mode blocked for some grades

cwOS has two switches you can set separately:

| Switch | What it does | Default |
| --- | --- | --- |
| `hideAiOverviews` | Opens every Google search on the Web view (`udm=14`), which has no AI Overview, and hides any AI Overview box that appears anyway. | On |
| `blockAiMode` | Sends AI Mode (`udm=50`), step-by-step homework answers (`udm=51`), Web Guide (`udm=58`) and Google's other AI views back to normal results before the page loads, and hides their tabs and "Dive deeper" buttons. | On |

Some examples:
- Allow AI Overviews for older grades but keep AI Mode blocked: `hideAiOverviews: false`, `blockAiMode: true`.
- Allow both: turn both off.

Policies written for cwOS 2.9 or earlier that set `hideAiOverviews: false` also allow AI Mode, as they did before.

## Roll it out in an afternoon

The quickest way is the **[Classward Console](https://thefarawaydev.github.io/referendum-os/console/)**. It walks you through these steps, writes the Google Admin policy for you, and manages your Google Sheet's lists and site requests. It runs in your browser and only talks to your own Sheet.

To set up from one Chromebook instead:

1. **Try it on one device.** In Google Admin, go to **Devices › Chrome › Apps & extensions › Users & browsers** and pick a test OU. Add cwOS by ID, `gcngeicfjglpecednokkmlbijnekbhdi`, **From a custom URL** with this update URL:
   `https://github.com/TheFarawayDev/referendum-os/releases/latest/download/updates.xml`
   Set it to **Force install + pin**.
2. **Set it up on that device.** Open cwOS, go to **Admin** and enter the admin code. Change switches, add approved sites, set your school logo and colors.
3. **Check the device.** The **IT and deployment** card in Admin lists what still needs fixing, worst first. It covers:
   - force-install
   - policy
   - the admin code
   - rules Chrome didn't install
   - updates
   - Incognito
   - Sheet sync
4. **Export the policy.** Click **Export as Google Admin policy**. Paste the JSON into **Policy for extensions** for cwOS and add your own `adminCode`. The admin code is never exported.
5. **Turn on the matching Chrome settings** for the same OU:

   | Google Admin setting | Set to |
   | --- | --- |
   | Incognito mode | Disallow incognito mode |
   | Developer tools | Never allow use of built-in developer tools |
   | Guest mode | Disable guest mode |
   | Task manager | Block users from ending processes with the Chrome task manager |
   | Apps and extensions | Block all, then allow cwOS and your classroom tools |
   | Browser history | Never allow deleting browser history |
   | Google Search experience (Admin console, rolling out from early 2027) | Web |
   | Sign-in restrictions | Only allow school accounts to sign in, so Google's school settings always apply |

6. **Test with your own apps.** Try LockDown Browser, your LMS, your testing platforms and any classroom extensions. Use the **Why this page opens** item in the cwOS bar's ⋯ menu to see which rule allowed or blocked a page.
7. **Move it to student OUs**, one building or grade at a time.

## The Classward Console

[thefarawaydev.github.io/referendum-os/console](https://thefarawaydev.github.io/referendum-os/console/)

- **Settings:** every switch in plain language, grouped the way cwOS's own Controls page groups them.
- **Sites and branding:** school name, admin code, record-only or block mode, always-allowed and always-blocked sites, and tiles pinned on cwOS Home.
- **Policy for Google Admin:** the finished JSON, with a check for a missing or easy admin code. It only includes what differs from cwOS's defaults, so later defaults still reach you. You can import a device's export to start from it.
- **Google Sheet:** after a one-time link, edit groups, per-student sites, blocked sites, pins and the roster, and approve or deny site requests for one student or everyone.
- **Plan and teacher codes:** check a license key and turn on teacher codes.

Settings are kept in the admin's browser. The admin code is never saved there.

### Linking a Google Sheet

1. Make a Google Sheet. Open **Extensions › Apps Script**, paste the cwOS script (the Console has a copy button) and save.
2. **Deploy › New deployment › Web app**, with **Execute as: Me** and **Who has access: Anyone**.
3. Reload the Sheet and choose **cwOS › Open Classward Console**. The Console opens already linked, and adds the Sheet's address to your policy as `remoteConfigUrl`.

The Sheet uses two keys, both made for you:
- **Read key:** part of the address devices use. Without it, the Sheet doesn't send student names and photos.
- **Console key:** only the Sheet's editors can see it. Editing needs it. **cwOS › Make a new console key** replaces it.

## Plans and teacher codes

- **Plan key:** a plan is a license key you paste into the policy as `licenseKey`. Each Chromebook checks its signature and your Google domain. Nothing is looked up online and no devices are counted.
- **Teacher codes (paid plans):** a teacher pauses cwOS on one Chromebook for a class period, 50 minutes by default.
  - **Turning it on:** in the Console, choose **Turn on teacher codes**, then paste the new policy.
  - **Getting the code:** teachers see it in the Console, or on a teacher link that shows only the code. The code changes every 30 minutes.
  - **Using it:** on the student's Chromebook, open cwOS › **Admin**, type the code under **Teacher?**, and cwOS pauses.
  - **Limits:** five wrong codes lock teacher codes for 10 minutes. Every pause is in the device's admin activity log.

## Support

- **Help-desk tickets:** In Admin, **Copy device report** copies the device's details:
  - version, install type and policy keys
  - rule count, update status and any changes made on that device
  - the result of each check

  It never includes student names, emails or browsing history, so it's safe to paste into a ticket.
- **"Why is this site blocked?":** Students can request a site from the block page. Requests go to your Google Sheet or a Google Form.
- **One device acting differently:** The device report lists switches changed on that device only. **Restore all** in Admin puts it back to school policy.
- **Pausing for a lesson or test:** Admin can pause cwOS on a device for 15 minutes, an hour or until Chrome restarts. On paid plans, teachers can pause it for a class period with a teacher code. The school's network filter keeps working during a pause.

## What cwOS doesn't do

Knowing this up front saves surprises.

- **It isn't a network filter.** CIPA asks for a technology protection measure on school internet. Keep the network or DNS filter you have. cwOS adds device-level control on top of it.
- **There's no central reporting dashboard.** Block logs stay on each device, by design. If you need district-wide reports, a teacher screen view or alerts about student wellbeing, keep a product that offers those. cwOS works next to it.
- **Support is small.** Community schools get help on GitHub; School and District plans add email support. cwOS is maintained by its author, so test each release in a test OU first. Releases are published in the open, with notes, before devices pick them up.
- **Wi-Fi and Bluetooth can't be switched on or off by an extension.** cwOS shows their status and points students to ChromeOS's quick settings (Alt+Shift+S).

## Settings reference

Every policy key, with its default, is in [`extension/managed_schema.json`](../extension/managed_schema.json), and the switches are described in the [README](../README.md#switches). [`admin-policy-sample.json`](../admin-policy-sample.json) is a starting point if you'd rather write the policy by hand.
