// شمارندهٔ دانلود — Google Apps Script (متصل به یک Google Sheet)
const SHEET = 'counts';

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
}

function doGet(e) {
  const id = String((e && e.parameter && e.parameter.hit) || '').replace(/[^a-z0-9\-]/g, '').slice(0, 60);
  const s = sheet_();
  if (id) {
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const rows = s.getDataRange().getValues();
      let found = false;
      for (let i = 0; i < rows.length; i++) {
        if (rows[i][0] === id) { s.getRange(i + 1, 2).setValue(Number(rows[i][1]) + 1); found = true; break; }
      }
      if (!found) s.appendRow([id, 1]);
    } finally { lock.releaseLock(); }
  }
  const out = {};
  s.getDataRange().getValues().forEach(r => { if (r[0]) out[r[0]] = Number(r[1]) || 0; });
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
