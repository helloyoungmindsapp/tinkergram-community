export type Failure = {
  ok: false;
  status: number;
  code: string;
  message: string;
  fields?: Record<string, string>;
};

export type Result<T> = ({ ok: true } & T) | Failure;

export const fail = (status: number, code: string, message: string, fields?: Record<string, string>): Failure => ({
  ok: false,
  status,
  code,
  message,
  ...(fields ? { fields } : {}),
});

export const TOO_MANY = fail(429, "RATE_LIMITED", "Too many submissions from your connection. Please try again in an hour.");
export const SPAM = fail(400, "REJECTED", "We couldn't accept this form. Please wait a moment and try again.");
export const BAD_REQUEST = fail(400, "BAD_REQUEST", "Invalid request. Please reload the page and try again.");
export const INVALID = (fields: Record<string, string>) =>
  fail(400, "INVALID", "Please check the highlighted fields.", fields);

/** "2026-12-08 14:32:05 IST" — readable in the spreadsheet, unambiguous for the team. */
export function istTimestamp(date: Date): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second} IST`;
}

export const istYear = (date: Date) => istTimestamp(date).slice(0, 4);

/** Logs an operational error with a reference but never personal data. */
export function logError(event: string, details: Record<string, unknown>, err?: unknown) {
  const reason = err instanceof Error ? `${err.name}: ${err.message}${err.cause instanceof Error ? ` <- ${err.cause.message}` : ""}` : undefined;
  console.error(`[tinkergram] ${event}`, JSON.stringify({ ...details, reason }));
}
