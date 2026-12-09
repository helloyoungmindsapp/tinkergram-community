/**
 * Membership rules shared by the registration form (client) and the Apps Script backend (apps-script/Config.js must match).
 * Contains no secrets, so it is safe to import anywhere.
 */

/** Accepted student ages (school students, roughly Class 1 to Class 12). */
export const STUDENT_AGE = { min: 6, max: 19 } as const;

export const PASSWORD_RULES = { minLength: 10, maxLength: 128 } as const;

export const PARENT_EXPECTATIONS_MAX = 2000;

/** Calling codes offered in the phone field. India first; others for families living abroad. */
export const COUNTRY_CODES = [
  { code: "+91", label: "India (+91)", short: "IN" },
  { code: "+971", label: "UAE (+971)", short: "AE" },
  { code: "+966", label: "Saudi Arabia (+966)", short: "SA" },
  { code: "+974", label: "Qatar (+974)", short: "QA" },
  { code: "+965", label: "Kuwait (+965)", short: "KW" },
  { code: "+968", label: "Oman (+968)", short: "OM" },
  { code: "+973", label: "Bahrain (+973)", short: "BH" },
  { code: "+65", label: "Singapore (+65)", short: "SG" },
  { code: "+1", label: "USA / Canada (+1)", short: "US/CA" },
  { code: "+44", label: "United Kingdom (+44)", short: "UK" },
  { code: "+61", label: "Australia (+61)", short: "AU" },
] as const;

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
