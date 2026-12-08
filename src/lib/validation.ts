import { z } from "zod";
import {
  COUNTRY_CODES,
  PARENT_CONCERNS_MAX,
  PASSWORD_RULES,
  STATE_OPTIONS,
  STUDENT_AGE,
} from "@/config/membership";

/**
 * Validation schemas. The server always re-validates; the client uses the same
 * schemas only to show friendly messages early.
 */

// Letters (any script), spaces, dots, apostrophes and hyphens.
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u;

const personName = (label: string) =>
  z
    .string({ error: `Please enter the ${label}.` })
    .trim()
    .min(2, `Please enter the ${label}.`)
    .max(120, `The ${label} is too long.`)
    .regex(NAME_PATTERN, `The ${label} can only contain letters, spaces, dots, apostrophes and hyphens.`)
    .transform((s) => s.replace(/\s+/g, " "));

export const emailSchema = z
  .string({ error: "Please enter an email address." })
  .trim()
  .toLowerCase()
  .max(254, "That email address is too long.")
  .pipe(z.email("Please enter a valid email address."));

export const passwordSchema = z
  .string({ error: "Please enter a password." })
  .min(PASSWORD_RULES.minLength, `Use at least ${PASSWORD_RULES.minLength} characters.`)
  .max(PASSWORD_RULES.maxLength, `Use at most ${PASSWORD_RULES.maxLength} characters.`);

const countryCodes = COUNTRY_CODES.map((c) => c.code) as [string, ...string[]];

/** Turns a country code and local number into E.164, or reports a problem. */
export function normalisePhone(countryCode: string, local: string): { ok: true; e164: string } | { ok: false; message: string } {
  const digits = local.replace(/[\s()-]/g, "").replace(/^0+/, "");
  if (!/^\d+$/.test(digits)) return { ok: false, message: "Use digits only for the phone number." };
  if (countryCode === "+91") {
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return { ok: false, message: "Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9." };
    }
  } else if (digits.length < 6 || digits.length + countryCode.length - 1 > 15) {
    return { ok: false, message: "Enter a valid phone number." };
  }
  return { ok: true, e164: `${countryCode}${digits}` };
}

export const registrationSchema = z
  .object({
    studentName: personName("student's full name"),
    age: z.coerce
      .number({ error: "Please enter the student's age." })
      .int("Age must be a whole number.")
      .min(STUDENT_AGE.min, `TinkerGram is for school students aged ${STUDENT_AGE.min}–${STUDENT_AGE.max}.`)
      .max(STUDENT_AGE.max, `TinkerGram is for school students aged ${STUDENT_AGE.min}–${STUDENT_AGE.max}.`),
    guardianName: personName("parent/guardian's full name"),
    guardianEmail: emailSchema,
    countryCode: z.enum(countryCodes, { error: "Please choose a country code." }),
    phone: z.string({ error: "Please enter a phone number." }).trim().min(1, "Please enter a phone number.").max(20),
    city: z
      .string({ error: "Please enter your city." })
      .trim()
      .min(2, "Please enter your city.")
      .max(80, "City name is too long.")
      .regex(/^[\p{L}\p{M} .'-]+$/u, "City can only contain letters, spaces, dots and hyphens."),
    state: z.enum(STATE_OPTIONS, { error: "Please choose your state or union territory." }),
    parentConcerns: z
      .string()
      .trim()
      .max(PARENT_CONCERNS_MAX, `Please keep this under ${PARENT_CONCERNS_MAX} characters.`)
      .optional()
      .transform((s) => (s ? s : undefined)),
    password: passwordSchema,
    confirmPassword: z.string(),
    confirmGuardian: z.literal(true, {
      error: "Please confirm that you are the student's parent or legal guardian.",
    }),
    acceptPolicies: z.literal(true, {
      error: "Please read and accept the Terms and Conditions and Privacy Policy.",
    }),
  })
  .superRefine((v, ctx) => {
    if (v.password !== v.confirmPassword) {
      ctx.addIssue({ code: "custom", path: ["confirmPassword"], message: "Passwords do not match." });
    }
    const phone = normalisePhone(v.countryCode, v.phone);
    if (!phone.ok) ctx.addIssue({ code: "custom", path: ["phone"], message: phone.message });
  })
  .transform((v) => {
    const phone = normalisePhone(v.countryCode, v.phone);
    return { ...v, phoneE164: phone.ok ? phone.e164 : "" };
  });

export type RegistrationInput = z.input<typeof registrationSchema>;
export type RegistrationData = z.output<typeof registrationSchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Please enter your password.").max(PASSWORD_RULES.maxLength),
});

export const tokenSchema = z.string().min(20).max(100).regex(/^[A-Za-z0-9_-]+$/);

export const resetPasswordSchema = z
  .object({ token: tokenSchema, password: passwordSchema, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match." });

/** Flattens Zod issues into { field: firstMessage } for forms. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
