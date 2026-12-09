/**
 * Server-side validation: the authoritative check for every submission. Same rules and messages
 * as the website's src/lib/validation.ts (which only gives early feedback in the browser).
 * Each validator returns { ok: true, data } or { ok: false, fields: { field: message } }.
 */

// Letters (any script), spaces, dots, apostrophes and hyphens.
var NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u;
var CITY_PATTERN = /^[\p{L}\p{M} .'-]+$/u;
// Same pattern as the website's email check (zod's default).
var EMAIL_PATTERN = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-\.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
var SUBMISSION_KEY_PATTERN = /^[A-Za-z0-9-]{16,64}$/;

function str_(v) {
  return typeof v === "string" ? v : v === undefined || v === null ? "" : typeof v === "number" ? String(v) : null;
}

function personName_(raw, label, fields, key) {
  var s = str_(raw);
  if (s === null) return void (fields[key] = "Please enter the " + label + ".");
  s = s.trim();
  if (s.length < 2) return void (fields[key] = "Please enter the " + label + ".");
  if (s.length > 120) return void (fields[key] = "The " + label + " is too long.");
  if (!NAME_PATTERN.test(s)) {
    return void (fields[key] = "The " + label + " can only contain letters, spaces, dots, apostrophes and hyphens.");
  }
  return s.replace(/\s+/g, " ");
}

function email_(raw, fields, key) {
  var s = str_(raw);
  if (s === null || s.trim() === "") return void (fields[key] = s === null ? "Please enter an email address." : "Please enter a valid email address.");
  s = s.trim().toLowerCase();
  if (s.length > 254) return void (fields[key] = "That email address is too long.");
  if (!EMAIL_PATTERN.test(s)) return void (fields[key] = "Please enter a valid email address.");
  return s;
}

function age_(raw, fields) {
  var range = "TinkerGram is for school students aged " + STUDENT_AGE.min + "–" + STUDENT_AGE.max + ".";
  var s = str_(raw);
  var n = s === null || s.trim() === "" ? NaN : Number(s);
  if (!isFinite(n)) return void (fields.age = "Please enter the student's age.");
  if (Math.floor(n) !== n) return void (fields.age = "Age must be a whole number.");
  if (n < STUDENT_AGE.min || n > STUDENT_AGE.max) return void (fields.age = range);
  return n;
}

/** Trims, normalises line endings and strips control characters (keeps newlines and tabs). */
function freeText_(raw) {
  var s = str_(raw);
  if (s === null) return null;
  return s
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

/** Turns a country code and local number into E.164, or reports a problem. */
function normalisePhone(countryCode, local) {
  var digits = String(local).replace(/[\s()-]/g, "").replace(/^0+/, "");
  if (!/^\d+$/.test(digits)) return { ok: false, message: "Use digits only for the phone number." };
  if (countryCode === "+91") {
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return { ok: false, message: "Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9." };
    }
  } else if (digits.length < 6 || digits.length + countryCode.length - 1 > 15) {
    return { ok: false, message: "Enter a valid phone number." };
  }
  return { ok: true, e164: countryCode + digits };
}

function validateMembership(raw) {
  var f = {};
  var studentName = personName_(raw.studentName, "student's name", f, "studentName");
  var age = age_(raw.age, f);
  var guardianName = personName_(raw.guardianName, "parent/guardian's name", f, "guardianName");
  var guardianEmail = email_(raw.guardianEmail, f, "guardianEmail");

  var countryCode = raw.countryCode;
  var codeOk = COUNTRY_CODES.indexOf(countryCode) !== -1;
  if (!codeOk) f.countryCode = "Please choose a country code.";

  var phoneRaw = str_(raw.phone);
  var phone = null;
  if (phoneRaw === null || phoneRaw.trim() === "") f.phone = "Please enter a phone number.";
  else if (phoneRaw.trim().length > 20) f.phone = "Enter a valid phone number.";
  else if (codeOk) {
    phone = normalisePhone(countryCode, phoneRaw.trim());
    if (!phone.ok) f.phone = phone.message;
  }

  var city = str_(raw.city);
  if (city === null || city.trim().length < 2) f.city = "Please enter your city.";
  else if (city.trim().length > 80) f.city = "City name is too long.";
  else if (!CITY_PATTERN.test(city.trim())) f.city = "City can only contain letters, spaces, dots and hyphens.";

  if (STATE_OPTIONS.indexOf(raw.state) === -1) f.state = "Please choose your state or union territory.";

  var expectations = raw.parentExpectations === undefined || raw.parentExpectations === null ? "" : freeText_(raw.parentExpectations);
  if (expectations === null) f.parentExpectations = "Please keep this under " + PARENT_EXPECTATIONS_MAX + " characters.";
  else if (expectations.length > PARENT_EXPECTATIONS_MAX) {
    f.parentExpectations = "Please keep this under " + PARENT_EXPECTATIONS_MAX + " characters.";
  }

  if (raw.confirmGuardian !== true) f.confirmGuardian = "Please confirm that you are the student's parent or legal guardian.";
  if (raw.acceptPolicies !== true) f.acceptPolicies = "Please read and accept the Terms and Conditions and Privacy Policy.";

  if (Object.keys(f).length) return { ok: false, fields: f };
  return {
    ok: true,
    data: {
      studentName: studentName,
      age: age,
      guardianName: guardianName,
      guardianEmail: guardianEmail,
      phoneE164: phone.e164,
      city: city.trim(),
      state: raw.state,
      parentExpectations: expectations,
    },
  };
}

function validateIdea(raw) {
  var f = {};
  var studentName = personName_(raw.studentName, "student's name", f, "studentName");
  var age = age_(raw.age, f);
  var guardianEmail = email_(raw.guardianEmail, f, "guardianEmail");

  var title = freeText_(raw.ideaTitle);
  if (title === null || title.length < 3) f.ideaTitle = "Please give your idea a title.";
  else if (title.length > IDEA_TITLE_MAX) f.ideaTitle = "Please keep the title under " + IDEA_TITLE_MAX + " characters.";

  var description = freeText_(raw.ideaDescription);
  if (description === null || description.length < IDEA_DESCRIPTION.min) f.ideaDescription = "Please tell us a little more about your idea.";
  else if (description.length > IDEA_DESCRIPTION.max) {
    f.ideaDescription = "Please keep this under " + IDEA_DESCRIPTION.max + " characters.";
  }

  if (raw.guardianConsent !== true) {
    f.guardianConsent = "Please confirm that your parent or guardian has agreed to you sharing this idea.";
  }

  if (Object.keys(f).length) return { ok: false, fields: f };
  return {
    ok: true,
    data: { studentName: studentName, age: age, guardianEmail: guardianEmail, ideaTitle: title, ideaDescription: description },
  };
}

/** Honeypot (a hidden field people never fill) + time taken to fill the form. */
function looksLikeSpam(honeypot, fillMs) {
  if (typeof honeypot === "string" && honeypot.trim() !== "") return true;
  var ms = Number(fillMs);
  if (!isFinite(ms)) return true;
  return ms < MIN_FILL_MS;
}

function validSubmissionKey(key) {
  return typeof key === "string" && SUBMISSION_KEY_PATTERN.test(key);
}
