# rOS for IT departments

Referendum OS (rOS) is a Chrome extension that turns a managed Chromebook (or Chrome on Windows) into a locked-down school browser. It controls which sites students can open, keeps Google Search free of AI answers, blocks proxies and other ways around the filter, and gives students a clean home screen. This page covers why a tech department might pick it, how to roll it out, and what it doesn't do.

## Why IT teams pick rOS

**It costs nothing per student.** rOS is free. There's no license count to track, no renewal, and no quote to get approved before you can try it.

**Student data stays on the device.** rOS does all its filtering inside Chrome. Browsing history, block logs and admin activity are encrypted on the Chromebook and never sent to a vendor. Besides the pages students open, rOS only contacts:
- GitHub, for its own updates
- Google, for the student's account name and picture
- your school's own Google Sheet, if you set one up
- Google's connection check and Cloudflare, when a student opens the Wi-Fi panel or runs a speed test

That makes privacy reviews and data agreements short: there's no third party holding student browsing data.

**Nothing runs between the device and the internet.** There's no proxy, PAC file, VPN or SSL inspection certificate. Rules are checked by Chrome itself before each page loads, so pages aren't slowed down and nothing breaks when a student takes the Chromebook home.

**It works alongside the filter you already have.** Keep GoGuardian, Securly, Lightspeed, Linewize, Aristotle K12 or whatever you run today. rOS leaves trusted extensions alone and adds the things network and DNS filters usually miss:
- Google AI Overviews, AI Mode and step-by-step homework answers (see below)
- web proxies and unblocked-games sites hosted on Google Sites, Apps Script and free hosts, including ones it has never seen, found by what's on the page
- about:blank and blob: pages that hide other sites
- YouTube embeds used to get around a YouTube block, and alternate YouTube front ends
- searches like "unblocked games" or "bypass GoGuardian"
- Chrome's own escape routes: developer tools shortcuts, view-source, chrome:// pages, extra windows

**It's set up the way you already manage Chrome.** Every setting is a Google Admin "Policy for extensions" key, so OUs, testing groups and rollouts work the same way as the rest of your Chrome policy. You can also try settings on one Chromebook with the admin code and export them as policy JSON (see below).

**Updates are automatic and signed.** Each release is signed with the rOS key and published on GitHub. Chromebooks pick it up from the update URL and install it when the device is idle, so students aren't interrupted.

**You can read every line.** The code is public on GitHub. Your team can audit exactly what it does before it goes on a single device.

## Google AI Overviews and AI Mode

**Google's own setting is coming.** On December 16, 2026, as part of its settlement with the FTC, Google said K-12 admins will be able to choose a version of Search without AI Overviews, AI Mode or Lens. That version keeps the Web, Images, Videos, News and Books tabs. It's due "in the coming months" and will be a Google Search experience setting in the Admin console, with these options:
- Standard
- Enhanced learning (beta)
- Web
- Blocked

When it reaches your domain, set student OUs to **Web**. That's the source-level fix, and rOS works with it.

(Don't confuse this with Google's June 2026 Search Console opt-out. That one is for website owners and doesn't change what students see.)

**Why keep rOS's switches on too?** Google's setting follows the student's school Google account. rOS works on the device, so it covers:
- the months before Google's setting rolls out
- searches made while signed out, or signed in to another account
- Chrome on Windows devices that aren't signed in to a school account
- OUs where you picked Standard or Enhanced learning, but still want AI Mode blocked for some grades

rOS has two switches you can set separately:

| Switch | What it does | Default |
| --- | --- | --- |
| `hideAiOverviews` | Opens every Google search on the Web view (`udm=14`), which has no AI Overview, and hides any AI Overview box that appears anyway. | On |
| `blockAiMode` | Sends AI Mode (`udm=50`), step-by-step homework answers (`udm=51`), Web Guide (`udm=58`) and Google's other AI views back to normal results before the page loads, and hides their tabs and "Dive deeper" buttons. | On |

Some examples:
- Allow AI Overviews for older grades but keep AI Mode blocked: `hideAiOverviews: false`, `blockAiMode: true`.
- Allow both: turn both off.

Policies written for rOS 2.9 or earlier that set `hideAiOverviews: false` also allow AI Mode, as they did before.

## Roll it out in an afternoon

1. **Try it on one device.** In Google Admin, go to **Devices › Chrome › Apps & extensions › Users & browsers** and pick a test OU. Add rOS by ID, `gcngeicfjglpecednokkmlbijnekbhdi`, **From a custom URL** with this update URL:
   `https://github.com/TheFarawayDev/referendum-os/releases/latest/download/updates.xml`
   Set it to **Force install + pin**.
2. **Set it up on that device.** Open rOS, go to **Admin** and enter the admin code. Change switches, add approved sites, set your school logo and colors.
3. **Check the device.** The **IT and deployment** card in Admin lists what still needs fixing, worst first. It covers:
   - force-install
   - policy
   - the admin code
   - rules Chrome didn't install
   - updates
   - Incognito
   - Sheet sync
4. **Export the policy.** Click **Export as Google Admin policy**. Paste the JSON into **Policy for extensions** for rOS and add your own `adminCode`. The admin code is never exported.
5. **Turn on the matching Chrome settings** for the same OU:

   | Google Admin setting | Set to |
   | --- | --- |
   | Incognito mode | Disallow incognito mode |
   | Developer tools | Never allow use of built-in developer tools |
   | Guest mode | Disable guest mode |
   | Task manager | Block users from ending processes with the Chrome task manager |
   | Apps and extensions | Block all, then allow rOS and your classroom tools |
   | Browser history | Never allow deleting browser history |
   | Google Search experience (Admin console, rolling out from early 2027) | Web |
   | Sign-in restrictions | Only allow school accounts to sign in, so Google's school settings always apply |

6. **Test with your own apps.** Try LockDown Browser, your LMS, your testing platforms and any classroom extensions. Use the **Why this page opens** item in the rOS bar's ⋯ menu to see which rule allowed or blocked a page.
7. **Move it to student OUs**, one building or grade at a time.

## Support

- **Help-desk tickets:** In Admin, **Copy device report** copies the device's details:
  - version, install type and policy keys
  - rule count, update status and any changes made on that device
  - the result of each check

  It never includes student names, emails or browsing history, so it's safe to paste into a ticket.
- **"Why is this site blocked?":** Students can request a site from the block page. Requests go to your Google Sheet or a Google Form.
- **One device acting differently:** The device report lists switches changed on that device only. **Restore all** in Admin puts it back to school policy.
- **Pausing for a lesson or test:** Admin can pause rOS on a device for 15 minutes, an hour or until Chrome restarts. The school's network filter keeps working during a pause.

## What rOS doesn't do

Knowing this up front saves surprises.

- **It isn't a network filter.** CIPA asks for a technology protection measure on school internet. Keep the network or DNS filter you have. rOS adds device-level control on top of it.
- **There's no central reporting dashboard.** Block logs stay on each device, by design. If you need district-wide reports, a teacher screen view or alerts about student wellbeing, keep a product that offers those. rOS works next to it.
- **There's no paid support.** rOS is maintained by its author on GitHub. Test each release in a test OU first; releases are published in the open, with notes, before devices pick them up.
- **Wi-Fi and Bluetooth can't be switched on or off by an extension.** rOS shows their status and points students to ChromeOS's quick settings (Alt+Shift+S).

## Settings reference

Every policy key, with its default, is in [`extension/managed_schema.json`](../extension/managed_schema.json), and the switches are described in the [README](../README.md#switches). [`admin-policy-sample.json`](../admin-policy-sample.json) is a starting point if you'd rather write the policy by hand.
