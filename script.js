
/*
 * EAMC HIMD QR DOCUMENT VERIFICATION
 * COMPACT VERSION 15
 */

const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyeXC2QLVO82iliSuPIm_IAiSWHURI_sUOLGU9yHL-1oachcqUlvib-owhVuiKL_794/exec";

const CONTACT =
  "(02) 8928-0611 loc. 234/246";

const params =
  new URLSearchParams(window.location.search);

const token =
  (params.get("token") || "").trim();

let completed = false;
let timeoutId = null;
let requestScript = null;


/* ELEMENT HELPER */

function element(id) {
  return document.getElementById(id);
}


/* UPDATE TEXT SAFELY */

function setText(id, value) {

  const target = element(id);

  if (target) {
    target.textContent = String(value ?? "");
  }

}


/* SHOW ELEMENT */

function showElement(id) {

  const target = element(id);

  if (target) {
    target.classList.remove("hidden");
  }

}


/* HIDE ELEMENT */

function hideElement(id) {

  const target = element(id);

  if (target) {
    target.classList.add("hidden");
  }

}


/* FORMAT SCAN COUNT */

function formatScanCount(result) {

  const count = result.scanCount;
  const limit = result.scanLimit;

  if (
    typeof count === "string" &&
    /\bof\b/i.test(count)
  ) {
    return count;
  }

  if (
    count !== undefined &&
    count !== null &&
    limit !== undefined &&
    limit !== null &&
    limit !== ""
  ) {
    return `${count} of ${limit}`;
  }

  return String(count ?? "—");

}


/* DISPLAY VERIFICATION RESULT */

function showResult(result) {

  if (completed) return;

  completed = true;

  clearTimeout(timeoutId);

  if (requestScript) {
    requestScript.remove();
    requestScript = null;
  }

  result = result || {};

  hideElement("loader");

  const status = String(
    result.status || "VERIFICATION ERROR"
  ).toUpperCase();

  const valid =
    result.isValid === true;

  const statusElement =
    element("status");

  const statusIcon =
    element("statusIcon");

  let statusClass = "invalid";
  let iconClass = "icon-invalid";
  let symbol = "×";


  /* VALID QR */

  if (valid) {

    statusClass = "valid";
    iconClass = "icon-valid";
    symbol = "✓";

  }


  /* SCAN LIMIT REACHED */

  else if (
    status === "SCAN LIMIT REACHED" ||
    status === "EXHAUSTED"
  ) {

    statusClass = "warning";
    iconClass = "icon-warning";
    symbol = "!";

  }


  /* NO QR TOKEN */

  else if (
    status === "SCAN A QR CODE"
  ) {

    statusClass = "neutral";
    iconClass = "icon-neutral";
    symbol = "i";

  }


  /* UPDATE STATUS */

  if (statusElement) {

    statusElement.className =
      statusClass;

    statusElement.textContent =
      status;

  }


  /* UPDATE STATUS ICON */

  if (statusIcon) {

    statusIcon.className =
      "status-icon " + iconClass;

    statusIcon.textContent =
      symbol;

  }


  /* UPDATE MESSAGE */

  setText(
    "message",
    result.message ||
    "Please contact HIMD for verification."
  );


  /* UPDATE CONTACT */

  setText(
    "contact",
    result.contact || CONTACT
  );


  /* DOCUMENT DETAILS */

  if (result.qrId) {

    setText(
      "qrId",
      result.qrId
    );

    setText(
      "documentType",
      result.documentType || "—"
    );

    setText(
      "dateIssued",
      result.dateIssued || "—"
    );

    setText(
      "expiryDate",
      result.expiryDate || "—"
    );

    setText(
      "scanCount",
      formatScanCount(result)
    );

    showElement("details");

  } else {

    hideElement("details");

  }


  /* HIGHLIGHT EXPIRED DATE */

  const expiry =
    element("expiryDate");

  if (expiry) {

    expiry.classList.toggle(
      "expired-text",
      status === "EXPIRED QR" ||
      status === "EXPIRED"
    );

  }


  /* HIGHLIGHT SCAN LIMIT */

  const scanCount =
    element("scanCount");

  if (scanCount) {

    scanCount.classList.toggle(
      "expired-text",
      status === "SCAN LIMIT REACHED" ||
      status === "EXHAUSTED"
    );

  }

}


/* CONNECTION ERROR */

function showError() {

  showResult({

    status: "VERIFICATION ERROR",

    isValid: false,

    message:
      "Unable to connect to the verification service. Please contact HIMD.",

    contact: CONTACT

  });

}


/* VERIFY QR CODE */

function verifyQR() {

  if (completed) return;


  /* CHECK API CONFIGURATION */

  if (
    !APPS_SCRIPT_URL ||
    !APPS_SCRIPT_URL.startsWith(
      "https://script.google.com/macros/s/"
    ) ||
    !APPS_SCRIPT_URL.endsWith("/exec")
  ) {

    showResult({

      status: "SYSTEM NOT CONFIGURED",

      isValid: false,

      message:
        "The Google Apps Script URL has not been configured.",

      contact: CONTACT

    });

    return;

  }


  /* NO TOKEN */

  if (!token) {

    showResult({

      status: "SCAN A QR CODE",

      isValid: false,

      message:
        "Please scan an official HIMD document QR code to verify its issuance record.",

      contact: CONTACT

    });

    return;

  }


  /* VALIDATE TOKEN FORMAT */

  if (
    !/^[a-zA-Z0-9]{10,128}$/.test(token)
  ) {

    showResult({

      status: "INVALID QR",

      isValid: false,

      message:
        "The QR verification token is invalid.",

      contact: CONTACT

    });

    return;

  }


  /* CONNECT TO GOOGLE APPS SCRIPT */

  requestScript =
    document.createElement("script");

  requestScript.src =

    APPS_SCRIPT_URL +

    "?action=verify" +

    "&token=" +
    encodeURIComponent(token) +

    "&callback=showResult" +

    "&_=" +
    Date.now();

  requestScript.onerror =
    showError;

  timeoutId =
    setTimeout(showError, 30000);

  document.body.appendChild(
    requestScript
  );

}


/* JSONP CALLBACK */

window.showResult =
  showResult;


/* START VERIFICATION */

if (document.readyState === "loading") {

  document.addEventListener(
    "DOMContentLoaded",
    verifyQR,
    { once: true }
  );

} else {

  verifyQR();

}
