/**
 * Google Apps Script Web App for Karthikeyan & Abhinaya Wedding Wishes.
 *
 * Setup:
 * 1. Create a new Google Sheet and name the first sheet tab "Wishes" (or leave as Sheet1).
 * 2. Row 1 headers: Timestamp | Name | Message
 * 3. Go to Extensions -> Apps Script, delete existing code, paste this file, and Save.
 * 4. Click Deploy -> New deployment -> Select type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Authorize and copy the generated Web App URL (ends with /exec).
 * 6. Paste that URL into WISHES_SCRIPT_URL in js/main.js.
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];

    // Add headers automatically if sheet is empty
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Timestamp', 'Name', 'Message']);
    }

    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var data = JSON.parse(raw);

    var name = String(data.name || '').trim().slice(0, 120);
    var message = String(data.message || '').trim().slice(0, 2000);

    if (!name || !message) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: false, error: 'Name and message are required.' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var timestamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss');
    sheet.appendRow([timestamp, name, message]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', service: 'wedding-wishes' }))
    .setMimeType(ContentService.MimeType.JSON);
}
