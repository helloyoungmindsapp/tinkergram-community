import { ALLOWED_UPLOADS, MAX_UPLOAD_BYTES, fileExtension, formatBytes, type AllowedMime } from "@/config/ideas";

/**
 * Upload checks based on the file's actual bytes, not on the name or the browser-supplied type.
 */

/** Identifies JPEG, PNG, WEBP and PDF by their signatures ("magic bytes"). */
export function detectMime(data: Buffer): AllowedMime | null {
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "image/jpeg";
  if (data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (data.length >= 12 && data.toString("latin1", 0, 4) === "RIFF" && data.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  // PDF header must appear within the first 1 KB.
  if (data.subarray(0, 1024).toString("latin1").includes("%PDF-")) return "application/pdf";
  return null;
}

/** Best-effort refusal of PDFs that carry scripts or launch actions (not a full malware scan). */
function pdfHasActiveContent(data: Buffer): boolean {
  return /\/(JavaScript|JS|Launch|EmbeddedFile|RichMedia)\b/.test(data.toString("latin1"));
}

/** Keeps a readable, safe filename: no paths, no control or reserved characters. */
export function safeFilename(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "upload";
  const cleaned = base
    .normalize("NFC")
    .replace(/[\u0000-\u001f\u007f<>:"|?*]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return (cleaned || "upload").slice(-120);
}

export type CheckedUpload = { name: string; mimeType: AllowedMime; size: number; data: Buffer };

export type UploadCheck = { ok: true; file: CheckedUpload } | { ok: false; message: string };

export function checkUpload(name: string, data: Buffer): UploadCheck {
  if (data.length === 0) return { ok: false, message: "That file is empty. Please choose another one." };
  if (data.length > MAX_UPLOAD_BYTES) {
    return { ok: false, message: `That file is ${formatBytes(data.length)}. The limit is ${formatBytes(MAX_UPLOAD_BYTES)}.` };
  }
  const ext = fileExtension(name);
  const expected = (ALLOWED_UPLOADS as Record<string, AllowedMime>)[ext];
  if (!expected) return { ok: false, message: "Please upload a JPG, PNG, WEBP image or a PDF." };
  const actual = detectMime(data);
  if (actual !== expected) {
    return { ok: false, message: "This file's contents don't match its type. Please upload a real JPG, PNG, WEBP or PDF file." };
  }
  if (actual === "application/pdf" && pdfHasActiveContent(data)) {
    return { ok: false, message: "This PDF contains scripts or embedded files, which we can't accept. Please save it as a plain PDF or an image." };
  }
  return { ok: true, file: { name: safeFilename(name), mimeType: actual, size: data.length, data } };
}
