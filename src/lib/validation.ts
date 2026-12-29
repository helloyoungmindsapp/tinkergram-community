import { z } from "zod";
import { BACKEND_UPDATED, FORM_CONTRACT } from "@/config/flags";
import { IDEA_DESCRIPTION, IDEA_TITLE_MAX } from "@/config/ideas";
import type { ActivityInput } from "@/lib/backend";
import { CALLING_CODES, PARENT_EXPECTATIONS_MAX, STATE_OPTIONS, STUDENT_AGE } from "@/config/membership";

/**
 * Validation schemas used in the browser for instant feedback. The backend (apps-script/Validation.js)
 * always re-validates with the same rules; the browser uses these
 * rules only to show friendly messages early.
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

/** The membership email may be left empty (the guardian's phone, which is required, identifies the family). */
export const optionalEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "That email address is too long.")
  .refine((s) => s === "" || z.email().safeParse(s).success, "Please enter a valid email address, or leave it empty.");

const ageSchema = z.coerce
  .number({ error: "Please enter the student's age." })
  .int("Age must be a whole number.")
  .min(STUDENT_AGE.min, `TinkerGram is for school students aged ${STUDENT_AGE.min}–${STUDENT_AGE.max}.`)
  .max(STUDENT_AGE.max, `TinkerGram is for school students aged ${STUDENT_AGE.min}–${STUDENT_AGE.max}.`);

/** Free text: trims, normalises line endings and strips control characters (keeps newlines and tabs). */
const freeText = (max: number, tooLong: string) =>
  z
    .string()
    .transform((s) => s.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim())
    .pipe(z.string().max(max, tooLong));

const countryCodeSchema = z.enum(CALLING_CODES, { error: "Please choose a country." });
/** IntlPhoneInput's verdict for the selected country ("" when valid or not known yet). */
const phoneCheckSchema = z.string().optional();

/**
 * Turns a country code and local number into E.164, or reports a problem. Same rules as the backend; `check` is the
 * phone field's own check for the selected country (libphonenumber), applied on top in the browser.
 */
export function normalisePhone(countryCode: string, local: string, check?: string): { ok: true; e164: string } | { ok: false; message: string } {
  const digits = local.replace(/[\s()-]/g, "").replace(/^0+/, "");
  if (!/^\d+$/.test(digits)) return { ok: false, message: "Use digits only for the phone number." };
  if (countryCode === "+91") {
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return { ok: false, message: "Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9." };
    }
  } else if (digits.length < 6 || digits.length + countryCode.length - 1 > 15) {
    return { ok: false, message: "Enter a valid phone number." };
  }
  if (check) return { ok: false, message: check };
  return { ok: true, e164: `${countryCode}${digits}` };
}

export const membershipSchema = z
  .object({
    studentName: personName("student's name"),
    age: ageSchema,
    guardianName: personName("parent/guardian's name"),
    // Optional since Dec 2026, on its own rather than through FORM_CONTRACT (ideas keep their contract).
    // Needs the backend change "v1-2026-12-18-optional-email"; an older backend answers a blank email with a
    // field error under the email box, so the form never fails silently.
    // Required until the backend update is live (BACKEND_UPDATED); the live V1 backend rejects a blank email.
    guardianEmail: BACKEND_UPDATED ? optionalEmailSchema : emailSchema,
    countryCode: countryCodeSchema,
    phoneCheck: phoneCheckSchema,
    phone: z.string({ error: "Please enter a phone number." }).trim().min(1, "Please enter a phone number.").max(20),
    city: z
      .string({ error: "Please enter your city." })
      .trim()
      .min(2, "Please enter your city.")
      .max(80, "City name is too long.")
      .regex(/^[\p{L}\p{M} .'-]+$/u, "City can only contain letters, spaces, dots and hyphens."),
    state: z.enum(STATE_OPTIONS, { error: "Please choose your state or union territory." }),
    parentExpectations: freeText(PARENT_EXPECTATIONS_MAX, `Please keep this under ${PARENT_EXPECTATIONS_MAX} characters.`)
      .optional()
      .transform((s) => s ?? ""),
    confirmGuardian: z.literal(true, {
      error: "Please confirm that you are the student's parent or legal guardian.",
    }),
    acceptPolicies: z.literal(true, {
      error: "Please read and accept the Terms and Conditions and Privacy Policy.",
    }),
  })
  .superRefine((v, ctx) => {
    const phone = normalisePhone(v.countryCode, v.phone, v.phoneCheck);
    if (!phone.ok) ctx.addIssue({ code: "custom", path: ["phone"], message: phone.message });
  })
  .transform((v) => {
    const phone = normalisePhone(v.countryCode, v.phone);
    return { ...v, phoneE164: phone.ok ? phone.e164 : "" };
  });

export type MembershipData = z.output<typeof membershipSchema>;

const ideaFields = {
  studentName: personName("student's name"),
  age: ageSchema,
  ideaTitle: freeText(IDEA_TITLE_MAX, `Please keep the title under ${IDEA_TITLE_MAX} characters.`).pipe(
    z.string().min(3, "Please give your idea a title."),
  ),
  ideaDescription: freeText(IDEA_DESCRIPTION.max, `Please keep this under ${IDEA_DESCRIPTION.max} characters.`).pipe(
    z.string().min(IDEA_DESCRIPTION.min, "Please tell us a little more about your idea."),
  ),
  guardianConsent: z.literal(true, {
    error: "Please confirm that your parent or guardian has agreed to you sharing this idea.",
  }),
};

/** Contract 2: a mobile number instead of an email. */
export const ideaPhoneSchema = z
  .object({
    ...ideaFields,
    countryCode: countryCodeSchema,
    phoneCheck: phoneCheckSchema,
    phone: z.string({ error: "Please enter a mobile number." }).trim().min(1, "Please enter a mobile number.").max(20, "Enter a valid mobile number."),
  })
  .superRefine((v, ctx) => {
    const phone = normalisePhone(v.countryCode, v.phone, v.phoneCheck);
    if (!phone.ok) ctx.addIssue({ code: "custom", path: ["phone"], message: phone.message });
  });

/** Contract 1 (today's backend): the parent/guardian email. */
export const ideaEmailSchema = z.object({ ...ideaFields, guardianEmail: emailSchema });

export const ideaSchema = FORM_CONTRACT === 2 ? ideaPhoneSchema : ideaEmailSchema;

/** A member's entry: only the idea and the consent; the student's details come from the membership record. */
export const memberIdeaSchema = z.object({
  ideaTitle: z.string().trim().min(3, "Please give your idea a title.").max(IDEA_TITLE_MAX, `Please keep the title under ${IDEA_TITLE_MAX} characters.`),
  ideaDescription: z.string().trim().min(IDEA_DESCRIPTION.min, "Please tell us a little more about your idea.").max(IDEA_DESCRIPTION.max),
  guardianConsent: z.literal(true, { error: "Please confirm that your parent or guardian has agreed to you sharing this idea." }),
});

/** Same pattern as the backend's MEMBER_ID_PATTERN. */
export const MEMBER_ID_PATTERN = /^TG\d{6,}$/;

/** Member check: Member ID and the parent or guardian's mobile number used to register. */
export function verifyErrors(input: { memberId: string; countryCode: string; phone: string; phoneCheck?: string }): { fields: Record<string, string>; contact: string } {
  const fields: Record<string, string> = {};
  if (!MEMBER_ID_PATTERN.test(input.memberId.trim().toUpperCase())) fields.memberId = "Please enter your Member ID. It starts with TG, like TG000123.";
  const phone = normalisePhone(input.countryCode, input.phone, input.phoneCheck);
  if (!phone.ok) fields.phone = input.phone.trim() ? phone.message : "Please enter the mobile number used to register.";
  return { fields, contact: phone.ok ? phone.e164 : "" };
}

const activitySchema = z.object({
  studentName: ideaFields.studentName,
  age: ageSchema,
  isMember: z.boolean({ error: "Please choose Yes or Not yet." }),
  ideaTitle: freeText(IDEA_TITLE_MAX, `Please keep the name under ${IDEA_TITLE_MAX} characters.`).pipe(z.string().min(3, "Please give your idea a name.")),
  ideaDescription: ideaFields.ideaDescription,
});

/** Activity form: what is wrong, by field. Contact and consent are checked unless the backend already has them. */
export function activityErrors(input: ActivityInput, phoneCheck: string): Record<string, string> {
  const res = activitySchema.safeParse(input);
  const fields = res.success ? {} : fieldErrors(res.error);
  if (!input.age.trim()) fields.age = "Please enter the student's age.";
  if (input.contact) {
    const phone = normalisePhone(input.contact.countryCode, input.contact.phone, phoneCheck);
    if (!phone.ok) fields.phone = input.contact.phone.trim() ? phone.message : "Please enter your parent or guardian's WhatsApp number.";
    if (!input.contact.guardianConsent) fields.guardianConsent = "Please confirm that your parent or guardian has agreed to you sharing this idea.";
  }
  return fields;
}

export type IdeaData = z.output<typeof ideaEmailSchema> | z.output<typeof ideaPhoneSchema>;

/** Idempotency key generated by the browser for each form; lets retries return the original result. */
export const submissionKeySchema = z
  .string()
  .regex(/^[A-Za-z0-9-]{16,64}$/);

/** Flattens Zod issues into { field: firstMessage } for forms. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
