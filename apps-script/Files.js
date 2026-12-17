/**
 * Upload checks based on the file's actual bytes, not on its name or the browser-supplied type.
 * Apps Script byte arrays hold signed values (-128..127), so every byte is read through b_().
 */

function b_(bytes, i) {
  return bytes[i] & 0xff;
}

/** Latin-1 view of a byte range, for searching for markers. Chunked to stay fast on 10 MB files. */
function latin1_(bytes, start, end) {
  var out = [];
  var CHUNK = 8192;
  for (var i = start; i < end; i += CHUNK) {
    var part = [];
    var stop = Math.min(end, i + CHUNK);
    for (var j = i; j < stop; j++) part.push(bytes[j] & 0xff);
    out.push(String.fromCharCode.apply(null, part));
  }
  return out.join("");
}

/** Identifies JPEG, PNG, WEBP, PDF and Word (DOCX) by their signatures. */
function detectMime(bytes) {
  var n = bytes.length;
  if (n >= 3 && b_(bytes, 0) === 0xff && b_(bytes, 1) === 0xd8 && b_(bytes, 2) === 0xff) return "image/jpeg";
  var png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (n >= 8 && png.every(function (v, i) { return b_(bytes, i) === v; })) return "image/png";
  if (n >= 12 && latin1_(bytes, 0, 4) === "RIFF" && latin1_(bytes, 8, 12) === "WEBP") return "image/webp";
  if (latin1_(bytes, 0, Math.min(n, 1024)).indexOf("%PDF-") !== -1) return "application/pdf";
  // DOCX is a ZIP package whose main part is word/document.xml.
  if (n >= 4 && b_(bytes, 0) === 0x50 && b_(bytes, 1) === 0x4b && b_(bytes, 2) === 0x03 && b_(bytes, 3) === 0x04) {
    if (latin1_(bytes, 0, n).indexOf("word/document.xml") !== -1) return ALLOWED_UPLOADS.docx;
  }
  return null;
}

/** Best-effort refusal of PDFs with scripts or launch actions, and Word files with macros (not a malware scan). */
function hasActiveContent_(bytes, mime) {
  var text = latin1_(bytes, 0, bytes.length);
  if (mime === "application/pdf") return /\/(JavaScript|JS|Launch|EmbeddedFile|RichMedia)\b/.test(text);
  if (mime === ALLOWED_UPLOADS.docx) return text.indexOf("vbaProject.bin") !== -1 || text.indexOf("word/activeX") !== -1;
  return false;
}

/** Keeps a readable, safe filename: no paths, no control or reserved characters. */
function safeFilename(name) {
  var base = String(name || "").split(/[\\/]/).pop() || "upload";
  var cleaned = base
    .normalize("NFC")
    .replace(/[\u0000-\u001f\u007f<>:"|?*]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return (cleaned || "upload").slice(-120);
}

function fileExtension_(name) {
  var dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}

function formatBytes_(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

/**
 * Decodes and checks an attachment sent as { name, base64 }.
 * Returns { ok: true, file: { name, mimeType, size, bytes } } or { ok: false, message }.
 */
function checkUpload(input) {
  if (!input || typeof input.name !== "string" || typeof input.base64 !== "string") {
    return { ok: false, message: "We couldn't read that file. Please choose it again." };
  }
  // Reject oversized payloads before decoding (base64 is 4/3 of the file size).
  if (input.base64.length > Math.ceil(MAX_UPLOAD_BYTES / 3) * 4 + 4) {
    return { ok: false, message: "That file is too large. The limit is " + formatBytes_(MAX_UPLOAD_BYTES) + "." };
  }
  var bytes;
  try {
    bytes = Utilities.base64Decode(input.base64);
  } catch (e) {
    return { ok: false, message: "We couldn't read that file. Please choose it again." };
  }
  if (bytes.length === 0) return { ok: false, message: "That file is empty. Please choose another one." };
  if (bytes.length > MAX_UPLOAD_BYTES) {
    return { ok: false, message: "That file is " + formatBytes_(bytes.length) + ". The limit is " + formatBytes_(MAX_UPLOAD_BYTES) + "." };
  }
  var expected = ALLOWED_UPLOADS[fileExtension_(input.name)];
  if (!expected) return { ok: false, message: "Please upload a JPG, PNG or WEBP image, a PDF or a Word (DOCX) document." };
  var actual = detectMime(bytes);
  if (actual !== expected) {
    return { ok: false, message: "This file's contents don't match its type. Please upload a real image, PDF or Word document." };
  }
  if (hasActiveContent_(bytes, actual)) {
    return {
      ok: false,
      message: "This file contains scripts, macros or embedded files, which we can't accept. Please save it as a plain PDF or an image.",
    };
  }
  return { ok: true, file: { name: safeFilename(input.name), mimeType: actual, size: bytes.length, bytes: bytes } };
}
