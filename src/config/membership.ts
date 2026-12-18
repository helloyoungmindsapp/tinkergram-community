import { BACKEND_UPDATED } from "@/config/flags";

/**
 * Membership rules shared by the registration form (client) and the Apps Script backend (apps-script/Config.js must match).
 * Contains no secrets, so it is safe to import anywhere.
 */

/** Accepted student ages (school students, roughly Class 1 to Class 12). */
export const STUDENT_AGE = { min: 6, max: 19 } as const;

export const PASSWORD_RULES = { minLength: 10, maxLength: 128 } as const;

export const PARENT_EXPECTATIONS_MAX = 2000;

/**
 * Every country calling code (206), from intl-tel-input 29.5.13, whose country list the phone field shows
 * (IntlPhoneInput). The backend's COUNTRY_CODES (apps-script/Config.js) is the same list: change both together.
 */
export const CALLING_CODES = [
  "+1", "+7", "+20", "+27", "+30", "+31", "+32", "+33", "+34", "+36", "+39", "+40", "+41", "+43", "+44", "+45",
  "+46", "+47", "+48", "+49", "+51", "+52", "+53", "+54", "+55", "+56", "+57", "+58", "+60", "+61", "+62",
  "+63", "+64", "+65", "+66", "+81", "+82", "+84", "+86", "+90", "+91", "+92", "+93", "+94", "+95", "+98",
  "+211", "+212", "+213", "+216", "+218", "+220", "+221", "+222", "+223", "+224", "+225", "+226", "+227",
  "+228", "+229", "+230", "+231", "+232", "+233", "+234", "+235", "+236", "+237", "+238", "+239", "+240",
  "+241", "+242", "+243", "+244", "+245", "+246", "+247", "+248", "+249", "+250", "+251", "+252", "+253",
  "+254", "+255", "+256", "+257", "+258", "+260", "+261", "+262", "+263", "+264", "+265", "+266", "+267",
  "+268", "+269", "+290", "+291", "+297", "+298", "+299", "+350", "+351", "+352", "+353", "+354", "+355",
  "+356", "+357", "+358", "+359", "+370", "+371", "+372", "+373", "+374", "+375", "+376", "+377", "+378",
  "+380", "+381", "+382", "+383", "+385", "+386", "+387", "+389", "+420", "+421", "+423", "+500", "+501",
  "+502", "+503", "+504", "+505", "+506", "+507", "+508", "+509", "+590", "+591", "+592", "+593", "+594",
  "+595", "+596", "+597", "+598", "+599", "+670", "+672", "+673", "+674", "+675", "+676", "+677", "+678",
  "+679", "+680", "+681", "+682", "+683", "+685", "+686", "+687", "+688", "+689", "+690", "+691", "+692",
  "+850", "+852", "+853", "+855", "+856", "+880", "+886", "+960", "+961", "+962", "+963", "+964", "+965",
  "+966", "+967", "+968", "+970", "+971", "+972", "+973", "+974", "+975", "+976", "+977", "+992", "+993",
  "+994", "+995", "+996", "+998"
] as const;

/** The 11 countries the live V1 backend accepts (its COUNTRY_CODES), India first. +1 is the USA and Canada. */
export const LIVE_BACKEND_COUNTRIES = [
  { code: "+91", iso2: "in" },
  { code: "+971", iso2: "ae" },
  { code: "+966", iso2: "sa" },
  { code: "+974", iso2: "qa" },
  { code: "+965", iso2: "kw" },
  { code: "+968", iso2: "om" },
  { code: "+973", iso2: "bh" },
  { code: "+65", iso2: "sg" },
  { code: "+1", iso2: "us" },
  { code: "+1", iso2: "ca" },
  { code: "+44", iso2: "gb" },
  { code: "+61", iso2: "au" },
] as const;

/** Calling codes the forms accept: every country once the backend update is live (BACKEND_UPDATED), else the 11. */
export const PHONE_CODES: readonly [string, ...string[]] = BACKEND_UPDATED
  ? CALLING_CODES
  : (Array.from(new Set(LIVE_BACKEND_COUNTRIES.map((c) => c.code))) as [string, ...string[]]);
/** intl-tel-input `onlyCountries`: null shows every country. */
export const PHONE_COUNTRIES: string[] | null = BACKEND_UPDATED ? null : LIVE_BACKEND_COUNTRIES.map((c) => c.iso2);

/** 28 states and 8 union territories of India. */
export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan",
  "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
] as const;

/** For families registering from outside India. */
export const OUTSIDE_INDIA = "Outside India";

export const STATE_OPTIONS = [...INDIAN_STATES, OUTSIDE_INDIA] as const;

/** Recorded with every registration. A checkbox is a declaration, not verified consent: the team verifies the guardian afterwards. */
export const CONSENT_STATUS = {
  declared: "Declared online - guardian verification pending",
} as const;

export const GUARDIAN_VERIFICATION_PENDING = "Pending";
