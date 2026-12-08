/** Silly-idea submission rules shared by the form (client) and the server. No secrets. */

export const IDEA_TITLE_MAX = 120;
export const IDEA_DESCRIPTION = { min: 10, max: 3000 } as const;

/** 10 MB per file, one file per submission. */
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/** Accepted attachments: extension → the MIME type we detect from the file's own bytes. */
export const ALLOWED_UPLOADS = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
} as const;

export type AllowedMime = (typeof ALLOWED_UPLOADS)[keyof typeof ALLOWED_UPLOADS];

/** For the file input's `accept` attribute. */
export const ACCEPT_ATTRIBUTE = ".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf";

export const IDEA_CONSENT_STATUS = "Declared online - guardian confirmation pending";

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function fileExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}
