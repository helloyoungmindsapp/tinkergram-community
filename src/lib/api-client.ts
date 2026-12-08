/** Browser-side helpers for the site's own API (same origin only). */
export type ApiResponse = {
  ok: boolean;
  code?: string;
  message?: string;
  fields?: Record<string, string>;
  [key: string]: unknown;
};

export async function postJson(url: string, body: unknown): Promise<ApiResponse> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      credentials: "same-origin",
    });
    const data = (await res.json().catch(() => null)) as ApiResponse | null;
    if (data && typeof data.ok === "boolean") return data;
    return { ok: false, code: "SERVER_ERROR", message: "Something went wrong. Please try again." };
  } catch {
    return { ok: false, code: "NETWORK", message: "We couldn't reach the server. Check your connection and try again." };
  }
}

/** Multipart POST (file uploads). The browser sets the multipart boundary itself. */
export async function postForm(url: string, form: FormData): Promise<ApiResponse> {
  try {
    const res = await fetch(url, { method: "POST", body: form, credentials: "same-origin" });
    const data = (await res.json().catch(() => null)) as ApiResponse | null;
    if (data && typeof data.ok === "boolean") return data;
    if (res.status === 413) return { ok: false, code: "TOO_LARGE", message: "That upload is too large. Files can be up to 10 MB.", fields: { file: "Files can be up to 10 MB." } };
    return { ok: false, code: "SERVER_ERROR", message: "Something went wrong. Please try again." };
  } catch {
    return { ok: false, code: "NETWORK", message: "We couldn't reach the server. Check your connection and try again." };
  }
}
