
/****************************************************
 * EAMC HIMD QR VERIFICATION
 * GITHUB PAGES FRONTEND
 ****************************************************/

const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyeXC2QLVO82iliSuPIm_IAiSWHURI_sUOLGU9yHL-1oachcqUlvib-owhVuiKL_794/exec";

const params = new URLSearchParams(
  window.location.search
);

const token = (
  params.get("token") || ""
).trim();

let completed = false;
let timeoutId;

/****************************************************
 * DISPLAY RESULT
 ****************************************************/

function showResult(result) {

  if (completed) return;

  completed = true;

  clearTimeout(timeoutId);

  document.getElementById("loader")
    .classList.add("hidden");

  const title = document.getElementById("status");

  const icon = document.getElementById("statusIcon");

  const status = String(
    result.status || "VERIFICATION ERROR"
  );

  title.textContent = status;

  let color = "invalid";
  let symbol = "×";

  if (status === "VALID QR") {

    color = "valid";
    symbol = "✓";

  } else if (status === "SCAN LIMIT REACHED") {

    color = "warning";
    symbol = "!";

  } else if (status === "EXPIRED QR") {

    symbol = "!";
  }

  title.className = color;

  icon.textContent = symbol;

  icon.className =
    "status-icon icon-" + color;

  setText(
    "message",
    result.message ||
    "Please contact HIMD for verification."
  );

  setText(
    "contact",
    result.contact ||
    "(02) 8928-0611 loc. 234/246"
  );

  if (result.qrId) {

    document.getElementById("details")
      .classList.remove("hidden");

    setText("qrId", result.qrId);

    setText(
      "documentType",
      result.documentType
    );

    setText(
      "dateIssued",
      result.dateIssued
    );

    setText(
      "expiryDate",
      result.expiryDate
    );

    setText(
      "scanCount",
      result.scanCount
    );

    if (status === "EXPIRED QR") {

      document.getElementById("expiryDate")
        .classList.add("invalid");
    }

    if (status === "SCAN LIMIT REACHED") {

      document.getElementById("scanCount")
        .classList.add("warning");
    }
  }
}

function setText(id, value) {

  document.getElementById(id)
    .textContent = value == null
      ? ""
      : String(value);
}

/****************************************************
 * ERROR HANDLING
 ****************************************************/

function showError(title, message) {

  showResult({
    status: title,
    isValid: false,
    message: message,
    contact: "(02) 8928-0611 loc. 234/246"
  });
}

/****************************************************
 * AUTOMATIC VERIFICATION
 ****************************************************/

function verifyQR() {

  if (!token) {

    showError(
      "QR NOT FOUND",
      "No verification token was provided."
    );

    return;
  }

  if (!/^[a-zA-Z0-9]{10,128}$/.test(token)) {

    showError(
      "INVALID QR",
      "Invalid QR token format."
    );

    return;
  }

  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(APPS_SCRIPT_URL)) {

    showError(
      "SYSTEM NOT CONFIGURED",
      "The Google Apps Script URL has not been configured."
    );

    return;
  }

  const script = document.createElement("script");

  script.src =
    APPS_SCRIPT_URL +
    "?action=verify" +
    "&token=" + encodeURIComponent(token) +
    "&callback=showResult" +
    "&_=" + Date.now();

  script.onerror = function() {

    showError(
      "VERIFICATION ERROR",
      "Unable to connect to the HIMD verification service."
    );
  };

  timeoutId = setTimeout(function() {

    showError(
      "CONNECTION TIMEOUT",
      "The verification service is taking too long. " +
      "Please contact HIMD before retrying."
    );

  }, 30000);

  document.body.appendChild(script);
}

verifyQR();

