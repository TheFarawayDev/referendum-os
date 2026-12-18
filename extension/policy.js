// cwOS policy logic. Pure functions only, so it can be tested outside Chrome.
// By TheFarawayDev.

// Infrastructure every Chromebook needs: Google sign-in and Workspace,
// Respondus LockDown Browser and Microsoft sign-in. Always allowed.
export const CORE_ALLOW = [
  'google.com', 'gstatic.com', 'googleusercontent.com',
  'respondus.com', 'respondus2.com',
  'microsoftonline.com'
];

// Classroom-management and filter vendors. Their extensions keep working under
// cwOS, so their block pages, sign-ins and teacher tools must load.
export const VENDOR_DOMAINS = [
  'lightspeedsystems.com', 'lightspeedsystems.app', 'goguardian.com', 'securly.com',
  'hapara.com', 'linewize.net', 'gaggle.net', 'iboss.com'
];

// Pages cwOS must never touch or overlay: LockDown Browser and vendor tools.
export const HANDS_OFF_DOMAINS = ['respondus.com', 'respondus2.com', ...VENDOR_DOMAINS];

// Common school sites, allowed by default. Turn off with useDefaultSites: false.
export const DEFAULT_SITES = [
  // Learning platforms and sign-in portals
  'instructure.com', 'schoology.com', 'powerschool.com', 'clever.com', 'classlink.com',
  'office.com', 'microsoft365.com', 'canva.com', 'padlet.com',
  // Math and science
  'khanacademy.org', 'desmos.com', 'geogebra.org', 'deltamath.com', 'ixl.com',
  'ck12.org', 'phet.colorado.edu', 'mathsisfun.com', 'wolframalpha.com',
  // Reading, writing and research
  'wikipedia.org', 'britannica.com', 'commonlit.org', 'newsela.com', 'readworks.org',
  'noredink.com', 'turnitin.com', 'owl.purdue.edu', 'merriam-webster.com', 'dictionary.com',
  'thesaurus.com', 'jstor.org', 'ebsco.com', 'ebscohost.com', 'gale.com', 'loc.gov',
  'archives.gov', 'soraapp.com', 'overdrive.com',
  // Science and news for students
  'nasa.gov', 'noaa.gov', 'si.edu', 'nationalgeographic.com', 'pbslearningmedia.org', 'ted.com',
  // Class activities
  'quizlet.com', 'edpuzzle.com', 'nearpod.com', 'peardeck.com', 'kahoot.it', 'kahoot.com',
  'wayground.com', 'quizizz.com', 'formative.com',
  // Publishers, coding and testing
  'savvasrealize.com', 'savvas.com', 'mheducation.com', 'pearson.com', 'hmhco.com',
  'code.org', 'scratch.mit.edu', 'typing.com', 'collegeboard.org',
  // School systems and communication
  'infinitecampus.com', 'infinitecampus.org', 'skyward.com', 'edupoint.com', 'naviance.com',
  'parentsquare.com', 'remind.com', 'seesaw.me', 'classdojo.com', 'zoom.us',
  'sharepoint.com', 'onedrive.live.com', 'teams.microsoft.com', 'login.live.com',
  // More learning tools
  'explorelearning.com', 'physicsclassroom.com', 'libretexts.org', 'openstax.org', 'labxchange.org',
  'biointeractive.org', 'chemcollective.org', 'ptable.com', 'mathigon.org', 'purplemath.com',
  'zearn.org', 'illustrativemathematics.org', 'aleks.com', 'carnegielearning.com', 'mathxl.com',
  'mathspace.co', 'albert.io', 'achieve3000.com', 'amplify.com', 'gimkit.com', 'blooket.com',
  'flocabulary.com', 'brainpop.com', 'generationgenius.com', 'mysteryscience.com', 'readtheory.org',
  'membean.com', 'vocabulary.com', 'freerice.com', 'storyboardthat.com', 'activelylearn.com',
  'grammarly.com', 'scholastic.com', 'typingclub.com', 'keybr.com',
  // Government and data
  'weather.gov', 'nps.gov', 'census.gov', 'usa.gov', 'congress.gov', 'cia.gov', 'nih.gov',
  'in.gov', 'icivics.org', 'ourworldindata.org', 'gapminder.org', 'timeanddate.com',
  // More everyday school tools
  'schoolcity.com', 'mastery.connect.com', 'masteryconnect.com', 'renaissance.com', 'freckle.com', 'nwea.org',
  'iready.com', 'i-ready.com', 'curriculumassociates.com', 'studysync.com', 'edgenuity.com', 'imaginelearning.com',
  'apexlearning.com', 'flvs.net', 'goformative.com', 'classkick.com', 'boomlearning.com', 'wordwall.net',
  'quizlet.live', 'sporcle.com', 'mentimeter.com', 'menti.com', 'slido.com', 'polleverywhere.com', 'flip.com',
  'commonsense.org', 'ted-ed.com', 'crashcourse.com', 'pbs.org', 'npr.org', 'apnews.com', 'reuters.com',
  'bbc.co.uk', 'cnn.com', 'nytimes.com', 'wsj.com', 'time.com', 'newsweek.com', 'theweek.com', 'tweentribune.com',
  'kids.nationalgeographic.com', 'dogonews.com', 'studentnewsdaily.com', 'unicef.org', 'un.org', 'who.int', 'cdc.gov',
  'epa.gov', 'usgs.gov', 'energy.gov', 'ed.gov', 'whitehouse.gov', 'senate.gov', 'house.gov', 'supremecourt.gov',
  'oyez.org', 'constitutioncenter.org', 'mountvernon.org', 'monticello.org', 'ushmm.org', 'nara.gov', 'history.state.gov'
];

// The built-in CS Group: computer science, web development and cybersecurity classes.
// A student is in it when the CS Group switch is on (policy for an OU, or an admin on
// one device), or when one of their groups (Google Admin or the Sheet) is called
// "CS Group", "CS", "Computer Science", "Cyber" or "Cybersecurity".
export const CS_GROUP_RE = /^\s*(cs|cs\s*group|computer\s*science|comp\s*sci|ap\s*cs[a-z]*|cyber|cyber\s*security|cybersecurity|coding|programming|web\s*dev(elopment)?)\s*$/i;
export const CS_GROUP_SITES = [
  // Courses and curricula
  'cyber.org', 'codehs.com', 'code.org', 'runestone.academy', 'csawesome.runestone.academy', 'cs50.harvard.edu',
  'cs50.dev', 'cs50.io', 'edx.org', 'coursera.org', 'freecodecamp.org', 'theodinproject.com', 'scrimba.com',
  'khanacademy.org', 'apcentral.collegeboard.org', 'csteachers.org', 'teachcs.org', 'project-stem.org', 'edhesive.com',
  'netacad.com', 'skillsforall.com', 'cisco.com', 'comptia.org', 'learn.microsoft.com', 'aws.amazon.com', 'awsacademy.com',
  // Editors, notebooks and sandboxes
  'github.com', 'gist.github.com', 'githubusercontent.com', 'github.dev', 'githubassets.com', 'vscode.dev', 'gitlab.com',
  'replit.com', 'repl.it', 'codepen.io', 'cdpn.io', 'jsfiddle.net', 'stackblitz.com', 'codesandbox.io', 'glitch.com',
  'onecompiler.com', 'programiz.com', 'pythontutor.com', 'online-python.com', 'jdoodle.com', 'ideone.com', 'godbolt.org',
  'jupyter.org', 'anaconda.com', 'kaggle.com', 'observablehq.com', 'sqlbolt.com', 'sqlzoo.net', 'db-fiddle.com',
  'regex101.com', 'regexr.com', 'jsonlint.com', 'draw.io', 'diagrams.net', 'excalidraw.com',
  // Practice
  'leetcode.com', 'hackerrank.com', 'codewars.com', 'codingbat.com', 'exercism.org', 'edabit.com', 'projecteuler.net',
  'adventofcode.com', 'usaco.org', 'usaco.guide', 'codeforces.com', 'atcoder.jp', 'cses.fi', 'codingame.com',
  'flexboxfroggy.com', 'cssgridgarden.com', 'learngitbranching.js.org', 'typescriptlang.org',
  // Languages and tools docs
  'python.org', 'pypi.org', 'docs.python.org', 'nodejs.org', 'npmjs.com', 'developer.mozilla.org', 'w3schools.com',
  'dev.java', 'docs.oracle.com', 'openjdk.org', 'cppreference.com', 'cplusplus.com', 'rust-lang.org', 'go.dev',
  'kotlinlang.org', 'swift.org', 'developer.apple.com', 'developer.android.com', 'dart.dev', 'flutter.dev', 'react.dev',
  'vuejs.org', 'svelte.dev', 'getbootstrap.com', 'tailwindcss.com', 'git-scm.com', 'code.visualstudio.com',
  'visualstudio.com', 'jetbrains.com', 'arduino.cc', 'raspberrypi.com', 'raspberrypi.org', 'stackoverflow.com',
  'stackexchange.com', 'geeksforgeeks.org', 'tutorialspoint.com', 'realpython.com', 'javatpoint.com', 'caniuse.com',
  // Cybersecurity
  'picoctf.org', 'overthewire.org', 'tryhackme.com', 'hackthebox.com', 'cyberstartamerica.org', 'cyberstart.com',
  'uscyberpatriot.org', 'nationalcyberleague.org', 'cyberskyline.com', 'ctftime.org', 'cryptohack.org', 'owasp.org',
  'portswigger.net', 'nist.gov', 'cisa.gov', 'sans.org', 'cybrary.it', 'wireshark.org', 'virustotal.com',
  'haveibeenpwned.com', 'cryptii.com', 'dcode.fr', 'gchq.github.io', 'immersivelabs.com', 'cyberinnovationcenter.org',
  // Students' own projects (checked by cwOS for games and proxies)
  'github.io', 'replit.app', 'replit.dev', 'repl.co', 'glitch.me', 'vercel.app', 'netlify.app', 'pages.dev',
  'web.app', 'firebaseapp.com', 'csb.app', 'stackblitz.io'
];
// Free hosts where anyone can publish a page. When they're allowed (CS Group, or a school
// list), cwOS scans them for games and proxies and blocks unapproved sites embedded in them.
export const PROJECT_HOSTS = ['github.io', 'replit.app', 'replit.dev', 'repl.co', 'glitch.me', 'vercel.app', 'netlify.app',
  'pages.dev', 'web.app', 'firebaseapp.com', 'csb.app', 'stackblitz.io', 'codepen.io', 'cdpn.io', 'jsfiddle.net', 'onrender.com',
  'herokuapp.com', 'workers.dev', 'surge.sh', 'neocities.org', 'weebly.com', 'wixsite.com', 'carrd.co', 'sites.google.com'];

// Optional packs of sites, each with its own switch (all on by default).
export const SITE_PACKS = {
  // News from across the spectrum, wire services, science news, and Indiana/Fort Wayne local news.
  packNews: [
    'nytimes.com', 'nyt.com', 'nyt.net', 'washingtonpost.com', 'wsj.com', 'apnews.com', 'reuters.com', 'npr.org', 'pbs.org',
    'bbc.com', 'bbc.co.uk', 'bbci.co.uk', 'theguardian.com', 'usatoday.com', 'abcnews.go.com', 'nbcnews.com', 'cbsnews.com', 'cnn.com',
    'foxnews.com', 'axios.com', 'thehill.com', 'politico.com', 'bloomberg.com', 'economist.com', 'theatlantic.com', 'time.com',
    'newsweek.com', 'latimes.com', 'chicagotribune.com', 'csmonitor.com', 'nationalreview.com', 'newsnationnow.com', 'theweek.com',
    'aljazeera.com', 'dw.com', 'france24.com', 'cbc.ca', 'allsides.com', 'ground.news', 'tweentribune.com', 'newsela.com',
    'smithsonianmag.com', 'nationalgeographic.com', 'scientificamerican.com', 'snexplores.org', 'sciencenews.org', 'popsci.com',
    'indystar.com', 'journalgazette.net', 'news-sentinel.com', 'wane.com', 'wpta21.com', 'wfft.com', 'wishtv.com', 'ibj.com',
    'weather.gov', 'weather.com'
  ],
  packCoding: [
    'codehs.com', 'codecademy.com', 'w3schools.com', 'developer.mozilla.org', 'python.org', 'trinket.io',
    'codesters.com', 'codecombat.com', 'ozaria.com', 'makecode.microsoft.com', 'makecode.com', 'microbit.org',
    'arduino.cc', 'wokwi.com', 'appinventor.mit.edu', 'snap.berkeley.edu', 'p5js.org', 'processing.org',
    'csfirst.withgoogle.com', 'stackoverflow.com', 'geeksforgeeks.org', 'khanacademy.org'
  ],
  packGameMaking: [
    // PICO-8 (and its free education edition), Godot, and other beginner engines and free art
    'lexaloffle.com', 'pico-8-edu.com', 'godotengine.org', 'gdevelop.io', 'construct.net', 'gamemaker.io',
    'defold.com', 'love2d.org', 'unity.com', 'unity3d.com', 'tic80.com', 'opengameart.org', 'kenney.nl',
    'piskelapp.com', 'lospec.com'
  ],
  packCreative: [
    'adobe.com', 'wevideo.com', 'soundtrap.com', 'flat.io', 'noteflight.com', 'musictheory.net', 'teoria.com',
    'musiclab.chromeexperiments.com', 'photopea.com', 'pixlr.com', 'blender.org', 'krita.org', 'gimp.org',
    'figma.com', 'bookcreator.com', 'screencastify.com', 'loom.com', 'genially.com', 'prezi.com',
    'piktochart.com', 'lucid.app', 'lucidchart.com', 'miro.com', 'tinkercad.com', 'onshape.com'
  ],
  packLanguages: [
    'duolingo.com', 'conjuguemos.com', 'quia.com', 'wordreference.com', 'spanishdict.com', 'senorwooly.com',
    'deepl.com', 'linguee.com'
  ],
  packResearch: [
    'gutenberg.org', 'poetryfoundation.org', 'poets.org', 'litcharts.com', 'sparknotes.com', 'easybib.com',
    'citationmachine.net', 'mybib.com', 'zotero.org', 'scribbr.com', 'worldbookonline.com', 'pebblego.com',
    'proquest.com', 'infobase.com', 'sciencedirect.com', 'history.com', 'smithsonianmag.com',
    'allsides.com', 'factcheck.org', 'snopes.com'
  ],
  packCollege: [
    'act.org', 'commonapp.org', 'studentaid.gov', 'ets.org', 'testnav.com', 'pearsonaccessnext.com',
    'cambiumast.com', 'ivytech.edu', 'purdue.edu', 'pfw.edu', 'iu.edu', 'bls.gov', 'careeronestop.org'
  ],
  packMathScience: [
    'mathway.com', 'symbolab.com', 'calculator.net', 'mathplayground.com', 'mathantics.com', 'coolmath.com',
    'mathcounts.org', 'artofproblemsolving.com', 'brilliant.org', 'betterexplained.com', 'paulsmathnotes.com',
    'tutorial.math.lamar.edu', 'mathbitsnotebook.com', 'regentsprep.org', 'nctm.org', 'stat.berkeley.edu',
    'chemguide.co.uk', 'chem.libretexts.org', 'webqc.org', 'pubchem.ncbi.nlm.nih.gov', 'rcsb.org', 'ncbi.nlm.nih.gov',
    'biologycorner.com', 'bozemanscience.com', 'amoebasisters.com', 'learn.genetics.utah.edu', 'zooniverse.org',
    'earthobservatory.nasa.gov', 'climate.gov', 'windy.com', 'stellarium-web.org', 'heavens-above.com',
    'falstad.com', 'ophysics.com', 'hyperphysics.phy-astr.gsu.edu', 'concord.org', 'pivotinteractives.com', 'gizmos.explorelearning.com'
  ],
  packSocialStudies: [
    'docsteach.org', 'facinghistory.org', 'zinnedproject.org', 'sheg.stanford.edu', 'inquirygroup.org',
    'teachinghistory.org', 'digitalhistory.uh.edu', 'americanyawp.com', 'ushistory.org', 'worldhistory.org',
    'khanacademy.org', 'crashcourse.com', 'mapchart.net', 'worldometers.info', 'geoguessr.com', 'seterra.com',
    'ballotpedia.org', 'govtrack.us', 'votesmart.org', 'fred.stlouisfed.org', 'econedlink.org', 'ngpf.org',
    'investor.gov', 'consumer.gov', 'bankrate.com', 'tradingeconomics.com', 'data.worldbank.org', 'imf.org'
  ],
  packHealthPE: [
    'kidshealth.org', 'teenshealth.org', 'myplate.gov', 'nutrition.gov', 'health.gov', 'medlineplus.gov',
    'mayoclinic.org', 'clevelandclinic.org', 'healthychildren.org', 'heart.org', 'redcross.org', 'shapeamerica.org',
    'openphysed.org', 'gonoodle.com', 'darebear.com', 'nida.nih.gov', 'samhsa.gov', '988lifeline.org'
  ],
  packRobotics: [
    'firstinspires.org', 'wpilib.org', 'chiefdelphi.com', 'thebluealliance.com', 'statbotics.io',
    'vexrobotics.com', 'vexcode.cloud', 'robotevents.com', 'frc-events.firstinspires.org'
  ]
};

// Files these approved tools serve from hosts that aren't approved for browsing.
// Only these exact download paths open: the rest of those hosts stays blocked.
// DOWNLOAD_FILTERS are the same paths as Chrome rule filters (cheaper than regex rules).
export const DOWNLOAD_FILTERS = [
  '|https://github.com/godotengine/*/releases/download/',
  '|https://objects.githubusercontent.com/',
  '|https://release-assets.githubusercontent.com/',
  '|https://downloads.tuxfamily.org/godotengine/',
  '|https://godot-releases.*.your-objectstorage.com/'
];
export const DOWNLOAD_PATHS = [
  // Godot editor, export templates and demo projects (GitHub release files)
  '^https://github\\.com/godotengine/[a-z0-9._-]+/releases/download/',
  '^https://(objects|release-assets)\\.githubusercontent\\.com/',
  '^https://downloads\\.tuxfamily\\.org/godotengine/',
  // downloads.godotengine.org hands files out from Godot's own storage bucket
  '^https://godot-releases\\.[a-z0-9-]+\\.your-objectstorage\\.com/'
];

// Blocked for everyone unless the school changes it (useDefaultRestricted: false).
export const DEFAULT_RESTRICTED = [
  'gemini.google.com', 'gemini.google', 'aistudio.google.com', 'notebooklm.google.com', 'notebooklm.google', 'labs.google',
  'labs.google.com', 'bard.google.com', 'jules.google', 'jules.google.com', 'stitch.withgoogle.com', 'copilot.cloud.microsoft',
  'chatgpt.com', 'chat.openai.com', 'claude.ai', 'perplexity.ai', 'character.ai',
  'poe.com', 'copilot.microsoft.com', 'deepseek.com', 'grok.com', 'meta.ai'
];

// Category lists that switches can block.
export const SOCIAL_DOMAINS = [
  'tiktok.com', 'instagram.com', 'snapchat.com', 'facebook.com', 'x.com', 'twitter.com', 'discord.com',
  'discord.gg', 'reddit.com', 'pinterest.com', 'threads.net', 'tumblr.com', 'bsky.app', 'bereal.com', 'whatsapp.com', 'messenger.com'
];
export const GAME_DOMAINS = [
  'coolmathgames.com', 'poki.com', 'crazygames.com', 'roblox.com', 'miniclip.com', 'friv.com', 'y8.com',
  'kongregate.com', 'itch.io', 'now.gg', 'addictinggames.com', 'armorgames.com', 'agame.com', 'kizi.com',
  'silvergames.com', 'gameflare.com', '1v1.lol', 'krunker.io', 'slither.io', 'agar.io', 'shellshock.io',
  'chess.com', 'lichess.org', 'epicgames.com', 'steampowered.com', 'xbox.com', 'playstation.com', 'nintendo.com'
];
// Video streaming. Open unless "Block video streaming" is on.
export const STREAMING_DOMAINS = [
  'netflix.com', 'twitch.tv', 'hulu.com', 'disneyplus.com', 'max.com', 'hbomax.com', 'primevideo.com', 'peacocktv.com',
  'paramountplus.com', 'crunchyroll.com', 'kick.com', 'pluto.tv', 'tubitv.com', 'vimeo.com', 'dailymotion.com',
  'tv.apple.com', 'sling.com', 'philo.com', 'fubo.tv', 'plex.tv', 'therokuchannel.roku.com', 'funimation.com',
  'curiositystream.com', 'nebula.tv', 'rumble.com', 'bilibili.com', 'mubi.com', 'kanopy.com', 'hoopladigital.com', 'pbs.org'
];
// Music streaming. Open unless "Block music streaming" is on.
export const MUSIC_DOMAINS = [
  'spotify.com', 'music.apple.com', 'music.amazon.com', 'pandora.com', 'soundcloud.com', 'deezer.com', 'tidal.com',
  'iheart.com', 'audiomack.com', 'bandcamp.com', 'last.fm', 'accuradio.com', 'radio.garden', 'tunein.com',
  'siriusxm.com', 'napster.com', 'qobuz.com', 'music.youtube.com', 'lofi.cafe', 'musicforprogramming.net'
];
export const MESSAGING_DOMAINS = [
  'web.telegram.org', 'telegram.org', 't.me', 'kik.com', 'wechat.com', 'line.me', 'groupme.com', 'omegle.com',
  'ome.tv', 'chatroulette.com', 'emeraldchat.com', 'chathub.cam', 'monkey.app'
];
export const VPN_DOMAINS = [
  'nordvpn.com', 'expressvpn.com', 'protonvpn.com', 'proton.me', 'windscribe.com', 'hotspotshield.com', 'psiphon.ca',
  'ultrasurf.us', 'tunnelbear.com', 'hola.org', 'surfshark.com', 'privateinternetaccess.com', 'cyberghostvpn.com',
  'urban-vpn.com', 'betternet.co', 'hide.me', 'vpnbook.com', 'zenmate.com', 'browsec.com', 'touchvpn.net', '1.1.1.1', 'warp.plus'
];
// Shopping. Open unless "Block shopping" is on.
export const SHOPPING_DOMAINS = [
  'amazon.com', 'a.co', 'amzn.to', 'ebay.com', 'temu.com', 'shein.com', 'walmart.com', 'target.com', 'aliexpress.com',
  'alibaba.com', 'etsy.com', 'wish.com', 'bestbuy.com', 'stockx.com', 'goat.com', 'nike.com', 'adidas.com', 'costco.com',
  'samsclub.com', 'homedepot.com', 'lowes.com', 'wayfair.com', 'ikea.com', 'kohls.com', 'macys.com', 'jcpenney.com',
  'nordstrom.com', 'newegg.com', 'microcenter.com', 'staples.com', 'officedepot.com', 'barnesandnoble.com', 'gamestop.com',
  'dickssportinggoods.com', 'zappos.com', 'ulta.com', 'sephora.com', 'oldnavy.com', 'gap.com', 'hm.com', 'zara.com',
  'uniqlo.com', 'depop.com', 'poshmark.com', 'mercari.com', 'chewy.com', 'petco.com', 'instacart.com', 'michaels.com',
  'hobbylobby.com', 'joann.com', 'crutchfield.com', 'bhphotovideo.com', 'abebooks.com', 'thriftbooks.com'
];
export const OTHER_SEARCH_DOMAINS = [
  'bing.com', 'duckduckgo.com', 'search.yahoo.com', 'search.brave.com', 'ecosia.org', 'startpage.com', 'yandex.com',
  'yandex.ru', 'baidu.com', 'you.com', 'kagi.com', 'qwant.com', 'mojeek.com', 'swisscows.com', 'searx.be', 'presearch.com'
];
export const LYRICS_DOMAINS = [
  'genius.com', 'azlyrics.com', 'lyrics.com', 'songlyrics.com', 'musixmatch.com', 'lyricsfreak.com',
  'lyricstranslate.com', 'letras.com', 'lyrics.az', 'songmeanings.com'
];
export const YOUTUBE_DOMAINS = ['youtube.com', 'youtu.be', 'youtube-nocookie.com', 'youtubei.googleapis.com', 'youtube.googleapis.com', 'm.youtube.com', 'youtubekids.com'];
// Learning tools that play YouTube videos inside their own pages (Khan Academy lessons,
// Edpuzzle and Nearpod videos, Classroom posts). With YouTube blocked, their videos still play
// unless youtubeInLearningApps is off. Docs, Slides and Sites aren't here: anyone can make one.
export const YT_LEARNING_HOSTS = ['classroom.google.com', 'khanacademy.org', 'edpuzzle.com', 'nearpod.com', 'playposit.com', 'peardeck.com', 'quizizz.com', 'wayground.com', 'kahoot.it', 'kahoot.com', 'brainpop.com', 'ck12.org', 'newsela.com', 'commonlit.org', 'deltamath.com', 'ixl.com', 'flocabulary.com', 'pbslearningmedia.org', 'canvas.instructure.com', 'instructure.com', 'schoology.com', 'flip.com'];
// Other front ends for YouTube (Invidious, Piped and similar) and sites that play YouTube
// videos outside YouTube. They get around YouTube blocks and Restricted Mode.
export const YT_FRONTENDS = ['yewtu.be', 'invidious.io', 'inv.nadeko.net', 'inv.tux.pizza', 'invidious.nerdvpn.de', 'invidious.privacyredirect.com', 'invidious.jing.rocks', 'invidious.f5.si', 'iv.melmac.space', 'iv.ggtyler.dev', 'iv.datura.network', 'vid.puffyan.us', 'yt.artemislena.eu', 'piped.video', 'piped.kavin.rocks', 'piped.yt', 'pipedapi.kavin.rocks', 'piped.private.coffee', 'poketube.fun', 'tube.cadence.moe', 'viewtube.io', 'hyperpipe.surge.sh', 'yout-ube.com', 'youtubeunblocked.live', 'ytunblocker.com', 'unblockvideos.com', 'nsfwyoutube.com', 'listenonrepeat.com', 'watchframebyframe.com', 'youtube.cobalt.tools', 'ytembed.com', 'embedyoutube.org', 'yewtu.cafe'];
// Hosts named like an Invidious or Piped server (invidious.example.org, piped.example.net).
export const YT_FRONTEND_RE = '^https?://([a-z0-9-]+\\.)*(invidious[a-z0-9-]*|piped|pipedapi|piped-[a-z0-9-]+)\\.[a-z0-9.-]+(:\\d+)?(/|$)';

// File types blocked from downloading unless the school unblocks them.
export const DEFAULT_BLOCKED_TYPES = ['html', 'htm', 'xhtml', 'shtml', 'mhtml', 'mht', 'svg', 'hta', 'xht'];

// Starter list of well-known web proxy / unblocker sites. Proxies hosted
// elsewhere are caught by guard.js, which looks for proxy code on the page.
export const PROXY_DOMAINS = [
  'croxyproxy.com', 'croxyproxy.rocks', 'croxyproxy.net', 'croxy.network', 'croxy.org',
  'proxysite.com', 'proxyium.com', 'blockaway.net', 'kproxy.com', 'hidester.com',
  '4everproxy.com', 'proxyorb.com', 'hide.me', 'genmirror.com', 'proxyscrape.com',
  'unblockvideos.com', 'whoer.net', 'zalmos.com', 'proxfree.com', 'megaproxy.com'
];

// Files that web proxies and unblockers (Ultraviolet, Scramjet, Rammerhead, bare-mux,
// Epoxy/libcurl transports, Wisp) load. Blocked as network requests on every site,
// so a proxy hosted somewhere new still can't start. Kept specific to avoid false hits.
export const PROXY_SIGNATURES = [
  '/uv.bundle.js', '/uv.handler.js', '/uv.sw.js', '/uv.config.js', '/uv.client.js',
  '/scramjet.all.js', '/scramjet.bundle.js', '/scramjet.worker.js', '/scramjet.sync.js', '/scramjet.wasm',
  '/scramjet.shared.js', '/scramjet.controller.js', '/scramjet.codecs.js',
  '/baremux/index.js', '/baremux/worker.js', '/bare-mux/', '/epoxy/index.mjs', '/epoxy/index.js',
  '/libcurl/index.mjs', '/libcurl/index.js', '/rammerhead.js', '/hammerhead.js'
];

// Hosts where anyone can publish a page. Pages here are checked for unblocked-games
// and proxy signs, and sites from elsewhere can't be embedded in them unless approved.
export const USER_PAGE_HOSTS = ['sites.google.com', 'googleusercontent.com', 'script.google.com', 'docs.google.com'];
// (PROJECT_HOSTS, defined above, are added to these when they're allowed.)

// Words that mark a student-made games or proxy page. Matched against page titles and headings.
export const GAME_PAGE_RE = /\b(unblocked\s*games?|games?\s*unblocked|unblocked\s*(hub|site|apps?)|unblocker|bypass\s+(the\s+)?(school\s+)?(filter|blocker|goguardian|lightspeed|securly)|school\s*(hacks?|bypass)|(ugs|ubg|ubg\d+)\b|(games?\s*)?(66|76|77|911|99)\s*(ez|games?)\b|cl(a|@)ssroom\s*6x)/i;

// Switches and their defaults (Admin policy overrides these).
export const SWITCHES = {
  // Access
  autoBlock:           { def: true },
  defaultSites:        { def: true },
  packCoding:          { def: true },
  packGameMaking:      { def: true },
  packCreative:        { def: true },
  packLanguages:       { def: true },
  packResearch:        { def: true },
  packCollege:         { def: true },
  packRobotics:        { def: true },
  packNews:            { def: true },
  packMathScience:     { def: true },
  packSocialStudies:   { def: true },
  packHealthPE:        { def: true },
  csGroup:             { def: false },
  adaptiveProtection:  { def: true },
  blockLookalikes:     { def: true },
  blockBypassSearches: { def: true },
  takeover:            { def: true },
  lockdown:            { def: true },
  kioskFullscreen:     { def: true },
  lockBrowserPages:    { def: true },
  blockProxies:        { def: true },
  blockCloaking:       { def: true },
  blockHiddenEmbeds:   { def: true },
  closeGoogleLoopholes: { def: true },
  hideSearchRecommendations: { def: true },
  scanStudentPages:    { def: true },
  blockDownloads:      { def: true },
  blockAllDownloads:   { def: false },
  // Content categories
  blockAiChat:         { def: true },
  blockSocial:         { def: true },
  blockMessaging:      { def: true },
  blockGames:          { def: true },
  blockMusic:          { def: false },
  blockStreaming:      { def: false },
  blockShopping:       { def: false },
  blockVpn:            { def: true },
  blockGoogleSites:    { def: false },
  blockTranslateProxy: { def: true },
  // Other search engines
  blockOtherSearch:    { def: true },
  strictOtherSearch:   { def: true },
  // YouTube
  blockYouTube:        { def: false },
  youtubeHideComments: { def: true },
  youtubeHideShorts:   { def: true },
  youtubeFocus:        { def: false },
  // Music
  musicNoExplicit:     { def: true },
  musicHideLyrics:     { def: false },
  // Search and video
  hideAiOverviews:     { def: true },
  blockAiMode:         { def: true },
  filterSearchResults: { def: true },
  safeSearch:          { def: true },
  youtubeRestricted:   { def: true },
  youtubeEmbedRedirect: { def: true },
  rosResults:          { def: true },
  youtubeInLearningApps: { def: true },
  blockYouTubeFrontends: { def: true },
  // Student features
  allowRequests:       { def: true },
  studentShortcuts:    { def: true },
  showHistory:         { def: true },
  blockRightClick:     { def: false },
  blockChromeShortcuts: { def: true },
  quickSettings:       { def: true },
  allowScreenshots:    { def: true },
  autoUpdateRestart:   { def: true },
  // System
  bootAnimation:       { def: true }
};

// PBKDF2-SHA256 of the default admin code. Schools set their own with the
// "adminCode" policy. The code itself is never shipped in plain text.
export const ADMIN = {
  salt: 'rOS-admin-v1:TheFarawayDev',
  iterations: 150000,
  defaultHash: '52e833230d799c948c6b716a75ece1b955d648ebb6e0d918a7f4cfe22ada5986'
};

/**
 * Google's AI search views, by their udm number (checked December 2026):
 * 50 AI Mode, 51 step-by-step homework answers, 56 and 57 other AI Mode views,
 * 58 Web Guide (links grouped by Gemini). udm=14 is the plain Web view with no AI Overview.
 */
export const AI_VIEWS = ['50', '51', '56', '57', '58'];
export const AI_VIEW_URL_RE = '^https://(www\\.)?google\\.[a-z.]+/search\\?([^#]*&)?udm=5[01678]([&#].*)?$';
export const RULE_IDS = { BLOCK_ALL: 1, ALLOW: 2, ALWAYS_BLOCK: 3, PROXIES: 4, YT_RESTRICT: 5, TRANSLATE: 6, STRICT_BING: 7, STRICT_DDG: 8, STRICT_YAHOO: 9, DOWNLOADS: 10, PROXY_CODE: 20, EMBEDS: 50, PROXY_URL: 60, PROXY_PATH: 65, LOOPHOLES: 70, AI_MODE: 79, GOOGLE_WEB: 80, GOOGLE_SAFE: 81, GOOGLE_DONE: 82, YT_EMBED_TOP: 90, YT_EMBED_FRAME: 91, YT_FRONTENDS: 92, YT_STREAM: 93, YT_EMBED_LIST: 94 };

// Google pages that work as ways around cwOS. google.com has to stay open for Search,
// Docs and sign-in, so these are closed one by one (switch: closeGoogleLoopholes).
export const GOOGLE_LOOPHOLES = [
  // Google Lens: image search and "ask about this" answers, homework help
  ['Google Lens', '^https?://lens\\.google(\\.com)?/.*'],
  ['Google Lens', '^https://(www\\.)?google\\.[a-z.]+/search\\?[^#]*(lns_mode=|lns_surface=|vsrid=|udm=2[46](?:[&#]|$))[^#]*'],
  // Google's AMP viewer shows other sites' pages from google.com
  ['Google AMP viewer', '^https://(www\\.)?google\\.[a-z.]+/amp/s/.*'],
  // Games: Snake, Minesweeper, Solitaire, Pac-Man and the playable Doodles
  ['Google games', '^https://(www\\.)?google\\.[a-z.]+/(fbx|logos/)[^#]*'],
  ['Google games', '^https://artsandculture\\.google\\.com/(games?|experiment)/.*'],
  ['Google Play games and movies', '^https://play\\.google\\.com/(store/(games|movies|tv)|games)([/?#].*)?$']
];
// 10-19: approved download paths. 20-49: proxy code signatures. 50: hidden embeds.

/** "https://www.Example.com/path" -> "example.com"; returns "" if unusable. */
export function normalizeDomain(input) {
  if (typeof input !== 'string') return '';
  let d = input.trim().toLowerCase();
  if (!d) return '';
  d = d.replace(/^[a-z][a-z0-9+.-]*:\/\//, '');
  d = d.split(/[/?#]/)[0];
  d = d.replace(/^.*@/, '');
  d = d.replace(/:\d+$/, '');
  d = d.replace(/^\*\./, '').replace(/^www\./, '');
  d = d.replace(/\.$/, '');
  if (!/^[a-z0-9.-]+$/.test(d) || !d.includes('.')) return '';
  return d;
}

export function hostOf(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
    return u.hostname.toLowerCase().replace(/\.$/, '');
  } catch {
    return '';
  }
}

export function domainMatches(host, domain) {
  return host === domain || host.endsWith('.' + domain);
}

function lowerKeys(obj) {
  const out = {};
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) out[k.trim().toLowerCase()] = v;
  }
  return out;
}

function addDomains(set, list) {
  if (!Array.isArray(list)) return;
  for (const item of list) {
    const d = normalizeDomain(item);
    if (d) set.add(d);
  }
}

const cap = (w) => w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : '';

/** "marshall.eastwood24@school.org" -> "Marshall Eastwood"; "m.eastwood" -> "M. Eastwood". */
// Common first names, to split joined-up school emails like marshalleastwood@ into a first and last name.
const FIRST_NAMES = new Set('aaron abby abigail adam addison adrian aidan aiden alan albert alex alexa alexander alexandra alexis alice alicia alison allison alyssa amanda amber amelia amy ana andre andrea andrew andy angel angela angelina anna annabelle anne annie anthony antonio april ariana ariel arthur ashley aubrey audrey austin ava avery bailey barbara beau bella ben benjamin bentley beth betty bianca blake bobby bradley brady brandon brayden brenda brendan brett brian brianna brittany brody brooke brooklyn bryan bryce brynn caleb calvin camden cameron camila carl carlos carmen carol caroline carson carter casey cassidy catherine cecilia cesar chad charles charlie charlotte chase chelsea cheryl chloe chris christian christina christine christopher claire clara clayton cody colby cole colin colton connor cooper corey courtney craig cristian crystal cynthia daisy dakota dale dallas damian dan dana daniel daniela danielle danny darius david dawson dean deborah declan delaney denise dennis derek destiny devin diana diego dominic donald donna dorothy drew dylan easton eddie edgar edward elena eli elias elijah elise eliza elizabeth ella ellie emerson emery emily emma eric erica erik erin ethan eva evan evelyn everett faith felix fernando finn fiona frances francisco frank gabriel gabriella gage garrett gary gavin genesis george gerald gianna gina grace gracie grant greg gregory griffin hailey haley hannah harper harrison harry hayden hazel heather heidi helen henry holly hope hudson hunter ian isaac isabel isabella isaiah ivan ivy jack jackson jacob jada jade jaden jake james jamie jared jasmine jason jasper javier jaxon jay jayden jeffrey jenna jennifer jeremiah jeremy jesse jessica jesus jill jillian joan joanna jocelyn joe joel john johnny jonah jonathan jordan jorge jose joseph joshua josiah joy juan judith julia julian juliana julie justin kai kaitlyn kara karen kate katelyn katherine kathleen kathryn katie kayla kaylee keith kelly kelsey kendall kennedy kenneth kevin khloe kimberly kinsley kyle kylie lana landon larry laura lauren layla leah lee leo leon leonardo liam lillian lily lincoln linda lindsey logan lola london lorenzo louis lucas lucia lucy luis luke luna lydia mackenzie maddox madeline madelyn madison maggie makayla malachi marco margaret maria mariah marie marissa mark marshall martin mary mason mateo matthew maverick max maxwell maya megan melanie melissa mia micah michael michelle miguel mila miles miranda molly morgan nancy naomi natalie nathan nathaniel nevaeh nicholas nicole noah nolan nora oliver olivia omar oscar owen paige pamela parker patricia patrick paul payton penelope peter peyton phillip piper preston quinn rachel raymond reagan rebecca reese richard riley robert roman ronald rose ruby russell ryan ryder rylee sadie samantha samuel sara sarah savannah sawyer scarlett scott sean sebastian serenity seth shane shannon sharon shawn sierra silas skylar sofia sophia sophie spencer stella stephanie stephen steven summer susan sydney taylor teresa theodore thomas timothy travis trevor trinity tristan tucker tyler valentina valeria vanessa victor victoria vincent violet wade walter wesley william willow wyatt xavier yasmin zachary zane zoe zoey'.split(' '));
function splitJoined(word) {
  const w = word.toLowerCase();
  if (w.length < 7) return [word];
  for (let i = Math.min(w.length - 3, 11); i >= 3; i--) {
    if (FIRST_NAMES.has(w.slice(0, i))) return [w.slice(0, i), w.slice(i)];
  }
  return [word];
}

export function fullNameFromEmail(email) {
  const local = String(email || '').split('@')[0].replace(/\d+/g, ' ');
  let parts = local.split(/[._\-+\s]+/).filter((p) => /^[a-z]+$/i.test(p));
  // "marshalleastwood" -> "marshall" + "eastwood"
  if (parts.length === 1) parts = splitJoined(parts[0]);
  if (!parts.length) return '';
  return parts.map((p) => (p.length === 1 ? p.toUpperCase() + '.' : cap(p))).join(' ');
}

/** Best guess at a first name from an email like "marshall.eastwood@school.org". */
export function nameFromEmail(email) {
  const full = fullNameFromEmail(email);
  const parts = full.split(' ');
  const first = parts[0] || '';
  // "Jsmith" or "Meastwood" (initial + last name) aren't first names: greet without one.
  if (parts.length === 1 && !FIRST_NAMES.has(first.toLowerCase())) return '';
  return first.length >= 2 && !first.endsWith('.') ? first : '';
}

/** Tidy a display name: collapse spaces, fix ALL CAPS / all lower case. */
/**
 * The signed-in Google account's name and photo, from Google's own account list
 * (accounts.google.com/ListAccounts, the list Chrome's account menu uses).
 * Only an entry whose email is the Chromebook's signed-in email is used.
 */
export function parseListAccounts(text, email) {
  try {
    const data = JSON.parse(String(text || '').replace(/^\)\]\}'\s*/, ''));
    const want = String(email || '').toLowerCase();
    const rows = Array.isArray(data) && Array.isArray(data[1]) ? data[1] : [];
    for (const r of rows) {
      if (!Array.isArray(r) || String(r[3] || '').toLowerCase() !== want || !want) continue;
      return cleanAccount(r[2], r[4]);
    }
  } catch {}
  return null;
}
/** The account button on Google pages: aria-label "Google Account: Name\n(email)". */
export function parseAccountLabel(label, photo, email) {
  const m = String(label || '').match(/:\s*([^()\n]+?)\s*\(?\s*([^\s()]+@[^\s()]+)\s*\)?\s*$/);
  if (!m || m[2].toLowerCase() !== String(email || '').toLowerCase()) return null;
  return cleanAccount(m[1], photo);
}
function cleanAccount(name, photo) {
  const n = String(name || '').replace(/[^\p{L}\p{M}\s'.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!n || n.includes('@')) return null;
  let pic = '';
  if (typeof photo === 'string' && /^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//i.test(photo)) {
    pic = circlePhoto(photo);
  }
  return { name: n, givenName: n.split(' ')[0], picture: pic };
}

export function tidyName(name) {
  const n = String(name || '').replace(/[_.]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!n) return '';
  return n === n.toUpperCase() || n === n.toLowerCase() ? n.split(' ').map(cap).join(' ') : n;
}

function extOf(name) {
  const m = String(name || '').toLowerCase().match(/\.([a-z0-9]{1,8})$/);
  return m ? m[1] : '';
}
const cleanType = (t) => String(t || '').toLowerCase().replace(/^\*?\./, '').trim();

/** Download types to block: defaults + school list - school unblocks, then admin changes on this device. */
export function resolveFileTypes(cfg = {}, local = {}) {
  const set = new Set(Array.isArray(cfg.blockedFileTypes) ? cfg.blockedFileTypes.map(cleanType) : DEFAULT_BLOCKED_TYPES);
  (Array.isArray(cfg.extraBlockedFileTypes) ? cfg.extraBlockedFileTypes : []).forEach((t) => set.add(cleanType(t)));
  (Array.isArray(cfg.allowedFileTypes) ? cfg.allowedFileTypes : []).forEach((t) => set.delete(cleanType(t)));
  (Array.isArray(local.add) ? local.add : []).forEach((t) => set.add(cleanType(t)));
  (Array.isArray(local.remove) ? local.remove : []).forEach((t) => set.delete(cleanType(t)));
  set.delete('');
  return [...set].filter((t) => /^[a-z0-9]{1,8}$/.test(t)).sort();
}

/** What the school (Admin policy, or cwOS defaults) sets for each switch, before any change made on a device. */
export function schoolSwitches(cfg = {}) {
  cfg = cfg || {};
  const sw = {};
  for (const [key, { def }] of Object.entries(SWITCHES)) {
    sw[key] = typeof cfg[key] === 'boolean' ? cfg[key] : def;
  }
  if (cfg.mode === 'enforce') sw.autoBlock = true;
  if (cfg.mode === 'audit') sw.autoBlock = false;
  // Older policy names.
  if (cfg.useDefaultSites === false && typeof cfg.defaultSites !== 'boolean') sw.defaultSites = false;
  if (cfg.useDefaultRestricted === false && typeof cfg.blockAiChat !== 'boolean') sw.blockAiChat = false;
  // Before 2.10, "hideAiOverviews: false" also let AI Mode through.
  if (cfg.hideAiOverviews === false && typeof cfg.blockAiMode !== 'boolean') sw.blockAiMode = false;
  return sw;
}

/**
 * Why a new admin code would be too easy to guess, or '' if it's fine.
 * 6 to 12 digits; not the published default, one repeated digit, a run like 123456,
 * a repeated pair like 121212, or a year-like 2024xx.
 */
// isDefault: the caller checked the code against the built-in code's hash (the code itself
// isn't written anywhere in the source).
export function weakAdminCode(code, isDefault = false) {
  code = String(code || '');
  if (!/^\d+$/.test(code)) return 'Use numbers only.';
  if (code.length < 6 || code.length > 12) return 'Use 6 to 12 digits.';
  if (isDefault) return 'That’s the built-in code. Pick your own.';
  if (/^(\d)\1+$/.test(code)) return 'Don’t repeat one digit.';
  const d = [...code].map(Number);
  const step = d[1] - d[0];
  if ((step === 1 || step === -1) && d.every((x, i) => i === 0 || x - d[i - 1] === step)) return 'Don’t use a run like 123456.';
  if (/^(\d{2})\1+$/.test(code) || /^(\d{3})\1+$/.test(code)) return 'Don’t repeat a short pattern.';
  if (/^(19|20)\d{2}/.test(code) && code.length === 6 && /^(19|20)\d{2}(0[1-9]|1[0-2])$/.test(code)) return 'Don’t use a date.';
  return '';
}

/** Google profile photos, cropped to a circle by Google (=sNN-cc) at a sharp size. */
export function circlePhoto(url, size = 192) {
  if (typeof url !== 'string' || !/^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//i.test(url)) return url || '';
  // Old-style /s96-c/photo.jpg paths, and the newer =s96-c suffix.
  if (/\/s\d+(-[a-z0-9]+)*\/[^/]+$/i.test(url) && !/=/.test(url)) return url.replace(/\/s\d+(-[a-z0-9]+)*\/([^/]+)$/i, `/s${size}-cc/$2`);
  return url.replace(/=[a-z0-9-]+$/i, '') + `=s${size}-cc`;
}

/**
 * Work out what one student may open.
 * cfg     = managed policy from Google Admin (may be {})
 * email   = signed-in student's email (may be "")
 * remote  = optional { groups, sites, blocked, pinned, name } from the Sheet backend
 * runtime = { overrides: {switchKey: bool}, pausedUntil: ms, now: ms } (admin actions on this device)
 */
export function resolve(cfg = {}, email = '', remote = null, runtime = {}) {
  cfg = cfg || {};
  runtime = runtime || {};
  email = (email || '').trim().toLowerCase();
  const atDomain = email.includes('@') ? '@' + email.split('@')[1] : '';

  // Switches: defaults < Admin policy < admin changes made on this device.
  const sw = schoolSwitches(cfg);
  const overrides = runtime.overrides && typeof runtime.overrides === 'object' ? runtime.overrides : {};
  for (const key of Object.keys(SWITCHES)) {
    if (typeof overrides[key] === 'boolean') sw[key] = overrides[key];
  }


  const allowed = new Set();
  const blocked = new Set();
  const groupNames = new Set();

  addDomains(allowed, CORE_ALLOW);
  addDomains(allowed, VENDOR_DOMAINS);
  if (sw.defaultSites) addDomains(allowed, DEFAULT_SITES);
  for (const [pack, list] of Object.entries(SITE_PACKS)) if (sw[pack]) addDomains(allowed, list);
  addDomains(allowed, cfg.alwaysAllow);
  if (sw.blockAiChat) addDomains(blocked, DEFAULT_RESTRICTED);
  // Category blocks give way to anything the school explicitly allows.
  const category = new Set();
  if (sw.blockSocial) addDomains(category, SOCIAL_DOMAINS);
  if (sw.blockGames) addDomains(category, GAME_DOMAINS);
  if (sw.blockStreaming) addDomains(category, STREAMING_DOMAINS);
  if (sw.blockMusic) addDomains(category, MUSIC_DOMAINS);
  if (sw.blockMessaging) addDomains(category, MESSAGING_DOMAINS);
  if (sw.blockShopping) addDomains(category, SHOPPING_DOMAINS);
  if (sw.blockVpn) addDomains(category, VPN_DOMAINS);
  if (sw.blockOtherSearch) addDomains(category, OTHER_SEARCH_DOMAINS);
  if (sw.musicHideLyrics) addDomains(category, LYRICS_DOMAINS);
  if (sw.blockYouTube) addDomains(category, ['youtube.com', 'youtu.be', 'youtube-nocookie.com', 'youtube.googleapis.com', 'youtubekids.com']);
  if (sw.blockYouTubeFrontends !== false) addDomains(blocked, YT_FRONTENDS);
  // Google Sites is under google.com, which is always allowed, so it goes straight to the block list.
  if (sw.blockGoogleSites) addDomains(blocked, ['sites.google.com']);
  addDomains(blocked, cfg.alwaysBlock);

  const assignments = lowerKeys(cfg.assignments);
  const groups = lowerKeys(cfg.groups);
  const groupDisplay = {};
  for (const name of Object.keys(cfg.groups || {})) groupDisplay[name.trim().toLowerCase()] = name.trim();

  for (const key of ['*', atDomain, email]) {
    if (!key || !Array.isArray(assignments[key])) continue;
    for (const g of assignments[key]) {
      const gk = String(g).trim().toLowerCase();
      if (!gk) continue;
      groupNames.add(groupDisplay[gk] || String(g).trim());
      addDomains(allowed, groups[gk]);
    }
  }

  const students = lowerKeys(cfg.students);
  if (email) addDomains(allowed, students[email]);

  if (remote && typeof remote === 'object') {
    if (Array.isArray(remote.groups)) remote.groups.forEach((g) => g && groupNames.add(String(g)));
    addDomains(allowed, remote.sites);
    addDomains(blocked, remote.blocked);
  }

  // Built-in CS Group
  const inCs = sw.csGroup || [...groupNames].some((g) => CS_GROUP_RE.test(g));
  if (inCs) {
    addDomains(allowed, CS_GROUP_SITES);
    if (![...groupNames].some((g) => CS_GROUP_RE.test(g))) groupNames.add('CS Group');
  }

  for (const c of category) if (!allowed.has(c)) blocked.add(c);

  // Music, video, YouTube and shopping open by default: each is only closed by its own
  // Block switch (or by the school's block list, or another filter on the device).
  for (const [off, list] of [[sw.blockMusic, MUSIC_DOMAINS], [sw.blockStreaming, STREAMING_DOMAINS],
    [sw.blockYouTube, YOUTUBE_DOMAINS], [sw.blockShopping, SHOPPING_DOMAINS]]) {
    if (off) continue;
    for (const d of list) {
      const n = normalizeDomain(d) || d;
      if (![...blocked].some((b) => n === b || n.endsWith('.' + b))) allowed.add(n);
    }
  }
  // A block always wins over an allow.
  for (const b of blocked) allowed.delete(b);

  const pinned = [];
  const pinSource = []
    .concat(Array.isArray(cfg.pinned) ? cfg.pinned : [])
    .concat(remote && Array.isArray(remote.pinned) ? remote.pinned : []);
  for (const p of pinSource) {
    if (!p || typeof p.url !== 'string') continue;
    const host = hostOf(p.url);
    if (!host) continue;
    pinned.push({ label: String(p.label || host).slice(0, 40), url: p.url });
  }

  const now = typeof runtime.now === 'number' ? runtime.now : Date.now();

  // Adaptive protection: repeated attempts to get around cwOS tighten things for a while.
  const score = sw.adaptiveProtection ? adaptiveScore(runtime.attempts, now) : 0;
  const level = adaptiveLevel(score);
  if (level >= 1) { sw.scanStudentPages = true; sw.blockBypassSearches = true; sw.blockLookalikes = true; sw.blockHiddenEmbeds = true; }
  if (level >= 2) { sw.blockAllDownloads = true; sw.blockRightClick = true; sw.blockDownloads = true; }

  const pausedUntil = Number(runtime.pausedUntil) || 0;
  const paused = pausedUntil > now;

  // Name and photo: Google account (OAuth) > Sheet roster > the email address.
  const profile = runtime.profile && typeof runtime.profile === 'object' ? runtime.profile : {};
  const fullName = tidyName(profile.name) || tidyName(remote && remote.name) || fullNameFromEmail(email);
  // A name the student chose in Settings (for greetings only; the account name stays).
  const preferred = tidyName(runtime.preferredName);
  const firstName = preferred || tidyName(profile.givenName) || (fullName.split(' ')[0].length >= 2 && !fullName.split(' ')[0].endsWith('.') ? fullName.split(' ')[0] : '') || nameFromEmail(email);
  const photo = circlePhoto([profile.picture, remote && remote.photo].find((u) => typeof u === 'string' && /^https:\/\//.test(u)) || '');
  const name = firstName;

  return {
    mode: sw.autoBlock ? 'enforce' : 'audit',
    switches: sw,
    paused,
    pausedUntil: paused ? pausedUntil : 0,
    // School name: Google Admin policy first, then the name an admin set on this device.
    orgName: typeof cfg.orgName === 'string' && cfg.orgName.trim() ? cfg.orgName.trim().slice(0, 80)
      : typeof runtime.schoolName === 'string' && runtime.schoolName.trim() ? runtime.schoolName.trim().slice(0, 80) : 'Your school',
    orgNameSource: typeof cfg.orgName === 'string' && cfg.orgName.trim() ? 'policy' : typeof runtime.schoolName === 'string' && runtime.schoolName.trim() ? 'device' : '',
    email,
    name,
    fullName,
    photo,
    fileTypes: resolveFileTypes(cfg, runtime.fileTypes || {}),
    groups: [...groupNames],
    // Enabled site packs, for the Approved sites filter: { 'Coding': [...domains] }
    sitePacks: Object.assign(
      Object.fromEntries(Object.entries(SITE_PACKS).filter(([k]) => sw[k]).map(([k, list]) => [PACK_LABELS[k], list])),
      inCs ? { 'CS Group': CS_GROUP_SITES } : {}),
    csGroup: inCs,
    // Free hosts that are open to this student and so get scanned
    projectHosts: PROJECT_HOSTS.filter((h) => [...allowed].some((d) => d === h || h.endsWith('.' + d))),
    adaptive: { level, score: Math.floor(score * 10) / 10, label: ADAPTIVE_LABELS[level], scanAll: level >= 1, embedEverywhere: level >= 2 },
    allowed: [...allowed].sort(),
    blocked: [...blocked].sort(),
    pinned,
    hideAiOverviews: sw.hideAiOverviews,
    blockAiMode: sw.blockAiMode,
    hasBackend: typeof cfg.remoteConfigUrl === 'string' && /^https:\/\//.test(cfg.remoteConfigUrl),
    refreshMinutes: Math.max(1, Math.min(240, parseInt(cfg.refreshMinutes, 10) || 15)),
    trustedExtensions: Array.isArray(cfg.trustedExtensions) ? cfg.trustedExtensions.filter((x) => /^[a-p]{32}$/.test(x)) : []
  };
}

const downloadRes = DOWNLOAD_PATHS.map((r) => new RegExp(r, 'i'));
export const isApprovedDownload = (state, url) =>
  !!(state.switches && state.switches.packGameMaking) && downloadRes.some((r) => r.test(String(url || '')));

export function isAllowed(state, url) {
  const host = hostOf(url);
  if (!host) return true;
  if (state.blocked.some((d) => domainMatches(host, d))) return false;
  if (isApprovedDownload(state, url)) return true;
  return state.allowed.some((d) => domainMatches(host, d));
}

/* ---------- Adaptive protection ---------- */
// Points for each kind of attempt to get around cwOS. Normal blocks (a site that just
// isn't on the list) don't count: students hit those by accident all the time.
export const ATTEMPT_POINTS = { proxy: 3, cloak: 3, vpn: 2, games: 2, unenroll: 4, search: 1, system: 1, loophole: 1, shortcut: 1 };
export const ADAPTIVE_HALF_LIFE_H = 12;      // points fade by half every 12 hours
export const ADAPTIVE_LEVELS = [2.5, 7];     // Heightened, Strict
export const ADAPTIVE_LABELS = ['Normal', 'Heightened', 'Strict'];
export function adaptiveScore(attempts, now = Date.now()) {
  if (!Array.isArray(attempts)) return 0;
  let total = 0;
  for (const a of attempts) {
    const pts = ATTEMPT_POINTS[a && a.reason] || 0;
    const age = (now - Number(a.at || 0)) / 3600000;
    if (!pts || age < 0 || age > 24 * 7) continue;
    total += pts * Math.pow(0.5, age / ADAPTIVE_HALF_LIFE_H);
  }
  return total;
}
export const adaptiveLevel = (score) => (score >= ADAPTIVE_LEVELS[1] ? 2 : score >= ADAPTIVE_LEVELS[0] ? 1 : 0);
/** Hours until the score falls below the threshold of the current level. */
export function adaptiveHoursLeft(score) {
  const lvl = adaptiveLevel(score);
  if (!lvl) return 0;
  return Math.max(0, ADAPTIVE_HALF_LIFE_H * Math.log2(score / ADAPTIVE_LEVELS[lvl - 1]));
}

/* ---------- Lookalike and mistyped addresses ---------- */
const TWO_PART_TLDS = /\.(co|com|org|net|ac|gov|edu)\.[a-z]{2}$/;
function splitHost(host) {
  host = String(host || '').toLowerCase().replace(/^www\./, '').replace(/\.$/, '');
  const parts = host.split('.');
  const n = TWO_PART_TLDS.test(host) ? 3 : 2;
  const reg = parts.slice(-n).join('.');
  return { host, reg, base: parts.length >= n ? parts[parts.length - n] : parts[0], tld: parts.slice(-(n - 1)).join('.') };
}
function editDistance(a, b, max = 3) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}
const HOMOGLYPHS = [[/0/g, 'o'], [/1/g, 'l'], [/3/g, 'e'], [/4/g, 'a'], [/5/g, 's'], [/7/g, 't'], [/rn/g, 'm'], [/vv/g, 'w'], [/cl/g, 'd'], [/-/g, '']];
const skeleton = (s) => HOMOGLYPHS.reduce((t, [re, to]) => t.replace(re, to), s);
/**
 * Is this host a mistyped or fake copy of a site the student can open?
 * Returns null, or { real, lookalike } where lookalike = true means it looks deliberately fake
 * (swapped letters, look-alike characters, "brand-login" style names, punycode).
 */
export function findLookalike(host, allowed) {
  const h = splitHost(host);
  if (!h.base || (allowed || []).some((d) => h.host === d || h.host.endsWith('.' + d))) return null;
  let best = null;
  for (const d of allowed || []) {
    const a = splitHost(d);
    if (a.base.length < 5 || a.host.includes('googleusercontent') || PROJECT_HOSTS.includes(a.host)) continue;
    let score = 0, fake = false;
    if (h.base === a.base && h.tld !== a.tld) { score = 3; }                                      // desmos.co -> desmos.com
    else if (skeleton(h.base) === skeleton(a.base) && h.base !== a.base) { score = 1; fake = true; } // g00gle, khan-academy
    else if (h.host.startsWith('xn--') || h.base.startsWith('xn--')) { continue; }
    else {
      const dist = editDistance(h.base, a.base, 2);
      if (dist === 1 || (dist === 2 && a.base.length >= 9)) { score = 2 + dist; fake = dist === 1 && a.base.length >= 6; }
      else if (a.base.length >= 6 && new RegExp('(^|-)' + a.base + '(-|$)').test(h.base) && h.base !== a.base) { score = 2; fake = true; } // khanacademy-login
      else continue;
    }
    if (!best || score < best.score) best = { real: a.reg === a.host ? a.host : a.host, lookalike: fake, score };
  }
  if (!best && /(^|\.)xn--/.test(h.host)) return { real: '', lookalike: true };
  return best && { real: best.real, lookalike: best.lookalike };
}

/* ---------- Searches for ways around the filter ---------- */
// Matched against Google and YouTube searches. Kept specific so normal research
// ("proxy war", "VPN definition", "how do firewalls work") isn't caught.
export const BYPASS_SEARCH_RE = /\b(unblock(ed|er|ing)?\s+(games?|sites?|websites?|youtube|tiktok|discord|instagram|roblox|minecraft|everything|proxy|links?)|(games?|sites?|proxy|proxies|links?)\s+unblocked(?!\s+by)|unblocked\s*\d+|\b[\w.]+\s+unblocked(\s+(\d+|games?|online|free|at\s+school|for\s+school|wtf|ez))?\s*$|(bypass|get\s+(around|past)|disable|turn\s+off|uninstall|remove|kill|break|hack|delete|escape|evade|trick)\s+(the\s+|my\s+|a\s+)?(go\s*guardian|lightspeed|securly|hapara|linewize|gaggle|iboss|aristotle|blocksi|contentkeeper|cisco\s+umbrella|cwOS|classward|rOS|referendum(\s*os)?|school\s+(filter|blocker|block|wi-?fi|chromebook|admin|restrictions?)|chromebook\s+(filter|restrictions?|admin)|web\s*filter|content\s+filter|extension|admin\s+(block|restrictions?)|blocker|filter)|(proxy|proxies|vpn|unblocker)\s+(for|on|at|that\s+works\s+(on|at))\s+(school|chromebooks?|school\s+chromebooks?)|school\s*(proxy|proxies|vpn|unblocker|bypass)|(classroom|class)\s*6x|\b(ubg|ugs)\s*\d*\b|(chromebook|school\s+laptop)\s+(jailbreak|exploit|unenroll(ment)?|hack|devmode|dev\s+mode)|unenroll(ing)?\s+(a\s+|my\s+)?(school\s+)?chromebook|\b(sh1mmer|shimmer\s+exploit|ltbeef|ricemmer|badrecovery|e-?halcyon|kv5|cryptosmite|br1ck|icarus\s+exploit)\b|(titanium\s*network|holy\s*unblocker|interstellar\s+proxy|doge\s+unblocker|ultraviolet\s+proxy|rammerhead|womginx|alloy\s+proxy|incognito\s+proxy|space\s+proxy|nebula\s+proxy|kazwire|metallic\s+proxy))/i;
export const UNENROLL_RE = /(unenroll|sh1mmer|ltbeef|ricemmer|badrecovery|e-?halcyon|kv5|cryptosmite|br1ck|icarus\s+exploit|jailbreak|devmode|dev\s+mode)/i;

/* ---------- Proxy addresses ---------- */
// Proxies put the real address inside their own: Ultraviolet's default encoding turns
// "https://" into "hvtrs8/-", others leave it URL-encoded in the path.
export const PROXY_URL_RE = '^https?://[^#]*hvtrs8(%2[Ff]|/)-.*';
export const PROXY_PATH_RE = '^https?://[^/?#]+/[^?#]*https?(%3[Aa]|:)(%2[Ff]|/)(%2[Ff]|/)[a-zA-Z0-9-]+\\.[a-zA-Z]';

const CATEGORY_LABELS = [
  ['blockSocial', SOCIAL_DOMAINS, 'Social media'], ['blockGames', GAME_DOMAINS, 'Game sites'],
  ['blockStreaming', STREAMING_DOMAINS, 'Video streaming'], ['blockMusic', MUSIC_DOMAINS, 'Music streaming'], ['blockMessaging', MESSAGING_DOMAINS, 'Web messaging and random chat'],
  ['blockShopping', SHOPPING_DOMAINS, 'Shopping'], ['blockVpn', VPN_DOMAINS, 'VPN and unblocker sites'],
  ['blockOtherSearch', OTHER_SEARCH_DOMAINS, 'Other search engines'], ['musicHideLyrics', LYRICS_DOMAINS, 'Lyrics sites'],
  ['blockYouTube', YOUTUBE_DOMAINS, 'YouTube']
];
export const PACK_LABELS = {
  packMathScience: 'Math and science', packSocialStudies: 'Social studies', packHealthPE: 'Health and PE',
  packCoding: 'Coding', packGameMaking: 'Game making', packCreative: 'Creative tools', packLanguages: 'Languages',
  packResearch: 'Research and reading', packCollege: 'College and careers', packRobotics: 'Robotics', packNews: 'News'
};
const inList = (host, list) => (list || []).some((d) => domainMatches(host, normalizeDomain(d) || d));

/**
 * Plain-English answer to "can this be opened, and why?" for the site checker.
 * Returns { verdict: 'allowed'|'blocked'|'audit', title, detail }.
 */
export function explainUrl(state, input, extBase = 'chrome-extension://x/') {
  let raw = String(input || '').trim();
  if (!raw) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(raw)) raw = 'https://' + raw;
  let url;
  try { url = new URL(raw); } catch { return { verdict: 'blocked', title: 'That isn\u2019t a web address', detail: 'Type a site like khanacademy.org.' }; }
  const sw = state.switches || {};
  if (state.paused) return { verdict: 'allowed', title: 'cwOS is paused', detail: 'Everything opens until the pause ends.' };
  if (!/^https?:$/.test(url.protocol)) {
    const to = tabRedirect(url.href, state, extBase);
    return to && to.includes('blocked.html')
      ? { verdict: 'blocked', title: 'Browser page', detail: 'Chrome\u2019s own pages, files and code views are locked in cwOS.' }
      : { verdict: 'allowed', title: 'Opens inside cwOS', detail: 'cwOS shows its own version of this page.' };
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  const audit = state.mode !== 'enforce';
  const block = (title, detail) => audit ? { verdict: 'audit', title: 'Would be blocked: ' + title, detail: detail + ' cwOS is in audit mode, so it only records this.' } : { verdict: 'blocked', title, detail };
  if (sw.blockProxies && inList(host, PROXY_DOMAINS)) return block('Known proxy site', 'Proxies are used to get around school filters.');
  if (state.blocked.some((d) => domainMatches(host, d))) {
    if (sw.blockAiChat && inList(host, DEFAULT_RESTRICTED)) return block('AI chat site', 'AI chat sites are restricted by your school.');
    if (host === 'sites.google.com' || host.endsWith('.sites.google.com')) return block('Google Sites', 'Google Sites pages are blocked on this device.');
    const cat = CATEGORY_LABELS.find(([k, list]) => sw[k] && inList(host, list));
    if (cat) return block(cat[2], `${cat[2]} are blocked by your school\u2019s settings.`);
    return block('On the school\u2019s block list', 'Your school blocked this site.');
  }
  if (isApprovedDownload(state, url.href)) return { verdict: 'allowed', title: 'Approved download', detail: 'Files from this link can be downloaded.' };
  if (state.allowed.some((d) => domainMatches(host, d))) {
    if (inList(host, CORE_ALLOW)) return { verdict: 'allowed', title: 'Always allowed', detail: 'Google, LockDown Browser and sign-in pages always open.' };
    if (inList(host, VENDOR_DOMAINS)) return { verdict: 'allowed', title: 'Classroom tool', detail: 'Filter and classroom-management tools always load.' };
    if (sw.defaultSites && inList(host, DEFAULT_SITES)) return { verdict: 'allowed', title: 'cwOS school site', detail: 'On cwOS\u2019s list of common school sites.' };
    if (state.csGroup && inList(host, CS_GROUP_SITES) && !inList(host, DEFAULT_SITES)) {
      const scanned = inList(host, PROJECT_HOSTS);
      return { verdict: 'allowed', title: 'CS Group', detail: scanned ? 'Opens for the CS Group. Student projects here are checked for games and proxies.' : 'Opens for students in the CS Group.' };
    }
    const open = [['blockMusic', MUSIC_DOMAINS, 'Music streaming', 'Block music streaming'], ['blockStreaming', STREAMING_DOMAINS, 'Video streaming', 'Block video streaming'],
      ['blockYouTube', YOUTUBE_DOMAINS, 'YouTube', 'Block YouTube'], ['blockShopping', SHOPPING_DOMAINS, 'Shopping', 'Block shopping']]
      .find(([k, list]) => !sw[k] && inList(host, list));
    if (open && !inList(host, DEFAULT_SITES)) return { verdict: 'allowed', title: open[2], detail: `${open[2] === 'YouTube' ? 'YouTube opens' : open[2] + ' sites open'} unless “${open[3]}” is turned on.` };
    const pack = Object.keys(SITE_PACKS).find((k) => sw[k] && inList(host, SITE_PACKS[k]));
    if (pack) return { verdict: 'allowed', title: `${PACK_LABELS[pack]} pack`, detail: `Part of the ${PACK_LABELS[pack]} site pack.` };
    return { verdict: 'allowed', title: 'Approved by your school', detail: (state.groups || []).length ? 'On your school\u2019s list or one of your groups.' : 'On your school\u2019s list.' };
  }
  const look = findLookalike(host, state.allowed);
  if (look && look.lookalike && sw.blockLookalikes) {
    return { verdict: 'blocked', title: look.real ? `Looks like a fake ${look.real}` : 'Unusual characters in the address', detail: look.real ? `The address is made to look like ${look.real}, a site you can open. Fake copies are used to steal sign-ins.` : 'Addresses written with look-alike letters are used to trick people.', suggest: look.real };
  }
  const suggest = look && look.real ? look.real : '';
  if (!sw.autoBlock || audit) return { verdict: 'audit', title: 'Not on any list', detail: 'cwOS is in audit mode, so it opens and is recorded.', suggest };
  return { verdict: 'blocked', suggest, title: 'Not on any list', detail: state.hasBackend && sw.allowRequests ? 'Unlisted sites are blocked. You can ask for it from the blocked page.' : 'Unlisted sites are blocked. Ask a teacher to add it.' };
}

/** declarativeNetRequest rules. blockedPage = chrome.runtime.getURL('blocked.html') */
export function buildRules(state, blockedPage) {
  if (state.paused) return [];
  const to = (reason) => ({ type: 'redirect', redirect: { regexSubstitution: `${blockedPage}#!${reason}!\\0` } });
  const rules = [];
  if (state.switches && state.switches.blockProxies) {
    rules.push({
      id: RULE_IDS.PROXIES,
      priority: 4,
      action: to('proxy'),
      condition: { regexFilter: '^https?://.*', requestDomains: PROXY_DOMAINS, resourceTypes: ['main_frame', 'sub_frame'] }
    });
  }
  if (state.switches && state.switches.blockProxies) {
    PROXY_SIGNATURES.forEach((sig, i) => rules.push({
      id: RULE_IDS.PROXY_CODE + i,
      priority: 4,
      action: { type: 'block' },
      condition: { urlFilter: sig, resourceTypes: ['script', 'xmlhttprequest', 'websocket', 'other', 'sub_frame'] }
    }));
  }
  if (state.switches && state.switches.blockProxies) {
    rules.push({
      id: RULE_IDS.PROXY_URL,
      priority: 4,
      action: to('proxy'),
      condition: { regexFilter: PROXY_URL_RE, isUrlFilterCaseSensitive: true, resourceTypes: ['main_frame', 'sub_frame'] }
    });
    rules.push({
      id: RULE_IDS.PROXY_PATH,
      priority: 4,
      action: to('proxy'),
      condition: {
        regexFilter: PROXY_PATH_RE,
        isUrlFilterCaseSensitive: true,
        resourceTypes: ['main_frame', 'sub_frame'],
        // Sign-in and Google pages pass addresses around legitimately.
        excludedRequestDomains: [...CORE_ALLOW]
      }
    });
  }
  if (state.switches && state.switches.blockHiddenEmbeds && state.mode === 'enforce') {
    // Pages people publish themselves (Google Sites, Apps Script web apps) can't embed unapproved sites.
    const excluded = [...new Set([...state.allowed, ...(state.switches.blockYouTube ? [] : YOUTUBE_DOMAINS)])]
      .filter((d) => !state.blocked.includes(d));
    rules.push({
      id: RULE_IDS.EMBEDS,
      priority: 3,
      action: to('embed'),
      condition: Object.assign({
        regexFilter: '^https?://.*',
        resourceTypes: ['sub_frame'],
        excludedRequestDomains: excluded
      }, state.adaptive && state.adaptive.embedEverywhere ? {} : { initiatorDomains: [...USER_PAGE_HOSTS, ...(state.projectHosts || [])] })
    });
  }
  /* YouTube embed workarounds.
   * - youtube.com/embed/ID (or youtube-nocookie.com, youtube.googleapis.com/v/ID, watch_popup)
   *   opened as a page skips YouTube's own page, and with it Restricted Mode prompts, the
   *   school filter's YouTube block and cwOS's YouTube settings. With YouTube open, those
   *   addresses go to the normal watch page instead; with YouTube blocked, they're blocked.
   * - With YouTube blocked, videos embedded in other pages are blocked too (a Doc, a Slides
   *   deck, a Google Site, an "unblocked" page), except in learning tools (youtubeInLearningApps).
   * - Direct video streams (googlevideo.com/videoplayback) opened as a page, and other front
   *   ends for YouTube (Invidious, Piped), are blocked.
   */
  {
    const yt = state.switches || {};
    const ytBlocked = (state.blocked || []).some((d) => d === 'youtube.com');
    const EMBED_RE = '^https?://(www\\.|m\\.)?(youtube\\.com|youtube-nocookie\\.com|youtube\\.googleapis\\.com)/(embed|v|e)/([A-Za-z0-9_-]+)([?&#/].*)?$';
    if (!ytBlocked && yt.youtubeEmbedRedirect !== false) {
      rules.push({
        id: RULE_IDS.YT_EMBED_TOP,
        priority: 4,
        action: { type: 'redirect', redirect: { regexSubstitution: 'https://www.youtube.com/watch?v=\\4' } },
        condition: { regexFilter: EMBED_RE, resourceTypes: ['main_frame'] }
      });
      // A playlist embed (embed/videoseries?list=…) opens as the playlist page.
      rules.push({
        id: RULE_IDS.YT_EMBED_LIST,
        priority: 5,
        action: { type: 'redirect', redirect: { regexSubstitution: 'https://www.youtube.com/playlist?list=\\4' } },
        condition: { regexFilter: '^https?://(www\\.|m\\.)?(youtube\\.com|youtube-nocookie\\.com)/embed/videoseries\\?([^#]*&)?list=([A-Za-z0-9_-]+).*$', resourceTypes: ['main_frame'] }
      });
    }
    if (ytBlocked) {
      rules.push({
        id: RULE_IDS.YT_EMBED_FRAME,
        priority: 4,
        action: to('embed'),
        condition: Object.assign({
          regexFilter: '^https?://.*',
          requestDomains: ['youtube.com', 'youtube-nocookie.com', 'youtube.googleapis.com', 'youtu.be', 'youtubekids.com'],
          resourceTypes: ['sub_frame']
        }, yt.youtubeInLearningApps !== false ? { excludedInitiatorDomains: YT_LEARNING_HOSTS } : {})
      });
      rules.push({
        id: RULE_IDS.YT_STREAM,
        priority: 4,
        action: to('restricted'),
        condition: { regexFilter: '^https?://[a-z0-9.-]*googlevideo\\.com/videoplayback.*', resourceTypes: ['main_frame', 'sub_frame'] }
      });
    }
    if (yt.blockYouTubeFrontends !== false) {
      rules.push({
        id: RULE_IDS.YT_FRONTENDS,
        priority: 4,
        action: to('proxy'),
        condition: { regexFilter: YT_FRONTEND_RE + '.*', resourceTypes: ['main_frame', 'sub_frame'] }
      });
    }
  }
  if (state.switches && state.switches.youtubeRestricted) {
    rules.push({
      id: RULE_IDS.YT_RESTRICT,
      priority: 5,
      action: { type: 'modifyHeaders', requestHeaders: [{ header: 'YouTube-Restrict', operation: 'set', value: 'Strict' }] },
      condition: { requestDomains: YOUTUBE_DOMAINS, resourceTypes: ['main_frame', 'sub_frame', 'xmlhttprequest'] }
    });
  }
  const sw = state.switches || {};
  if (sw.blockTranslateProxy) {
    // Google Translate's "translate a website" mode works as a proxy for blocked sites.
    rules.push({
      id: RULE_IDS.TRANSLATE,
      priority: 6,
      action: to('proxy'),
      condition: { regexFilter: '^https?://([a-z0-9-]+\\.)*translate\\.goog/.*|^https?://translate\\.google\\.[a-z.]+/(translate|website)\\?.*\\bu=.*', resourceTypes: ['main_frame', 'sub_frame'] }
    });
  }
  if (sw.closeGoogleLoopholes) {
    GOOGLE_LOOPHOLES.forEach(([, re], i) => rules.push({
      id: RULE_IDS.LOOPHOLES + i,
      priority: 6,
      action: to('loophole'),
      condition: { regexFilter: re, resourceTypes: ['main_frame', 'sub_frame'] }
    }));
  }
  if (sw.blockAiMode) {
    // Google's AI search views (AI Mode, step-by-step homework answers, Web Guide and the
    // other Gemini views) go back to normal results before the page even loads.
    rules.push({
      id: RULE_IDS.AI_MODE,
      priority: 6,
      action: { type: 'redirect', redirect: { transform: { queryTransform: { addOrReplaceParams: [{ key: 'udm', value: '14' }] } } } },
      condition: { regexFilter: AI_VIEW_URL_RE, resourceTypes: ['main_frame', 'sub_frame'] }
    });
  }
  // Google search: web results only and SafeSearch, set before the page loads (no second load).
  // "Done" lets correct addresses through; Images, News and other tabs keep their own type.
  {
    const needWeb = !!sw.hideAiOverviews, needSafe = sw.safeSearch !== false;
    const P = '^https://(www\\.)?google\\.[a-z.]+/search\\?(?:[^#]*&)?';
    const add = (id, priority, params, regexFilter) => rules.push({
      id, priority, condition: { regexFilter, resourceTypes: ['main_frame'] },
      action: { type: 'redirect', redirect: { transform: { queryTransform: { addOrReplaceParams: params } } } }
    });
    if (needWeb || needSafe) {
      const done = needWeb && needSafe ? P + '(?:(?:udm|tbm)=[^#]*&safe=active|safe=active[^#]*&(?:udm|tbm)=)'
        : needSafe ? P + 'safe=active(?:[&#]|$)' : P + '(?:udm|tbm)=';
      rules.push({ id: RULE_IDS.GOOGLE_DONE, priority: 5, action: { type: 'allow' }, condition: { regexFilter: done, resourceTypes: ['main_frame'] } });
      const web = [...(needWeb ? [{ key: 'udm', value: '14' }] : []), ...(needSafe ? [{ key: 'safe', value: 'active' }] : [])];
      add(RULE_IDS.GOOGLE_WEB, 3, web, '^https://(www\\.)?google\\.[a-z.]+/search\\?');
      if (needSafe) add(RULE_IDS.GOOGLE_SAFE, 4, [{ key: 'safe', value: 'active' }], P + '(?:udm|tbm)=');
    }
  }
  if (sw.strictOtherSearch) {
    const strict = (id, domains, key, value) => ({
      id, priority: 5,
      action: { type: 'redirect', redirect: { transform: { queryTransform: { addOrReplaceParams: [{ key, value }] } } } },
      condition: { requestDomains: domains, resourceTypes: ['main_frame', 'sub_frame', 'xmlhttprequest'] }
    });
    rules.push(strict(RULE_IDS.STRICT_BING, ['bing.com'], 'adlt', 'strict'));
    rules.push(strict(RULE_IDS.STRICT_DDG, ['duckduckgo.com'], 'kp', '1'));
    rules.push(strict(RULE_IDS.STRICT_YAHOO, ['search.yahoo.com'], 'vm', 'r'));
  }
  if (state.blocked.length) {
    rules.push({
      id: RULE_IDS.ALWAYS_BLOCK,
      priority: 3,
      action: to('restricted'),
      condition: { regexFilter: '^https?://.*', requestDomains: state.blocked, resourceTypes: ['main_frame'] }
    });
  }
  if (state.mode !== 'enforce') return rules;
  rules.push({
    id: RULE_IDS.BLOCK_ALL,
    priority: 1,
    action: to('list'),
    condition: { regexFilter: '^https?://.*', resourceTypes: ['main_frame'] }
  });
  if (state.allowed.length) {
    rules.push({
      id: RULE_IDS.ALLOW,
      priority: 2,
      action: { type: 'allow' },
      condition: { requestDomains: state.allowed, resourceTypes: ['main_frame'] }
    });
  }
  if (state.switches && state.switches.packGameMaking) {
    DOWNLOAD_FILTERS.forEach((urlFilter, i) => rules.push({
      id: RULE_IDS.DOWNLOADS + i,
      priority: 2,
      action: { type: 'allow' },
      condition: { urlFilter, resourceTypes: ['main_frame'] }
    }));
  }
  return rules;
}

// Browser pages a student may still open. Other chrome:// pages are closed.
const SAFE_BROWSER_PAGES = [/^chrome:\/\/print/i];
// Chrome's new tab page (and the footer/Customize Chrome it carries) is swapped for cwOS.
const NEW_TAB_PAGES = /^(chrome:\/\/(newtab|new-tab-page)|chrome-search:\/\/(local-ntp|new-tab|remote-ntp))/i;

/**
 * Where a tab should be sent instead, or null to leave it.
 * extBase = chrome.runtime.getURL('')
 */
export function tabRedirect(url, state, extBase) {
  if (!url || state.paused) return null;
  const home = extBase + 'home.html';
  const block = (reason, what) => `${extBase}blocked.html#!${reason}!${what}`;

  if (url.startsWith(extBase)) {
    // Only cwOS's own pages may be opened, never its code or data files.
    const path = url.slice(extBase.length).split(/[?#]/)[0];
    if (path === 'home.html' || path === 'blocked.html') return null;
    return block('source', 'cwOS');
  }
  // New tabs open cwOS instead of Chrome's page (no footer, no Customize Chrome button).
  if (NEW_TAB_PAGES.test(url) && state.switches.takeover) return home;
  if (!state.switches.lockBrowserPages) return null;

  if (/^view-source:/i.test(url)) return block('system', 'view-source:');
  if (/^devtools:/i.test(url)) return block('system', 'devtools:');
  if (/^file:/i.test(url)) return block('local', 'file://');
  if (/^data:/i.test(url)) return block('system', 'data:');
  if (/^chrome:\/\/history/i.test(url)) return home + '#history';
  if (/^chrome:\/\/downloads/i.test(url)) return home + '#downloads';
  if (/^chrome:\/\/extensions/i.test(url)) return home + '#extensions';
  if (NEW_TAB_PAGES.test(url)) return null;
  if (/^(chrome|edge|about|chrome-untrusted):/i.test(url)) {
    if (/^about:blank/i.test(url)) return null; // guard.js handles about:blank
    if (SAFE_BROWSER_PAGES.some((re) => re.test(url))) return null;
    return block('system', url.split(/[?#]/)[0].slice(0, 60));
  }
  return null;
}

const HTML_MIME = /^(text\/html|application\/xhtml\+xml|image\/svg\+xml|multipart\/related|message\/rfc822)/i;

/** Should this download be stopped? types = state.fileTypes */
export function isRiskyDownload(item, types = DEFAULT_BLOCKED_TYPES, blockAll = false) {
  if (blockAll) return true;
  const name = String(item.filename || '').split(/[\\/]/).pop();
  const ext = extOf(name);
  if (ext && types.includes(ext)) return true;
  // A web page saved without an extension still counts if web-page types are blocked.
  return !ext && types.includes('html') && HTML_MIME.test(String(item.mime || ''));
}

/**
 * Should cwOS leave this tab's window alone (no merging, no forced full screen, no dock)?
 * True for LockDown Browser, vendor tools (Lightspeed, GoGuardian...) and any other
 * extension's own pages.
 */
export function isHandsOff(url, extBase, trustedIds = []) {
  if (!url) return false;
  if (url.startsWith('chrome-extension://')) {
    if (url.startsWith(extBase)) return false;
    return true; // another extension's window (LockDown Browser, Lightspeed, etc.)
  }
  const host = hostOf(url);
  if (host && HANDS_OFF_DOMAINS.some((d) => domainMatches(host, d))) return true;
  return trustedIds.some((id) => url.includes(id));
}

/* ---------- For IT: deployment checks and policy export ---------- */

const cmpVer = (a, b) => {
  const x = String(a || '').split('.').map(Number), y = String(b || '').split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; }
  return 0;
};

/**
 * What an IT admin should fix before rolling cwOS out, worst first.
 * info: { version, installType, managedKeys, adminCodeSource, remoteError, hasBackend,
 *         ruleCount, update: { latest, error }, incognitoAllowed, overrides, paused }
 * Each check: { level: 'bad' | 'warn' | 'info' | 'ok', title, detail }
 */
export function deploymentChecks(info = {}) {
  const out = [];
  const add = (level, title, detail = '') => out.push({ level, title, detail });
  const type = info.installType || 'unknown';
  if (type === 'admin') add('ok', 'Force-installed by Google Admin', 'Students can’t remove or turn off cwOS.');
  else if (type === 'development') add('bad', 'Loaded by hand, not force-installed', 'Anyone on this device could remove it. Force-install cwOS from Google Admin with the update URL in the guide.');
  else add('bad', 'Not force-installed', 'Students could remove or turn off cwOS. Force-install it in Google Admin: Apps & extensions › Users & browsers.');

  const keys = Array.isArray(info.managedKeys) ? info.managedKeys : [];
  if (keys.length) add('ok', `${keys.length} setting${keys.length === 1 ? '' : 's'} from Google Admin policy`, 'Every device in the OU gets the same settings.');
  else add('warn', 'No Google Admin policy', 'cwOS is using its defaults and changes made on this device. Export this device’s settings below and paste them into Policy for extensions.');

  if (info.adminCodeSource === 'policy') add('ok', 'Admin code set by policy');
  else if (info.adminCodeSource === 'device') add('warn', 'Admin code set on this device only', 'Other devices still use the default code. Put adminCode in the policy.');
  else add('bad', 'Default admin code', 'The default code is the same for every school. Set your own adminCode in the policy.');

  const err = String(info.remoteError || '');
  if (/^Chrome skipped/.test(err)) add('bad', 'Some protection rules didn’t install', err);
  else add('ok', 'Protection rules installed', info.ruleCount ? `${info.ruleCount} rules, checked before each page loads.` : '');

  if (info.hasBackend) {
    if (err && !/^Chrome skipped/.test(err)) add('warn', 'Sheet backend offline', 'Using the last saved copy of the lists. ' + err.slice(0, 120));
    else add('ok', 'Sheet backend connected', 'Groups, per-student sites and site requests come from your Google Sheet.');
  } else add('info', 'No Sheet backend', 'Optional. Add remoteConfigUrl for groups, per-student sites and site requests.');

  const u = info.update || {};
  if (u.latest && cmpVer(u.latest, info.version) > 0) add('warn', `Update to ${u.latest} waiting`, 'Chrome installs it when the device is idle or restarts.');
  else if (u.error && type !== 'development') add('warn', 'Couldn’t check for updates', u.error);
  else if (!u.latest) add('info', 'Update check hasn’t run yet', 'cwOS checks GitHub for a new release every few hours.');
  else add('ok', `Up to date (${info.version || '?'})`, 'Signed releases install on their own from GitHub.');

  if (info.incognitoAllowed) add('ok', 'cwOS also runs in Incognito');
  else add('info', 'Turn off Incognito in Google Admin', 'Set Incognito mode to “Disallow incognito mode”. cwOS closes Incognito windows it can see, but the policy is the sure fix.');

  add('info', 'Google Search without AI is coming for schools', 'In the coming months Google adds a Search experience setting to the Admin console for K-12 domains. Set student OUs to Web when it arrives. cwOS keeps covering signed-out and non-school accounts.');

  const lic = info.license || { status: 'none' };
  if (lic.status === 'active') add('ok', `${lic.name} plan${lic.org ? ' for ' + lic.org : ''}`, `${lic.students ? lic.students.toLocaleString('en-US') + ' students, ' : ''}until ${lic.ends}.${info.teacherCodes ? ' Teacher codes are on.' : lic.features && lic.features.teacherCodes ? ' Add teacherCodeSecret to policy to turn on teacher codes.' : ''}`);
  else if (lic.status === 'grace') add('warn', `${lic.name} plan ended on ${lic.ends}`, `Its features keep working for ${45 + (lic.daysLeft || 0)} more days. Renew to keep them.`);
  else if (lic.status === 'none') add('info', 'Community plan (free)', 'All protection is included. A School or District plan adds teacher codes, support and paperwork.');
  else add('warn', lic.status === 'expired' ? 'Plan expired' : 'License key not accepted', (lic.problem || '') + ' Protection is unchanged; only plan features are off.');

  const n = Object.keys(info.overrides || {}).length;
  if (n) add('info', `${n} switch${n === 1 ? '' : 'es'} changed on this device only`, 'Export the policy below so every device matches.');
  if (info.paused) add('warn', 'cwOS is paused on this device', 'Students browse with only the school’s network filter until it resumes.');

  const rank = { bad: 0, warn: 1, info: 2, ok: 3 };
  return out.sort((a, b) => rank[a.level] - rank[b.level]);
}

/**
 * This device's settings as "Policy for extensions" JSON for Google Admin, so a setup tried
 * on one Chromebook can go to every device. The admin code is never included.
 * cfg: the current managed policy; state: resolved state; schemaKeys: managed_schema.json's keys.
 */
export function exportPolicy(cfg = {}, state = {}, schemaKeys = [], extra = {}) {
  const allowed = new Set(schemaKeys);
  const out = {};
  for (const [k, v] of Object.entries(cfg || {})) {
    if (['adminCode', 'mode', 'useDefaultSites', 'useDefaultRestricted'].includes(k)) continue;
    out[k] = v;
  }
  const sw = state.switches || {};
  for (const k of Object.keys(SWITCHES)) if (typeof sw[k] === 'boolean') out[k] = sw[k];
  out.mode = sw.autoBlock === false ? 'audit' : 'enforce';
  if (!out.orgName && extra.orgName) out.orgName = String(extra.orgName).slice(0, 80);
  if (Array.isArray(state.fileTypes) && state.fileTypes.join(',') !== resolveFileTypes(cfg || {}, {}).join(',')) {
    out.blockedFileTypes = state.fileTypes;
    delete out.extraBlockedFileTypes; delete out.allowedFileTypes;
  }
  const first = ['orgName', 'mode'];
  const keys = Object.keys(out).filter((k) => !allowed.size || allowed.has(k))
    .sort((a, b) => (first.includes(a) ? first.indexOf(a) : 99) - (first.includes(b) ? first.indexOf(b) : 99) || a.localeCompare(b));
  return Object.fromEntries(keys.map((k) => [k, { Value: out[k] }]));
}
