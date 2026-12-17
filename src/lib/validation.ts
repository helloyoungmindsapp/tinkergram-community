import { z } from "zod";
import { ALLOWED_UPLOADS, IDEA_DESCRIPTION, IDEA_TITLE_MAX, MAX_UPLOAD_BYTES, fileExtension, formatBytes } from "@/config/ideas";
import { COUNTRY_CODES, PARENT_EXPECTATIONS_MAX, STATE_OPTIONS, STUDENT_AGE } from "@/config/membership";
import { ADULT_AGE, IDEA_PART, INTERESTS, MAX_FILES, MAX_TOTAL_UPLOAD_BYTES, SCHOOL_MAX } from "@/config/v1";
import type { IdeaInput, MembershipInput, VerifyInput } from "@/lib/backend/types";

/**
 * Validation used in the browser for instant feedback. The backend (apps-script/Validation.js)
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

export const membershipSchema = z
  .object({
    studentName: personName("student's name"),
    age: ageSchema,
    guardianName: personName("parent/guardian's name"),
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
    const phone = normalisePhone(v.countryCode, v.phone);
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

/** The original idea request (name, age, parent/guardian email, one description). Still accepted by the backend. */
export const ideaSchema = z.object({ ...ideaFields, guardianEmail: emailSchema });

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

/* ------------------------------------------------------------------------------------------------
 * V1 forms. Same rules, field names and messages as apps-script/Validation.js (tests check the two
 * flag the same fields). Each returns { field: message }; an empty object means the input is fine.
 * ---------------------------------------------------------------------------------------------- */

type Fields = Record<string, string>;

/** Runs one schema and records its first message under `key`. */
function check<T>(schema: z.ZodType<T>, value: unknown, fields: Fields, key: string): T | undefined {
  const r = schema.safeParse(value);
  if (r.success) return r.data;
  fields[key] ??= r.error.issues[0]?.message ?? "Please check this field.";
  return undefined;
}

const blank = (v: unknown) => v === undefined || v === null || (typeof v === "string" && v.trim() === "");

function phoneInto(code: string, local: string, fields: Fields, codeKey: string, phoneKey: string) {
  if (!(countryCodes as readonly string[]).includes(code)) fields[codeKey] = "Please choose a country code.";
  if (local.trim().length > 20) return void (fields[phoneKey] = "Enter a valid phone number.");
  if (fields[codeKey]) return;
  const phone = normalisePhone(code, local.trim());
  if (!phone.ok) fields[phoneKey] = phone.message;
}

const SCHOOL_PATTERN = /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} .,'&()/-]*$/u;
export const MEMBER_ID_PATTERN = /^TG\d{6,}$/;
const ACTIVITY_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,8}$/;
const INTEREST_VALUES: readonly string[] = INTERESTS.map((i) => i.value);

const citySchema = z
  .string()
  .trim()
  .min(2, "Please enter your city.")
  .max(80, "City name is too long.")
  .regex(/^[\p{L}\p{M} .'-]+$/u, "City can only contain letters, spaces, dots and hyphens.");

/** The V1 registration: a parent/guardian (always, under 18) or, at 18–19, the student themself. */
export function membershipV1Errors(v: MembershipInput): Fields {
  const f: Fields = {};
  const self = v.registeredBy === "student";
  check(personName("student's name"), v.studentName, f, "studentName");
  const age = check(ageSchema, v.age, f, "age");
  if (self && age !== undefined && age < ADULT_AGE) f.registeredBy = `Students under ${ADULT_AGE} must be registered by a parent or legal guardian.`;

  if (!self) {
    check(personName("parent/guardian's name"), v.guardianName, f, "guardianName");
    if (blank(v.guardianEmail)) f.guardianEmail = "Please enter a valid email address.";
    else check(emailSchema, v.guardianEmail, f, "guardianEmail");
    if (blank(v.phone)) {
      if (!(countryCodes as readonly string[]).includes(v.countryCode)) f.countryCode = "Please choose a country code.";
      f.phone = "Please enter a phone number.";
    } else phoneInto(v.countryCode, v.phone, f, "countryCode", "phone");
    if (v.confirmGuardian !== true) f.confirmGuardian = "Please confirm that you are the student's parent or legal guardian.";
  } else {
    if (!blank(v.studentEmail)) check(emailSchema, v.studentEmail, f, "studentEmail");
    if (!blank(v.studentPhone)) phoneInto(v.studentCountryCode, v.studentPhone, f, "studentCountryCode", "studentPhone");
    if (blank(v.studentEmail) && blank(v.studentPhone)) f.studentEmail = "Please enter your email address or phone number, so we can reach you.";
    if (v.selfConsent !== true) f.selfConsent = `Please confirm that you are ${ADULT_AGE} or 19 and agree to join.`;
  }

  check(citySchema, v.city, f, "city");
  check(z.enum(STATE_OPTIONS, { error: "Please choose your state or union territory." }), v.state, f, "state");
  check(freeText(PARENT_EXPECTATIONS_MAX, `Please keep this under ${PARENT_EXPECTATIONS_MAX} characters.`), v.parentExpectations ?? "", f, "parentExpectations");
  if (v.acceptPolicies !== true) f.acceptPolicies = "Please read and accept the Terms and Conditions and Privacy Policy.";

  if (!blank(v.school)) {
    const school = v.school.trim();
    if (school.length > SCHOOL_MAX) f.school = `Please keep the school name under ${SCHOOL_MAX} characters.`;
    else if (!SCHOOL_PATTERN.test(school)) f.school = "The school name can only contain letters, numbers, spaces and . , ' & ( ) / -";
  }
  if (v.interests.length > INTEREST_VALUES.length || v.interests.some((i) => !INTEREST_VALUES.includes(i))) f.interests = "Please choose interests from the list.";
  return f;
}

/** Existing-member check: a Member ID and the email or phone it was registered with. */
export function verifyErrors(v: Pick<VerifyInput, "memberId" | "contact">): Fields {
  const f: Fields = {};
  if (!MEMBER_ID_PATTERN.test(v.memberId.trim().toUpperCase())) f.memberId = "Please enter your Member ID. It starts with TG, like TG000123.";
  const contact = v.contact.trim();
  if (contact.length < 3 || contact.length > 254) f.contact = "Please enter the email or phone number you registered with.";
  return f;
}

const ideaPart = (missing: string) =>
  freeText(IDEA_PART.max, `Please keep this under ${IDEA_PART.max} characters.`).pipe(z.string().min(IDEA_PART.min, missing));

/** The V1 idea: identity, the two-part text (or a mission entry's description), type, challenge and consent. */
export function ideaV1Errors(v: IdeaInput): Fields {
  const f: Fields = {};
  const id = v.identity;
  let age: number | undefined;
  if (id.kind === "member") {
    const e = verifyErrors({ memberId: id.memberId, contact: id.memberContact });
    if (e.memberId) f.memberId = e.memberId;
    if (e.contact) f.memberContact = e.contact;
  } else {
    check(personName("student's name"), id.studentName, f, "studentName");
    age = check(ageSchema, id.age, f, "age");
    if (blank(id.guardianEmail)) f.guardianEmail = "Please enter a valid email address.";
    else check(emailSchema, id.guardianEmail, f, "guardianEmail");
  }

  check(ideaFields.ideaTitle, v.ideaTitle, f, "ideaTitle");
  if (v.ideaDescription !== undefined) check(ideaFields.ideaDescription, v.ideaDescription, f, "ideaDescription");
  else {
    check(ideaPart("Please tell us what you noticed."), v.problemNoticed, f, "problemNoticed");
    check(ideaPart("Please tell us your “what if…” idea."), v.proposedSolution, f, "proposedSolution");
  }

  if (v.submissionType === "challenge") {
    const slug = v.challengeId.trim().toLowerCase();
    if (!slug) f.challengeId = "Please choose the challenge this idea is for.";
    else if (slug.length > 60 || !ACTIVITY_ID_PATTERN.test(slug)) f.challengeId = "Please choose a challenge from the list.";
  }

  // Under 18: the parent/guardian's agreement. 18–19: theirs or the student's own. A member's age is
  // checked by the backend, which knows it.
  const adult = id.kind === "member" ? v.selfConsent : age !== undefined && age >= ADULT_AGE;
  const consented = v.guardianConsent || (v.selfConsent && (id.kind === "member" || adult));
  if (!consented) {
    f.guardianConsent = adult ? "Please confirm that you agree to share this idea." : "Please confirm that your parent or guardian has agreed to you sharing this idea.";
  }
  return f;
}

/** A file on its own (the backend re-checks the actual bytes). */
export function fileProblem(file: File): string | null {
  if (!(fileExtension(file.name) in ALLOWED_UPLOADS)) return "Please choose a JPG, PNG or WEBP image, a PDF or a Word (DOCX) document.";
  if (file.size === 0) return "That file is empty. Please choose another one.";
  if (file.size > MAX_UPLOAD_BYTES) return `That file is ${formatBytes(file.size)}. The limit is ${formatBytes(MAX_UPLOAD_BYTES)}.`;
  return null;
}

/** Up to MAX_FILES files, each acceptable, together within MAX_TOTAL_UPLOAD_BYTES. */
export function filesProblem(files: File[]): string | null {
  if (files.length > MAX_FILES) return `You can attach up to ${MAX_FILES} files.`;
  for (const [i, file] of files.entries()) {
    const p = fileProblem(file);
    if (p) return files.length > 1 ? `File ${i + 1}: ${p}` : p;
  }
  const total = files.reduce((n, file) => n + file.size, 0);
  if (total > MAX_TOTAL_UPLOAD_BYTES) {
    return `Your files add up to ${formatBytes(total)}. The limit is ${formatBytes(MAX_TOTAL_UPLOAD_BYTES)} in total. Please attach smaller files.`;
  }
  return null;
}
