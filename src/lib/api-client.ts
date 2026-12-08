/** Browser-side helper for the JSON API. Same-origin only; cookies are HttpOnly and sent automatically. */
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
