const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyeXC2QLVO82iliSuPIm_IAiSWHURI_sUOLGU9yHL-1oachcqUlvib-owhVuiKL_794/exec";

const CONTACT = "(02) 8928-0611 loc. 234/246";

const params = new URLSearchParams(window.location.search);
const token = (params.get("token") || "").trim();

let completed = false;
let timeoutId;

function setText(id, value) {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = value ?? "";
  }
}

function showResult(result) {

  if (completed) return;

  completed = true;
  clearTimeout(timeoutId);

  result = result || {};

  const status = result.status || "VERIFICATION ERROR";
  const valid = result.isValid === true;

  const loader = document.getElementById("loader");
  const icon = document.getElementById("statusIcon");
  const statusElement = document.getElementById("status");
  const details = document.getElementById("details");

  loader.style.display = "none";

  icon.classList.remove("hidden");
  icon.style.display = "flex";

  let color = "#dc2626";
  let background = "#fee2e2";
  let symbol = "×";

  if (valid) {
    color = "#15803d";
    background = "#dcfce7";
    symbol = "✓";
  }

  if (
    status === "SCAN LIMIT REACHED" ||
    status === "EXHAUSTED"
  ) {
    color = "#b45309";
    background = "#fef3c7";
    symbol = "!";
  }

  icon.style.color = color;
  icon.style.backgroundColor = background;
  icon.textContent = symbol;

  statusElement.style.color = color;

  setText("status", status);
  setText("message", result.message || "Please contact HIMD.");
  setText("contact", result.contact || CONTACT);

  if (result.qrId) {

    details.classList.remove("hidden");
    details.style.display = "block";

    setText("qrId", result.qrId);
    setText("documentType", result.documentType);
    setText("dateIssued", result.dateIssued);
    setText("expiryDate", result.expiryDate);

    let scanCount = result.scanCount ?? "";

    if (
      result.scanLimit != null &&
      !String(scanCount).includes("of") &&
      !String(scanCount).includes("/")
    ) {
      scanCount += " of " + result.scanLimit;
    }

    setText("scanCount", scanCount);

  } else {

    details.style.display = "none";

  }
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
      message: "Please scan an official HIMD document QR code.",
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

  const url = new URL(APPS_SCRIPT_URL);

  url.searchParams.set("action", "verify");
  url.searchParams.set("token", token);
  url.searchParams.set("callback", "showResult");
  url.searchParams.set("_", Date.now());

  const script = document.createElement("script");

  script.src = url.toString();
  script.onerror = showError;
  script.referrerPolicy = "no-referrer";

  timeoutId = setTimeout(showError, 30000);

  document.body.appendChild(script);
}

window.showResult = showResult;

if (document.readyState === "loading") {

  document.addEventListener("DOMContentLoaded", verifyQR);

} else {

  verifyQR();

}
