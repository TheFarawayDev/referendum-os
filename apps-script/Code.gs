/**
 * rOS Sheet backend. By TheFarawayDev.
 *
 * Teachers edit the lists in a Google Sheet; rOS on each Chromebook asks this
 * web app for one student's lists and sends site requests here.
 *
 * Setup: open the Sheet > Extensions > Apps Script, paste this file, run setup()
 * once, then Deploy > New deployment > Web app (Execute as: Me).
 *
 * Tabs it creates:
 *   Groups       Group | Domain
 *   Assignments  Who (student email, @domain or *) | Group
 *   Students     Email | Domain          (extra sites for one student)
 *   Blocked      Domain                  (blocked for everyone, wins over allows)
 *   Pinned       Label | URL             (tiles on the rOS home page)
 *   Roster       Email | Name | Photo URL (name and picture used by rOS)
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
  if (email) {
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

/** POST {action:"request", email, url, reason, name, class, when, ref} -> adds a row to Requests. */
function doPost(e) {
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'bad json' });
  }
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
