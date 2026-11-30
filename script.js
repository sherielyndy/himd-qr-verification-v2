const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyeXC2QLVO82iliSuPIm_IAiSWHURI_sUOLGU9yHL-1oachcqUlvib-owhVuiKL_794/exec";

const CONTACT = "(02) 8928-0611 loc. 234/246";

const params = new URLSearchParams(window.location.search);
const token = params.get("token") || "";

let completed = false;
let timeoutId;

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showResult(result) {

  if (completed) return;
  completed = true;

  clearTimeout(timeoutId);

  const card = document.getElementById("card");

  if (!card) return;

  const status = result.status || "VERIFICATION ERROR";
  const valid = result.isValid === true;

  let color = "#dc2626";
  let background = "#fee2e2";
  let symbol = "×";

  if (valid) {
    color = "#15803d";
    background = "#dcfce7";
    symbol = "✓";
  }

  if (status === "SCAN LIMIT REACHED") {
    color = "#b45309";
    background = "#fef3c7";
    symbol = "!";
  }

  let details = "";

  if (result.qrId) {

    details = `
      <div style="
        background:#f8fafc;
        border:1px solid #e2e8f0;
        border-radius:12px;
        padding:16px;
        margin:20px 0;
        text-align:left;
        line-height:1.8;
      ">

        <p><b>QR ID:</b>
          ${escapeHtml(result.qrId)}</p>

        <p><b>Document Type:</b>
          ${escapeHtml(result.documentType)}</p>

        <p><b>Date Issued:</b>
          ${escapeHtml(result.dateIssued)}</p>

        <p><b>Expiry Date:</b>
          ${escapeHtml(result.expiryDate)}</p>

        <p><b>Scan Count:</b>
          ${escapeHtml(result.scanCount)}</p>

      </div>
    `;
  }

  card.innerHTML = `

    <img src="./logo.gif"
         alt="HIMD Official Logo"
         style="
           width:160px;
           max-width:80%;
           height:auto;
           margin-bottom:15px;
         ">

    <h3 style="color:#176b52;">
      EAST AVENUE MEDICAL CENTER
    </h3>

    <p style="font-size:14px;">
      Health Information Management Department
    </p>

    <p style="
      font-size:11px;
      letter-spacing:2px;
      color:#64748b;
    ">
      OFFICIAL DOCUMENT VERIFICATION
    </p>

    <div style="
      width:70px;
      height:70px;
      border-radius:50%;
      background:${background};
      color:${color};
      display:flex;
      align-items:center;
      justify-content:center;
      font-size:36px;
      font-weight:bold;
      margin:25px auto;
    ">
      ${symbol}
    </div>

    <h2 style="color:${color};">
      ${escapeHtml(status)}
    </h2>

    <p style="line-height:1.6;">
      ${escapeHtml(result.message)}
    </p>

    ${details}

    <div style="
      background:#fff4cc;
      padding:18px;
      border-radius:12px;
      margin-top:20px;
      line-height:1.7;
      font-size:14px;
    ">
      <b>For verification, please contact:</b>
      <br>
      Health Information Management Department
      <br>
      ${escapeHtml(result.contact || CONTACT)}
    </div>

    <p style="
      font-size:11px;
      color:#64748b;
      margin-top:24px;
    ">
      No patient personal information is displayed
      on this page.
    </p>

    <p style="
      font-size:11px;
      color:#64748b;
      line-height:1.7;
    ">
      QR verification confirms a matching document
      issuance record. It does not independently
      establish that the document contents remain
      unaltered.
    </p>

  `;

  const logo = card.querySelector("img");

  logo.onerror = function () {
    logo.style.display = "none";
  };
}

function showError() {

  showResult({
    status: "VERIFICATION ERROR",
    isValid: false,
    message: "Unable to connect to the verification service. Please contact HIMD.",
    contact: CONTACT
  });

}

function verifyQR() {

  if (!token) {

    showResult({
      status: "SCAN A QR CODE",
      isValid: false,
      message: "Please scan an official HIMD document QR code to verify its issuance record.",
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

  const script = document.createElement("script");

  script.src =
    APPS_SCRIPT_URL +
    "?action=verify" +
    "&token=" + encodeURIComponent(token) +
    "&callback=showResult" +
    "&_=" + Date.now();

  script.onerror = showError;

  timeoutId = setTimeout(showError, 30000);

  document.body.appendChild(script);
}

window.showResult = showResult;

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", verifyQR);
} else {
  verifyQR();
}
