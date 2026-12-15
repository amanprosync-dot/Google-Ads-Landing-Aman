/**
 * Webinar lead capture -> Google Sheet.
 * Paste this into Extensions > Apps Script of your Google Sheet, then
 * Deploy > New deployment > Web app (Execute as: Me, Access: Anyone).
 * See google-sheet/README.md for the full steps.
 */
var SHEET_NAME = "ASM Leads Form";
var TZ = "Asia/Kolkata";
var HEADERS = [
  "Submission ID", "Date", "Time (IST)", "Timestamp (ISO)",
  "Name", "Email", "Phone",
  "UTM Source", "UTM Medium", "UTM Campaign", "UTM Term", "UTM Content",
  "Channel (derived)", "gclid", "gbraid", "wbraid", "fbclid",
  "Referrer", "Landing URL", "Page", "Device", "Screen", "Language", "User Agent"
];

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var d = JSON.parse((e && e.postData && e.postData.contents) || "{}");

    var email = clean(d.email, 150), phone = clean(d.phone, 20);
    if (!email && !phone) return json({ ok: false, error: "missing contact" });

    var sheet = getSheet();

    // Skip duplicates (same submission retried)
    var id = clean(d.id, 60);
    if (id && sheet.getLastRow() > 1) {
      var ids = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) if (ids[i][0] === id) return json({ ok: true, duplicate: true, tab: sheet.getName() });
    }

    // Use the time the visitor submitted; fall back to server time
    var when = d.submittedAt ? new Date(Number(d.submittedAt)) : new Date();
    if (isNaN(when.getTime())) when = new Date();
    var ua = clean(d.user_agent, 300);

    sheet.appendRow([
      id,
      Utilities.formatDate(when, TZ, "dd-MMM-yyyy"),
      Utilities.formatDate(when, TZ, "hh:mm:ss a"),
      when.toISOString(),
      clean(d.name, 100), email, "'" + phone,
      clean(d.sheet_utm_source, 100), clean(d.sheet_utm_medium, 100), clean(d.sheet_utm_campaign, 150),
      clean(d.sheet_utm_term, 150), clean(d.sheet_utm_content, 150),
      clean(d.utm_source, 60),
      clean(d.gclid, 200), clean(d.gbraid, 200), clean(d.wbraid, 200), clean(d.fbclid, 200),
      clean(d.referrer, 300), clean(d.landing_url, 500), clean(d.page, 200),
      /Mobi|Android|iPhone/i.test(ua) ? "Mobile" : "Desktop",
      clean(d.screen, 20), clean(d.language, 20), ua
    ]);
    return json({ ok: true, tab: sheet.getName() });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Run this manually from the Apps Script editor (select it, click Run) to delete all lead rows
 * and keep the header. It is not reachable from the web URL, only doPost is.
 */
function clearAllLeads() {
  var sheet = getSheet();
  var last = sheet.getLastRow();
  if (last > 1) sheet.deleteRows(2, last - 1);
  Logger.log("Cleared " + Math.max(0, last - 1) + " rows from " + sheet.getName());
}

function getSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  }
  return sheet;
}

// Trim, cap length, and neutralise spreadsheet formulas (=, +, -, @) typed by a malicious visitor
function clean(v, max) {
  var s = String(v == null ? "" : v).trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
