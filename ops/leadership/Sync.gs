// Bind to the private Google Form response spreadsheet. Set WOC_SYNC_URL and WOC_SYNC_SECRET in Script Properties.
function syncWocRsvp() {
  const lock=LockService.getScriptLock();lock.waitLock(20000);
  try {
    const props=PropertiesService.getScriptProperties();
    const sheet=SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Form Responses 1');
    if(!sheet) throw new Error('Expected sheet not found');
    const all=sheet.getDataRange().getDisplayValues();
    if(all[0].length<15 || !/timestamp/i.test(all[0][0])) throw new Error('Unexpected sheet layout; review mapping before sync.');
    const rows=all.slice(1).filter(r=>r[0]).map((r,i)=>({id:String(i+1),name:r[1]||'',email:r[11]||r[2]||'',mobile:r[12]||r[8]||'',attendance:r[3]||'',platform:r[7]||'',people:r[4]||'',connection:r[13]||r[5]||'',assistance:r[14]||r[6]||''}));
    const res=UrlFetchApp.fetch(props.getProperty('WOC_SYNC_URL'),{method:'post',contentType:'application/json',headers:{Authorization:'Bearer '+props.getProperty('WOC_SYNC_SECRET')},payload:JSON.stringify({rows}),muteHttpExceptions:true});
    if(res.getResponseCode()!==200) throw new Error('RSVP sync failed: '+res.getResponseCode());
  } finally {lock.releaseLock();}
}
// Set an installable spreadsheet form-submit trigger and optional scheduled reconciliation only after approval.
