/** Uniform result for service functions, mapped to HTTP responses by the route handlers. */
export type Failure = {
  ok: false;
  status: number;
  /** Stable machine-readable code. */
  code: string;
  /** Safe, human-readable message. Never contains internal details. */
  message: string;
  fields?: Record<string, string>;
};

export type Result<T = object> = ({ ok: true } & T) | Failure;

export const fail = (status: number, code: string, message: string, fields?: Record<string, string>): Failure => ({
  ok: false,
  status,
  code,
  message,
  fields,
});

export const TOO_MANY = fail(429, "RATE_LIMITED", "Too many attempts. Please wait a few minutes and try again.");
