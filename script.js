/* EAMC HIMD QR Verification V19 */
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyeXC2QLVO82iliSuPIm_IAiSWHURI_sUOLGU9yHL-1oachcqUlvib-owhVuiKL_794/exec';
const CONTACT = '(02) 8928-0611 loc. 234/246';
const token = (new URLSearchParams(location.search).get('token') || '').trim();
let completed = false, timeoutId, requestScript;
const element = id => document.getElementById(id);
function setText(id, value) { element(id).textContent = String(value ?? ''); }
function formatScanCount(r) {
  if (typeof r.scanCount === 'string' && /\bof\b/i.test(r.scanCount)) return r.scanCount;
  return r.scanCount != null && r.scanLimit != null ? `${r.scanCount} of ${r.scanLimit}` : '—';
}
function showResult(r) {
  if (completed) return;
  completed = true;
  clearTimeout(timeoutId);
  if (requestScript) requestScript.remove();
  r = r || {};
  element('loader').classList.add('hidden');
  element('details').classList.add('hidden');
  let status = String(r.status || 'VERIFICATION ERROR').trim().toUpperCase();
  const valid = r.isValid === true && ['VALID QR','ACTIVE'].includes(status);
  let style = 'invalid', symbol = '×';
  let message = r.message || 'Please contact HIMD for verification.';
  if (valid) {
    status = 'VALID QR'; style = 'valid'; symbol = '✓';
    message = 'This QR code matches an official HIMD document issuance record.';
  } else if (['EXHAUSTED','SCAN LIMIT REACHED'].includes(status)) {
    status = 'SCAN LIMIT REACHED'; style = 'warning'; symbol = '!';
    message = 'The maximum number of allowed verifications has been reached.';
  } else if (status === 'EXPIRED') { status = 'EXPIRED QR'; }
  else if (status === 'REVOKED') { status = 'REVOKED QR'; }
  else if (status === 'SCAN A QR CODE') { style = 'neutral'; symbol = 'i'; }
  else if (['ACTIVE','VALID QR','SYSTEM_ERROR'].includes(status)) {
    status = 'VERIFICATION ERROR'; message = 'Verification is temporarily unavailable. Please contact HIMD.';
  }
  if (valid && (!r.qrId || !r.documentType || !r.dateIssued || !r.expiryDate || formatScanCount(r) === '—')) {
    status = 'VERIFICATION ERROR'; style = 'invalid'; symbol = '×';
    message = 'Document verification details are incomplete. Please contact HIMD.';
  }
  element('status').className = style;
  element('statusIcon').className = 'status-icon icon-' + style;
  setText('status',status); setText('statusIcon',symbol); setText('message',message); setText('contact',r.contact || CONTACT);
  if (valid && status === 'VALID QR') {
    for (const id of ['qrId','documentType','dateIssued','expiryDate']) setText(id,r[id]);
    setText('maskedName',r.maskedName || '—');
    setText('scanCount',formatScanCount(r));
    element('details').classList.remove('hidden');
  }
}
function showError() { showResult({status:'VERIFICATION ERROR',isValid:false,message:'Unable to connect to the verification service. Please contact HIMD.'}); }
function verifyQR() {
  if (completed) return;
  if (!token) return showResult({status:'SCAN A QR CODE',isValid:false,message:'Please scan an official HIMD document QR code.'});
  if (!/^[a-zA-Z0-9]{10,128}$/.test(token)) return showResult({status:'INVALID QR',isValid:false,message:'The QR verification token is invalid.'});
  requestScript = document.createElement('script');
  requestScript.src = APPS_SCRIPT_URL + '?action=verify&token=' + encodeURIComponent(token) + '&callback=showResult&_=' + Date.now();
  requestScript.onerror = showError;
  timeoutId = setTimeout(showError,30000);
  document.body.appendChild(requestScript);
}
window.showResult = showResult;
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',verifyQR,{once:true});
else verifyQR();
