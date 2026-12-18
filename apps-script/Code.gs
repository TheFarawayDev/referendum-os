/**
 * cwOS Sheet backend. By TheFarawayDev.
 *
 * Teachers edit the lists in a Google Sheet; cwOS on each Chromebook asks this
 * web app for one student's lists and sends site requests here.
 *
 * Setup (the Classward Console walks you through it):
 *   1. Make a Google Sheet, open Extensions > Apps Script, paste this file and save.
 *   2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 *   3. Back in the Sheet, reload it and choose cwOS > Open Classward Console. setup() runs by itself.
 *
 * The Classward Console (https://thefarawaydev.github.io/referendum-os/console/) edits these tabs
 * with a console key that only this Sheet's editors can see (cwOS > Open Classward Console). The
 * Console talks to this web app straight from the admin's browser: nothing goes through
 * TheFarawayDev or FTI.
 *
 * Tabs it creates:
 *   Groups       Group | Domain
 *   Assignments  Who (student email, @domain or *) | Group
 *   Students     Email | Domain          (extra sites for one student)
 *   Blocked      Domain                  (blocked for everyone, wins over allows)
 *   Pinned       Label | URL             (tiles on the cwOS home page)
 *   Roster       Email | Name | Photo URL (name and picture used by cwOS)
 *   Requests     Time | Email | URL | Reason | Status | Name | Class | How long | Reference
 *                (filled by students from the blocked page)
 */

var TABS = {
  Groups: ['Group', 'Domain'],
  Assignments: ['Who', 'Group'],
  Students: ['Email', 'Domain'],
  Blocked: ['Domain'],
  Pinned: ['Label', 'URL'],
  Roster: ['Email', 'Name', 'Photo URL'],
  Requests: ['Time', 'Email', 'URL', 'Reason', 'Status', 'Name', 'Class', 'How long', 'Reference']
};

var CONSOLE_URL = 'https://thefarawaydev.github.io/referendum-os/console/';
// Tabs the Console may rewrite. Requests are only ever updated one row at a time.
var EDITABLE = ['Groups', 'Assignments', 'Students', 'Blocked', 'Pinned', 'Roster'];

function onOpen() {
  SpreadsheetApp.getUi().createMenu('cwOS')
    .addItem('Open Classward Console', 'openConsole')
    .addItem('Set up the tabs again', 'setup')
    .addSeparator()
    .addItem('Make a new console key', 'newConsoleKey')
    .addToUi();
}

function consoleKey_() {
  var props = PropertiesService.getScriptProperties();
  var key = props.getProperty('CONSOLE_KEY');
  if (!key) {
    key = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
    props.setProperty('CONSOLE_KEY', key);
  }
  return key;
}

// Devices send this with each lists request. Without it, names and photos from Roster stay private.
function readKey_() {
  var props = PropertiesService.getScriptProperties();
  var key = props.getProperty('READ_KEY');
  if (!key) { key = Utilities.getUuid().replace(/-/g, '').slice(0, 20); props.setProperty('READ_KEY', key); }
  return key;
}

/** Shows the link that opens the Classward Console already linked to this Sheet. */
function openConsole() {
  setup();
  var ui = SpreadsheetApp.getUi();
  var url = ScriptApp.getService().getUrl();
  if (!url) {
    ui.alert('Deploy cwOS first', 'In Apps Script, choose Deploy > New deployment > Web app, with Execute as: Me and Who has access: Anyone. Then come back and choose cwOS > Open Classward Console again.', ui.ButtonSet.OK);
    return;
  }
  url = url + '?rk=' + readKey_();
  var link = CONSOLE_URL + '#sheet=' + encodeURIComponent(url) + '&key=' + consoleKey_();
  var html = HtmlService.createHtmlOutput(
    '<div style="font:14px/1.5 Arial,sans-serif;color:#1d1f22">' +
    '<p style="margin:0 0 12px">This link opens the Classward Console linked to this Sheet. Anyone with it can change your cwOS lists, so keep it to admins.</p>' +
    '<p style="margin:0 0 16px"><a href="' + link + '" target="_blank" style="display:inline-block;background:#9fd4ff;color:#0d2236;font-weight:bold;padding:10px 16px;border-radius:8px;text-decoration:none">Open Classward Console</a></p>' +
    '<p style="margin:0 0 4px;color:#5f6670">For Google Admin policy (the Console adds this for you):</p>' +
    '<code style="display:block;padding:8px;background:#f1f3f5;border-radius:6px;word-break:break-all;font-size:12px">"remoteConfigUrl": { "Value": "' + url + '" }</code></div>'
  ).setWidth(460).setHeight(260);
  ui.showModalDialog(html, 'Classward Console');
}

/** A new key: old Console links stop working. */
function newConsoleKey() {
  PropertiesService.getScriptProperties().deleteProperty('CONSOLE_KEY');
  consoleKey_();
  SpreadsheetApp.getUi().alert('New console key made. Old Console links no longer work. Choose cwOS > Open Classward Console for the new one.');
}

function setup() {
  var ss = SpreadsheetApp.getActive();
  Object.keys(TABS).forEach(function (name) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.appendRow(TABS[name]);
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, TABS[name].length).setFontWeight('bold');
    }
  });
  var groups = ss.getSheetByName('Groups');
  if (groups.getLastRow() === 1) {
    groups.getRange(2, 1, 3, 2).setValues([
      ['Everyone', 'khanacademy.org'],
      ['Everyone', 'quizlet.com'],
      ['Science', 'phet.colorado.edu']
    ]);
    ss.getSheetByName('Assignments').getRange(2, 1, 1, 2).setValues([['*', 'Everyone']]);
  }
}

function rows_(name) {
  var sh = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues();
}

function clean_(v) {
  return String(v || '').trim().toLowerCase();
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** GET ?action=config&email=student@school.org -> that student's lists only. */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action !== 'config') return json_({ error: 'unknown action' });

  var email = clean_(p.email);
  var atDomain = email.indexOf('@') > -1 ? '@' + email.split('@')[1] : '';
  var who = { '*': true };
  if (atDomain) who[atDomain] = true;
  if (email) who[email] = true;

  var groupNames = {};
  rows_('Assignments').forEach(function (r) {
    if (who[clean_(r[0])] && String(r[1]).trim()) groupNames[clean_(r[1])] = String(r[1]).trim();
  });

  var sites = {};
  rows_('Groups').forEach(function (r) {
    if (groupNames[clean_(r[0])] && clean_(r[1])) sites[clean_(r[1])] = true;
  });
  if (email) {
    rows_('Students').forEach(function (r) {
      if (clean_(r[0]) === email && clean_(r[1])) sites[clean_(r[1])] = true;
    });
  }

  var blocked = rows_('Blocked').map(function (r) { return clean_(r[0]); }).filter(String);
  var pinned = rows_('Pinned')
    .filter(function (r) { return /^https:\/\//i.test(String(r[1])); })
    .map(function (r) { return { label: String(r[0]).trim(), url: String(r[1]).trim() }; });

  var name = '';
  var photo = '';
  // Names and photos only go to devices with the school's read key (in remoteConfigUrl).
  var rk = PropertiesService.getScriptProperties().getProperty('READ_KEY');
  if (email && (!rk || sameKey_(p.rk, rk))) {
    rows_('Roster').forEach(function (r) {
      if (clean_(r[0]) !== email) return;
      if (String(r[1]).trim()) name = String(r[1]).trim().slice(0, 60);
      if (/^https:\/\//i.test(String(r[2] || ''))) photo = String(r[2]).trim();
    });
  }

  return json_({
    name: name,
    photo: photo,
    groups: Object.keys(groupNames).map(function (k) { return groupNames[k]; }),
    sites: Object.keys(sites),
    blocked: blocked,
    pinned: pinned,
    updated: new Date().toISOString()
  });
}

/**
 * POST {action:"request", email, url, reason, name, class, when, ref} -> adds a row to Requests.
 * POST {action:"console.*", key, ...} -> the Classward Console (needs the console key).
 */
function doPost(e) {
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'bad json' });
  }
  if (body && /^console\./.test(String(body.action))) return console_(body);
  if (!body || body.action !== 'request') return json_({ ok: false, error: 'unknown action' });

  var url = String(body.url || '').slice(0, 2000);
  if (!/^https?:\/\//i.test(url)) return json_({ ok: false, error: 'bad url' });

  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName('Requests');
    // Stop one student flooding the sheet: max 20 requests per email per day.
    var email = clean_(body.email).slice(0, 200);
    var today = new Date().toDateString();
    var count = rows_('Requests').filter(function (r) {
      return clean_(r[1]) === email && new Date(r[0]).toDateString() === today;
    }).length;
    if (count >= 20) return json_({ ok: false, error: 'limit' });

    // Sheets made by an older version get the newer columns added on the right.
    var head = TABS.Requests;
    if (sh.getLastColumn() < head.length) {
      sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    }
    // Leading apostrophe stops a request being read as a formula.
    var t = function (v, n) { return "'" + String(v || '').slice(0, n); };
    sh.appendRow([new Date(), "'" + email, "'" + url, t(body.reason, 500), 'New',
      t(body.name, 120), t(body['class'], 120), t(body.when, 60), t(body.ref, 40)]);
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

/* ---------- Classward Console ---------- */

function sameKey_(a, b) {
  a = String(a || ''); b = String(b || '');
  if (!a || a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Text that Sheets would read as a formula gets a leading apostrophe.
function cell_(v) {
  var t = String(v == null ? '' : v).slice(0, 500);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

function tabRows_(name, limit) {
  var sh = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  var n = sh.getLastRow() - 1, first = 2;
  if (limit && n > limit) { first = sh.getLastRow() - limit + 1; n = limit; }
  return sh.getRange(first, 1, n, TABS[name].length).getValues().map(function (r, i) {
    return { row: first + i, cells: r.map(function (c) { return c instanceof Date ? c.toISOString() : String(c); }) };
  });
}

function console_(body) {
  if (!sameKey_(body.key, PropertiesService.getScriptProperties().getProperty('CONSOLE_KEY'))) {
    Utilities.sleep(800);
    return json_({ ok: false, error: 'key' });
  }
  var ss = SpreadsheetApp.getActive();
  if (body.action === 'console.read') {
    var out = { ok: true, name: ss.getName(), url: ScriptApp.getService().getUrl() + '?rk=' + readKey_(), tabs: {} };
    EDITABLE.forEach(function (t) { out.tabs[t] = tabRows_(t).map(function (r) { return r.cells; }); });
    out.requests = tabRows_('Requests', 300);
    return json_(out);
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try {
    if (body.action === 'console.save') {
      // Replace one tab's rows (the header stays).
      if (EDITABLE.indexOf(body.tab) < 0 || !Array.isArray(body.rows) || body.rows.length > 5000) return json_({ ok: false, error: 'bad tab' });
      var width = TABS[body.tab].length;
      var rows = body.rows.map(function (r) {
        var out = [];
        for (var i = 0; i < width; i++) out.push(cell_(Array.isArray(r) ? r[i] : ''));
        return out;
      }).filter(function (r) { return r.join('').trim(); });
      var sh = ss.getSheetByName(body.tab);
      if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, Math.max(width, sh.getLastColumn())).clearContent();
      if (rows.length) sh.getRange(2, 1, rows.length, width).setValues(rows);
      return json_({ ok: true, saved: rows.length });
    }
    if (body.action === 'console.decide') {
      // Approve or deny one site request; approving adds the site for that student or for everyone.
      var req = ss.getSheetByName('Requests');
      var r = Number(body.row);
      if (!(r >= 2 && r <= req.getLastRow())) return json_({ ok: false, error: 'bad row' });
      var vals = req.getRange(r, 1, 1, TABS.Requests.length).getValues()[0];
      var email = clean_(vals[1]).replace(/^'/, ''), host = '';
      try { host = String(vals[2]).replace(/^'/, '').match(/^https?:\/\/([^\/?#:]+)/i)[1].toLowerCase().replace(/^www\./, ''); } catch (err) {}
      if (body.decision === 'approve' && host) {
        if (body.scope === 'everyone') {
          ss.getSheetByName('Groups').appendRow(['Everyone', host]);
          var hasAll = rows_('Assignments').some(function (a) { return clean_(a[0]) === '*' && clean_(a[1]) === 'everyone'; });
          if (!hasAll) ss.getSheetByName('Assignments').appendRow(['*', 'Everyone']);
        } else if (email) {
          ss.getSheetByName('Students').appendRow([email, host]);
        }
      }
      req.getRange(r, 5).setValue(body.decision === 'approve' ? (body.scope === 'everyone' ? 'Approved for everyone' : 'Approved') : 'Denied');
      return json_({ ok: true, host: host });
    }
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: false, error: 'unknown action' });
}
