
/*
 * EAMC HIMD QR DOCUMENT VERIFICATION
 * VERSION 17
 * Document details for successful verification only
 */

const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyeXC2QLVO82iliSuPIm_IAiSWHURI_sUOLGU9yHL-1oachcqUlvib-owhVuiKL_794/exec";

const CONTACT = "(02) 8928-0611 loc. 234/246";

const params = new URLSearchParams(window.location.search);
const token = (params.get("token") || "").trim();

let completed = false;
let timeoutId = null;
let requestScript = null;

function element(id) {
  return document.getElementById(id);
}

function setText(id, value) {
  const target = element(id);

  if (target) {
    target.textContent = String(value ?? "");
  }
}

function showElement(id) {
  element(id)?.classList.remove("hidden");
}

function hideElement(id) {
  element(id)?.classList.add("hidden");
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

  if (count != null && limit != null && limit !== "") {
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
  hideElement("details");

  let status = String(
    result.status || "VERIFICATION ERROR"
  ).trim().toUpperCase();

  const valid =
    result.isValid === true &&
    (
      status === "VALID QR" ||
      status === "ACTIVE"
    );

  let statusClass = "invalid";
  let iconClass = "icon-invalid";
  let symbol = "×";

  /* SUCCESSFUL VERIFICATION */

  if (valid) {

    status = "VALID QR";
    statusClass = "valid";
    iconClass = "icon-valid";
    symbol = "✓";

  } else if (
    status === "EXHAUSTED" ||
    status === "SCAN LIMIT REACHED"
  ) {

    status = "SCAN LIMIT REACHED";
    statusClass = "warning";
    iconClass = "icon-warning";
    symbol = "!";

  } else if (
    status === "EXPIRED" ||
    status === "EXPIRED QR"
  ) {

    status = "EXPIRED QR";

  } else if (
    status === "REVOKED" ||
    status === "REVOKED QR"
  ) {

    status = "REVOKED QR";

  } else if (
    status === "SCAN A QR CODE"
  ) {

    statusClass = "neutral";
    iconClass = "icon-neutral";
    symbol = "i";

  } else if (
    status === "VALID QR" ||
    status === "ACTIVE" ||
    status === "SYSTEM_ERROR"
  ) {

    status = "VERIFICATION ERROR";

  }

  /* UPDATE STATUS */

  const statusElement = element("status");
  const statusIcon = element("statusIcon");

  if (statusElement) {
    statusElement.className = statusClass;
    statusElement.textContent = status;
  }

  if (statusIcon) {
    statusIcon.className = "status-icon " + iconClass;
    statusIcon.textContent = symbol;
  }

  /* UPDATE MESSAGE */

  let message = result.message ||
    "Please contact HIMD for verification.";

  if (valid) {
    message =
      "This QR code matches an official HIMD document issuance record.";
  } else if (status === "SCAN LIMIT REACHED") {
    message =
      "The maximum number of allowed verifications has been reached.";
  } else if (status === "VERIFICATION ERROR") {
    message =
      "Verification is temporarily unavailable. Please contact HIMD.";
  }

  setText("message", message);
  setText("contact", result.contact || CONTACT);

  /* DISPLAY DOCUMENT DETAILS FOR VALID QR ONLY */

  if (valid) {

    setText("qrId", result.qrId || "—");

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

    setText("qrId", "");
    setText("documentType", "");
    setText("dateIssued", "");
    setText("expiryDate", "");
    setText("scanCount", "");

    hideElement("details");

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
        "The verification service has not been configured.",
      contact: CONTACT
    });

    return;
  }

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

  if (!/^[a-zA-Z0-9]{10,128}$/.test(token)) {

    showResult({
      status: "INVALID QR",
      isValid: false,
      message: "The QR verification token is invalid.",
      contact: CONTACT
    });

    return;
  }

  requestScript = document.createElement("script");

  requestScript.src =
    APPS_SCRIPT_URL +
    "?action=verify" +
    "&token=" + encodeURIComponent(token) +
    "&callback=showResult" +
    "&_=" + Date.now();

  requestScript.onerror = showError;

  timeoutId = setTimeout(showError, 30000);

  document.body.appendChild(requestScript);

}

/* JSONP CALLBACK */

window.showResult = showResult;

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
