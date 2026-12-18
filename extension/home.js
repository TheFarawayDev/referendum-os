// cwOS home: startup, dashboard, browsing views, controls and admin. By TheFarawayDev.
(() => {
  // The address this page opened with (the view router rewrites it straight away).
  const OPEN_HASH = location.hash;
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const params = new URLSearchParams(location.search);
  const panelOnly = params.has('panel');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const EXT_BASE = chrome.runtime.getURL('');

  const HIDDEN_TILES = new Set(['gstatic.com', 'googleusercontent.com', 'respondus2.com', 'microsoftonline.com', 'ebscohost.com', 'kahoot.com', 'savvas.com', 'quizizz.com',
    'lightspeedsystems.com', 'lightspeedsystems.app', 'goguardian.com', 'securly.com', 'hapara.com', 'linewize.net', 'gaggle.net', 'iboss.com', 'login.live.com', 'frc-events.firstinspires.org', 'githubusercontent.com', 'githubassets.com', 'cdpn.io', 'csb.app', 'stackblitz.io', 'repl.co', 'replit.app', 'replit.dev', 'github.io', 'glitch.me', 'vercel.app', 'netlify.app', 'pages.dev', 'web.app', 'firebaseapp.com']);
  const NICE = {
    'cyber.org': 'CYBER.ORG',
    'runestone.academy': 'Runestone Academy',
    'csawesome.runestone.academy': 'CSAwesome',
    'cs50.harvard.edu': 'CS50',
    'cs50.dev': 'CS50 Codespace',
    'cs50.io': 'CS50 IDE',
    'edx.org': 'edX',
    'coursera.org': 'Coursera',
    'freecodecamp.org': 'freeCodeCamp',
    'theodinproject.com': 'The Odin Project',
    'scrimba.com': 'Scrimba',
    'apcentral.collegeboard.org': 'AP Central',
    'csteachers.org': 'CSTA',
    'teachcs.org': 'TeachCS',
    'project-stem.org': 'Project STEM',
    'edhesive.com': 'Edhesive',
    'netacad.com': 'Cisco Networking Academy',
    'skillsforall.com': 'Skills for All',
    'cisco.com': 'Cisco',
    'comptia.org': 'CompTIA',
    'learn.microsoft.com': 'Microsoft Learn',
    'aws.amazon.com': 'AWS',
    'awsacademy.com': 'AWS Academy',
    'github.com': 'GitHub',
    'gist.github.com': 'GitHub Gist',
    'github.dev': 'github.dev',
    'vscode.dev': 'VS Code for the Web',
    'gitlab.com': 'GitLab',
    'replit.com': 'Replit',
    'repl.it': 'Replit',
    'codepen.io': 'CodePen',
    'jsfiddle.net': 'JSFiddle',
    'stackblitz.com': 'StackBlitz',
    'codesandbox.io': 'CodeSandbox',
    'glitch.com': 'Glitch',
    'onecompiler.com': 'OneCompiler',
    'programiz.com': 'Programiz',
    'pythontutor.com': 'Python Tutor',
    'online-python.com': 'Online Python',
    'jdoodle.com': 'JDoodle',
    'ideone.com': 'Ideone',
    'godbolt.org': 'Compiler Explorer',
    'jupyter.org': 'Jupyter',
    'anaconda.com': 'Anaconda',
    'kaggle.com': 'Kaggle',
    'observablehq.com': 'Observable',
    'sqlbolt.com': 'SQLBolt',
    'sqlzoo.net': 'SQLZoo',
    'db-fiddle.com': 'DB Fiddle',
    'regex101.com': 'regex101',
    'regexr.com': 'RegExr',
    'jsonlint.com': 'JSONLint',
    'draw.io': 'draw.io',
    'diagrams.net': 'diagrams.net',
    'excalidraw.com': 'Excalidraw',
    'leetcode.com': 'LeetCode',
    'hackerrank.com': 'HackerRank',
    'codewars.com': 'Codewars',
    'codingbat.com': 'CodingBat',
    'exercism.org': 'Exercism',
    'edabit.com': 'Edabit',
    'projecteuler.net': 'Project Euler',
    'adventofcode.com': 'Advent of Code',
    'usaco.org': 'USACO',
    'usaco.guide': 'USACO Guide',
    'codeforces.com': 'Codeforces',
    'atcoder.jp': 'AtCoder',
    'cses.fi': 'CSES',
    'codingame.com': 'CodinGame',
    'flexboxfroggy.com': 'Flexbox Froggy',
    'cssgridgarden.com': 'Grid Garden',
    'learngitbranching.js.org': 'Learn Git Branching',
    'typescriptlang.org': 'TypeScript',
    'pypi.org': 'PyPI',
    'docs.python.org': 'Python Docs',
    'nodejs.org': 'Node.js',
    'npmjs.com': 'npm',
    'dev.java': 'dev.java',
    'docs.oracle.com': 'Java Docs',
    'openjdk.org': 'OpenJDK',
    'cppreference.com': 'cppreference',
    'cplusplus.com': 'cplusplus.com',
    'rust-lang.org': 'Rust',
    'go.dev': 'Go',
    'kotlinlang.org': 'Kotlin',
    'swift.org': 'Swift',
    'developer.apple.com': 'Apple Developer',
    'developer.android.com': 'Android Developers',
    'dart.dev': 'Dart',
    'flutter.dev': 'Flutter',
    'react.dev': 'React',
    'vuejs.org': 'Vue',
    'svelte.dev': 'Svelte',
    'getbootstrap.com': 'Bootstrap',
    'tailwindcss.com': 'Tailwind CSS',
    'git-scm.com': 'Git',
    'code.visualstudio.com': 'VS Code',
    'visualstudio.com': 'Visual Studio',
    'jetbrains.com': 'JetBrains',
    'raspberrypi.com': 'Raspberry Pi',
    'raspberrypi.org': 'Raspberry Pi Foundation',
    'stackexchange.com': 'Stack Exchange',
    'tutorialspoint.com': 'Tutorialspoint',
    'realpython.com': 'Real Python',
    'javatpoint.com': 'Javatpoint',
    'caniuse.com': 'Can I use',
    'picoctf.org': 'picoCTF',
    'overthewire.org': 'OverTheWire',
    'tryhackme.com': 'TryHackMe',
    'hackthebox.com': 'Hack The Box',
    'cyberstartamerica.org': 'CyberStart America',
    'cyberstart.com': 'CyberStart',
    'uscyberpatriot.org': 'CyberPatriot',
    'nationalcyberleague.org': 'National Cyber League',
    'cyberskyline.com': 'Cyber Skyline',
    'ctftime.org': 'CTFtime',
    'cryptohack.org': 'CryptoHack',
    'owasp.org': 'OWASP',
    'portswigger.net': 'PortSwigger Academy',
    'nist.gov': 'NIST',
    'cisa.gov': 'CISA',
    'sans.org': 'SANS',
    'cybrary.it': 'Cybrary',
    'wireshark.org': 'Wireshark',
    'virustotal.com': 'VirusTotal',
    'haveibeenpwned.com': 'Have I Been Pwned',
    'cryptii.com': 'Cryptii',
    'dcode.fr': 'dCode',
    'gchq.github.io': 'CyberChef',
    'immersivelabs.com': 'Immersive Labs',
    'cyberinnovationcenter.org': 'Cyber Innovation Center',
    'mathway.com': 'Mathway',
    'symbolab.com': 'Symbolab',
    'calculator.net': 'Calculator.net',
    'artofproblemsolving.com': 'Art of Problem Solving',
    'brilliant.org': 'Brilliant',
    'pubchem.ncbi.nlm.nih.gov': 'PubChem',
    'rcsb.org': 'RCSB PDB',
    'zooniverse.org': 'Zooniverse',
    'ophysics.com': 'oPhysics',
    'concord.org': 'Concord Consortium',
    'docsteach.org': 'DocsTeach',
    'facinghistory.org': 'Facing History',
    'sheg.stanford.edu': 'Stanford History Education',
    'seterra.com': 'Seterra',
    'ballotpedia.org': 'Ballotpedia',
    'fred.stlouisfed.org': 'FRED',
    'ngpf.org': 'NGPF',
    'kidshealth.org': 'KidsHealth',
    'teenshealth.org': 'TeensHealth',
    'myplate.gov': 'MyPlate',
    'medlineplus.gov': 'MedlinePlus',
    'heart.org': 'American Heart Association',
    'redcross.org': 'Red Cross',
    'infinitecampus.com': 'Infinite Campus',
    'infinitecampus.org': 'Infinite Campus',
    'skyward.com': 'Skyward',
    'edupoint.com': 'StudentVUE',
    'naviance.com': 'Naviance',
    'parentsquare.com': 'ParentSquare',
    'remind.com': 'Remind',
    'seesaw.me': 'Seesaw',
    'classdojo.com': 'ClassDojo',
    'zoom.us': 'Zoom',
    'sharepoint.com': 'SharePoint',
    'onedrive.live.com': 'OneDrive',
    'teams.microsoft.com': 'Microsoft Teams',
    'explorelearning.com': 'Gizmos',
    'physicsclassroom.com': 'The Physics Classroom',
    'libretexts.org': 'LibreTexts',
    'openstax.org': 'OpenStax',
    'labxchange.org': 'LabXchange',
    'biointeractive.org': 'BioInteractive',
    'chemcollective.org': 'ChemCollective',
    'ptable.com': 'Ptable',
    'mathigon.org': 'Mathigon',
    'purplemath.com': 'Purplemath',
    'zearn.org': 'Zearn',
    'illustrativemathematics.org': 'Illustrative Math',
    'aleks.com': 'ALEKS',
    'carnegielearning.com': 'MATHia',
    'mathxl.com': 'MathXL',
    'mathspace.co': 'Mathspace',
    'albert.io': 'Albert',
    'achieve3000.com': 'Achieve3000',
    'amplify.com': 'Amplify',
    'gimkit.com': 'Gimkit',
    'blooket.com': 'Blooket',
    'flocabulary.com': 'Flocabulary',
    'brainpop.com': 'BrainPOP',
    'generationgenius.com': 'Generation Genius',
    'mysteryscience.com': 'Mystery Science',
    'readtheory.org': 'ReadTheory',
    'membean.com': 'Membean',
    'vocabulary.com': 'Vocabulary.com',
    'freerice.com': 'Freerice',
    'storyboardthat.com': 'Storyboard That',
    'activelylearn.com': 'Actively Learn',
    'grammarly.com': 'Grammarly',
    'scholastic.com': 'Scholastic',
    'typingclub.com': 'TypingClub',
    'keybr.com': 'Keybr',
    'weather.gov': 'National Weather Service',
    'nps.gov': 'National Park Service',
    'census.gov': 'Census Bureau',
    'usa.gov': 'USA.gov',
    'congress.gov': 'Congress.gov',
    'cia.gov': 'CIA World Factbook',
    'nih.gov': 'NIH',
    'in.gov': 'Indiana.gov',
    'icivics.org': 'iCivics',
    'ourworldindata.org': 'Our World in Data',
    'gapminder.org': 'Gapminder',
    'timeanddate.com': 'Time and Date',
    'codehs.com': 'CodeHS',
    'codecademy.com': 'Codecademy',
    'w3schools.com': 'W3Schools',
    'developer.mozilla.org': 'MDN Web Docs',
    'python.org': 'Python',
    'trinket.io': 'Trinket',
    'codesters.com': 'Codesters',
    'codecombat.com': 'CodeCombat',
    'ozaria.com': 'Ozaria',
    'makecode.microsoft.com': 'MakeCode',
    'makecode.com': 'MakeCode Arcade',
    'microbit.org': 'micro:bit',
    'arduino.cc': 'Arduino',
    'wokwi.com': 'Wokwi',
    'appinventor.mit.edu': 'App Inventor',
    'snap.berkeley.edu': 'Snap!',
    'p5js.org': 'p5.js',
    'processing.org': 'Processing',
    'csfirst.withgoogle.com': 'CS First',
    'stackoverflow.com': 'Stack Overflow',
    'geeksforgeeks.org': 'GeeksforGeeks',
    'lexaloffle.com': 'PICO-8',
    'pico-8-edu.com': 'PICO-8 Education',
    'godotengine.org': 'Godot',
    'gdevelop.io': 'GDevelop',
    'construct.net': 'Construct',
    'gamemaker.io': 'GameMaker',
    'defold.com': 'Defold',
    'love2d.org': 'LÖVE',
    'unity.com': 'Unity',
    'unity3d.com': 'Unity Docs',
    'tic80.com': 'TIC-80',
    'opengameart.org': 'OpenGameArt',
    'kenney.nl': 'Kenney',
    'piskelapp.com': 'Piskel',
    'lospec.com': 'Lospec',
    'adobe.com': 'Adobe Express',
    'wevideo.com': 'WeVideo',
    'soundtrap.com': 'Soundtrap',
    'flat.io': 'Flat',
    'noteflight.com': 'Noteflight',
    'musictheory.net': 'musictheory.net',
    'teoria.com': 'Teoria',
    'musiclab.chromeexperiments.com': 'Chrome Music Lab',
    'photopea.com': 'Photopea',
    'pixlr.com': 'Pixlr',
    'blender.org': 'Blender',
    'krita.org': 'Krita',
    'gimp.org': 'GIMP',
    'figma.com': 'Figma',
    'bookcreator.com': 'Book Creator',
    'screencastify.com': 'Screencastify',
    'loom.com': 'Loom',
    'genially.com': 'Genially',
    'prezi.com': 'Prezi',
    'piktochart.com': 'Piktochart',
    'lucid.app': 'Lucid',
    'lucidchart.com': 'Lucidchart',
    'miro.com': 'Miro',
    'tinkercad.com': 'Tinkercad',
    'onshape.com': 'Onshape',
    'duolingo.com': 'Duolingo',
    'conjuguemos.com': 'Conjuguemos',
    'quia.com': 'Quia',
    'wordreference.com': 'WordReference',
    'spanishdict.com': 'SpanishDict',
    'senorwooly.com': 'Señor Wooly',
    'deepl.com': 'DeepL Translate',
    'linguee.com': 'Linguee',
    'gutenberg.org': 'Project Gutenberg',
    'poetryfoundation.org': 'Poetry Foundation',
    'poets.org': 'Poets.org',
    'litcharts.com': 'LitCharts',
    'sparknotes.com': 'SparkNotes',
    'easybib.com': 'EasyBib',
    'citationmachine.net': 'Citation Machine',
    'mybib.com': 'MyBib',
    'zotero.org': 'Zotero',
    'scribbr.com': 'Scribbr',
    'worldbookonline.com': 'World Book',
    'pebblego.com': 'PebbleGo',
    'proquest.com': 'ProQuest',
    'infobase.com': 'Infobase',
    'sciencedirect.com': 'ScienceDirect',
    'history.com': 'History.com',
    'smithsonianmag.com': 'Smithsonian Magazine',
    'allsides.com': 'AllSides',
    'factcheck.org': 'FactCheck.org',
    'snopes.com': 'Snopes',
    'act.org': 'ACT',
    'commonapp.org': 'Common App',
    'studentaid.gov': 'Federal Student Aid',
    'ets.org': 'ETS',
    'testnav.com': 'TestNav',
    'pearsonaccessnext.com': 'PearsonAccess',
    'cambiumast.com': 'Cambium (ILEARN)',
    'ivytech.edu': 'Ivy Tech',
    'purdue.edu': 'Purdue',
    'pfw.edu': 'Purdue Fort Wayne',
    'iu.edu': 'Indiana University',
    'bls.gov': 'Occupational Outlook',
    'careeronestop.org': 'CareerOneStop',
    'firstinspires.org': 'FIRST',
    'wpilib.org': 'WPILib',
    'chiefdelphi.com': 'Chief Delphi',
    'thebluealliance.com': 'The Blue Alliance',
    'statbotics.io': 'Statbotics',
    'vexrobotics.com': 'VEX Robotics',
    'vexcode.cloud': 'VEXcode',
    'robotevents.com': 'RobotEvents',
    'google.com': 'Google', 'respondus.com': 'LockDown Browser', 'instructure.com': 'Canvas', 'schoology.com': 'Schoology',
    'powerschool.com': 'PowerSchool', 'clever.com': 'Clever', 'classlink.com': 'ClassLink', 'office.com': 'Microsoft 365',
    'microsoft365.com': 'Microsoft 365', 'khanacademy.org': 'Khan Academy', 'desmos.com': 'Desmos', 'geogebra.org': 'GeoGebra',
    'deltamath.com': 'DeltaMath', 'ixl.com': 'IXL', 'ck12.org': 'CK-12', 'phet.colorado.edu': 'PhET', 'mathsisfun.com': 'Math is Fun',
    'wolframalpha.com': 'Wolfram Alpha', 'wikipedia.org': 'Wikipedia', 'britannica.com': 'Britannica', 'commonlit.org': 'CommonLit',
    'newsela.com': 'Newsela', 'readworks.org': 'ReadWorks', 'noredink.com': 'NoRedInk', 'turnitin.com': 'Turnitin',
    'owl.purdue.edu': 'Purdue OWL', 'merriam-webster.com': 'Merriam-Webster', 'jstor.org': 'JSTOR', 'ebsco.com': 'EBSCO',
    'gale.com': 'Gale', 'loc.gov': 'Library of Congress', 'archives.gov': 'National Archives', 'soraapp.com': 'Sora',
    'overdrive.com': 'OverDrive', 'nasa.gov': 'NASA', 'noaa.gov': 'NOAA', 'si.edu': 'Smithsonian',
    'nationalgeographic.com': 'National Geographic', 'pbslearningmedia.org': 'PBS LearningMedia', 'ted.com': 'TED',
    'quizlet.com': 'Quizlet', 'edpuzzle.com': 'Edpuzzle', 'nearpod.com': 'Nearpod', 'peardeck.com': 'Pear Deck', 'kahoot.it': 'Kahoot!',
    'wayground.com': 'Wayground', 'formative.com': 'Formative', 'savvasrealize.com': 'Savvas Realize', 'mheducation.com': 'McGraw Hill',
    'hmhco.com': 'HMH', 'code.org': 'Code.org', 'scratch.mit.edu': 'Scratch', 'typing.com': 'Typing.com',
    'collegeboard.org': 'College Board', 'canva.com': 'Canva', 'padlet.com': 'Padlet', 'dictionary.com': 'Dictionary.com',
    'thesaurus.com': 'Thesaurus.com', 'pearson.com': 'Pearson'
  };
  const REASON_TEXT = {
    list: 'Not on list', restricted: 'Restricted', proxy: 'Proxy blocked', cloak: 'Hidden page blocked', games: 'Games page blocked', embed: 'Embed blocked',
    system: 'Browser page closed', local: 'Local file blocked', source: 'cwOS files protected', download: 'Download blocked',
    admin: 'Wrong admin code', search: 'Search stopped', lookalike: 'Fake site blocked', loophole: 'Google shortcut blocked', adaptive: 'Protection changed', shortcut: 'Shortcut blocked'
  };
  const ATTEMPT_TEXT = { proxy: 'Proxy', cloak: 'Hidden page', vpn: 'VPN site', games: 'Games page', unenroll: 'Chromebook exploit search', search: 'Bypass search', system: 'Browser page', loophole: 'Google loophole', shortcut: 'Developer tools shortcut' };

  // Must match VERSION in background.js. If they differ, Chrome is still running an older
  // cwOS background after an update, and cwOS reloads itself once to finish the update.
  const ROS_VERSION = '2.12.0';
  // If they differ, Chrome is still running the old background worker after the files
  // were replaced. cwOS doesn't reload itself, because a reload at the wrong moment can
  // leave the extension off. It shows a banner instead, and an admin can finish the update.
  let staleBackground = false;
  function finishUpdate(bgVersion) {
    staleBackground = bgVersion !== ROS_VERSION;
    const bar = $('updateBar');
    if (bar) bar.hidden = !staleBackground;
    return false;
  }

  const SWITCH_UI = [
    { group: 'Access' },
    { key: 'autoBlock', title: 'Auto-block unlisted sites', desc: 'Anything not on your lists is blocked. Off means audit only.' },
    { key: 'defaultSites', title: 'cwOS default school sites', desc: 'About 130 common school sites, school systems and government sources.' },
    { key: 'takeover', title: 'Take over Chrome', desc: 'cwOS opens when Chrome starts, and new tabs open cwOS instead of Chrome’s page.' },
    { key: 'lockdown', needs: 'takeover', title: 'Lockdown environment', desc: 'One cwOS window: new windows fold back in, and cwOS reopens if it’s closed.' },
    { key: 'kioskFullscreen', needs: 'takeover', title: 'Full-screen kiosk', desc: 'No address bar or tab strip. Students get around with the cwOS bar instead.' },
    { key: 'quickSettings', title: 'Quick settings', desc: 'Network status, cwOS battery saver, keep screen on, night light and mute tabs, from the status button in the header and on the cwOS bar.' },
    { key: 'autoUpdateRestart', title: 'Install updates when idle', desc: 'cwOS restarts itself to finish an update while the device is idle or locked. Off: updates wait until Chrome restarts.' },
    { key: 'allowScreenshots', title: 'Screenshots', desc: 'Students can save a screenshot of the page from quick settings, into Downloads › cwOS Screenshots. Turn off for tests.' },
    { key: 'lockBrowserPages', title: 'Lock browser pages', desc: 'Closes chrome:// settings, view-source, file:// and data: pages.' },
    { group: 'Groups' },
    { key: 'csGroup', title: 'CS Group on this device', desc: 'Computer science and cybersecurity: CYBER.ORG, CodeHS, GitHub, Replit, CodePen, LeetCode, picoCTF, TryHackMe and about 170 more. Student projects on GitHub Pages, Replit and similar are checked for games and proxies. Also turns on for anyone in a group named CS, CS Group, Computer Science or Cybersecurity.' },
    { group: 'Site packs' },
    { key: 'packMathScience', title: 'Math and science', desc: 'Symbolab, Art of Problem Solving, Brilliant, PubChem, PDB, Zooniverse, oPhysics, Concord and others.' },
    { key: 'packSocialStudies', title: 'Social studies', desc: 'DocsTeach, Facing History, Stanford History Education, Seterra, Ballotpedia, FRED, NGPF and others.' },
    { key: 'packHealthPE', title: 'Health and PE', desc: 'KidsHealth, TeensHealth, MyPlate, MedlinePlus, American Heart Association, Red Cross and others.' },
    { key: 'packCoding', title: 'Coding', desc: 'CodeHS, Codecademy, W3Schools, MDN, Python, MakeCode, micro:bit, Arduino and others.' },
    { key: 'packGameMaking', title: 'Game making', desc: 'PICO-8, Godot (with its downloads), GDevelop, Construct, GameMaker, Unity, free game art.' },
    { key: 'packCreative', title: 'Creative tools', desc: 'Adobe Express, WeVideo, Soundtrap, Photopea, Blender, Figma, Tinkercad, Lucid and others.' },
    { key: 'packLanguages', title: 'Languages', desc: 'Duolingo, Conjuguemos, SpanishDict, WordReference and others.' },
    { key: 'packResearch', title: 'Research and reading', desc: 'Project Gutenberg, LitCharts, EasyBib, Zotero, ProQuest, World Book and others.' },
    { key: 'packCollege', title: 'College and careers', desc: 'ACT, Common App, FAFSA, TestNav, Ivy Tech, Purdue, IU and others.' },
    { key: 'packRobotics', title: 'Robotics', desc: 'FIRST, WPILib, Chief Delphi, The Blue Alliance, VEX and others.' },
    { key: 'packNews', title: 'News', desc: 'The New York Times, Wall Street Journal, Washington Post, AP, Reuters, NPR, BBC, Fox News, CNN, The Economist, science news, and Indiana and Fort Wayne local news. On by default.' },
    { group: 'Content' },
    { key: 'blockAiChat', title: 'Block AI chat sites', desc: 'ChatGPT, Claude, Gemini, Perplexity, Character.AI and others.' },
    { key: 'blockSocial', title: 'Block social media', desc: 'TikTok, Instagram, Snapchat, Facebook, X, Discord, Reddit and others.' },
    { key: 'blockGames', title: 'Block game sites', desc: 'Coolmath, Poki, CrazyGames, Roblox, .io games and others.' },
    { key: 'blockMessaging', title: 'Block web messaging and random chat', desc: 'Telegram Web, Kik, Omegle-style chat sites and others.' },
    { key: 'blockMusic', title: 'Block music streaming', desc: 'Spotify, Apple Music, YouTube Music, Amazon Music, Pandora, SoundCloud and others. Off: they open.' },
    { key: 'blockStreaming', title: 'Block video streaming', desc: 'Netflix, Hulu, Disney+, Max, Prime Video, Twitch, Vimeo and others. Off: they open.' },
    { key: 'blockShopping', title: 'Block shopping', desc: 'Amazon, eBay, Walmart, Target, Etsy, Temu, Shein and others. Off: they open.' },
    { key: 'blockVpn', title: 'Block VPN and unblocker sites', desc: 'NordVPN, ExpressVPN, Proton VPN, Psiphon, Hola and others.' },
    { key: 'blockGoogleSites', title: 'Block Google Sites', desc: 'sites.google.com pages, often used to host unblocked games.' },
    { key: 'closeGoogleLoopholes', title: 'Close Google loopholes', desc: 'Google Lens, Google’s AMP viewer (other sites shown from google.com), Google’s built-in games (Snake, Pac-Man, playable Doodles), Arts & Culture games and Play games and movies.' },
    { key: 'blockTranslateProxy', title: 'Block Google Translate as a proxy', desc: 'Stops whole websites being opened through Translate. Normal translating still works.' },
    { group: 'Protection' },
    { key: 'blockProxies', title: 'Block proxies and unblockers', desc: 'Known proxy sites and pages running proxy code.' },
    { key: 'blockCloaking', title: 'Block hidden pages', desc: 'Stops about:blank and blob: pages that hide other sites.' },
    { key: 'blockHiddenEmbeds', title: 'Block sites hidden in Google Sites', desc: 'Google Sites and Apps Script pages can’t show unapproved sites inside them. YouTube still works unless it’s blocked.' },
    { key: 'adaptiveProtection', title: 'Adaptive protection', desc: 'Repeated attempts to get around cwOS tighten protection for a while (more page checks, then downloads paused). Fades back to normal on its own.' },
    { key: 'blockLookalikes', title: 'Block fake and mistyped sites', desc: 'Stops addresses made to look like approved sites (g00gle.com, khanacadmey.org) and suggests the real one.' },
    { key: 'blockBypassSearches', title: 'Stop searches for ways around the filter', desc: 'Google and YouTube searches like “unblocked games” or “bypass GoGuardian”. Normal research isn’t affected.' },
    { key: 'scanStudentPages', title: 'Detect unblocked games pages', desc: 'Checks published Google Sites, Apps Script and Docs pages for unblocked-games and proxy hubs.' },
    { key: 'blockDownloads', title: 'Block risky download types', desc: 'Cancels the file types listed below.' },
    { key: 'blockAllDownloads', title: 'Block all downloads', desc: 'No files can be downloaded at all.' },
    { group: 'Search' },
    { key: 'hideAiOverviews', title: 'AI Overviews off', desc: 'Google searches open on the Web results view, which has no AI Overview, and any AI Overview box is hidden. Also set Google’s own Search experience to Web in the Admin console when it reaches your school. cwOS keeps covering signed-out and non-school accounts.' },
    { key: 'blockAiMode', title: 'Block AI Mode', desc: 'AI Mode, step-by-step homework answers and Web Guide go back to normal results, and their tabs and “Dive deeper” buttons are hidden. Works on its own, so you can allow AI Overviews and still block AI Mode.' },
    { key: 'rosResults', title: 'cwOS results page', desc: 'Google web results shown in cwOS’s own layout, with the scope tabs, pages and protections in view. Students can switch back to Google’s layout for a tab.' },
    { key: 'filterSearchResults', title: 'Limit Google results', desc: 'Hides results for sites that aren’t approved.' },
    { key: 'hideSearchRecommendations', title: 'Hide Google recommendations', desc: 'People also ask, related and trending searches, short videos and forum carousels. Results and typed suggestions stay.' },
    { key: 'safeSearch', title: 'Force SafeSearch', desc: 'Google searches always filter explicit results.' },
    { key: 'blockOtherSearch', title: 'Block other search engines', desc: 'Bing, DuckDuckGo, Yahoo, Brave, Yandex and others, so searching stays on filtered Google.' },
    { key: 'strictOtherSearch', title: 'Strict safe search on other engines', desc: 'If other engines are allowed: Bing strict, DuckDuckGo safe search, Yahoo strict.' },
    { group: 'YouTube' },
    { key: 'blockYouTube', title: 'Block YouTube', desc: 'All of YouTube, YouTube Music and YouTube Kids, including videos embedded in other sites. Off: YouTube opens.' },
    { key: 'youtubeRestricted', title: 'Restricted Mode', desc: 'Forces YouTube’s strict Restricted Mode.' },
    { key: 'youtubeEmbedRedirect', title: 'Embed links open as YouTube', desc: 'youtube.com/embed and youtube-nocookie.com links opened as a page go to the normal YouTube page, so Restricted Mode and these YouTube settings still apply.' },
    { key: 'youtubeInLearningApps', title: 'YouTube in learning tools', desc: 'With YouTube blocked, videos inside Classroom, Khan Academy, Edpuzzle, Nearpod and similar tools still play. Videos in Docs, Slides, Sites and other pages stay blocked.' },
    { key: 'blockYouTubeFrontends', title: 'Block YouTube look-alikes', desc: 'Invidious, Piped and other sites that play YouTube videos outside YouTube, to get around blocks and Restricted Mode.' },
    { key: 'youtubeHideComments', title: 'Hide comments', desc: 'No comment sections under videos.' },
    { key: 'youtubeHideShorts', title: 'Hide Shorts', desc: 'Shorts shelves are hidden and Shorts links open as normal videos.' },
    { key: 'youtubeFocus', title: 'Focus mode', desc: 'No recommendations on the home page, beside videos or at the end.' },
    { group: 'Music' },
    { key: 'musicNoExplicit', title: 'Hide explicit songs', desc: 'Spotify, YouTube Music, Apple Music and Amazon Music: explicit tracks are hidden and skipped.' },
    { key: 'musicHideLyrics', title: 'Hide lyrics', desc: 'Lyrics panels in music players, plus lyrics sites like Genius and AZLyrics.' },
    { group: 'Students' },
    { key: 'allowRequests', title: 'Students can request sites', desc: 'Shows “Request access” on the blocked page.' },
    { key: 'studentShortcuts', title: 'Students can add shortcuts', desc: 'Their own quick links to approved sites.' },
    { key: 'showHistory', title: 'Show History and Downloads', desc: 'Students can see their own history and downloads in cwOS.' },
    { key: 'blockRightClick', title: 'Block right-click on websites', desc: 'Turns off the right-click menu on web pages.' },
    { key: 'blockChromeShortcuts', title: 'Block Chrome keyboard shortcuts', desc: 'Developer tools (F12, Ctrl+Shift+I), view source, save page, history, downloads, bookmarks, the address bar and the Chrome menu. Sites still get their own shortcuts, so Ctrl+H in Google Docs still opens find and replace.' },
    { group: 'System' },
    { key: 'bootAnimation', title: 'Startup sequence', desc: 'Plays when Chrome starts, when cwOS opens a new window and after the screen is unlocked.' }
  ];
  const SWITCH_KEYS = SWITCH_UI.filter((s) => s.key).map((s) => s.key);
  const VIEWS = { home: 'Home', sites: 'Approved sites', shortcuts: 'Shortcuts', history: 'History', downloads: 'Downloads', tabs: 'Tabs', bookmarks: 'Bookmarks', extensions: 'Extensions', controls: 'Controls', settings: 'Settings', admin: 'Admin' };
  const VENDOR_EXT = /lightspeed|goguardian|securly|hapara|linewize|gaggle|iboss|respondus|lockdown|aristotle|read&write|texthelp/i;

  const ICON = {
    sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    muted: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
    block: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="m6.5 6.5 11 11"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.5"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M7 4h10v16l-5-3.5L7 20z"/></svg>',
    go: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h1zm2 0h6V7a3 3 0 0 0-6 0v3z"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13 3.5V8h5"/></svg>'
  };

  let data = null;          // last getState response
  let state = null;
  let shortcuts = [];
  let historyItems = [];
  let currentView = 'home';
  let deviceWord = 'Chromebook';
  try { chrome.runtime.getPlatformInfo((info) => { if (info && info.os !== 'cros') { deviceWord = 'computer'; document.querySelectorAll('[data-device]').forEach((n) => { n.textContent = n.textContent.replace(/Chromebook/g, 'computer'); }); } }); } catch {}
  let prefs = {};

  /* ================= Helpers ================= */
  function domainMatches(host, d) { return host === d || host.endsWith('.' + d); }
  function hostOf(url) { try { return new URL(url).hostname.toLowerCase(); } catch { return ''; } }
  function cleanHost(url) { return hostOf(url).replace(/^www\./, ''); }
  function canOpen(url) {
    if (!state) return false;
    const h = hostOf(url);
    if (!h || !/^https?:/.test(url)) return false;
    if (state.blocked.some((d) => domainMatches(h, d))) return false;
    return state.mode !== 'enforce' || state.allowed.some((d) => domainMatches(h, d));
  }
  // Site icons come from Google's favicon service (works for sites never visited), with
  // Chrome's own icon cache and a letter as fallbacks.
  function favicon(url) {
    const h = hostOf(url);
    return h ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(h)}&sz=64` : '';
  }
  function icoFor(url, label) {
    const ico = el('span', 'ico');
    const img = el('img');
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    let tried = 0;
    img.onerror = () => {
      if (tried++ === 0) img.src = chrome.runtime.getURL(`/_favicon/?pageUrl=${encodeURIComponent(url)}&size=32`);
      else ico.replaceChildren(el('b', '', (label || '?')[0].toUpperCase()));
    };
    img.src = favicon(url) || chrome.runtime.getURL(`/_favicon/?pageUrl=${encodeURIComponent(url)}&size=32`);
    ico.append(img);
    return ico;
  }
  function ago(ts) {
    const m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return 'Just now';
    if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h} h ago`;
    return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' });
  }
  const timeOf = (ts) => new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  function dayLabel(ts) {
    const d = new Date(ts), t = new Date();
    const y = new Date(); y.setDate(t.getDate() - 1);
    if (d.toDateString() === t.toDateString()) return 'Today';
    if (d.toDateString() === y.toDateString()) return 'Yesterday';
    return d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  }
  function size(bytes) {
    if (!(bytes > 0)) return '';
    const u = ['B', 'KB', 'MB', 'GB'];
    let i = 0;
    while (bytes >= 1024 && i < u.length - 1) { bytes /= 1024; i++; }
    return `${bytes.toFixed(bytes < 10 && i ? 1 : 0)} ${u[i]}`;
  }
  const niceName = (d) => NICE[d] || d.split('.')[0].replace(/^./, (c) => c.toUpperCase());

  function tile(label, url, sub, onRemove) {
    const a = el('a', 'tile');
    a.href = url;
    const txt = el('span', 'txt');
    txt.append(el('span', 'name', label), el('span', 'dom', sub));
    a.append(icoFor(url, label), txt);
    if (onRemove) {
      const rm = el('button', 'rm');
      rm.type = 'button';
      rm.title = 'Remove';
      rm.innerHTML = ICON.x;
      rm.addEventListener('click', (e) => { e.preventDefault(); onRemove(); });
      a.append(rm);
    }
    return a;
  }
  function rowItem({ href, icon, title, sub, right, rightEl }) {
    const r = el(href ? 'a' : 'div', 'row-item');
    if (href) r.href = href;
    r.append(icon);
    const t = el('div', 't');
    t.append(el('b', '', title), el('span', '', sub));
    r.append(t);
    if (right) r.append(el('time', '', right));
    if (rightEl) r.append(rightEl);
    return r;
  }
  function railItem(badgeHtml, badgeCls, title, sub) {
    const row = el('div', 'item');
    const badge = el('span', 'badge ' + (badgeCls || ''));
    badge.innerHTML = badgeHtml;
    const t = el('div', 't');
    t.append(el('b', '', title), el('span', '', sub));
    row.append(badge, t);
    return row;
  }
  function siteList() {
    return state.allowed
      .filter((d) => !HIDDEN_TILES.has(d))
      .map((d) => ({ label: niceName(d), url: 'https://' + (d === 'google.com' ? 'www.google.com' : d), domain: d }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  /* ================= Startup ================= */
  async function type(target, text, speed, skip) {
    for (const ch of text) {
      if (skip()) { target.textContent = text; return; }
      target.textContent += ch;
      await wait(speed);
    }
  }

  // Plays when: Chrome starts, cwOS opens a new window (?boot=1), the screen is unlocked,
  // or the student presses "Play now". Not on every new tab.
  async function shouldBoot(enabled) {
    if (!enabled || panelOnly || params.has('noboot')) return false;
    if (params.has('boot')) return true;
    try {
      const { bootAt = 0, bootPending = false } = await chrome.storage.session.get(['bootAt', 'bootPending']);
      return bootPending || !bootAt;
    } catch { return false; }
  }

  /* ---------- Grid background with pulses travelling along the lines ---------- */
  let accCache = '', accAt = 0;
  const accentRgb = () => {
    if (!accCache || performance.now() - accAt > 500) { accCache = getComputedStyle(document.documentElement).getPropertyValue('--baby-rgb').trim() || '159, 212, 255'; accAt = performance.now(); }
    return accCache;
  };
  function gridPulse(canvas, { cell = 44, pulses = 7, line = 0.045, glow = 0.55, speed = 90, still = false } = {}) {
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    let w = 0, h = 0, raf = 0, last = 0, running = true;
    // Sized from the canvas itself, not the window: the hero can be hidden (another view
    // open, the startup screen on top) or change height without the window resizing, which
    // used to leave a 0-pixel or stretched grid until the next window resize.
    const resize = () => {
      const nw = canvas.clientWidth, nh = canvas.clientHeight;
      if (!nw || !nh || (nw === w && nh === h)) return;
      w = nw; h = nh;
      canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ps = ps.filter((p) => p.x < w + cell && p.y < h + cell);
      if (still || !running) drawGrid();
    };
    const cols = () => Math.ceil(w / cell) + 1, rows = () => Math.ceil(h / cell) + 1;
    const rnd = (n) => Math.floor(Math.random() * n);
    const spawn = () => {
      const horizontal = Math.random() < 0.5;
      return {
        x: horizontal ? 0 : rnd(cols()) * cell,
        y: horizontal ? rnd(rows()) * cell : 0,
        dx: horizontal ? 1 : 0, dy: horizontal ? 0 : 1,
        len: 50 + Math.random() * 70, v: speed * (0.7 + Math.random() * 0.6), trail: [], life: 0
      };
    };
    let ps = [];
    // On light backgrounds the grid and its pulses are toned down, so they read as texture.
    const tone = () => (document.documentElement.dataset.tone === 'light' ? 0.55 : 1);
    function drawGrid() {
      ctx.clearRect(0, 0, w, h);
      const acc = accentRgb();
      ctx.strokeStyle = `rgba(${acc},${line * tone()})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0.5; x < w; x += cell) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
      for (let y = 0.5; y < h; y += cell) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
      ctx.stroke();
    }
    const step = (t) => {
      if (!running) return;
      if (!w || !h) { resize(); raf = requestAnimationFrame(step); return; }
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      drawGrid();
      const acc = accentRgb();
      for (const p of ps) {
        const before = { x: p.x, y: p.y };
        p.x += p.dx * p.v * dt; p.y += p.dy * p.v * dt; p.life += dt;
        // Turn now and then when crossing an intersection.
        const cx = Math.round(p.x / cell) * cell, cy = Math.round(p.y / cell) * cell;
        const crossed = (p.dx && Math.floor(before.x / cell) !== Math.floor(p.x / cell)) || (p.dy && Math.floor(before.y / cell) !== Math.floor(p.y / cell));
        if (crossed && Math.random() < 0.28) {
          p.trail.push({ x: cx, y: cy });
          p.x = cx; p.y = cy;
          const turn = Math.random() < 0.5 ? 1 : -1;
          [p.dx, p.dy] = p.dx ? [0, turn] : [turn, 0];
        }
        p.trail.push({ x: p.x, y: p.y });
        // Keep only enough points for the tail length.
        let len = 0;
        for (let i = p.trail.length - 1; i > 0; i--) {
          len += Math.abs(p.trail[i].x - p.trail[i - 1].x) + Math.abs(p.trail[i].y - p.trail[i - 1].y);
          if (len > p.len) { p.trail.splice(0, i - 1); break; }
        }
        const head = p.trail[p.trail.length - 1], tail = p.trail[0];
        const g = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
        g.addColorStop(0, `rgba(${acc},0)`);
        const gl = glow * (tone() < 1 ? 0.4 : 1);
        g.addColorStop(1, `rgba(${acc},${gl})`);
        ctx.strokeStyle = g; ctx.lineWidth = 1.2;
        ctx.beginPath();
        p.trail.forEach((pt, i) => (i ? ctx.lineTo(pt.x + 0.5, pt.y + 0.5) : ctx.moveTo(pt.x + 0.5, pt.y + 0.5)));
        ctx.stroke();
        ctx.fillStyle = `rgba(${acc},${Math.min(1, gl * 1.4)})`;
        ctx.fillRect(head.x - 0.5, head.y - 0.5, 2, 2);
      }
      ps = ps.filter((p) => p.x > -cell && p.y > -cell && p.x < w + cell && p.y < h + cell && p.life < 30);
      while (ps.length < pulses) ps.push(spawn());
      raf = requestAnimationFrame(step);
    };
    resize();
    addEventListener('resize', resize);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    if (still) { running = false; resize(); drawGrid(); }
    else raf = requestAnimationFrame(step);
    return {
      stop() { running = false; cancelAnimationFrame(raf); removeEventListener('resize', resize); ro.disconnect(); },
      pause(v) {
        if (still) { resize(); return drawGrid(); }
        if (v) { running = false; cancelAnimationFrame(raf); }
        else if (!running) { running = true; last = 0; resize(); raf = requestAnimationFrame(step); }
      }
    };
  }

  /* ---------- Secure boot: real checks, real results ---------- */
  const timeout = (p, ms, fallback) => Promise.race([p, new Promise((r) => setTimeout(() => r(fallback), ms))]);
  function loadImage(src) {
    return new Promise((res) => { const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = src; });
  }
  function bootSteps() {
    let diag = null;
    return [
      ['Checking network', async () => {
        const t = performance.now();
        try { await fetch('https://www.google.com/generate_204', { mode: 'no-cors', cache: 'no-store' }); return ['ok', `online, ${Math.round(performance.now() - t)} ms`]; }
        catch { return ['warn', 'offline, using saved lists']; }
      }],
      ['Loading school policy', async () => {
        const res = await chrome.runtime.sendMessage({ type: 'refresh' });
        if (res && res.state) state = res.state;
        return ['ok', state ? state.orgName : 'defaults'];
      }],
      ['Syncing class lists', async () => {
        diag = await chrome.runtime.sendMessage({ type: 'diagnostics' });
        if (!state.hasBackend) return ['skip', 'no Sheet set up'];
        return diag && diag.remoteError ? ['warn', 'Sheet offline, saved copy'] : ['ok', 'Sheet synced'];
      }],
      ['Loading approved sites', async () => ['ok', `${siteList().length} sites, ${state.groups.length} groups`]],
      ['Applying site rules', async () => {
        const n = (diag && diag.ruleIds.length) || 0;
        return n ? ['ok', `${n} rules active`] : (state.paused ? ['warn', 'paused by admin'] : ['warn', 'no rules']);
      }],
      ['Turning on protection', async () => {
        const keys = ['blockProxies', 'blockCloaking', 'blockHiddenEmbeds', 'scanStudentPages', 'lockBrowserPages', 'blockDownloads'];
        const on = keys.filter((k) => state.switches[k]).length;
        return [on === keys.length ? 'ok' : 'warn', `${on} of ${keys.length} on, ${state.blocked.length} sites restricted`];
      }],
      ['Setting up search filters', async () => {
        const keys = ['hideAiOverviews', 'blockAiMode', 'filterSearchResults', 'safeSearch', 'youtubeRestricted'];
        const on = keys.filter((k) => state.switches[k]).length;
        return ['ok', `${on} of ${keys.length} on`];
      }],
      ['Checking classroom tools', async () => {
        try {
          const exts = await chrome.management.getAll();
          const tools = exts.filter((e) => e.id !== chrome.runtime.id && e.enabled && (VENDOR_EXT.test(e.name) || (state.trustedExtensions || []).includes(e.id)));
          return ['ok', tools.length ? tools.map((e) => e.name.split(/[ (]/)[0]).slice(0, 2).join(', ') + (tools.length > 2 ? ` +${tools.length - 2}` : '') : 'none installed'];
        } catch { return ['skip', 'not available']; }
      }],
      ['Loading your profile', async () => {
        // OAuth if it's set up, otherwise the student's Google account.
        const res = await timeout(chrome.runtime.sendMessage({ type: 'refreshProfile' }), 3000, null);
        if (res && res.state) state = res.state;
        if (state.photo) await timeout(loadImage(state.photo), 1500, false);
        return [state.fullName ? 'ok' : 'skip', state.fullName || 'not signed in'];
      }],
      ['Preparing your apps', async () => {
        const urls = [...state.pinned.map((p) => p.url), ...shortcuts.map((s2) => s2.url)].slice(0, 12);
        const loaded = await timeout(Promise.all(urls.map((u) => loadImage(favicon(u)))), 2500, []);
        return ['ok', `${loaded.filter(Boolean).length} icons`];
      }],
      ['Loading recent pages', async () => {
        if (state.switches.showHistory === false) return ['skip', 'turned off'];
        await loadHistory();
        return ['ok', `${historyItems.length} pages`];
      }],
      ['Finishing up', async () => {
        const locked = !(diag && diag.admin && diag.admin.unlocked);
        return ['ok', `${state.mode === 'enforce' ? 'protected' : 'audit mode'}, admin ${locked ? 'locked' : 'unlocked'}`];
      }]
    ];
  }

  let booting = false;
  let bootGrid = null;

  /* ---------- Startup ----------
   * The cwOS logo (and the school's, if it has one) settles in. The checks card slides out
   * from behind it; every line is a real check with its real result. When they're done the
   * same card turns into the welcome, then tucks back behind the logo and cwOS fades up.
   * Only Esc skips.
   */
  const ICON_WARN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 6v8M12 18.5v.1"/></svg>';
  const ICON_SKIP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M7 12h10"/></svg>';
  function greetingWord() {
    const h = new Date().getHours();
    return h < 5 ? 'Hi' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  }
  // Grow or shrink the card to fit what's in it now.
  async function settleHeight(card, change, calm) {
    const from = card.offsetHeight;
    card.style.height = from + 'px';
    change();
    card.style.height = 'auto';
    const to = card.offsetHeight;
    card.style.height = from + 'px';
    void card.offsetHeight;
    card.style.height = to + 'px';
    await wait(calm ? 0 : 560);
    card.style.height = '';
  }
  async function boot(enabled, force) {
    const app = $('app');
    if (booting) return;
    if (!force && !(await shouldBoot(enabled))) { app.classList.add('ready'); return; }
    booting = true;
    try { chrome.storage.session.set({ bootAt: Date.now(), bootPending: false }); } catch {}
    if (params.has('boot')) history.replaceState(null, '', location.pathname + location.hash);

    const b = $('boot');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || prefs.reduceMotion;
    let quick = calm || prefs.bootMode === 'quick';
    if (!force && prefs.bootMode === 'daily') {
      const day = new Date().toDateString();
      try { const { bootDay } = await chrome.storage.local.get('bootDay'); if (bootDay === day) quick = true; else chrome.storage.local.set({ bootDay: day }); } catch {}
    }
    let skipped = false;
    // Only Esc skips. Clicks and other keys are ignored so the startup can't be skipped by accident.
    const onKey = (e) => { if (!b.hidden && e.key === 'Escape') { e.preventDefault(); skipped = true; } };
    addEventListener('keydown', onKey, true);
    const pause = (ms) => (skipped ? Promise.resolve() : wait(ms));

    // Reset everything from the last run.
    b.className = 'boot bt' + (calm ? ' calm' : '');
    const card = $('btCard');
    card.style.height = '';
    $('btChecks').hidden = false; $('btChecks').classList.remove('fade');
    $('btWelcomeBox').hidden = true; $('btWelcomeBox').classList.remove('in');
    $('btLog').replaceChildren(); $('btBar').style.width = '0%'; $('btCount').textContent = '';
    $('btVer').textContent = `Classward ${chrome.runtime.getManifest().version.replace(/\.0$/, '')}`;
    $('btOrg').textContent = state ? state.orgName : '';
    renderBrand();

    app.classList.remove('ready', 'reveal');
    app.classList.add('pre');
    b.hidden = false;
    if (!calm) { if (bootGrid) bootGrid.stop(); bootGrid = gridPulse($('bootCanvas'), { cell: 56, pulses: 3, line: 0.028, glow: 0.2, speed: 60 }); }

    // 1. The logo settles in, then the card slides out from behind it.
    await wait(40);
    b.classList.add('on');
    if (quick) b.classList.add('open');
    else {
      await pause(1100);
      b.classList.add('open');
      await pause(500);
    }

    // 2. Real checks.
    const steps = bootSteps();
    const items = steps.map(([label]) => {
      const item = el('li', 'bt-item pending');
      const st = el('span', 'bt-st wait');
      const dt = el('span', 'dt', '');
      item.append(st, el('span', 'lb', label), dt);
      $('btLog').append(item);
      return { item, st, dt };
    });
    let warned = 0;
    for (let i = 0; i < steps.length; i++) {
      const [, run] = steps[i];
      const { item, st, dt } = items[i];
      item.classList.remove('pending');
      st.className = 'bt-st run';
      $('btCount').textContent = `${i + 1} of ${steps.length}`;
      const ts = performance.now();
      let result;
      try { result = await timeout(run(), 4000, ['warn', 'timed out']); } catch { result = ['warn', 'failed']; }
      // A little uneven, like real work: quick checks still register.
      const took = performance.now() - ts;
      const floor = 110 + Math.random() * 90;
      if (!skipped && !quick && took < floor) await wait(floor - took);
      st.className = 'bt-st ' + result[0];
      st.innerHTML = result[0] === 'ok' ? ICON.check : result[0] === 'warn' ? ICON_WARN : ICON_SKIP;
      dt.textContent = result[1];
      item.classList.add('done');
      if (result[0] === 'warn') warned++;
      $('btBar').style.width = Math.round(((i + 1) / steps.length) * 100) + '%';
      $('btOrg').textContent = state ? state.orgName : '';
    }
    $('btHead').textContent = warned ? `Ready, with ${warned} thing${warned === 1 ? '' : 's'} to check later` : 'All set';
    $('btCount').textContent = '';
    await pause(quick ? 250 : 650);

    // 3. The same card becomes the welcome.
    const name = state && state.name;
    const full = (state && (state.fullName || state.name)) || '';
    $('btInit').textContent = full.split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
    const ph = $('btPhoto');
    ph.hidden = true;
    if (state && state.photo) {
      ph.referrerPolicy = 'no-referrer';
      ph.onload = () => { ph.hidden = false; };
      ph.onerror = () => { ph.hidden = true; };
      ph.src = state.photo;
    }
    $('btAvatar').hidden = !(state && (state.photo || full));
    $('btWelcome').textContent = name ? `${greetingWord()}, ${name}.` : `${greetingWord()}.`;
    $('btWsub').textContent = [new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }), state ? state.orgName : ''].filter(Boolean).join(' · ');
    const facts = [];
    if (state) {
      facts.push([ICON.check, state.paused ? 'cwOS is paused' : state.mode === 'enforce' ? 'Protection on' : 'Audit mode']);
      facts.push([ICON.check, `${siteList().length} sites ready`]);
      if (state.groups.length) facts.push([ICON.check, state.groups.length === 1 ? state.groups[0] : `${state.groups.length} groups`]);
      else if (shortcuts.length) facts.push([ICON.check, `${shortcuts.length} shortcut${shortcuts.length === 1 ? '' : 's'}`]);
    }
    $('btFacts').replaceChildren(...facts.map(([ico, t]) => { const f = el('span', 'bt-fact'); f.innerHTML = ico; f.append(t); return f; }));
    $('btFacts').hidden = !facts.length;
    $('btChecks').classList.add('fade');
    await wait(calm || skipped ? 0 : 260);
    await settleHeight(card, () => { $('btChecks').hidden = true; $('btWelcomeBox').hidden = false; }, calm || skipped);
    requestAnimationFrame(() => $('btWelcomeBox').classList.add('in'));
    await pause(quick ? 1000 : 2200);

    // 4. Tuck the card back in and bring cwOS up.
    if (!calm && !skipped) { b.classList.add('tuck'); await wait(420); }
    removeEventListener('keydown', onKey, true);
    app.style.transition = 'none';
    app.classList.remove('pre');
    app.classList.add('reveal');
    void app.offsetWidth;
    app.style.transition = '';
    b.classList.add('exit');
    await wait(calm ? 250 : 650);
    b.hidden = true;
    b.className = 'boot bt';
    if (bootGrid) { bootGrid.stop(); bootGrid = null; }
    booting = false;
    if (state) renderView();
  }

  // Quiet grid on the home hero, paused when the tab isn't visible.
  let heroGrid = null;
  let heroGridReady = false;
  function startHeroGrid() {
    heroGridReady = true;
    // With reduced motion the grid still shows, just without the moving pulses.
    const still = !!(prefs.reduceMotion || prefs.heroAnim === false || matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (heroGrid && heroGrid.still === still) return;
    if (heroGrid) heroGrid.stop();
    heroGrid = gridPulse($('heroCanvas'), { cell: 32, pulses: 3, line: 0.05, glow: 0.4, speed: 60, still });
    heroGrid.still = still;
  }
  document.addEventListener('visibilitychange', () => { if (heroGrid) heroGrid.pause(document.hidden || currentView !== 'home'); });

  /* ================= Rendering ================= */
  function renderChrome() {
    const sw = state.switches;
    const enforce = state.mode === 'enforce';
    $('orgCrumb').textContent = state.orgName;
    const name = state.fullName || state.name || 'Student';
    $('userName').textContent = name;
    $('userEmail').textContent = state.email || 'Not signed in';
    const av = $('avatar');
    const initials = name.split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?';
    if (state.photo) {
      if (!av.querySelector('img') || av.querySelector('img').src !== state.photo) {
        const img = el('img');
        img.alt = '';
        img.referrerPolicy = 'no-referrer';
        img.onerror = () => { av.textContent = initials; };
        img.src = state.photo;
        av.replaceChildren(img);
      }
    } else av.textContent = initials;
    // Student feature switches
    const sh = state.switches.showHistory !== false;
    document.querySelectorAll('.nav[data-go=history], .nav[data-go=downloads]').forEach((n) => { n.hidden = !sh; });
    if (!sh && (currentView === 'history' || currentView === 'downloads')) go('home');

    const pill = $('mode');
    pill.className = 'pill' + (state.paused ? ' paused' : enforce ? '' : ' audit');
    const lvl = (state.adaptive && state.adaptive.level) || 0;
    $('modeText').textContent = state.paused ? 'Paused' : !enforce ? 'Audit mode' : lvl === 2 ? 'Strict protection' : lvl === 1 ? 'Heightened protection' : 'Protected';
    if (lvl && !state.paused) pill.classList.add('raised');
    pill.title = lvl ? 'Protection is turned up for a while because of attempts to get around cwOS. It goes back to normal on its own.' : '';
    $('pausedBanner').hidden = !state.paused;
    if (state.paused) {
      const forever = state.pausedUntil - Date.now() > 24 * 3600e3;
      $('pausedText').textContent = forever ? 'cwOS is paused until Chrome restarts.' : `cwOS is paused until ${timeOf(state.pausedUntil)}.`;
    }

    // Rail: activity
    const blockLog = data.blockLog || [];
    const blocksToday = blockLog.filter((b) => new Date(b.at).toDateString() === new Date().toDateString()).length;
    $('railBadge').hidden = !blocksToday;
    $('railBadge').textContent = blocksToday > 9 ? '9+' : String(blocksToday);
    const acts = enforce || !data.auditLog.length
      ? blockLog.slice(0, 6).map((b) => railItem(ICON.block, ['list', 'download'].includes(b.reason) ? 'gray' : 'red', `${REASON_TEXT[b.reason] || 'Blocked'}: ${b.host}`, ago(b.at)))
      : data.auditLog.slice(0, 6).map((a) => railItem(ICON.eye, 'gray', `Would block ${cleanHost(a.url) || a.url}`, ago(a.at)));
    $('activity').replaceChildren(...(acts.length ? acts : [el('div', 'empty', 'No activity yet')]));

    $('status').replaceChildren(
      railItem(ICON.sync, '', data.remoteError ? 'Sheet offline, using last copy' : 'Lists updated', data.updatedAt ? ago(data.updatedAt) : 'Not loaded'),
      railItem(sw.hideAiOverviews && sw.blockAiMode ? ICON.check : ICON.x, sw.hideAiOverviews || sw.blockAiMode ? '' : 'gray',
        sw.hideAiOverviews && sw.blockAiMode ? 'Google AI off' : sw.hideAiOverviews ? 'AI Overviews off, AI Mode allowed' : sw.blockAiMode ? 'AI Overviews shown, AI Mode off' : 'Google AI allowed', 'Google Search'),
      railItem(sw.blockProxies ? ICON.check : ICON.x, sw.blockProxies ? '' : 'gray', sw.blockProxies ? 'Proxy shield on' : 'Proxy shield off', 'Proxies and unblockers'),
      railItem(sw.lockdown ? ICON.check : ICON.x, sw.lockdown ? '' : 'gray', sw.lockdown ? 'Lockdown on' : 'Lockdown off', sw.kioskFullscreen ? 'Full-screen kiosk' : 'One cwOS window')
    );
    $('groups').replaceChildren(
      ...(state.groups.length
        ? state.groups.map((g, i) => railItem(g[0].toUpperCase(), 'round ' + (i % 2 ? 'gray' : ''), g, 'Group'))
        : [el('div', 'empty', 'Not in any groups')])
    );
    $('updated').textContent = data.updatedAt ? `Lists updated ${ago(data.updatedAt).toLowerCase()}` : '';
  }

  function shortcutsAllowed() { return !state || state.switches.studentShortcuts !== false; }

  // Clocks tick every second; seconds can be turned off in Settings.
  function tickClock() {
    const now = new Date();
    const h24 = prefs && String(prefs.clock24) === 'true';
    const secs = !prefs || prefs.clockSeconds !== false;
    const opts = { hour: h24 ? '2-digit' : 'numeric', minute: '2-digit', hour12: !h24 };
    if (secs) opts.second = '2-digit';
    const big = now.toLocaleTimeString([], opts).replace(/\s?[AP]M$/i, '');
    if (secs) {
      const i = big.lastIndexOf(':');
      $('bigClock').replaceChildren(big.slice(0, i), el('small', 'secs', big.slice(i)));
    } else $('bigClock').textContent = big;
  }
  setInterval(() => { if (!document.hidden) tickClock(); }, 1000);

  /* Updates card in Settings */
  async function renderUpdates(check) {
    if (!$('updCard')) return;
    if (check) { $('updCheck').disabled = true; $('updCheck').textContent = 'Checking…'; }
    const u = await chrome.runtime.sendMessage({ type: check ? 'updCheck' : 'updStatus' }).catch(() => null);
    $('updCheck').disabled = false; $('updCheck').textContent = 'Check for updates';
    if (!u) return;
    const dev = u.installType === 'development';
    const newer = u.latest && cmpVer(u.latest, u.version) > 0;
    const pending = u.pending && cmpVer(u.pending, u.version) > 0;
    $('updTitle').textContent = `cwOS ${u.version}`;
    $('updSub').textContent = pending ? `Version ${u.pending} is downloaded. It installs when the device is idle, or restart cwOS now.`
      : newer ? (dev ? `Version ${u.latest} is out. This copy was loaded by hand, so it can’t update itself.` : `Version ${u.latest} is out. Chrome is downloading it.`)
      : u.error && !u.latest ? `${u.error}.${u.checkedAt ? ' Last checked ' + ago(u.checkedAt) + '.' : ''}`
      : u.checkedAt ? `Up to date · checked ${ago(u.checkedAt)}` : 'Not checked yet';
    $('updDot').className = 'upd-dot ' + (pending || newer ? 'new' : u.error && !u.latest ? 'err' : 'ok');
    $('updApplyRow').hidden = !pending;
    $('updDevRow').hidden = !(dev && newer);
    if (u.zipUrl) $('updDownload').href = u.zipUrl;
    if (u.notesUrl) $('updNotes').href = u.notesUrl;
  }
  const cmpVer = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
  if ($('updCheck')) {
    $('updCheck').addEventListener('click', () => renderUpdates(true));
    $('updApply').addEventListener('click', async () => { $('updApply').disabled = true; toast('Restarting cwOS to finish the update…'); await chrome.runtime.sendMessage({ type: 'updApply' }).catch(() => null); });
    chrome.storage.onChanged.addListener((c, area) => { if (area === 'local' && c.rosUpdate) renderUpdates(false); });
    renderUpdates(false);
  }

  /* Quick settings: the status button in the header (connection + battery). */
  const QS = self.rosQS;
  if (QS) { const st = document.createElement('style'); st.textContent = QS.css; document.head.append(st); }
  const qsSend = (m) => chrome.runtime.sendMessage(m).catch(() => null).then((r) => { if (m.type === 'qsOpen' && r && r.ok) closeQs(); return r; });
  const qsOpts = { beforeShot: () => closeQs(), notify: (t) => toast(t), beforeModal: () => closeQs() };
  // cwOS Home opened from the bar's Bluetooth modal: show it here, where devices can be added.
  let btHash = OPEN_HASH;
  const btFromHash = () => {
    if ((location.hash === '#bluetooth' || btHash === '#bluetooth') && QS) {
      btHash = '';
      if (location.hash === '#bluetooth') history.replaceState(null, '', '#home');
      go('home'); setTimeout(() => QS.openModal('bluetooth', qsSend, qsOpts), 300);
    }
  };
  addEventListener('hashchange', btFromHash); setTimeout(btFromHash, 600);
  function closeQs() { $('qsPanel').hidden = true; $('statBtn').classList.remove('open'); $('statBtn').setAttribute('aria-expanded', 'false'); }
  async function openQs() {
    if (!QS) return;
    if (!$('qsPanel').hidden) return closeQs();
    await QS.render($('qsPanel'), qsSend, qsOpts);
    const r = $('statBtn').getBoundingClientRect();
    $('qsPanel').style.top = (r.bottom + 10) + 'px';
    $('qsPanel').style.right = Math.max(12, innerWidth - r.right - 60) + 'px';
    $('qsPanel').style.setProperty('--nx', Math.round(innerWidth - Math.max(12, innerWidth - r.right - 60) - (r.left + r.width / 2)) + 'px');
    $('qsPanel').hidden = false;
    $('statBtn').classList.add('open'); $('statBtn').setAttribute('aria-expanded', 'true');
  }
  $('statBtn').addEventListener('click', (e) => { e.stopPropagation(); openQs(); });
  self.rosOpenQs = openQs;
  document.addEventListener('click', (e) => { if (!$('qsPanel').hidden && !$('qsPanel').contains(e.target)) closeQs(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('qsPanel').hidden) closeQs(); });
  function drawNet() {
    if (!QS) return;
    const n = QS.netState();
    $('netIco').innerHTML = QS.icon[n.kind === 'off' ? 'wifiOff' : n.kind];
    $('netIco').classList.toggle('off', !n.online);
    $('statBtn').title = `${n.label}${n.speed ? ' · ' + n.speed : ''} · Quick settings`;
  }
  addEventListener('online', () => { drawNet(); toast('Back online'); });
  addEventListener('offline', () => { drawNet(); toast('You’re offline. Your sites load again when you reconnect.', true); });
  if (navigator.connection) navigator.connection.addEventListener('change', drawNet);
  drawNet();
  // Alt+Q opens quick settings (Alt+Shift+S is ChromeOS's own).
  document.addEventListener('keydown', (e) => {
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && (e.key || '').toLowerCase() === 'q') { e.preventDefault(); openQs(); }
  });
  const applyQs = (qs) => { if (QS) QS.applyPage(qs, document.body, document.body); };
  chrome.storage.local.get('qs').then(({ qs }) => applyQs(qs));
  chrome.storage.onChanged.addListener((c, area) => {
    if (area !== 'local' || !c.qs) return;
    applyQs(c.qs.newValue);
    if (!$('qsPanel').hidden && QS) QS.render($('qsPanel'), qsSend, qsOpts);
  });

  // Battery, in the header between the tab count and the protection status (Chromebooks and laptops), with the percent inside it.
  if (navigator.getBattery) navigator.getBattery().then((bt) => {
    const draw = () => {
      const pct = Math.round(bt.level * 100);
      // Desktops report a full, charging "battery" that never changes: leave it out there.
      const fake = bt.charging && bt.level === 1 && bt.chargingTime === 0 && !/CrOS/.test(navigator.userAgent);
      const b = $('heroBatt');
      b.hidden = fake;
      $('heroBattPct').textContent = $('heroBattPct2').textContent = pct;
      $('heroBattIco').style.setProperty('--p', Math.max(0.04, pct / 100));
      b.classList.toggle('charging', bt.charging);
      b.classList.toggle('low', !bt.charging && pct <= 20);
      b.title = bt.charging ? `Charging · ${pct}%` : `Battery · ${pct}%`;
      if (!fake) chrome.runtime.sendMessage({ type: 'qsBattery', level: bt.level, charging: bt.charging }).then((r) => { if (r && r.alert) toast(r.alert, true); }).catch(() => {});
    };
    draw();
    ['levelchange', 'chargingchange', 'chargingtimechange'].forEach((ev) => bt.addEventListener(ev, draw));
  }).catch(() => {});

  function greeting() {
    const h = new Date().getHours();
    const part = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    $('greet').textContent = state.name ? `${part}, ${state.name}` : part;
    $('greetSub').textContent = `${new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })} · ${state.orgName}`;
    const now = new Date();
    const h24 = prefs && String(prefs.clock24) === 'true';
    tickClock();
    $('bigDate').textContent = h24 ? '' : (now.toLocaleTimeString([], { hour: 'numeric', hour12: true }).match(/[AP]M/i)?.[0] || '');
    $('heroKicker').textContent = `cwOS · ${state.orgName.toUpperCase()}`;
    $('greetSub').textContent = `${now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })} · ${state.groups.length ? state.groups.join(', ') : 'Ready for class'}`;
  }

  async function renderHome() {
    startHeroGrid();
    if (heroGrid) heroGrid.pause(false);
    const sw = state.switches;
    const enforce = state.mode === 'enforce';
    greeting();

    $('flags').replaceChildren(
      ...[
        ['AI Overviews off', sw.hideAiOverviews],
        ['AI Mode off', sw.blockAiMode],
        ['SafeSearch on', true],
        ['Results limited to approved sites', sw.filterSearchResults]
      ].map(([t, onx]) => { const f = el('span', 'flag' + (onx ? '' : ' off')); f.append(el('i'), t); return f; })
    );

    const sites = siteList();
    const today = new Date().toDateString();
    const blockedToday = (data.blockLog || []).filter((b) => new Date(b.at).toDateString() === today);
    const onCount = SWITCH_KEYS.filter((k) => sw[k]).length;
    $('stSites').textContent = sites.length;
    $('stSitesSub').textContent = `${state.groups.length} group${state.groups.length === 1 ? '' : 's'} · ${state.pinned.length} pinned`;
    $('stBlockedK').textContent = enforce ? 'Blocked today' : 'Would block';
    $('stBlocked').textContent = enforce ? blockedToday.length : data.auditLog.length;
    $('stBlockedSub').textContent = enforce ? (blockedToday[0] ? `Last: ${blockedToday[0].host}` : 'Nothing blocked') : 'Auto-block is off';
    $('stProt').textContent = `${onCount}/${SWITCH_KEYS.length}`;
    $('stProtSub').textContent = state.paused ? 'Paused by admin' : 'Switches on';

    // App launcher: school pins, then the student's shortcuts, then popular approved sites.
    const appsSeen = new Set();
    const apps = [];
    const pushApp = (label, url, sub) => {
      let key = url;
      try { const u = new URL(url); key = u.hostname.replace(/^www\./, '') + (u.pathname.length > 1 && /docs\.google|drive\.google/.test(u.hostname) ? u.pathname : ''); } catch {}
      if (appsSeen.has(key) || apps.length >= 11) return;
      appsSeen.add(key);
      apps.push({ label, url, sub });
    };
    state.pinned.forEach((p) => pushApp(p.label, p.url, 'school'));
    shortcuts.forEach((sc, i) => pushApp(sc.label, sc.url, i < 9 ? `Alt ${i + 1}` : ''));
    for (const d of ['docs.google.com', 'drive.google.com', 'classroom.google.com', 'khanacademy.org', 'desmos.com', 'quizlet.com']) {
      if (state.allowed.some((a) => d === a || d.endsWith('.' + a))) pushApp(NICE[d] || ({ 'docs.google.com': 'Docs', 'drive.google.com': 'Drive', 'classroom.google.com': 'Classroom' })[d] || d, 'https://' + d, '');
    }
    const appTiles = apps.map((a) => {
      const t = el('a', 'app-tile');
      t.href = a.url;
      t.title = a.label;
      t.append(icoFor(a.url, a.label), el('span', 'name', a.label));
      return t;
    });
    const addApp = el('button', 'app-tile add');
    addApp.type = 'button';
    const plus = el('span', 'ico', '+');
    addApp.append(plus, el('span', 'name', 'Add app'));
    addApp.addEventListener('click', () => go('shortcuts'));
    $('launcher').replaceChildren(...appTiles, ...(shortcutsAllowed() ? [addApp] : []));
    // History-based cards follow the "Show History and Downloads" switch.
    const histOn = state.switches.showHistory !== false;
    document.querySelectorAll('[data-w="recent"], [data-w="downloads"]').forEach((n) => { n.hidden = !histOn; });

    // Approved sites preview
    $('homeSites').replaceChildren(...sites.filter((x) => !appsSeen.has(x.domain)).slice(0, 12).map((s) => tile(s.label, s.url, s.domain)));

    // Recent pages + downloads
    await loadHistory();
    const todayCount = historyItems.filter((h) => new Date(h.lastVisitTime).toDateString() === today).length;
    $('stVisited').textContent = todayCount;
    $('stVisitedSub').textContent = historyItems[0] ? `Last: ${cleanHost(historyItems[0].url)}` : 'No pages yet';
    const recent = historyItems.slice(0, 5).map((h) =>
      rowItem({ href: h.url, icon: icoFor(h.url, h.title), title: h.title || cleanHost(h.url), sub: cleanHost(h.url), right: ago(h.lastVisitTime) })
    );
    $('homeRecent').replaceChildren(...(recent.length ? recent : [el('div', 'empty', 'Pages you visit will show up here.')]));

    const dls = await getDownloads(4);
    $('homeDownloads').replaceChildren(...(dls.length ? dls.map(downloadRow) : [el('div', 'empty', 'No downloads yet.')]));
    if (self.rosWidgets) rosWidgets.update();
  }

  async function checkSite() {
    const q = $('chkInput').value.trim();
    const box = $('chkResult');
    if (!q) { box.hidden = true; return; }
    const res = await chrome.runtime.sendMessage({ type: 'explainUrl', url: q });
    if (!res || !res.title) { box.hidden = true; return; }
    box.hidden = false;
    box.className = 'chk-result ' + res.verdict;
    const icon = res.verdict === 'allowed' ? ICON.check : res.verdict === 'audit' ? ICON.eye : ICON.block;
    const txt = el('div', 'chk-txt');
    txt.append(el('b', '', `${res.verdict === 'allowed' ? 'Opens' : res.verdict === 'audit' ? 'Opens, but is recorded' : 'Blocked'} · ${res.title}`), el('span', 'chk-why', res.detail));
    const ic = el('div', 'chk-icon'); ic.innerHTML = icon;
    const parts = [ic, txt];
    if (res.verdict !== 'blocked' && res.url) {
      const go = el('a', 'btn sm', 'Open'); go.href = res.url; parts.push(go);
    }
    box.replaceChildren(...parts);
  }
  $('chkForm').addEventListener('submit', (e) => { e.preventDefault(); checkSite(); });

  let sitePack = '';
  function renderSitePacks() {
    const packs = state.sitePacks || {};
    const names = Object.keys(packs);
    $('packChips').hidden = !names.length;
    if (sitePack && !packs[sitePack]) sitePack = '';
    $('packChips').replaceChildren(...['', ...names].map((n) => {
      const b = el('button', 'pack-chip' + (n === sitePack ? ' on' : ''), n || 'All sites');
      b.type = 'button';
      if (n) b.append(el('span', '', String(packs[n].length)));
      b.addEventListener('click', () => { sitePack = n; renderSites(); });
      return b;
    }));
  }
  function renderSites() {
    renderSitePacks();
    const f = $('siteFilter').value.trim().toLowerCase();
    const inPack = sitePack ? new Set((state.sitePacks || {})[sitePack] || []) : null;
    const sites = siteList().filter((s) => (!inPack || inPack.has(s.domain)) && (!f || s.label.toLowerCase().includes(f) || s.domain.includes(f)));
    $('sitesSub').textContent = `${siteList().length} sites approved for you${state.groups.length ? ' and your groups' : ''}.`;
    $('pinnedCard').hidden = !state.pinned.length || !!f || !!sitePack;
    $('pinnedTiles').replaceChildren(...state.pinned.map((p) => tile(p.label, p.url, cleanHost(p.url))));
    $('allTitle').textContent = sitePack ? sitePack : 'All approved sites';
    $('allCount').textContent = `${sites.length} sites`;
    $('allTiles').replaceChildren(...(sites.length ? sites.map((s) => tile(s.label, s.url, s.domain)) : [el('div', 'empty', 'No sites match.')]));
  }

  async function loadShortcuts() {
    try { shortcuts = (await rosSecure.get('shortcuts')).shortcuts || []; } catch { shortcuts = []; }
  }
  async function saveShortcuts() {
    await rosSecure.set({ shortcuts });
    renderShortcuts();
  }
  function renderShortcuts() {
    const ok = shortcutsAllowed();
    $('scForm').hidden = !ok;
    if (!ok) $('scMsg').textContent = 'Your school has turned off adding shortcuts.';
    $('scCount').textContent = `${shortcuts.length} of 18`;
    $('scTiles').replaceChildren(
      ...(shortcuts.length
        ? shortcuts.map((s, i) => tile(s.label, s.url, cleanHost(s.url), ok ? () => { shortcuts.splice(i, 1); saveShortcuts(); } : null))
        : [el('div', 'empty', 'No shortcuts yet. Add a doc, class page or site you use a lot.')])
    );
  }

  async function loadHistory(text = '') {
    try {
      const items = await chrome.history.search({ text, startTime: Date.now() - 30 * 86400e3, maxResults: 400 });
      historyItems = items.filter((h) => /^https?:/.test(h.url) && !h.url.startsWith(EXT_BASE)).sort((a, b) => b.lastVisitTime - a.lastVisitTime);
    } catch { historyItems = []; }
  }
  async function renderHistory() {
    await loadHistory($('histFilter').value.trim());
    const list = $('histList');
    list.replaceChildren();
    if (!historyItems.length) { list.append(el('div', 'empty', 'No history yet.')); return; }
    let lastDay = '';
    for (const h of historyItems.slice(0, 300)) {
      const d = dayLabel(h.lastVisitTime);
      if (d !== lastDay) { list.append(el('div', 'day', d)); lastDay = d; }
      list.append(rowItem({ href: h.url, icon: icoFor(h.url, h.title), title: h.title || cleanHost(h.url), sub: cleanHost(h.url), right: timeOf(h.lastVisitTime) }));
    }
  }

  async function getDownloads(limit = 100) {
    try { return await chrome.downloads.search({ orderBy: ['-startTime'], limit }); } catch { return []; }
  }
  function downloadRow(d) {
    const name = (d.filename || '').split(/[\\/]/).pop() || cleanHost(d.finalUrl || d.url) || 'Download';
    const ico = el('span', 'ico');
    ico.innerHTML = ICON.file;
    ico.firstChild.style.cssText = 'width:16px;height:16px;color:var(--baby)';
    const done = d.state === 'complete';
    const tag = el('span', 'tag ' + (done ? (d.exists === false ? '' : 'baby') : d.state === 'interrupted' ? 'red' : ''),
      done ? (d.exists === false ? 'Removed' : size(d.fileSize || d.totalBytes) || 'Done') : d.state === 'interrupted' ? 'Failed' : 'Downloading');
    const r = rowItem({ icon: ico, title: name, sub: `${cleanHost(d.finalUrl || d.url)} · ${ago(new Date(d.startTime).getTime())}`, rightEl: tag });
    if (done && d.exists !== false) {
      r.classList.add('click');
      r.style.cursor = 'pointer';
      r.title = 'Open file';
      r.addEventListener('click', () => { try { chrome.downloads.open(d.id); } catch { chrome.downloads.show(d.id); } });
    }
    return r;
  }
  async function renderDownloads() {
    const dls = await getDownloads();
    $('dlList').replaceChildren(...(dls.length ? dls.map(downloadRow) : [el('div', 'empty', 'No downloads yet.')]));
    const blocked = (data.blockLog || []).filter((b) => b.reason === 'download');
    $('dlBlockedCard').hidden = !blocked.length;
    $('dlBlocked').replaceChildren(...blocked.slice(0, 20).map((b) => {
      const ico = el('span', 'ico');
      ico.innerHTML = ICON.block;
      ico.firstChild.style.cssText = 'width:16px;height:16px;color:var(--stop)';
      return rowItem({ icon: ico, title: decodeURIComponent(b.host), sub: 'Opens as a web page', right: ago(b.at) });
    }));
  }

  let exFilterMode = 'all';
  const PERM_TEXT = {
    tabs: 'See your tabs', history: 'See browsing history', downloads: 'Manage downloads', bookmarks: 'Read bookmarks',
    management: 'See other extensions', storage: 'Save its own data', webNavigation: 'See page navigation',
    declarativeNetRequest: 'Block or redirect sites', webRequest: 'Watch network requests', proxy: 'Change proxy settings',
    identity: 'Know your account', 'identity.email': 'Know your email address', notifications: 'Show notifications',
    scripting: 'Change pages', cookies: 'Read cookies', desktopCapture: 'Capture the screen', tabCapture: 'Capture tabs',
    enterprise: 'Read device info', 'enterprise.deviceAttributes': 'Read device info', alarms: 'Run on a schedule',
    background: 'Run in the background', favicon: 'Show site icons', contextMenus: 'Add menu items', clipboardRead: 'Read the clipboard'
  };
  function extCard(e, self) {
    const card = el('div', 'ext' + (e.enabled ? '' : ' off') + (e.id === self ? ' self' : ''));
    const top = el('div', 'ext-top');
    const icon = (e.icons || []).slice(-1)[0];
    const letter = () => { const b = el('span', 'ico'); b.append(el('b', '', (e.name[0] || '?').toUpperCase())); return b; };
    // Every icon sits in the same padded tile, fitted whole rather than cropped by the corners.
    let img;
    if (icon) {
      img = el('span', 'ext-ico');
      const im = el('img');
      im.alt = ''; im.src = icon.url + (e.enabled ? '' : '?grayscale=true');
      im.onerror = () => img.replaceWith(letter());
      img.append(im);
    } else img = letter();
    const t = el('div', 't');
    const name = el('b', '', e.name);
    name.append(el('span', 'ver', e.version || ''));
    const tags = el('div', 'tags');
    tags.append(el('span', 'tag ' + (e.enabled ? 'baby' : ''), e.enabled ? 'On' : 'Off'));
    if (e.id === self) tags.append(el('span', 'tag baby', 'This is cwOS'));
    else if (isTrustedExt(e)) tags.append(el('span', 'tag baby', 'Works with cwOS'));
    tags.append(el('span', 'tag', e.installType === 'admin' ? 'Installed by school' : e.installType === 'development' ? 'Test copy' : e.installType === 'normal' ? 'Installed by you' : 'Built in'));
    t.append(name, el('p', '', e.description || 'No description.'), tags);
    top.append(img, t);
    card.append(top);

    const foot = el('div', 'ext-foot');
    const details = el('dl', 'ext-details');
    details.hidden = true;
    const perms = (e.permissions || []).map((p) => PERM_TEXT[p] || p);
    const hosts = e.hostPermissions || [];
    const siteAccess = hosts.some((h) => /<all_urls>|^\*:\/\/\*\/\*|^https?:\/\/\*\/\*/.test(h)) ? 'All sites' : hosts.length ? hosts.slice(0, 4).join(', ') + (hosts.length > 4 ? ` +${hosts.length - 4}` : '') : 'None';
    const add = (k, v, code) => { details.append(el('dt', '', k)); const dd = el('dd'); if (code) dd.append(el('code', '', v)); else dd.textContent = v; details.append(dd); };
    add('Can', perms.length ? perms.join(', ') : 'Nothing special');
    add('Site access', siteAccess);
    add('Installed', { admin: 'By your school (can’t be removed)', development: 'Test copy (loaded unpacked)', normal: 'From the Chrome Web Store', sideload: 'By another program', other: 'Built in' }[e.installType] || e.installType);
    add('ID', e.id, true);
    const more = el('button', 'link', 'Details');
    more.type = 'button';
    more.addEventListener('click', () => { details.hidden = !details.hidden; more.textContent = details.hidden ? 'Details' : 'Hide details'; });
    foot.append(more, el('span', 'grow'));
    if (e.optionsUrl && e.enabled && e.id !== self) {
      const opt = el('button', 'btn sm', 'Options');
      opt.type = 'button';
      opt.addEventListener('click', () => chrome.tabs.create({ url: e.optionsUrl }));
      foot.append(opt);
    }
    if (e.id === self) {
      const c = el('button', 'btn sm', 'Controls');
      c.type = 'button';
      c.addEventListener('click', () => go('controls'));
      foot.append(c);
    }
    card.append(foot, details);
    return card;
  }
  function isTrustedExt(e) {
    return VENDOR_EXT.test(e.name) || ((state && state.trustedExtensions) || []).includes(e.id);
  }
  async function renderExtensions() {
    let exts = [];
    try { exts = await chrome.management.getAll(); } catch {}
    exts = exts.filter((e) => e.type !== 'theme');
    const self = chrome.runtime.id;
    $('exTotal').textContent = exts.length;
    $('exOn').textContent = exts.filter((e) => e.enabled).length;
    $('exSchool').textContent = exts.filter((e) => e.installType === 'admin').length;
    $('exTrusted').textContent = exts.filter((e) => e.id !== self && isTrustedExt(e)).length;

    const f = $('exFilter').value.trim().toLowerCase();
    const shown = exts.filter((e) => {
      if (f && !(`${e.name} ${e.description}`.toLowerCase().includes(f))) return false;
      if (exFilterMode === 'tools') return e.id !== self && isTrustedExt(e);
      if (exFilterMode === 'school') return e.installType === 'admin';
      if (exFilterMode === 'off') return !e.enabled;
      return true;
    }).sort((a, b) => a.name.localeCompare(b.name));

    const groups = [
      ['cwOS', shown.filter((e) => e.id === self)],
      ['Classroom and safety tools', shown.filter((e) => e.id !== self && isTrustedExt(e))],
      ['Other extensions', shown.filter((e) => e.id !== self && !isTrustedExt(e) && e.type === 'extension')],
      ['Apps', shown.filter((e) => e.id !== self && !isTrustedExt(e) && e.type !== 'extension')]
    ].filter(([, list]) => list.length);

    $('exSections').replaceChildren(...(groups.length ? groups.map(([name, list]) => {
      const sec = el('section', 'ext-sec');
      const head = el('div', 'card-head');
      head.append(el('h2', 'h', name), el('span', 'm', String(list.length)));
      const grid = el('div', 'ext-grid');
      grid.append(...list.map((e) => extCard(e, self)));
      sec.append(head, grid);
      return sec;
    }) : [(() => { const c = el('section', 'card'); c.append(el('div', 'empty', 'No extensions match.')); return c; })()]));
  }
  $('exFilter').addEventListener('input', renderExtensions);
  $('exSeg').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    exFilterMode = b.dataset.v;
    $('exSeg').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    renderExtensions();
  });

  /* ---------- Tabs ---------- */
  function iconBtn(svg, title, fn) {
    const b = el('button', 'iconbtn');
    b.type = 'button'; b.title = title; b.setAttribute('aria-label', title); b.innerHTML = svg;
    b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); fn(); });
    return b;
  }
  let skipTabsRender = false;
  async function renderTabs() {
    if (skipTabsRender) return;
    let tabs = [];
    let me = null;
    try { tabs = await chrome.tabs.query({ currentWindow: true }); me = await chrome.tabs.getCurrent(); } catch {}
    $('tabList').replaceChildren(...(tabs.length ? tabs.map((t) => {
      const isRos = (t.url || '').startsWith(EXT_BASE);
      const title = isRos ? 'cwOS' : (t.title || cleanHost(t.url));
      const ico = isRos ? (() => { const i = el('span', 'ico'); i.innerHTML = document.querySelector('.logo-hex').innerHTML; i.firstChild.style.cssText = 'width:20px;height:20px'; return i; })() : icoFor(t.url, title);
      const actions = el('div', 'row-actions');
      if (t.audible) {
        const muted = !!(t.mutedInfo && t.mutedInfo.muted);
        const b = iconBtn(muted ? ICON.muted : ICON.sound, muted ? 'Unmute tab' : 'Mute tab', async () => { try { await chrome.tabs.update(t.id, { muted: !muted }); } catch {} renderTabs(); });
        b.classList.add('snd'); if (!muted) b.classList.add('playing');
        actions.append(b);
      }
      if (!isRos && canOpen(t.url)) actions.append(iconBtn(ICON.star, 'Bookmark', async () => { try { await chrome.bookmarks.create({ title: t.title || cleanHost(t.url), url: t.url }); } catch {} }));
      if (!me || t.id !== me.id) actions.append(iconBtn(ICON.go, 'Switch to tab', () => chrome.tabs.update(t.id, { active: true })));
      actions.append(iconBtn(ICON.x, 'Close tab', async () => {
        const row = actions.closest('.row-item');
        row.style.height = row.offsetHeight + 'px';
        requestAnimationFrame(() => { row.classList.add('leaving'); row.style.height = '0px'; row.style.paddingTop = row.style.paddingBottom = '0px'; });
        skipTabsRender = true;
        try { await chrome.tabs.remove(t.id); } catch {}
        setTimeout(() => { row.remove(); skipTabsRender = false; updateTabCount(); }, 260);
      }));
      const r = rowItem({ icon: ico, title, sub: isRos ? 'cwOS home' : (t.audible ? (t.mutedInfo && t.mutedInfo.muted ? 'Muted · ' : 'Playing sound · ') : '') + cleanHost(t.url), rightEl: actions });
      if (me && t.id === me.id) { r.classList.add('current'); r.querySelector('b').append(el('span', 'here', 'This tab')); }
      return r;
    }) : [el('div', 'empty', 'No tabs.')]));
  }
  $('newTab').addEventListener('click', () => chrome.runtime.sendMessage({ type: 'newTab' }));
  chrome.tabs.onUpdated.addListener((id, info) => { if ((info.audible !== undefined || info.mutedInfo) && currentView === 'tabs') renderTabs(); });

  /* ---------- Bookmarks ---------- */
  async function renderBookmarks() {
    let tree = [];
    try { tree = await chrome.bookmarks.getTree(); } catch {}
    const f = $('bmFilter').value.trim().toLowerCase();
    const groups = [];
    const walk = (node, path) => {
      if (node.url) {
        if (!/^https?:/.test(node.url)) return;
        if (f && !(node.title || '').toLowerCase().includes(f) && !node.url.toLowerCase().includes(f)) return;
        let g = groups.find((x) => x.name === path);
        if (!g) groups.push(g = { name: path, items: [] });
        g.items.push(node);
        return;
      }
      for (const c of node.children || []) walk(c, node.title && node.id !== '0' ? node.title : path);
    };
    tree.forEach((n) => walk(n, 'Bookmarks'));
    $('bmGroups').replaceChildren(...(groups.length ? groups.map((g) => {
      const card = el('section', 'card');
      const head = el('div', 'card-head');
      head.append(el('h2', 'h', g.name), el('span', 'm', `${g.items.length}`));
      const tiles = el('div', 'tiles');
      for (const b of g.items) {
        const t = tile(b.title || cleanHost(b.url), b.url, cleanHost(b.url));
        if (!canOpen(b.url)) { t.classList.add('locked'); t.removeAttribute('href'); t.title = 'Not approved'; }
        tiles.append(t);
      }
      card.append(head, tiles);
      return card;
    }) : [(() => { const c = el('section', 'card'); c.append(el('div', 'empty', f ? 'No bookmarks match.' : 'No bookmarks yet. Bookmark an approved page from Tabs.')); return c; })()]));
  }
  $('bmFilter').addEventListener('input', renderBookmarks);

  /* ---------- Personal settings ---------- */
  const PREF_DEFAULTS = {
    uiScale: '1', pageZoom: '1', dockPosition: 'bottom', dockMode: 'auto', reduceMotion: false, focusUntil: 0, focusMinutes: 0,
    accent: 'baby', surface: 'graphite', corners: 'round', clock24: 'false', heroAnim: true, showFocus: true, showStats: true,
    showRecent: true, showMoreSites: true, dockAutoHide: true, dockHideDelay: '3', dockStyle: 'floating', dockZoom: true, dockMedia: true,
    searchSuggest: true, bootMode: 'full', displayName: '', secondary: '', surfaceHex: '', useSchoolColors: true,
    widgets: null, clockSeconds: true, railOpen: false, searchScope: 'web'
  };
  async function loadPrefs() {
    try { prefs = { ...PREF_DEFAULTS, ...((await rosSecure.get('prefs')).prefs || {}) }; } catch { prefs = { ...PREF_DEFAULTS }; }
    applyPrefs();
    setScope(prefs.searchScope, false);
  }
  // Right-hand panel: compact unless the student brings it out.
  function applyRail() { $('app').classList.toggle('rail-closed', !prefs.railOpen); }
  document.querySelectorAll('[data-rail]').forEach((b) => b.addEventListener('click', async () => {
    prefs.railOpen = true; applyRail(); rosSecure.set({ prefs });
    const target = { activity: 'railActivity', status: 'railStatus', groups: 'railGroups' }[b.dataset.rail];
    setTimeout(() => $(target).scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 260);
  }));
  $('railClose').addEventListener('click', () => { prefs.railOpen = false; applyRail(); rosSecure.set({ prefs }); });
  function applyPrefs() {
    applyRail();
    document.documentElement.style.zoom = String(Number(prefs.uiScale) || 1);
    document.body.classList.toggle('reduce', !!prefs.reduceMotion);
    applyTheme();
    document.querySelectorAll('[data-home]').forEach((el) => { el.hidden = prefs[el.dataset.home] === false; });
    const f = document.getElementById('focus');
    if (f) f.hidden = prefs.showFocus === false;
    if (typeof startHeroGrid === 'function' && heroGridReady) startHeroGrid();
  }
  // School branding is cached on the page so the first paint (and the startup) already
  // has the school's colors and logo, before cwOS's background answers.
  let brandCache = null;
  try { brandCache = JSON.parse(localStorage.getItem('rosBrand') || 'null'); } catch {}
  const currentBrand = () => (data && data.branding) || brandCache || {};
  function applyTheme() {
    rosTheme.apply(rosTheme.resolve(prefs || {}, currentBrand()));
  }
  function renderBrand() {
    const b = currentBrand();
    document.querySelectorAll('.school-logo').forEach((img) => {
      if (b.logo) { if (img.getAttribute('src') !== b.logo) img.src = b.logo; img.hidden = false; img.alt = (state && state.orgName) || 'School logo'; }
      else { img.hidden = true; img.removeAttribute('src'); }
    });
    document.querySelectorAll('.lock-div').forEach((d) => { d.hidden = !b.logo; });
    document.body.classList.toggle('has-school-logo', !!b.logo);
    document.documentElement.dataset.logoPlate = b.plate || 'white';
  }
  function cacheBrand(b) {
    brandCache = b ? { logo: b.logo || '', plate: b.plate || 'white', primary: b.primary || '', secondary: b.secondary || '', background: b.background || '', lock: !!b.lock } : null;
    try { localStorage.setItem('rosBrand', JSON.stringify(brandCache)); } catch {}
  }
  async function setPref(k, v) {
    prefs[k] = v;
    await rosSecure.set({ prefs });
    applyPrefs();
    renderSettings();
  }
  const ACCENT_NAMES = { baby: 'Baby blue', mint: 'Mint', lilac: 'Lilac', peach: 'Peach', rose: 'Rose', lemon: 'Lemon', teal: 'Teal', silver: 'Silver' };
  const SEC_NAMES = { gray: 'Soft gray', sand: 'Sand', sky: 'Sky', sage: 'Sage', blush: 'Blush', gold: 'Gold', navy: 'Navy', maroon: 'Maroon' };
  function swatchRow(box, options, current, onPick, noneLabel) {
    const items = [];
    if (noneLabel) {
      const n = el('button', 'swatch none' + (!current ? ' on' : ''));
      n.type = 'button'; n.title = noneLabel; n.setAttribute('aria-label', noneLabel);
      n.addEventListener('click', () => onPick(''));
      items.push(n);
    }
    for (const [name, hex, key] of options) {
      const b = el('button', 'swatch' + (current === key || current === hex ? ' on' : ''));
      b.type = 'button'; b.title = name; b.setAttribute('aria-label', name);
      b.style.setProperty('--sw', hex);
      b.addEventListener('click', () => onPick(key));
      items.push(b);
    }
    const custom = current && !options.some(([, hex, key]) => current === key || current === hex);
    const pick = el('label', 'swatch custom' + (custom ? ' on' : ''));
    pick.title = 'Pick any color';
    if (custom) pick.style.setProperty('--sw', current);
    const input = document.createElement('input');
    input.type = 'color'; input.value = rosTheme.isHex(current) ? current : '#9fd4ff';
    input.setAttribute('aria-label', 'Pick any color');
    input.addEventListener('input', () => { pick.style.setProperty('--sw', input.value); onPick(input.value, true); });
    input.addEventListener('change', () => onPick(input.value));
    pick.append(input, el('span', '', '+'));
    box.replaceChildren(...items, pick);
  }
  // While dragging a color picker, only repaint; save when it's let go.
  const livePref = (k) => (v, live) => { if (live) { prefs[k] = v; applyTheme(); renderContrastNote(); } else setPref(k, v); };
  function renderSwatches() {
    swatchRow($('swatches'), Object.entries(rosTheme.ACCENTS).map(([k, hex]) => [ACCENT_NAMES[k], hex, k]), prefs.accent, livePref('accent'));
    swatchRow($('secSwatches'), Object.entries(rosTheme.SECONDARIES).map(([k, hex]) => [SEC_NAMES[k], hex, hex]), prefs.secondary, livePref('secondary'), 'Default');
    const bgIn = $('bgInput');
    bgIn.value = rosTheme.isHex(prefs.surfaceHex) ? prefs.surfaceHex : '#f3f5f8';
    $('bgPick').style.setProperty('--sw', bgIn.value);
    $('bgPick').classList.toggle('on', prefs.surface === 'custom');
    // School colors
    const b = currentBrand();
    const school = rosTheme.isHex(b.primary) || rosTheme.isHex(b.secondary) || rosTheme.isHex(b.background);
    $('schoolColorsRow').hidden = !school || !!b.lock;
    $('schoolColorsNote').hidden = !(school && b.lock);
    $('schoolColorsNote').textContent = 'Your school sets the colors in cwOS.';
    $('ownColors').hidden = !!(school && (b.lock || prefs.useSchoolColors !== false));
    renderContrastNote();
  }
  function renderContrastNote() {
    const t = rosTheme.resolve(prefs, currentBrand());
    const bg = t.surface === 'custom' && rosTheme.isHex(t.surfaceHex) ? rosTheme.surfaceFrom(t.surfaceHex).bg : (rosTheme.SURFACES[t.surface] || rosTheme.SURFACES.graphite).bg;
    const want = rosTheme.ACCENTS[t.accent] || t.accent;
    const got = rosTheme.palette(t.accent, bg).accent;
    const notes = [];
    if (rosTheme.isHex(want) && got.toLowerCase() !== want.toLowerCase()) notes.push(`Your primary color is shown a little ${rosTheme.surfaceFrom(bg).light ? 'darker' : 'lighter'} so it’s easy to read on this background.`);
    if (t.surface === 'custom' && rosTheme.surfaceFrom(bg).light) notes.push('Light background: text is dark.');
    $('contrastNote').textContent = notes.join(' ');
  }
  $('bgInput').addEventListener('input', () => { prefs.surface = 'custom'; prefs.surfaceHex = $('bgInput').value; $('bgPick').style.setProperty('--sw', $('bgInput').value); applyTheme(); renderContrastNote(); });
  $('bgInput').addEventListener('change', async () => { prefs.surface = 'custom'; await setPref('surfaceHex', $('bgInput').value); });
  function renderSettings() {
    document.querySelectorAll('.seg[data-pref]').forEach((seg) => {
      seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', String(prefs[seg.dataset.pref]) === b.dataset.v));
    });
    document.querySelectorAll('.switch[data-bool]').forEach((b) => b.setAttribute('aria-checked', String(prefs[b.dataset.bool] !== false)));
    $('prefReduce').setAttribute('aria-checked', String(!!prefs.reduceMotion));
    renderSwatches();
    if (document.activeElement !== $('nameInput')) $('nameInput').value = prefs.displayName || '';
    $('nameInput').placeholder = (state && state.name) || 'First name';
    $('nameReset').hidden = !prefs.displayName;
    $('nameSub').textContent = state && state.fullName
      ? `cwOS greets you with this. Your account name (${state.fullName}) stays the same.`
      : 'The name cwOS greets you with.';
    const sw = state ? state.switches : {};
    const rows = [
      ['Incognito and guest browsing', 'Off'],
      ['Chrome settings and developer tools', sw.lockBrowserPages ? 'Locked' : 'Open'],
      ['Extensions', 'Managed'],
      ['Leaving cwOS', sw.lockdown ? 'Admin code only' : 'Allowed'],
      ['Approved sites and AI features', 'Set by school']
    ];
    $('managedList').replaceChildren(...rows.map(([k, v]) => {
      const ico = el('span', 'ico'); ico.innerHTML = ICON.lock; ico.firstChild.style.cssText = 'width:14px;height:14px;color:var(--baby)';
      return rowItem({ icon: ico, title: k, sub: 'Managed by your school', rightEl: el('span', 'tag', v) });
    }));
  }
  document.querySelectorAll('.seg[data-pref]').forEach((seg) => seg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (seg.dataset.pref === 'surface' && b.dataset.v === 'custom' && !rosTheme.isHex(prefs.surfaceHex)) { prefs.surfaceHex = '#f3f5f8'; }
    setPref(seg.dataset.pref, b.dataset.v);
  }));
  $('prefReduce').addEventListener('click', () => setPref('reduceMotion', !prefs.reduceMotion));
  document.querySelectorAll('.switch[data-bool]').forEach((b) => b.addEventListener('click', () => setPref(b.dataset.bool, prefs[b.dataset.bool] === false)));
  $('nameForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = $('nameInput').value.replace(/[^\p{L}\p{M}\s'.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40);
    await setPref('displayName', v);
    const res = await chrome.runtime.sendMessage({ type: 'refreshName' });
    if (res && res.state) state = res.state;
    toast(v ? `cwOS will call you ${v}` : 'Using your account name');
    renderChrome(); greeting(); renderSettings();
  });
  $('nameReset').addEventListener('click', () => { $('nameInput').value = ''; $('nameForm').requestSubmit(); });
  $('prefsReset').addEventListener('click', async () => {
    const keep = { focusUntil: prefs.focusUntil, focusMinutes: prefs.focusMinutes };
    prefs = { ...PREF_DEFAULTS, ...keep };
    await rosSecure.set({ prefs });
    await chrome.runtime.sendMessage({ type: 'refreshName' });
    applyPrefs(); renderSettings(); load();
    toast('Settings reset');
  });
  $('editWidgets').addEventListener('click', () => { go('home'); rosWidgets.edit(true, 'mine'); scrollTo({ top: $('wGrid').getBoundingClientRect().top + scrollY - 140, behavior: 'smooth' }); });
  $('replayBoot').addEventListener('click', () => { go('home'); boot(true, true); });
  // Unlocking the screen asks every open cwOS home to play the startup again.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'session' && changes.bootPending && changes.bootPending.newValue && !document.hidden && currentView === 'home') {
      boot(!state || state.switches.bootAnimation !== false);
    }
  });
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden || currentView !== 'home') return;
    try { const { bootPending } = await chrome.storage.session.get('bootPending'); if (bootPending) boot(!state || state.switches.bootAnimation !== false); } catch {}
  });

  const SW_TITLE = Object.fromEntries(SWITCH_UI.filter((x) => x.key).map((x) => [x.key, x.title]));
  const LOCK_SVG = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h1zm2 0h6V7a3 3 0 0 0-6 0v3z"/></svg>';
  const OPEN_SVG = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V7a5 5 0 0 1 9.6-2h-2.3A3 3 0 0 0 9 7v3h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h1z"/></svg>';
  const isAdmin = () => !!(data && data.admin && data.admin.unlocked && data.admin.adminUntil > Date.now());

  // Turning these off opens a real gap, so admins confirm first.
  const RISKY_OFF = {
    autoBlock: 'Every site will open. cwOS will only record visits (audit mode).',
    takeover: 'Chrome’s own new tab page comes back and cwOS stops opening when Chrome starts. Lockdown and the kiosk stop too.',
    lockdown: 'Students can open extra Chrome windows that cwOS won’t fold back in.',
    kioskFullscreen: 'The address bar and tab strip come back.',
    lockBrowserPages: 'chrome:// settings, view-source and file:// pages can be opened.',
    blockProxies: 'Proxy and unblocker sites will stop being blocked.',
    blockCloaking: 'about:blank and blob: pages can hide other sites again.',
    safeSearch: 'Google will stop filtering explicit results.',
    blockDownloads: 'Every file type will download, including programs and scripts.',
    blockChromeShortcuts: 'F12 and Ctrl+Shift+I open developer tools, and Ctrl+U shows page source.',
    hideAiOverviews: 'Google’s AI Overview box comes back at the top of search results.',
    blockAiMode: 'Students can open Google AI Mode and its step-by-step homework answers.'
  };
  function confirmOff(key) {
    return new Promise((done) => {
      $('cfTitle').textContent = `Turn off ${SW_TITLE[key]}?`;
      $('cfBody').textContent = `${RISKY_OFF[key]} This applies to this ${deviceWord} until you turn it back on or restore school settings.`;
      $('confirmModal').hidden = false;
      $('cfNo').focus();
      const finish = (v) => { $('confirmModal').hidden = true; $('cfYes').onclick = $('cfNo').onclick = null; done(v); };
      $('cfYes').onclick = () => finish(true);
      $('cfNo').onclick = () => finish(false);
      $('confirmModal').onclick = (e) => { if (e.target.id === 'confirmModal') finish(false); };
    });
  }
  async function applySwitch(key, value, btn, isUndo) {
    if (btn) btn.classList.add('busy');
    const res = await chrome.runtime.sendMessage({ type: 'setSwitch', key, value });
    if (btn) btn.classList.remove('busy');
    if (res && res.state) {
      toast(`${SW_TITLE[key]} turned ${value ? 'on' : 'off'} for this ${deviceWord}`, false, isUndo ? null : { label: 'Undo', fn: () => applySwitch(key, !value, null, true) });
      state = res.state;
      if (res.switches) state.switches = res.switches;
      renderSwitches();
      load();
      return true;
    }
    if (res && res.error === 'admin') {
      await load();
      askUnlock(`Your admin session ended. Enter the code to turn ${SW_TITLE[key]} ${value ? 'on' : 'off'}.`, () => applySwitch(key, value));
    } else if (!res || res.error === 'bad switch' || res.version !== ROS_VERSION) {
      finishUpdate(res && res.version);
      toast(staleBackground ? 'cwOS is half updated. Use “Finish update” at the top of this page.' : `${SW_TITLE[key]} couldn’t be saved. Reload this page and try again.`, true);
    } else {
      toast(`${SW_TITLE[key]} couldn’t be saved: ${String(res.error || 'unknown error').slice(0, 80)}`, true);
    }
    return false;
  }

  let swFilter = '';
  let swShow = 'all';
  const isChanged = (key) => typeof (data.adminOverrides || {})[key] === 'boolean';
  function renderSwitches() {
    const sw = state.switches;
    const school = data.schoolSwitches || {};
    const editable = isAdmin();
    const box = $('switches');
    box.replaceChildren();
    const jump = [];
    let groupEl = null, groupShown = 0;
    const closeGroup = () => { if (groupEl && !groupShown) { groupEl.remove(); jump.pop(); } };
    SWITCH_UI.forEach((s, i) => {
      if (s.group) {
        closeGroup();
        const rest = SWITCH_UI.slice(i + 1);
        const end = rest.findIndex((x) => x.group);
        const members = (end < 0 ? rest : rest.slice(0, end)).filter((x) => x.key);
        groupEl = el('div', 'sw-group');
        groupEl.id = 'swg-' + s.group.toLowerCase().replace(/\W+/g, '-');
        const nChanged = members.filter((m) => isChanged(m.key)).length;
        groupEl.append(s.group, el('span', 'sw-count', `${members.filter((m) => sw[m.key]).length} of ${members.length} on${nChanged ? ` · ${nChanged} changed here` : ''}`));
        box.append(groupEl);
        jump.push([s.group, groupEl.id, nChanged]);
        groupShown = 0;
        return;
      }
      if (swFilter && !`${s.title} ${s.desc} ${s.key}`.toLowerCase().includes(swFilter)) return;
      if (swShow === 'changed' && !isChanged(s.key)) return;
      if (swShow === 'off' && sw[s.key]) return;
      groupShown++;
      const row = el('div', 'sw-row' + (isChanged(s.key) ? ' changed' : ''));
      const txt = el('div', 'sw-txt');
      const title = el('b', '', s.title);
      title.id = 'sw-' + s.key;
      const tags = el('div', 'meta-tags');
      if (isChanged(s.key)) {
        tags.append(el('span', 'tag baby', `Changed here · school has it ${school[s.key] ? 'on' : 'off'}`));
        if (editable) {
          const r = el('button', 'reset', 'Use school setting');
          r.type = 'button';
          r.addEventListener('click', async () => {
            const res = await chrome.runtime.sendMessage({ type: 'resetSwitch', key: s.key });
            if (res && res.state) { toast(`${s.title} back to the school setting`); load(); }
          });
          tags.append(r);
        }
      }
      if (s.needs && !sw[s.needs]) { row.classList.add('dim'); tags.append(el('span', 'tag', `Needs ${SW_TITLE[s.needs]}`)); }
      txt.append(title, el('span', '', s.desc), tags);
      const btn = el('button', 'switch' + (editable ? '' : ' locked'));
      btn.type = 'button';
      btn.setAttribute('role', 'switch');
      btn.setAttribute('aria-labelledby', title.id);
      btn.setAttribute('aria-checked', String(!!sw[s.key]));
      btn.title = editable ? '' : 'Locked. Click to unlock with the admin code.';
      btn.addEventListener('click', async () => {
        if (btn.classList.contains('busy')) return;
        const next = btn.getAttribute('aria-checked') !== 'true';
        if (!isAdmin()) {
          askUnlock(`Enter the admin code to turn ${s.title} ${next ? 'on' : 'off'}.`, async () => { if (next || !RISKY_OFF[s.key] || await confirmOff(s.key)) applySwitch(s.key, next); });
          return;
        }
        if (!next && RISKY_OFF[s.key] && !(await confirmOff(s.key))) return;
        btn.setAttribute('aria-checked', String(next));
        applySwitch(s.key, next, btn).then((ok) => { if (!ok) btn.setAttribute('aria-checked', String(!next)); });
      });
      row.append(txt, btn);
      box.append(row);
    });
    closeGroup();
    if (!box.querySelector('.sw-row')) box.append(el('div', 'empty', swShow === 'changed' ? `Nothing is changed on this ${deviceWord}. It follows school policy.` : 'No settings match.'));
    const nAll = SWITCH_KEYS.filter(isChanged).length;
    $('swChangedN').textContent = nAll ? String(nAll) : '';
    $('swJump').replaceChildren(...jump.map(([name, id, n]) => {
      const b = el('button', 'chip' + (n ? ' dot' : ''), name);
      b.type = 'button';
      b.addEventListener('click', () => { const g = $(id); if (g) scrollTo({ top: g.getBoundingClientRect().top + scrollY - 150, behavior: 'smooth' }); });
      return b;
    }));
    renderAdminBar();
    renderSchoolName();
    renderAdaptive();
    renderFileTypes();
  }

  const X_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const TYPE_INFO = {
    html: 'Web page', htm: 'Web page', xhtml: 'Web page', shtml: 'Web page', xht: 'Web page', mhtml: 'Saved web page',
    mht: 'Saved web page', svg: 'Scriptable image', hta: 'Windows web app', exe: 'Windows program', msi: 'Windows installer',
    bat: 'Windows script', cmd: 'Windows script', com: 'DOS program', scr: 'Screen saver program', ps1: 'PowerShell script',
    vbs: 'VBScript', jar: 'Java program', zip: 'Archive', rar: 'Archive', '7z': 'Archive', js: 'JavaScript file', mjs: 'JavaScript file',
    sh: 'Shell script', py: 'Python file', crx: 'Chrome extension', iso: 'Disk image', img: 'Disk image', dmg: 'Mac disk image',
    apk: 'Android app', p8: 'PICO-8 cart', pdf: 'PDF', swf: 'Flash file', torrent: 'Torrent', lnk: 'Shortcut'
  };
  const FT_PRESETS = [
    { label: 'Programs', types: ['exe', 'msi', 'bat', 'cmd', 'com', 'scr', 'ps1', 'vbs', 'jar'] },
    { label: 'Scripts', types: ['js', 'mjs', 'sh', 'py'] },
    { label: 'Archives', types: ['zip', 'rar', '7z'] },
    { label: 'Disk images', types: ['iso', 'img', 'dmg'] },
    { label: 'Android apps', types: ['apk'] },
    { label: 'Chrome extensions', types: ['crx'] },
    { label: 'Torrents', types: ['torrent'] },
    { label: 'PICO-8 carts', types: ['p8'] }
  ];
  function renderFileTypes() {
    const editable = isAdmin();
    const local = data.adminFileTypes || {};
    const add = new Set(local.add || []);
    const types = state.fileTypes || [];
    const blockAll = state.switches.blockAllDownloads, off = !state.switches.blockDownloads;
    const status = $('ftStatus');
    status.className = 'ft-status ' + (blockAll ? 'all' : off ? 'off' : 'on');
    status.textContent = blockAll ? 'All downloads blocked' : off ? 'Off' : `${types.length} type${types.length === 1 ? '' : 's'} blocked`;
    $('ftCard').classList.toggle('inactive', off && !blockAll);
    $('ftChips').replaceChildren(...(types.length ? types.map((t) => {
      const tileEl = el('div', 'ft-tile' + (add.has(t) ? ' device' : ''));
      tileEl.append(el('b', '', '.' + t), el('span', '', add.has(t) ? 'Added here' : (TYPE_INFO[t] || 'File type')));
      if (editable) {
        const x = el('button', 'ft-x');
        x.type = 'button'; x.title = `Unblock .${t} on this ${deviceWord}`; x.setAttribute('aria-label', x.title); x.innerHTML = X_SVG;
        x.addEventListener('click', () => saveFileTypes([...add].filter((v) => v !== t), [...new Set([...(local.remove || []), t])], `.${t} unblocked on this ${deviceWord}`));
        tileEl.append(x);
      }
      return tileEl;
    }) : [el('div', 'empty', 'No file types are blocked.')]));
    // Quick add (admin only)
    $('ftPresetRow').hidden = !editable;
    $('ftPresets').replaceChildren(...FT_PRESETS.map((pr) => {
      const missing = pr.types.filter((t) => !types.includes(t));
      const b = el('button', 'ft-preset' + (missing.length ? '' : ' done'));
      b.type = 'button';
      b.disabled = !missing.length;
      b.title = pr.types.map((t) => '.' + t).join(' ');
      b.innerHTML = (missing.length ? '<span class="plus">+</span>' : ICON.check) + `<span>${pr.label}</span><small>${pr.types.map((t) => '.' + t).slice(0, 3).join(' ')}${pr.types.length > 3 ? ' …' : ''}</small>`;
      b.addEventListener('click', () => saveFileTypes([...new Set([...(local.add || []), ...missing])], (local.remove || []).filter((v) => !missing.includes(v)), `${pr.label} blocked on this ${deviceWord}`));
      return b;
    }));
    $('ftForm').hidden = !editable;
    const changed = (local.add || []).length || (local.remove || []).length;
    $('ftReset').hidden = !(editable && changed);
    const note = blockAll ? 'Block all downloads is on, so every file is stopped, not just these.'
      : off ? 'Block risky download types is off, so none of these are being stopped.'
      : (local.remove || []).length ? `Unblocked on this ${deviceWord}: ${local.remove.map((t) => '.' + t).join(', ')}` : '';
    $('ftNote').textContent = note;
    $('ftNote').hidden = !note;
    testFileName();
  }
  function testFileName() {
    const name = $('ftTest').value.trim();
    const out = $('ftTestOut');
    if (!name) { out.textContent = ''; out.className = 'ft-test-out'; return; }
    const ext = (name.toLowerCase().match(/\.([a-z0-9]{1,8})$/) || [])[1] || '';
    const types = state.fileTypes || [];
    const blocked = state.switches.blockAllDownloads || (state.switches.blockDownloads && types.includes(ext));
    out.className = 'ft-test-out ' + (blocked ? 'bad' : 'ok');
    out.textContent = blocked ? (state.switches.blockAllDownloads ? 'Blocked: all downloads are off' : `Blocked: .${ext} is on the list`) : ext ? `Downloads normally` : 'Downloads normally (no file ending)';
  }
  $('ftTest').addEventListener('input', testFileName);
  async function saveFileTypes(addList, removeList, msg) {
    const res = await chrome.runtime.sendMessage({ type: 'setFileTypes', add: addList, remove: removeList });
    if (res && res.state) { toast(msg); load(); }
    else if (res && res.error === 'admin') askUnlock('Enter the admin code to change blocked download types.', () => saveFileTypes(addList, removeList, msg));
  }
  $('ftForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const t = $('ftInput').value.trim().toLowerCase().replace(/^\*?\./, '');
    if (!/^[a-z0-9]{1,8}$/.test(t)) { toast('Type a file ending like exe or p8', true); return; }
    const local = data.adminFileTypes || {};
    $('ftInput').value = '';
    saveFileTypes([...new Set([...(local.add || []), t])], (local.remove || []).filter((v) => v !== t), `.${t} blocked on this ${deviceWord}`);
  });
  $('updateGo').addEventListener('click', () => {
    if (!isAdmin()) { askUnlock('Enter the admin code to finish updating cwOS.', () => $('updateGo').click()); return; }
    toast('Reloading cwOS…');
    setTimeout(() => chrome.runtime.reload(), 400);
  });
  $('swFilter').addEventListener('input', () => { swFilter = $('swFilter').value.trim().toLowerCase(); renderSwitches(); });
  $('swShow').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    swShow = b.dataset.v;
    [...$('swShow').children].forEach((x) => x.classList.toggle('on', x === b));
    renderSwitches();
  });
  $('ftReset').addEventListener('click', () => saveFileTypes([], [], 'Download types back to the school list'));

  function renderAdaptive() {
    const ad = data.adaptive || (state && state.adaptive) || { level: 0 };
    const card = $('adaptCard');
    const on = state.switches.adaptiveProtection !== false;
    card.hidden = !on && !ad.level;
    const names = ['Normal', 'Heightened', 'Strict'];
    $('adaptLevel').textContent = names[ad.level || 0];
    $('adaptLevel').className = 'adapt-level l' + (ad.level || 0);
    const meter = Math.min(100, ((ad.score || 0) / 9) * 100);
    $('adaptMeter').style.width = meter + '%';
    $('adaptSub').textContent = !ad.level
      ? (ad.score ? `Score ${ad.score} of 2.5 to step up. Points fade by half every 12 hours.` : 'No recent attempts to get around cwOS on this device.')
      : `Score ${ad.score}. Back to ${names[ad.level - 1]} in about ${Math.max(1, Math.round(ad.hoursLeft || 1))} hour${Math.round(ad.hoursLeft || 1) === 1 ? '' : 's'} if nothing else happens.`;
    const list = (ad.attempts || []).slice(0, 6);
    $('adaptList').replaceChildren(...(list.length ? list.map((a) => {
      const row = el('div', 'adapt-row');
      row.append(el('b', '', ATTEMPT_TEXT[a.reason] || a.reason), el('span', '', a.host || ''), el('time', '', ago(a.at)));
      return row;
    }) : []));
    $('adaptReset').hidden = !(isAdmin() && (ad.score || (ad.attempts || []).length));
  }
  $('adaptReset').addEventListener('click', async () => {
    const res = await chrome.runtime.sendMessage({ type: 'adaptiveReset' });
    if (res && res.error === 'admin') return askUnlock('Enter the admin code to reset adaptive protection.', () => $('adaptReset').click());
    toast('Adaptive protection reset to Normal');
    load();
  });

  function renderAdminBar() {
    const bar = $('adminBar');
    const open = isAdmin();
    bar.classList.toggle('open', open);
    $('abIco').innerHTML = open ? OPEN_SVG : LOCK_SVG;
    const actions = $('abActions');
    actions.replaceChildren();
    if (open) {
      const left = Math.max(0, data.admin.adminUntil - Date.now());
      $('abTitle').textContent = 'Admin editing';
      $('abSub').textContent = `Changes apply to this ${deviceWord} only. Locks again in ${Math.floor(left / 60000)}:${String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}.`;
      const more = el('button', 'btn sm', '+ time');
      more.type = 'button';
      more.addEventListener('click', async () => { await chrome.runtime.sendMessage({ type: 'adminExtend' }); load(); });
      const con = el('button', 'btn sm', 'Admin console');
      con.type = 'button';
      con.addEventListener('click', () => go('admin'));
      const lock = el('button', 'btn sm danger', 'Lock');
      lock.type = 'button';
      lock.addEventListener('click', async () => { await chrome.runtime.sendMessage({ type: 'adminLock' }); toast('Admin locked'); load(); });
      actions.append(more, con, lock);
    } else {
      $('abTitle').textContent = 'Locked by your school';
      $('abSub').textContent = `Click any switch, or unlock below, to change settings on this ${deviceWord}.`;
      const u = el('button', 'btn sm primary', 'Unlock');
      u.type = 'button';
      u.addEventListener('click', () => askUnlock('Enter the admin code to change Controls.', () => {}));
      actions.append(u);
    }
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  let toastAction = null;
  function toast(msg, err, action) {
    const t = $('toast');
    $('toastText').textContent = msg;
    t.className = 'toast' + (err ? ' err' : '');
    toastAction = action || null;
    $('toastAct').hidden = !action;
    if (action) $('toastAct').textContent = action.label;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; toastAction = null; }, action ? 6000 : 2600);
  }
  $('toastAct').addEventListener('click', () => {
    const a = toastAction; toastAction = null; $('toast').hidden = true;
    if (a) a.fn();
  });

  /* ---------- Unlock modal (reusable keypad) ---------- */
  function makeKeypad(pinsEl, padEl, msgEl, onDone) {
    let code = '';
    const LEN = 6;
    const draw = (bad) => {
      pinsEl.replaceChildren(...Array.from({ length: LEN }, (_, i) => el('div', 'pin' + (i < code.length ? ' filled' : '') + (i === code.length ? ' cur' : ''), i < code.length ? '•' : '')));
      pinsEl.classList.toggle('bad', !!bad);
    };
    const submit = async () => {
      if (!code) return;
      msgEl.style.color = 'var(--muted)';
      msgEl.textContent = 'Checking…';
      const res = await chrome.runtime.sendMessage({ type: 'adminUnlock', code });
      code = '';
      if (res && res.ok) { msgEl.textContent = ''; draw(); onDone(); return; }
      msgEl.style.color = '';
      draw(true);
      pinsEl.classList.remove('shake'); void pinsEl.offsetWidth; pinsEl.classList.add('shake');
      msgEl.textContent = res && res.error === 'locked'
        ? `Too many tries. Try again at ${timeOf(res.lockedUntil)}.`
        : `Wrong code.${res && res.left ? ` ${res.left} tr${res.left === 1 ? 'y' : 'ies'} left.` : ''}`;
      setTimeout(() => draw(), 600);
    };
    const press = (k) => {
      if (k === 'clear') code = '';
      else if (k === 'back') code = code.slice(0, -1);
      else if (k === 'go') return submit();
      else if (/^\d$/.test(k) && code.length < LEN) code += k;
      msgEl.textContent = '';
      draw();
      if (code.length === LEN) submit();
    };
    padEl.replaceChildren(...['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'go'].map((k) => {
      const b = el('button', 'key' + (k === 'clear' ? ' fn' : k === 'go' ? ' go' : ''), k === 'clear' ? 'Clear' : k === 'go' ? 'Unlock' : k);
      b.type = 'button';
      b.addEventListener('click', () => press(k));
      return b;
    }));
    draw();
    return { press, reset: () => { code = ''; msgEl.textContent = ''; draw(); } };
  }

  let modalPad = null;
  let afterUnlock = null;
  function askUnlock(why, then) {
    afterUnlock = then;
    $('unlockWhy').textContent = why;
    if (!modalPad) modalPad = makeKeypad($('mPins'), $('mKeypad'), $('mMsg'), async () => {
      closeUnlock();
      toast('Admin unlocked for 10 minutes');
      await load();
      const fn = afterUnlock; afterUnlock = null;
      if (fn) fn();
    });
    modalPad.reset();
    $('unlockModal').hidden = false;
  }
  function closeUnlock() { $('unlockModal').hidden = true; }
  $('unlockClose').addEventListener('click', closeUnlock);
  $('unlockModal').addEventListener('click', (e) => { if (e.target.id === 'unlockModal') closeUnlock(); });

  /* ================= Admin ================= */
  let adminPad = null;
  function buildKeypad() {
    adminPad = makeKeypad($('pins'), $('keypad'), $('adminMsg'), async () => {
      toast('Admin unlocked for 10 minutes');
      await load();
      renderNavAccess();
      if (adminReturnView) { const v = adminReturnView; adminReturnView = ''; go(v); }
    });
  }
  const pressKey = (k) => adminPad && adminPad.press(k);
  function renderAdmin() {
    const a = data.admin || {};
    $('adminLocked').parentElement.hidden = !!a.unlocked;
    $('adminOpen').hidden = !a.unlocked;
    if (!a.unlocked && a.lockedUntil) $('adminMsg').textContent = `Too many tries. Try again at ${timeOf(a.lockedUntil)}.`;
    if (a.unlocked) renderConsole();
    $('teacherForm').hidden = !!a.unlocked || !state.teacherCodes;
    $('tfMin').textContent = state.teacherPauseMinutes || 50;
  }
  $('teacherCode').addEventListener('input', () => { $('teacherCode').value = $('teacherCode').value.replace(/\D/g, '').slice(0, 6); });
  $('teacherForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const r = await chrome.runtime.sendMessage({ type: 'teacherPause', code: $('teacherCode').value }).catch(() => null);
    $('teacherCode').value = '';
    if (r && r.ok) { toast(`cwOS paused for ${r.minutes} minutes`); $('teacherMsg').textContent = ''; await load(); go('home'); return; }
    $('teacherMsg').textContent = !r || r.error === 'off' ? 'Teacher codes aren’t turned on for this school.'
      : r.error === 'locked' ? `Too many tries. Try again at ${timeOf(r.until)}.`
      : `That code didn’t work. Codes change every 30 minutes.${r.left ? ` ${r.left} tr${r.left === 1 ? 'y' : 'ies'} left.` : ''}`;
  });

  /* ---------- Admin console ---------- */
  const LOG_TEXT = {
    unlock: () => 'Admin unlocked',
    lock: () => 'Admin locked',
    fail: (d) => d || 'Wrong admin code',
    switch: (d) => { const [k, v] = d.split('='); return `${SW_TITLE[k] || k} turned ${v}`; },
    reset: (d) => `${SW_TITLE[d] || d} back to the school setting`,
    files: (d) => `Download types: ${d}`,
    pause: (d) => `cwOS paused for ${d.toLowerCase()}`,
    resume: () => 'cwOS resumed',
    restore: () => 'Everything back to school settings',
    adaptive: () => 'Adaptive protection reset to Normal',
    code: (d) => d.replace('this device', `this ${deviceWord}`),
    session: (d) => `Admin session set to ${d}`,
    branding: (d) => d,
    requests: (d) => d
  };
  function conTile(id, value, sub, cls) {
    const t = $(id);
    t.className = 'stat ' + (cls || '');
    t.querySelector('.v').textContent = value;
    t.querySelector('.s').textContent = sub || '';
  }
  function renderSessionChip() {
    if (!isAdmin()) return;
    const left = Math.max(0, data.admin.adminUntil - Date.now());
    $('adminTimer').textContent = `${Math.floor(left / 60000)}:${String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}`;
    const total = (data.sessionMin || 10) * 60000;
    const frac = Math.max(0, Math.min(1, left / Math.max(total, left)));
    const C = 2 * Math.PI * 15.5;
    $('scArc').style.strokeDasharray = `${C}`;
    $('scArc').style.strokeDashoffset = `${C * (1 - frac)}`;
    $('sessChip').classList.toggle('low', left < 60000);
  }
  function renderConsole() {
    const sw = state.switches;
    const school = data.schoolSwitches || {};
    renderSessionChip();
    renderIt();
    // Tiles
    conTile('csMode', state.paused ? 'Paused' : state.mode === 'enforce' ? 'On' : 'Audit only',
      state.paused ? `Until ${state.pausedUntil > Date.now() + 864e5 ? 'Chrome restarts' : timeOf(state.pausedUntil)}` : state.mode === 'enforce' ? `${state.allowed.length} sites allowed` : 'Visits are recorded, nothing blocked',
      state.paused ? 'warn' : state.mode === 'enforce' ? 'baby' : 'warn');
    const changed = SWITCH_KEYS.filter(isChanged);
    const ft = data.adminFileTypes || {};
    const nFt = (ft.add || []).length + (ft.remove || []).length;
    conTile('csChanged', String(changed.length + nFt), changed.length + nFt ? `${changed.length} switch${changed.length === 1 ? '' : 'es'}, ${nFt} file type${nFt === 1 ? '' : 's'}` : 'Follows school policy');
    const ad = data.adaptive || { level: 0 };
    conTile('csAdaptive', ['Normal', 'Heightened', 'Strict'][ad.level || 0], sw.adaptiveProtection === false ? 'Turned off' : `Score ${ad.score || 0}`, ad.level ? 'warn' : '');
    const today = new Date().toDateString();
    const blockedToday = (data.blockLog || []).filter((b) => new Date(b.at).toDateString() === today);
    const tries = blockedToday.filter((b) => !['list', 'download', 'restricted'].includes(b.reason)).length;
    conTile('csBlocked', String(blockedToday.length), tries ? `${tries} attempt${tries === 1 ? '' : 's'} to get around cwOS` : 'No attempts to get around cwOS', tries ? 'gray' : '');

    // Pause
    $('pauseRow').hidden = !!state.paused;
    $('pausedNow').hidden = !state.paused;
    if (state.paused) $('conPausedText').textContent = state.pausedUntil > Date.now() + 864e5 ? 'Paused until Chrome restarts' : `Paused until ${timeOf(state.pausedUntil)}`;
    $('conUpdated').textContent = data.updatedAt ? `Updated ${ago(data.updatedAt).replace(/^Just now$/, 'just now')}` : 'From policy and Sheet';

    // Differences from school policy
    const rows = changed.map((k) => {
      const row = el('div', 'diff-row');
      const t = el('div', 'dr-t');
      t.append(el('b', '', SW_TITLE[k]), el('span', '', SWITCH_UI.find((x) => x.key === k).desc));
      const vals = el('div', 'dr-v');
      vals.append(el('span', 'was', school[k] ? 'On' : 'Off'), el('i', '', '→'), el('span', 'now ' + (sw[k] ? 'on' : 'off'), sw[k] ? 'On' : 'Off'));
      const back = el('button', 'btn sm', 'Use school setting');
      back.type = 'button';
      back.addEventListener('click', async () => {
        const res = await chrome.runtime.sendMessage({ type: 'resetSwitch', key: k });
        if (res && res.state) { toast(`${SW_TITLE[k]} back to the school setting`); load(); }
      });
      row.append(t, vals, back);
      return row;
    });
    if (nFt) {
      const row = el('div', 'diff-row');
      const t = el('div', 'dr-t');
      t.append(el('b', '', 'Blocked download types'), el('span', '', [(ft.add || []).length ? 'Added ' + ft.add.map((x) => '.' + x).join(' ') : '', (ft.remove || []).length ? 'Unblocked ' + ft.remove.map((x) => '.' + x).join(' ') : ''].filter(Boolean).join(' · ')));
      const back = el('button', 'btn sm', 'Use school list');
      back.type = 'button';
      back.addEventListener('click', () => saveFileTypes([], [], 'Download types back to the school list'));
      row.append(t, el('div', 'dr-v'), back);
      rows.push(row);
    }
    $('diffList').replaceChildren(...(rows.length ? rows : [el('div', 'empty', `Nothing is changed. This ${deviceWord} follows school policy.`)]));
    $('adminRestore').disabled = !rows.length;

    renderBrandCard();
    renderRequestCard();
    renderSchoolName();

    // Admin code
    const src = data.codeSource;
    const tag = $('codeTag');
    tag.className = 'tag ' + (src === 'default' ? 'red' : 'baby');
    tag.textContent = src === 'policy' ? 'Set by school' : src === 'device' ? 'Custom' : 'Default';
    $('codeSub').textContent = src === 'policy' ? 'Set in Google Admin policy (adminCode). Change it there; it can’t be changed on a device.'
      : src === 'device' ? `A code set on this ${deviceWord}. Setting adminCode in Google Admin replaces it.`
      : 'Still the default code from the cwOS guide, so anyone could look it up. Change it here, or set adminCode in Google Admin for every device.';
    [...$('codeForm').elements].forEach((x) => { x.disabled = src === 'policy'; });
    $('codeDefault').hidden = src !== 'device';
    [...$('sessSeg').children].forEach((b) => b.classList.toggle('on', Number(b.dataset.v) === (data.sessionMin || 10)));

    // Activity
    const log = data.adminLog || [];
    $('adminLogList').replaceChildren(...(log.length ? log.slice(0, 14).map((e) => {
      const ico = el('span', 'ico log-ico' + (e.action === 'fail' ? ' bad' : ''));
      ico.innerHTML = e.action === 'fail' ? ICON.block : e.action === 'unlock' || e.action === 'lock' ? ICON.lock : ICON.check;
      return rowItem({ icon: ico, title: (LOG_TEXT[e.action] || (() => e.action))(e.detail || ''), sub: new Date(e.at).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }), right: ago(e.at) });
    }) : [el('div', 'empty', 'Nothing yet.')]));
  }
  /* ---------- School branding (admin) ---------- */
  const brandEdit = { primary: '', secondary: '', background: '', lock: false, dirty: false };
  function lockupHtml(logo, big) {
    const wrap = el('div', 'lockup' + (big ? ' big' : ''));
    const hex = el('span', 'lk-hex'); hex.innerHTML = document.querySelector('.logo-hex').innerHTML;
    const word = el('span', 'lk-word'); word.append(el('b', '', 'cwOS'), el('small', '', 'Classward'));
    wrap.append(hex, word);
    if (logo) { const img = el('img', 'lk-logo plated'); img.src = logo; img.alt = ''; wrap.append(el('i', 'lock-div'), img); }
    return wrap;
  }
  function renderBrandPreview() {
    const bgHex = rosTheme.isHex(brandEdit.background) ? brandEdit.background : '#1d1f22';
    const surf = rosTheme.surfaceFrom(bgHex);
    const p = rosTheme.palette(rosTheme.isHex(brandEdit.primary) ? brandEdit.primary : 'baby', surf.bg);
    const sec = rosTheme.isHex(brandEdit.secondary) ? brandEdit.secondary : '#dfe3e8';
    const box = $('brandPreview').firstElementChild;
    box.style.background = surf.bg;
    box.style.color = surf.light ? '#15191e' : '#eef1f4';
    box.querySelector('.bp-btn').style.cssText = `background:${p.accent};color:${p.ink}`;
    box.querySelector('.bp-tile').style.cssText = `background:${sec};color:${rosTheme.inkOn(sec)}`;
    for (const [k, id] of [['primary', 'bcPrimary'], ['secondary', 'bcSecondary'], ['background', 'bcBackground']]) {
      const set = rosTheme.isHex(brandEdit[k]);
      $(id).classList.toggle('unset', !set);
      const ink = $(id + 'Ink');
      ink.textContent = set ? 'Aa' : 'Not set';
      ink.style.cssText = set ? `background:${brandEdit[k]};color:${rosTheme.inkOn(brandEdit[k])}` : '';
    }
  }
  function renderBrandCard() {
    const b = data.branding || {};
    const pol = b.policy || {};
    $('lockPreview').replaceChildren(lockupHtml(b.logo, true));
    $('logoRemove').hidden = !b.logo || pol.logo;
    [...$('bcPlate').children].forEach((x) => { x.classList.toggle('on', x.dataset.v === (b.plateSetting || 'white')); x.disabled = !!pol.plate; });
    $('logoPickBtn').classList.toggle('disabled', !!pol.logo);
    $('logoFile').disabled = !!pol.logo;
    const lostOnWhite = b.logo && b.logoTone === 'light' && b.plate === 'white';
    $('logoNote').classList.toggle('warn-text', !!lostOnWhite);
    $('logoNote').textContent = lostOnWhite ? 'This logo has white lettering, so it fades into the white backdrop. Choose Dark, or Auto to let cwOS pick.'
      : pol.logo ? 'Set in Google Admin (schoolLogoUrl) for every device.' : 'PNG, JPG, SVG or WebP. A wide logo on a transparent background works best. It’s trimmed, resized and kept on this device. If you pick a light background, use a logo with dark lettering.';
    if (!brandEdit.dirty) {
      brandEdit.primary = b.primary || ''; brandEdit.secondary = b.secondary || ''; brandEdit.background = b.background || ''; brandEdit.lock = !!b.lock;
      for (const [k, id] of [['primary', 'bcPrimary'], ['secondary', 'bcSecondary'], ['background', 'bcBackground']]) {
        $(id).value = rosTheme.isHex(brandEdit[k]) ? brandEdit[k] : (k === 'background' ? '#1d1f22' : k === 'secondary' ? '#dfe3e8' : '#9fd4ff');
        $(id).disabled = !!pol[k];
        $(id).title = pol[k] ? 'Set in Google Admin' : '';
      }
    }
    $('bcLetStudents').setAttribute('aria-checked', String(!brandEdit.lock));
    $('bcLetStudents').disabled = !!pol.lock;
    renderBrandPreview();
  }
  for (const [k, id] of [['primary', 'bcPrimary'], ['secondary', 'bcSecondary'], ['background', 'bcBackground']]) {
    $(id).addEventListener('input', () => { brandEdit[k] = $(id).value; brandEdit.dirty = true; renderBrandPreview(); });
  }
  document.querySelectorAll('[data-clear]').forEach((b) => b.addEventListener('click', () => { brandEdit[b.dataset.clear] = ''; brandEdit.dirty = true; renderBrandPreview(); }));
  $('bcLetStudents').addEventListener('click', () => { brandEdit.lock = !brandEdit.lock; brandEdit.dirty = true; $('bcLetStudents').setAttribute('aria-checked', String(!brandEdit.lock)); });
  $('bcSave').addEventListener('click', async () => {
    const res = await chrome.runtime.sendMessage({ type: 'setBranding', primary: brandEdit.primary, secondary: brandEdit.secondary, background: brandEdit.background, lock: brandEdit.lock });
    $('bcMsg').className = 'status-msg ' + (res && res.ok ? 'ok' : 'err');
    $('bcMsg').textContent = res && res.ok ? 'Saved. cwOS is using your colors.' : 'Couldn’t save.';
    brandEdit.dirty = false;
    await load();
  });
  // The logo is trimmed of empty edges, fitted inside 480×160 and saved as a PNG, so any
  // format (SVG included) ends up as a plain picture.
  async function processLogo(file) {
    if (!/^image\/(png|jpeg|webp|svg\+xml|gif)$/.test(file.type)) throw new Error('Use a PNG, JPG, SVG, GIF or WebP image.');
    if (file.size > 5e6) throw new Error('That image is over 5 MB.');
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('That image couldn’t be opened.')); i.src = url; });
      let w = img.naturalWidth || 480, h = img.naturalHeight || 160;
      const big = document.createElement('canvas');
      const pre = Math.min(1, 1200 / Math.max(w, h));
      big.width = Math.max(1, Math.round(w * pre)); big.height = Math.max(1, Math.round(h * pre));
      const bx = big.getContext('2d');
      bx.drawImage(img, 0, 0, big.width, big.height);
      // Trim see-through edges, or a plain border the same colour as the corners (white boxes).
      const px = bx.getImageData(0, 0, big.width, big.height).data;
      const W = big.width, H = big.height, at = (x, y) => (y * W + x) * 4;
      const cs = [at(0, 0), at(W - 1, 0), at(0, H - 1), at(W - 1, H - 1)].map((i) => [px[i], px[i + 1], px[i + 2], px[i + 3]]);
      const bgc = cs[0];
      const plain = cs.every((c) => c[3] > 200 && Math.abs(c[0] - bgc[0]) + Math.abs(c[1] - bgc[1]) + Math.abs(c[2] - bgc[2]) < 36);
      const edge = (i) => px[i + 3] < 16 || (plain && Math.abs(px[i] - bgc[0]) + Math.abs(px[i + 1] - bgc[1]) + Math.abs(px[i + 2] - bgc[2]) < 42);
      let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (!edge(at(x, y))) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      if (x1 < 0) throw new Error('That image is empty.');
      const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
      const scale = Math.min(1, 480 / cw, 160 / ch);
      const out = document.createElement('canvas');
      out.width = Math.max(1, Math.round(cw * scale)); out.height = Math.max(1, Math.round(ch * scale));
      const ox = out.getContext('2d');
      ox.imageSmoothingQuality = 'high';
      ox.drawImage(big, x0, y0, cw, ch, 0, 0, out.width, out.height);
      return out.toDataURL('image/png');
    } finally { URL.revokeObjectURL(url); }
  }
  $('logoFile').addEventListener('change', async () => {
    const f = $('logoFile').files[0];
    $('logoFile').value = '';
    if (!f) return;
    try {
      const logo = await processLogo(f);
      const res = await chrome.runtime.sendMessage({ type: 'setBranding', logo });
      if (!res || !res.ok) throw new Error(res && res.error === 'logo' ? 'That logo is too detailed to store. Try a smaller image.' : 'Couldn’t save the logo.');
      toast('School logo added');
      await load();
    } catch (e) { toast(e.message || 'Couldn’t use that image.', true); }
  });
  $('bcPlate').addEventListener('click', async (e) => {
    const x = e.target.closest('button'); if (!x || x.disabled) return;
    const res = await chrome.runtime.sendMessage({ type: 'setBranding', plate: x.dataset.v });
    if (res && res.ok) toast(x.dataset.v === 'auto' ? `Backdrop: cwOS chose ${res.branding.plate} for this logo` : `Logo backdrop: ${x.dataset.v}`);
    load();
  });
  $('logoRemove').addEventListener('click', async () => {
    const res = await chrome.runtime.sendMessage({ type: 'setBranding', logo: '' });
    if (res && res.ok) { toast('School logo removed'); load(); }
  });

  /* ---------- School name: Google Admin policy first, otherwise set here ---------- */
  function renderSchoolName() {
    const b = (data && data.branding) || {};
    const pol = b.policy && b.policy.name;
    for (const id of ['snInput', 'snInput2']) {
      const i = $(id);
      if (document.activeElement !== i) i.value = pol ? state.orgName : (b.name || '');
      i.disabled = !!pol;
      i.closest('form').querySelector('button').disabled = !!pol;
    }
    document.querySelectorAll('.sn-note').forEach((n) => {
      n.textContent = pol ? 'Set in Google Admin (orgName), which comes first. Change it there.'
        : b.name ? `Shown on cwOS home, the startup and the blocked page. Setting orgName in Google Admin would replace it.`
        : 'Not set, so cwOS says “Your school”. Google Admin’s orgName comes first if you set it there.';
    });
  }
  async function saveSchoolName(v) {
    const res = await chrome.runtime.sendMessage({ type: 'setBranding', name: v });
    if (res && res.ok) toast(v.trim() ? `School name set to ${v.trim()}` : 'School name cleared');
    else if (res && res.error === 'admin') askUnlock('Enter the admin code to change the school name.', () => saveSchoolName(v));
    await load();
  }
  $('snForm').addEventListener('submit', (e) => { e.preventDefault(); saveSchoolName($('snInput').value); });
  $('snForm2').addEventListener('submit', (e) => { e.preventDefault(); saveSchoolName($('snInput2').value); });
  $('scBrand').addEventListener('click', () => { go('admin'); setTimeout(() => { const c = $('brandCard'); if (c) scrollTo({ top: c.getBoundingClientRect().top + scrollY - 90, behavior: 'smooth' }); }, 60); });

  /* ---------- Site requests (admin) ---------- */
  const REQ_FIELDS = [['', 'Student fills in'], ['url', 'Website address'], ['site', 'Website name'], ['email', 'Student email'], ['name', 'Student name'], ['reason', 'Reason (typed on the blocked page)'], ['class', 'Class or teacher'], ['when', 'How long']];
  let reqQuestions = null, reqFormUrl = '', reqModeShown = '';
  function renderReqMap(questions, fields) {
    const byEntry = Object.fromEntries(Object.entries(fields || {}).map(([f, e]) => [e, f]));
    $('reqMap').replaceChildren(...questions.map((q) => {
      const row = el('div', 'rq-row');
      const sel = document.createElement('select');
      sel.className = 'field'; sel.dataset.entry = q.entry;
      for (const [v, t] of REQ_FIELDS) { const o = document.createElement('option'); o.value = v; o.textContent = t; sel.append(o); }
      sel.value = byEntry[q.entry] || (fields ? '' : q.field || '');
      if (q.choice) { sel.value = ''; sel.disabled = true; sel.title = 'Multiple choice: the student picks the answer'; }
      row.append(el('span', 'rq-q', q.title || q.entry), sel);
      return row;
    }));
    $('reqFormActions').hidden = !questions.length;
  }
  function renderRequestCard() {
    const rq = data.requestAdmin;
    if (!rq) return;
    const mode = rq.mode;
    [...$('reqMode').children].forEach((b) => {
      b.classList.toggle('on', b.dataset.v === (reqModeShown || mode));
      b.disabled = !!(rq.policy && rq.policy.mode) || (b.dataset.v === 'sheet' && !rq.hasSheet);
      b.title = b.dataset.v === 'sheet' && !rq.hasSheet ? 'Set up the cwOS Google Sheet first (remoteConfigUrl in Google Admin)' : '';
    });
    const shown = reqModeShown || mode;
    $('reqSheet').hidden = shown !== 'sheet';
    $('reqForm').hidden = shown !== 'form';
    $('reqSheetStatus').textContent = rq.hasSheet ? 'Requests go to the Requests tab of your cwOS Google Sheet, with the student’s name, email, the site, their reason and a reference number.' : 'No cwOS Google Sheet is set up yet. Add remoteConfigUrl in Google Admin (see the cwOS guide), or use a Google Form.';
    $('reqAskClass').setAttribute('aria-checked', String(rq.askClass));
    $('reqAskWhen').setAttribute('aria-checked', String(rq.askWhen));
    if (reqQuestions === null) {
      reqFormUrl = rq.formUrl;
      if (!$('reqFormUrl').value) $('reqFormUrl').value = rq.formUrl;
      if (rq.questions && rq.questions.length) { reqQuestions = rq.questions; renderReqMap(rq.questions, rq.fields); }
    }
    $('reqFormUrl').disabled = !!(rq.policy && rq.policy.form);
  }
  const saveReq = async (patch, msg) => {
    const res = await chrome.runtime.sendMessage({ type: 'setRequestSettings', ...patch });
    $('reqMsg').className = 'status-msg ' + (res && res.ok ? 'ok' : 'err');
    $('reqMsg').textContent = res && res.ok ? msg : 'Couldn’t save.';
    await load();
    return res;
  };
  $('reqMode').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const v = b.dataset.v;
    if (v === 'form' && !(data.requestAdmin && data.requestAdmin.formUrl && Object.keys(data.requestAdmin.fields || {}).length)) {
      reqModeShown = 'form'; $('reqMsg').textContent = ''; renderRequestCard(); $('reqFormUrl').focus(); return;
    }
    reqModeShown = '';
    await saveReq({ mode: v }, v === 'off' ? 'Students can’t send requests now.' : v === 'sheet' ? 'Requests go to your Google Sheet.' : 'Requests open your Google Form.');
  });
  $('reqAskClass').addEventListener('click', () => saveReq({ askClass: $('reqAskClass').getAttribute('aria-checked') !== 'true' }, 'Saved.'));
  $('reqAskWhen').addEventListener('click', () => saveReq({ askWhen: $('reqAskWhen').getAttribute('aria-checked') !== 'true' }, 'Saved.'));
  $('reqLinkForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('reqMsg').className = 'status-msg'; $('reqMsg').textContent = 'Reading the form…';
    const res = await chrome.runtime.sendMessage({ type: 'readGoogleForm', link: $('reqFormUrl').value });
    if (!res || res.error) { $('reqMsg').className = 'status-msg err'; $('reqMsg').textContent = (res && res.error) || 'Couldn’t read the form.'; return; }
    reqQuestions = res.questions; reqFormUrl = res.formUrl;
    renderReqMap(res.questions, null);
    const matched = res.questions.filter((q) => q.field).length;
    $('reqMsg').className = 'status-msg ok';
    $('reqMsg').textContent = `Found ${res.questions.length} question${res.questions.length === 1 ? '' : 's'}${matched ? `, and matched ${matched}. Check them below` : '. Match them below'}, then save.`;
  });
  $('reqSave').addEventListener('click', async () => {
    const fields = {};
    $('reqMap').querySelectorAll('select').forEach((sel) => { if (sel.value && !fields[sel.value]) fields[sel.value] = sel.dataset.entry; });
    if (!fields.url && !fields.site) { $('reqMsg').className = 'status-msg err'; $('reqMsg').textContent = 'Match one question to the website address, so you can tell which site it’s about.'; return; }
    reqModeShown = '';
    await saveReq({ mode: 'form', formUrl: reqFormUrl, fields, questions: reqQuestions || [] }, 'Saved. The blocked page now opens this form.');
  });
  $('reqTest').addEventListener('click', async () => {
    const r = await chrome.runtime.sendMessage({ type: 'requestFormLink', url: 'https://example.com/page', reason: 'Test request from the cwOS admin console', cls: 'Test class', when: 'Today' });
    if (r && r.link) chrome.tabs.create({ url: r.link }); else toast('Save the form first.', true);
  });

  $('adminMore').addEventListener('click', async () => { const r = await chrome.runtime.sendMessage({ type: 'adminExtend' }); if (r && r.ok) toast('More time added'); load(); });
  $('conResume').addEventListener('click', async () => { await chrome.runtime.sendMessage({ type: 'resume' }); toast('cwOS is back on'); load(); });
  $('conRefresh').addEventListener('click', async () => { toast('Refreshing lists…'); await chrome.runtime.sendMessage({ type: 'refresh' }); await load(); toast('Lists refreshed'); });
  $('sessSeg').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const res = await chrome.runtime.sendMessage({ type: 'setAdminSession', minutes: Number(b.dataset.v) });
    if (res && res.ok) toast(`Admin stays unlocked for ${b.dataset.v} minutes`);
    load();
  });
  async function changeCode(reset) {
    const msg = $('codeMsg');
    const cur = $('codeCur').value.trim(), a = $('codeNew').value.trim(), b = $('codeNew2').value.trim();
    msg.className = 'status-msg err';
    if (!cur) { msg.textContent = 'Enter the current code first.'; $('codeCur').focus(); return; }
    if (!reset && a !== b) { msg.textContent = 'The new codes don’t match.'; return; }
    msg.className = 'status-msg'; msg.textContent = 'Saving…';
    const res = await chrome.runtime.sendMessage({ type: 'setAdminCode', current: cur, code: a, reset: !!reset });
    msg.className = 'status-msg ' + (res && res.ok ? 'ok' : 'err');
    if (res && res.ok) {
      $('codeForm').reset();
      msg.textContent = reset ? 'Back to the default code.' : `New code saved for this ${deviceWord}. Use it from now on.`;
    } else {
      msg.textContent = !res ? 'Couldn’t save. Try again.'
        : res.error === 'current' ? `The current code is wrong.${res.left ? ` ${res.left} tr${res.left === 1 ? 'y' : 'ies'} left.` : ''}`
        : res.error === 'locked' ? `Too many wrong codes. Admin is locked until ${timeOf(res.lockedUntil)}.`
        : res.error === 'weak' ? res.why
        : res.error === 'policy' ? 'This code is set by your school in Google Admin.'
        : 'Couldn’t save. Try again.';
    }
    load();
  }
  $('codeForm').addEventListener('submit', (e) => { e.preventDefault(); changeCode(false); });
  $('codeDefault').addEventListener('click', () => changeCode(true));
  ['codeCur', 'codeNew', 'codeNew2'].forEach((id) => $(id).addEventListener('input', () => { $(id).value = $(id).value.replace(/\D/g, ''); }));

  setInterval(() => {
    if (!data || !data.admin) return;
    renderNavAccess();
    // Session ended (timed out, or locked from another tab): leave admin pages.
    if (ADMIN_VIEWS.includes(currentView) && !isAdmin()) { toast('Admin session ended'); go('admin'); return; }
    if (!data.admin.unlocked) return;
    const left = data.admin.adminUntil - Date.now();
    if (left <= 0) { load(); return; }
    if (currentView === 'admin') renderSessionChip();
    if (currentView === 'controls') renderAdminBar();
  }, 1000);

  document.querySelectorAll('[data-pause]').forEach((b) => b.addEventListener('click', async () => {
    await chrome.runtime.sendMessage({ type: 'pause', minutes: b.dataset.pause === 'restart' ? 'restart' : Number(b.dataset.pause) });
    load();
  }));
  $('adminLock').addEventListener('click', async () => { await chrome.runtime.sendMessage({ type: 'adminLock' }); toast('Admin locked'); await load(); renderNavAccess(); if (ADMIN_VIEWS.includes(currentView)) go('admin'); });
  async function restore() {
    const n = SWITCH_KEYS.filter(isChanged).length;
    const res = await chrome.runtime.sendMessage({ type: 'restoreDefaults' });
    if (res && res.state) toast(n ? `${n} change${n === 1 ? '' : 's'} undone. Back to school settings.` : 'Back to school settings');
    load();
  }
  $('adminRestore').addEventListener('click', restore);

  /* Getting started: shown until the student presses Got it. */
  chrome.storage.local.get('tipsDone').then(({ tipsDone }) => { $('tipsCard').hidden = !!tipsDone; }).catch(() => {});
  $('tipsDone').addEventListener('click', () => {
    $('tipsCard').classList.add('leaving');
    chrome.storage.local.set({ tipsDone: Date.now() });
    setTimeout(() => { $('tipsCard').hidden = true; }, 200);
  });

  /* IT and deployment: checks, a device report for help-desk tickets, and policy export. */
  let itReport = '';
  async function renderIt() {
    const r = await chrome.runtime.sendMessage({ type: 'itStatus' }).catch(() => null);
    if (!r || !r.checks) { $('itCard').hidden = true; return; }
    $('itCard').hidden = false;
    itReport = r.report;
    const count = (lv) => r.checks.filter((c) => c.level === lv).length;
    const sum = [['bad', 'to fix'], ['warn', 'to check'], ['ok', 'good']].filter(([lv]) => count(lv)).map(([lv, t]) => {
      const sp = el('span'); sp.append(el('i', 'lv-' + lv), `${count(lv)} ${t}`); return sp;
    });
    $('itSum').replaceChildren(...sum);
    $('itList').replaceChildren(...r.checks.map((c) => {
      const row = el('div', 'it-row');
      row.append(el('i', 'dot lv-' + c.level), el('b', '', c.title));
      if (c.detail) row.append(el('p', '', c.detail));
      return row;
    }));
  }
  async function copyOut(text, done) {
    try { await navigator.clipboard.writeText(text); toast(done); } catch { toast('Couldn’t copy. Select the text and press Ctrl+C.'); }
  }
  $('itCopy').addEventListener('click', async () => {
    if (!itReport) await renderIt();
    if (itReport) copyOut(itReport, 'Device report copied. It has no student data.');
  });
  $('itExport').addEventListener('click', async () => {
    const r = await chrome.runtime.sendMessage({ type: 'itExport' }).catch(() => null);
    if (!r || !r.policy) { toast('Unlock admin to export'); return; }
    $('itJson').value = JSON.stringify(r.policy, null, 2);
    $('itExportBox').hidden = false;
    $('itJson').scrollTop = 0;
    $('itExportBox').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  $('itJsonCopy').addEventListener('click', () => copyOut($('itJson').value, 'Policy JSON copied'));
  $('itJsonSave').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([$('itJson').value + '\n'], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'cwOS-policy.json' });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  });
  $('resumeBtn').addEventListener('click', async () => { await chrome.runtime.sendMessage({ type: 'resume' }); load(); });

  /* ================= Navigation ================= */
  // Admin-only pages stay hidden from students until the admin code is entered.
  const ADMIN_VIEWS = ['controls', 'extensions'];
  let adminReturnView = '';
  function renderNavAccess() {
    const open = isAdmin();
    document.querySelectorAll('.nav[data-go]').forEach((n) => { if (ADMIN_VIEWS.includes(n.dataset.go)) n.hidden = !open; });
    const nav = document.querySelector('.nav[data-go="admin"] .t');
    if (nav) {
      const left = open ? Math.max(0, data.admin.adminUntil - Date.now()) : 0;
      nav.textContent = open ? `Admin · ${Math.max(1, Math.ceil(left / 60000))} min` : 'Admin sign-in';
    }
    document.querySelector('.nav[data-go="admin"]').classList.toggle('unlocked', open);
  }
  function go(view) {
    if (!VIEWS[view]) view = 'home';
    if (ADMIN_VIEWS.includes(view) && data && !isAdmin()) { adminReturnView = view; view = 'admin'; }
    currentView = view;
    if (view !== 'home' && document.body.classList.contains('w-editing') && self.rosWidgets) rosWidgets.edit(false);
    document.querySelectorAll('[data-view]').forEach((v) => { v.hidden = v.dataset.view !== view; });
    document.querySelectorAll('.nav[data-go]').forEach((n) => n.classList.toggle('active', n.dataset.go === view));
    $('viewName').textContent = VIEWS[view];
    if (heroGrid) heroGrid.pause(view !== 'home');
    if (location.hash !== '#' + view && !panelOnly) history.replaceState(null, '', '#' + view);
    if (state) renderView();
    scrollTo(0, 0);
  }
  function renderView() {
    switch (currentView) {
      case 'home': return renderHome();
      case 'sites': return renderSites();
      case 'shortcuts': return renderShortcuts();
      case 'history': return renderHistory();
      case 'downloads': return renderDownloads();
      case 'extensions': return renderExtensions();
      case 'tabs': return renderTabs();
      case 'bookmarks': return renderBookmarks();
      case 'settings': return renderSettings();
      case 'controls': return renderSwitches();
      case 'admin': return renderAdmin();
    }
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-go]');
    if (t) go(t.dataset.go);
  });
  addEventListener('hashchange', () => go(location.hash.slice(1)));

  /* ================= Inputs ================= */
  // Web addresses typed in cwOS Search open directly (cwOS's rules still apply to them).
  // Addresses that could get around cwOS (chrome://, file://, javascript: and similar) are refused.
  const BLOCKED_SCHEMES = /^(chrome|chrome-extension|chrome-search|chrome-untrusted|edge|about|file|filesystem|view-source|javascript|data|blob|devtools|intent|ws|wss|ftp)\s*:/i;
  function asWebAddress(text) {
    const t = text.trim();
    if (BLOCKED_SCHEMES.test(t)) return { blocked: true };
    if (/\s/.test(t)) return null;
    let candidate = t;
    if (/^https?:\/\//i.test(t)) candidate = t;
    else if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/\S*)?$/i.test(t) && /\.[a-z]{2,}(:\d+)?(\/|$)/i.test(t)) candidate = 'https://' + t;
    else return null;
    try {
      const u = new URL(candidate);
      if (u.protocol !== 'https:' && u.protocol !== 'http:') return { blocked: true };
      if (u.username || u.password) return { blocked: true }; // user@host tricks
      return { url: u.toString() };
    } catch { return null; }
  }

  /* ---------- cwOS Search suggestions ----------
   * As the student types: a web address (with whether it opens), cwOS pages and actions,
   * approved sites, open tabs, shortcuts, bookmarks and history. Arrow keys move,
   * Enter opens, Tab completes an address, Esc closes. Blocked results are marked.
   */
  const PAGES = [
    ['home', 'Home', ['start', 'dashboard']], ['sites', 'Approved sites', ['allowed', 'websites', 'check a site']],
    ['shortcuts', 'Shortcuts', ['apps', 'favorites']], ['history', 'History', ['recent', 'visited']],
    ['downloads', 'Downloads', ['files']], ['tabs', 'Tabs', ['open tabs', 'windows']], ['bookmarks', 'Bookmarks', ['saved']],
    ['settings', 'Settings', ['theme', 'color', 'accent', 'name', 'clock', 'bar', 'dark', 'background']],
    ['admin', 'Admin sign-in', ['admin', 'unlock', 'code', 'pause']], ['controls', 'Controls', ['switches', 'policy', 'block']],
    ['extensions', 'Extensions', ['addons', 'plugins']]
  ];
  const sugg = el('div', 'sugg');
  sugg.id = 'sugg'; sugg.setAttribute('role', 'listbox'); sugg.hidden = true;
  $('search').append(sugg);
  $('q').setAttribute('role', 'combobox'); $('q').setAttribute('aria-controls', 'sugg'); $('q').setAttribute('aria-autocomplete', 'list');
  // suggFor: the text the list was built for. suggPicked: the student chose a row with the
  // arrow keys or the mouse. Enter only opens a row they chose; otherwise it searches (or
  // opens) exactly what's in the box, so fast typing never sends half a word.
  let suggItems = [], suggSel = -1, suggSeq = 0, suggTimer = 0, suggFor = '', suggPicked = false;
  const openHost = (h) => !!state && !state.blocked.some((d) => h === d || h.endsWith('.' + d)) && (state.mode !== 'enforce' || !state.switches.autoBlock || state.allowed.some((d) => h === d || h.endsWith('.' + d)));
  const hostIn = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
  // What to search: Web, Images, Videos or News. Each keeps SafeSearch; Web stays web-only
  // (no AI Overviews). Remembered on this device.
  const SCOPES = { web: ['Search Google or type a web address', null], images: ['Search images', ['udm', '2']], videos: ['Search videos', ['udm', '7']], news: ['Search news', ['tbm', 'nws']] };
  let scope = 'web';
  function setScope(s, save) {
    scope = SCOPES[s] ? s : 'web';
    document.querySelectorAll('#scope button').forEach((b) => { b.classList.toggle('on', b.dataset.s === scope); b.setAttribute('aria-selected', String(b.dataset.s === scope)); });
    $('q').placeholder = SCOPES[scope][0];
    if (save && prefs) { prefs.searchScope = scope; rosSecure.set({ prefs }); }
    if ($('q').value.trim()) $('q').dispatchEvent(new Event('input'));
  }
  document.querySelectorAll('#scope button').forEach((b) => b.addEventListener('click', () => { setScope(b.dataset.s, true); $('q').focus(); }));
  const googleUrl = (q) => {
    const url = new URL('https://www.google.com/search');
    url.searchParams.set('q', q); url.searchParams.set('safe', 'active');
    const p = SCOPES[scope][1];
    if (p) url.searchParams.set(p[0], p[1]);
    else if (!state || state.switches.hideAiOverviews) url.searchParams.set('udm', '14');
    return url.toString();
  };
  // Recent searches (encrypted on this device; not kept when history is off).
  let recentQ = [];
  rosSecure.get('recentSearches').then((r) => { recentQ = Array.isArray(r.recentSearches) ? r.recentSearches : []; }).catch(() => {});
  const keepHistory = () => !state || state.switches.showHistory !== false;
  function rememberSearch(q) {
    if (!keepHistory()) return;
    recentQ = [q, ...recentQ.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 8);
    rosSecure.set({ recentSearches: recentQ });
  }
  function forgetSearch(q) { recentQ = recentQ.filter((x) => x !== q); rosSecure.set({ recentSearches: recentQ }); }
  function recentItems() {
    return (keepHistory() ? recentQ : []).slice(0, 6).map((r) => ({ kind: 'Recent', title: r, url: googleUrl(r), icon: 'recent', key: 'recent:' + r, forget: r, search: r }));
  }
  // full = false: only what's known right away (drawn on every key press). full = true: also
  // asks cwOS about the address and looks through tabs, bookmarks and history.
  async function buildSuggestions(q, full = true) {
    const ql = q.toLowerCase();
    const out = [];
    const seen = new Set();
    const add = (item) => { const k = item.key || item.url || item.title; if (seen.has(k)) return; seen.add(k); out.push(item); };
    const addr = asWebAddress(q);
    if (addr && addr.url) {
      const res = full ? await chrome.runtime.sendMessage({ type: 'explainUrl', url: addr.url }).catch(() => null) : null;
      add({ kind: 'Go to', title: hostIn(addr.url) + (new URL(addr.url).pathname.length > 1 ? new URL(addr.url).pathname : ''), url: addr.url,
        sub: res ? `${res.verdict === 'blocked' ? 'Blocked' : 'Opens'} · ${res.title}` : '', blocked: res && res.verdict === 'blocked', icon: favicon(addr.url) });
      if (res && res.suggest) add({ kind: 'Did you mean', title: res.suggest, url: 'https://' + res.suggest + '/', icon: favicon('https://' + res.suggest) });
    } else if (addr && addr.blocked) {
      add({ kind: 'Blocked', title: q, sub: 'Browser and system addresses can’t be opened in cwOS', blocked: true, action: () => toast('That kind of address can’t be opened in cwOS.', true) });
    }
    if (!addr || !addr.url) add({ kind: 'Search', title: q, sub: scope === 'web' ? 'Search Google' : `Search Google ${scope[0].toUpperCase() + scope.slice(1)}`, url: googleUrl(q), icon: 'search', search: q });
    recentQ.filter((r) => r.toLowerCase().startsWith(ql) && r.toLowerCase() !== ql).slice(0, 2).forEach((r) => keepHistory() && add({ kind: 'Recent', title: r, url: googleUrl(r), icon: 'recent', key: 'recent:' + r, forget: r, search: r }));
    for (const [v, name, words] of PAGES) {
      if (['controls', 'extensions'].includes(v) && !isAdmin()) continue;
      if (name.toLowerCase().includes(ql) || words.some((w) => w.startsWith(ql) || (ql.length > 3 && w.includes(ql)))) add({ kind: 'cwOS', title: name, sub: 'Open in cwOS', key: 'page:' + v, action: () => go(v), icon: 'ros' });
    }
    if (/^(focus|timer|study)/.test(ql)) add({ kind: 'cwOS', title: 'Start a 25-minute focus timer', key: 'focus', action: () => { go('home'); startFocus(25); }, icon: 'ros' });
    if (ql.length >= 2) {
      siteList().filter((x) => x.label.toLowerCase().includes(ql) || x.domain.includes(ql)).slice(0, 4)
        .forEach((x) => add({ kind: 'Site', title: x.label, sub: x.domain, url: x.url, icon: favicon(x.url) }));
      shortcuts.filter((x) => (x.label || x.title || '').toLowerCase().includes(ql) || x.url.includes(ql)).slice(0, 2)
        .forEach((x) => add({ kind: 'Shortcut', title: x.label || x.title, sub: hostIn(x.url), url: x.url, icon: favicon(x.url) }));
      if (!full) return out.slice(0, 9);
      const [tabs, marks, hist] = await Promise.all([
        chrome.tabs.query({ currentWindow: true }).catch(() => []),
        chrome.bookmarks.search(q).catch(() => []),
        state.switches.showHistory === false ? [] : chrome.history.search({ text: q, maxResults: 6, startTime: Date.now() - 30 * 864e5 }).catch(() => [])
      ]);
      tabs.filter((t) => /^https?:/.test(t.url || '') && ((t.title || '').toLowerCase().includes(ql) || t.url.includes(ql))).slice(0, 3)
        .forEach((t) => add({ kind: 'Tab', title: t.title || hostIn(t.url), sub: 'Switch to this tab', key: 'tab:' + t.id, action: () => chrome.tabs.update(t.id, { active: true }), icon: favicon(t.url) }));
      marks.filter((b) => /^https?:/.test(b.url || '')).slice(0, 2)
        .forEach((b) => add({ kind: 'Bookmark', title: b.title || hostIn(b.url), sub: hostIn(b.url), url: b.url, icon: favicon(b.url), blocked: !openHost(hostIn(b.url)) }));
      hist.filter((h) => /^https?:/.test(h.url || '')).slice(0, 4)
        .forEach((h) => add({ kind: 'History', title: h.title || hostIn(h.url), sub: hostIn(h.url), url: h.url, icon: favicon(h.url), blocked: !openHost(hostIn(h.url)) }));
    }
    return out.slice(0, 9);
  }
  function renderSuggestions(items, forQ = $('q').value.trim()) {
    // Keep a row the student picked selected when the list fills in for the same text.
    const keyOf = (it) => it && (it.key || it.url || it.title);
    const keep = suggPicked && forQ === suggFor ? keyOf(suggItems[suggSel]) : null;
    suggItems = items; suggFor = forQ;
    suggSel = items.length ? 0 : -1;
    if (keep) { const i = items.findIndex((it) => keyOf(it) === keep); if (i >= 0) suggSel = i; else suggPicked = false; }
    else suggPicked = false;
    sugg.replaceChildren(...items.map((it, i) => {
      const row = el('div', 'sg' + (it.blocked ? ' blocked' : '') + (i === suggSel ? ' sel' : ''));
      row.setAttribute('role', 'option');
      const ico = el('span', 'sg-ico');
      if (it.icon === 'search') ico.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
      else if (it.icon === 'ros') ico.innerHTML = document.querySelector('.logo-hex').innerHTML;
      else if (it.icon === 'recent') ico.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7"/><path d="M4 4v4.7h4.7M12 8v4l3 2"/></svg>';
      else if (it.icon) { const im = el('img'); im.alt = ''; im.src = it.icon; im.onerror = () => im.remove(); ico.append(im); }
      const tx = el('span', 'sg-t');
      tx.append(el('b', '', it.title), it.sub ? el('span', '', it.sub) : '');
      row.append(ico, tx, el('span', 'sg-k', it.blocked && it.kind !== 'Blocked' ? 'Blocked' : it.kind));
      if (it.forget) {
        const x = el('button', 'sg-x'); x.type = 'button'; x.title = 'Remove from recent searches'; x.setAttribute('aria-label', 'Remove ' + it.title);
        x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M7 7l10 10M17 7 7 17"/></svg>';
        x.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); forgetSearch(it.forget); const left = $('q').value.trim() ? suggItems.filter((s) => s !== it) : recentItems(); renderSuggestions(left); });
        row.append(x);
      }
      row.addEventListener('mousedown', (e) => { e.preventDefault(); runSuggestion(it); });
      row.addEventListener('mousemove', () => { if (suggSel !== i || !suggPicked) selectSuggestion(i, true); });
      return row;
    }));
    sugg.hidden = !items.length;
    $('search').classList.toggle('open', !sugg.hidden);
  }
  function selectSuggestion(i, picked = false) {
    suggSel = i;
    if (picked) suggPicked = true;
    [...sugg.children].forEach((r, j) => r.classList.toggle('sel', j === i));
    const r = sugg.children[i]; if (r) r.scrollIntoView({ block: 'nearest' });
  }
  function closeSuggestions() { sugg.hidden = true; $('search').classList.remove('open'); suggItems = []; suggSel = -1; suggPicked = false; suggFor = ''; }
  function runSuggestion(it) {
    closeSuggestions();
    if (it.search) rememberSearch(it.search);
    if (it.action) return it.action();
    if (it.url) location.href = it.url;
  }
  const showRecent = () => { if (!$('q').value.trim() && prefs && prefs.searchSuggest !== false) { const r = recentItems(); if (r.length) { renderSuggestions(r); suggSel = -1; [...sugg.children].forEach((x) => x.classList.remove('sel')); } } };
  $('q').addEventListener('focus', showRecent);
  $('q').addEventListener('input', () => {
    clearTimeout(suggTimer);
    const q = $('q').value.trim();
    $('qClear').hidden = !$('q').value; $('qKbd').hidden = !!$('q').value;
    if (!q) { closeSuggestions(); return showRecent(); }
    if (prefs && prefs.searchSuggest === false) return closeSuggestions();
    const seq = ++suggSeq;
    suggPicked = false;
    // Draw the quick list straight away, then fill in tabs, bookmarks and history.
    buildSuggestions(q, false).then((items) => { if (seq === suggSeq && $('q').value.trim() === q) renderSuggestions(items, q); });
    suggTimer = setTimeout(async () => { const items = await buildSuggestions(q, true); if (seq === suggSeq && $('q').value.trim() === q) renderSuggestions(items, q); }, 90);
  });
  $('q').addEventListener('keydown', (e) => {
    if (sugg.hidden || !suggItems.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); selectSuggestion((suggSel + 1) % suggItems.length, true); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); selectSuggestion((suggSel - 1 + suggItems.length) % suggItems.length, true); }
    else if (e.key === 'Escape') { e.preventDefault(); closeSuggestions(); }
    else if (e.key === 'Tab' && !e.shiftKey) {
      const it = suggItems[suggSel];
      if (it && it.url && it.kind !== 'Search') { e.preventDefault(); $('q').value = hostIn(it.url); $('q').dispatchEvent(new Event('input')); }
    }
  });
  $('q').addEventListener('blur', () => setTimeout(closeSuggestions, 120));

  $('search').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = $('q').value.trim();
    // A row the student picked (arrow keys or mouse) for this exact text: open it.
    if (!sugg.hidden && suggPicked && suggFor === q && suggItems[suggSel]) return runSuggestion(suggItems[suggSel]);
    if (!q) return;
    clearTimeout(suggTimer); suggSeq++;
    closeSuggestions();
    const addr = asWebAddress(q);
    if (addr && addr.blocked) { toast('That kind of address can\u2019t be opened in cwOS.', true); return; }
    if (addr && addr.url) { location.href = addr.url; return; }
    rememberSearch(q);
    location.href = googleUrl(q);
  });
  $('qClear').addEventListener('click', () => { $('q').value = ''; $('q').dispatchEvent(new Event('input')); $('q').focus(); });
  $('siteFilter').addEventListener('input', renderSites);
  let histTimer;
  $('histFilter').addEventListener('input', () => { clearTimeout(histTimer); histTimer = setTimeout(renderHistory, 200); });

  $('scForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('scMsg');
    let url = $('scUrl').value.trim();
    if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
    let label = $('scName').value.trim();
    if (!hostOf(url)) { msg.className = 'status-msg err'; msg.textContent = 'Enter a link to a website.'; return; }
    if (!canOpen(url)) { msg.className = 'status-msg err'; msg.textContent = `${cleanHost(url)} isn't on your approved list.`; return; }
    if (shortcuts.length >= 18) { msg.className = 'status-msg err'; msg.textContent = 'You can have up to 18 shortcuts.'; return; }
    shortcuts.push({ label: (label || niceName(cleanHost(url))).slice(0, 40), url });
    $('scName').value = ''; $('scUrl').value = '';
    msg.className = 'status-msg ok'; msg.textContent = 'Shortcut added.';
    await saveShortcuts();
  });

  addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement && document.activeElement.tagName);
    if (!$('unlockModal').hidden && modalPad) {
      if (/^\d$/.test(e.key)) return modalPad.press(e.key);
      if (e.key === 'Backspace') return modalPad.press('back');
      if (e.key === 'Enter') return modalPad.press('go');
      if (e.key === 'Escape') return closeUnlock();
    }
    if (currentView === 'admin' && !typing && !(data && data.admin && data.admin.unlocked)) {
      if (/^\d$/.test(e.key)) return pressKey(e.key);
      if (e.key === 'Backspace') return pressKey('back');
      if (e.key === 'Enter') return pressKey('go');
    }
    if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); go('home'); $('q').focus(); $('q').select(); return; }
    if (e.altKey && !e.ctrlKey && !e.metaKey) {
      const map = { h: 'home', s: 'sites', k: 'shortcuts', y: 'history', j: 'downloads', t: 'tabs', b: 'bookmarks' };
      const k = e.key.toLowerCase();
      if (map[k]) { e.preventDefault(); go(map[k]); return; }
      if (/^[1-9]$/.test(k) && shortcuts[+k - 1]) { e.preventDefault(); location.href = shortcuts[+k - 1].url; }
    }
  });

  $('refresh').addEventListener('click', async () => {
    $('refresh').disabled = true;
    await chrome.runtime.sendMessage({ type: 'refresh' });
    await load();
    $('refresh').disabled = false;
  });

  /* ================= Load ================= */
  async function updateTabCount() {
    try { $('tabCount').textContent = (await chrome.tabs.query({ currentWindow: true })).length; } catch {}
  }
  try { chrome.tabs.onCreated.addListener(updateTabCount); chrome.tabs.onRemoved.addListener(updateTabCount); } catch {}

  let loadSeq = 0;
  async function load() {
    const seq = ++loadSeq;
    updateTabCount();
    const res = await chrome.runtime.sendMessage({ type: 'getState' });
    if (seq !== loadSeq) return res; // a newer load started while this one was waiting
    if (!res || !res.state) return res;
    finishUpdate(res.version);
    data = res;
    data.auditLog = data.auditLog || [];
    state = res.state;
    cacheBrand(data.branding);
    applyTheme();
    renderBrand();
    renderChrome();
    renderNavAccess();
    if (ADMIN_VIEWS.includes(currentView) && !isAdmin()) { adminReturnView = currentView; go('admin'); }
    // Unlocked somewhere else (another cwOS tab, or the popup): go on to the page that was asked for.
    else if (isAdmin() && adminReturnView && currentView === 'admin') { const v = adminReturnView; adminReturnView = ''; go(v); }
    renderSwitches();
    renderAdmin();
    await renderView();
    return res;
  }

  setInterval(() => { if (state) greeting(); }, 15000);

  /* ---------- Focus timer ---------- */
  function renderFocus() {
    const box = $('focus');
    if (!box) return;
    const left = (prefs.focusUntil || 0) - Date.now();
    const running = left > 0;
    box.classList.toggle('running', running);
    $('focusTime').textContent = running ? `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}` : '';
    $('focusLabel').textContent = running ? 'Focus' : 'Focus timer';
    $('focusBar').style.width = running && prefs.focusMinutes ? `${100 - (left / (prefs.focusMinutes * 60000)) * 100}%` : '0%';
    $('focusPick').hidden = running || !box.classList.contains('open');
    $('focusStop').hidden = !running;
  }
  async function startFocus(min) {
    $('focus').classList.remove('open');
    prefs.focusUntil = Date.now() + min * 60000; prefs.focusMinutes = min;
    await rosSecure.set({ prefs });
    renderFocus();
    toast(`Focus for ${min} minutes. Good luck.`);
  }
  $('focusLabel').addEventListener('click', () => {
    if ((prefs.focusUntil || 0) > Date.now()) return;
    $('focus').classList.toggle('open'); renderFocus();
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('#focus') && $('focus').classList.contains('open')) { $('focus').classList.remove('open'); renderFocus(); } });
  document.querySelectorAll('#focusPick button').forEach((b) => b.addEventListener('click', () => startFocus(Number(b.dataset.min))));
  $('focusStop').addEventListener('click', async () => { prefs.focusUntil = 0; await rosSecure.set({ prefs }); renderFocus(); });
  let focusWasRunning = false;
  setInterval(() => {
    if (!prefs) return;
    const running = (prefs.focusUntil || 0) > Date.now();
    if (focusWasRunning && !running && prefs.focusUntil) toast('Focus session done. Take a five-minute break.');
    focusWasRunning = running;
    renderFocus();
  }, 1000);
  // Stay in sync with other cwOS tabs (unlocking in one tab unlocks Controls everywhere).
  let syncTimer;
  chrome.storage.onChanged.addListener((changes, area) => {
    if ((area === 'session' && (changes.adminUntil || changes.pausedUntil)) || (area === 'local' && (changes.state || changes.adminOverrides))) {
      clearTimeout(syncTimer);
      syncTimer = setTimeout(load, 150);
    }
  });
  try {
    chrome.tabs.onRemoved.addListener(() => state && currentView === 'tabs' && renderTabs());
    chrome.tabs.onUpdated.addListener((_id, info) => state && currentView === 'tabs' && info.status === 'complete' && renderTabs());
  } catch {}
  buildKeypad();
  if (panelOnly) document.body.classList.add('panel-only');
  const startView = panelOnly ? 'controls' : (location.hash.slice(1) || params.get('view') || 'home');

  Promise.all([loadShortcuts(), loadPrefs()]).then(() => {
    renderBrand();
    go(startView);
    return load();
  }).then(async (res) => {
    // Home widgets. Older settings that hid sections carry over as a starting layout.
    if (!Array.isArray(prefs.widgets)) {
      prefs.widgets = rosWidgets.DEFAULT_LAYOUT.filter((id) => !((id.startsWith('stat-') && prefs.showStats === false) || ((id === 'recent' || id === 'downloads') && prefs.showRecent === false) || (id === 'moresites' && prefs.showMoreSites === false)));
    }
    await rosWidgets.start({
      state: () => state, data: () => data, toast, favicon, ago, go,
      send: (m) => chrome.runtime.sendMessage(m).catch(() => null),
      getLayout: () => prefs.widgets,
      setLayout: (l) => { prefs.widgets = l; rosSecure.set({ prefs }); },
      getData: async () => (await rosSecure.get('widgetData')).widgetData || {},
      setData: (d) => rosSecure.set({ widgetData: d })
    });
    if (state && currentView === 'home') renderHome();
    return res;
  }).then((res) => {
    const enabled = !res || !res.state || res.state.switches.bootAnimation !== false;
    return boot(enabled && (startView === 'home' || params.has('boot')));
  }).then(() => { if (currentView === 'home' && !panelOnly) $('q').focus(); });
})();
