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
// School names: letters, digits and common punctuation ("St. Mary's H.S. (CBSE)", "GHSS No. 2").
var SCHOOL_PATTERN = /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} .,'&()\/-]*$/u;
// Member IDs as issued: TG followed by at least six digits.
var MEMBER_ID_PATTERN = /^TG\d{6,}$/;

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

/** Phone field pair (country code + number) → E.164. `required` false: both may be left empty. */
function phonePair_(code, local, f, codeKey, phoneKey, required) {
  var phoneRaw = str_(local);
  var empty = phoneRaw === null || phoneRaw.trim() === "";
  if (empty && !required) return "";
  var codeOk = COUNTRY_CODES.indexOf(code) !== -1;
  if (!codeOk) f[codeKey] = "Please choose a country code.";
  if (empty) return void (f[phoneKey] = "Please enter a phone number.");
  if (phoneRaw.trim().length > 20) return void (f[phoneKey] = "Enter a valid phone number.");
  if (!codeOk) return;
  var phone = normalisePhone(code, phoneRaw.trim());
  if (!phone.ok) return void (f[phoneKey] = phone.message);
  return phone.e164;
}

function blank_(v) {
  return v === undefined || v === null || (typeof v === "string" && v.trim() === "");
}

/** V1 optional extras shared by both registration paths. Never required. */
function membershipExtras_(raw, f) {
  var school = "";
  if (!blank_(raw.school)) {
    school = freeText_(raw.school);
    if (school === null || school.length > SCHOOL_MAX) f.school = "Please keep the school name under " + SCHOOL_MAX + " characters.";
    else if (!SCHOOL_PATTERN.test(school)) f.school = "The school name can only contain letters, numbers, spaces and . , ' & ( ) / -";
    else school = school.replace(/\s+/g, " ");
  }

  var interests = [];
  if (raw.interests !== undefined && raw.interests !== null) {
    var list = Array.isArray(raw.interests) ? raw.interests : null;
    if (!list || list.length > INTERESTS.length || list.some(function (x) { return INTERESTS.indexOf(x) === -1; })) {
      f.interests = "Please choose interests from the list.";
    } else {
      interests = INTERESTS.filter(function (x) { return list.indexOf(x) !== -1; }); // list order, no repeats
    }
  }

  // Hidden fields set by the website: tidied, never a reason to refuse a registration.
  var source = typeof raw.source === "string" ? raw.source.trim().toLowerCase() : "";
  if (!source) source = "direct";
  else if (REGISTRATION_SOURCES.indexOf(source) === -1) source = "other";
  var activity = typeof raw.activityId === "string" ? raw.activityId.trim().toLowerCase() : "";
  if (activity.length > ACTIVITY_ID_MAX || !ACTIVITY_ID_PATTERN.test(activity)) activity = "";

  return { school: school, interests: interests, source: source, activityId: activity };
}

/**
 * Membership. Two ways to register:
 *  - registeredBy "guardian" (the default, and the only way for under-18s): exactly today's rules —
 *    parent/guardian name, email and phone, and the guardian's declaration (confirmGuardian).
 *  - registeredBy "student" (ages 18–19 only): the student's own email and/or phone, and their own
 *    consent (selfConsent). Guardian details are optional; if given they are validated.
 */
function validateMembership(raw) {
  var f = {};
  var registeredBy = raw.registeredBy === undefined || raw.registeredBy === null || raw.registeredBy === "" ? "guardian" : raw.registeredBy;
  if (registeredBy !== "guardian" && registeredBy !== "student") {
    f.registeredBy = "Please say who is filling in this form.";
    registeredBy = "guardian";
  }
  var self = registeredBy === "student";

  var studentName = personName_(raw.studentName, "student's name", f, "studentName");
  var age = age_(raw.age, f);
  if (self && age !== undefined && age < ADULT_AGE) {
    f.registeredBy = "Students under " + ADULT_AGE + " must be registered by a parent or legal guardian.";
  }

  var guardianName, guardianEmail, phone;
  var studentEmail = "";
  var studentPhone = "";
  if (!self) {
    guardianName = personName_(raw.guardianName, "parent/guardian's name", f, "guardianName");
    // Optional since Dec 2026: the guardian's phone (required) identifies the family when no email is given.
    guardianEmail = blank_(raw.guardianEmail) ? "" : email_(raw.guardianEmail, f, "guardianEmail");
    phone = phonePair_(raw.countryCode, raw.phone, f, "countryCode", "phone", true);
    if (raw.confirmGuardian !== true) f.confirmGuardian = "Please confirm that you are the student's parent or legal guardian.";
  } else {
    guardianName = blank_(raw.guardianName) ? "" : personName_(raw.guardianName, "parent/guardian's name", f, "guardianName");
    guardianEmail = blank_(raw.guardianEmail) ? "" : email_(raw.guardianEmail, f, "guardianEmail");
    phone = phonePair_(raw.countryCode, raw.phone, f, "countryCode", "phone", false);
    studentEmail = blank_(raw.studentEmail) ? "" : email_(raw.studentEmail, f, "studentEmail");
    studentPhone = phonePair_(raw.studentCountryCode, raw.studentPhone, f, "studentCountryCode", "studentPhone", false);
    if (blank_(raw.studentEmail) && blank_(raw.studentPhone)) {
      f.studentEmail = "Please enter your email address or phone number, so we can reach you.";
    }
    if (raw.selfConsent !== true) f.selfConsent = "Please confirm that you are " + ADULT_AGE + " or 19 and agree to join.";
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

  if (raw.acceptPolicies !== true) f.acceptPolicies = "Please read and accept the Terms and Conditions and Privacy Policy.";

  var extras = membershipExtras_(raw, f);

  if (Object.keys(f).length) return { ok: false, fields: f };
  return {
    ok: true,
    data: {
      registeredBy: registeredBy,
      studentName: studentName,
      age: age,
      guardianName: guardianName || "",
      guardianEmail: guardianEmail || "",
      phoneE164: phone || "",
      studentEmail: studentEmail || "",
      studentPhoneE164: studentPhone || "",
      city: city.trim(),
      state: raw.state,
      parentExpectations: expectations,
      school: extras.school,
      interests: extras.interests,
      source: extras.source,
      activityId: extras.activityId,
      // V1 data that the original columns cannot hold (see Submissions.js: refused until the migration).
      needsV1Columns: self || !!extras.school || extras.interests.length > 0,
    },
  };
}

function ideaPart_(raw, f, key, missing) {
  var t = freeText_(raw);
  if (t === null || t.length < IDEA_PART.min) return void (f[key] = missing);
  if (t.length > IDEA_PART.max) return void (f[key] = "Please keep this under " + IDEA_PART.max + " characters.");
  return t;
}

/**
 * Consent to share the idea. Under 18: the parent/guardian's agreement (guardianConsent).
 * 18–19: the guardian's agreement or the student's own (selfConsent). Returns "guardian" or "student".
 */
function ideaConsent_(raw, age, f) {
  if (raw.guardianConsent === true) return "guardian";
  if (age !== undefined && age >= ADULT_AGE && raw.selfConsent === true) return "student";
  f.guardianConsent =
    age !== undefined && age >= ADULT_AGE
      ? "Please confirm that you agree to share this idea."
      : "Please confirm that your parent or guardian has agreed to you sharing this idea.";
}

/**
 * Idea text and options. `opts.member` (a verified member) replaces the student name, age and
 * email fields; otherwise they are required exactly as before. The consent check needs the age, so
 * for members it runs in submitIdea once the member is found.
 */
function validateIdea(raw, opts) {
  var f = {};
  var member = !!(opts && opts.member);
  var studentName, age, guardianEmail, consentBy;
  if (!member) {
    studentName = personName_(raw.studentName, "student's name", f, "studentName");
    age = age_(raw.age, f);
    guardianEmail = email_(raw.guardianEmail, f, "guardianEmail");
  }

  var title = freeText_(raw.ideaTitle);
  if (title === null || title.length < 3) f.ideaTitle = "Please give your idea a title.";
  else if (title.length > IDEA_TITLE_MAX) f.ideaTitle = "Please keep the title under " + IDEA_TITLE_MAX + " characters.";

  // V1: "What did you notice?" and "What if…?" as two fields. The combined text still fills Idea Description.
  var problem = "";
  var solution = "";
  var description;
  var twoPart = raw.problemNoticed !== undefined || raw.proposedSolution !== undefined;
  if (twoPart) {
    problem = ideaPart_(raw.problemNoticed, f, "problemNoticed", "Please tell us what you noticed.");
    solution = ideaPart_(raw.proposedSolution, f, "proposedSolution", "Please tell us your “what if…” idea.");
  }
  if (!twoPart || !blank_(raw.ideaDescription)) {
    description = freeText_(raw.ideaDescription);
    if (description === null || description.length < IDEA_DESCRIPTION.min) f.ideaDescription = "Please tell us a little more about your idea.";
    else if (description.length > IDEA_DESCRIPTION.max) {
      f.ideaDescription = "Please keep this under " + IDEA_DESCRIPTION.max + " characters.";
    }
  } else if (problem && solution) {
    description = "What I noticed: " + problem + "\n\nWhat if: " + solution;
  }

  // Independent idea, or one for a challenge (challengeId is the challenge's slug).
  var type = blank_(raw.submissionType) ? "" : raw.submissionType;
  if (type !== "" && type !== "independent" && type !== "challenge") f.submissionType = "Please choose what kind of idea this is.";
  // `challengeSlug` is the same field under the name the website's earlier "contract 2" code uses.
  var rawChallenge = raw.challengeId !== undefined && raw.challengeId !== null ? raw.challengeId : raw.challengeSlug;
  var challenge = typeof rawChallenge === "string" ? rawChallenge.trim().toLowerCase() : "";
  if (!blank_(rawChallenge) && (typeof rawChallenge !== "string" || challenge.length > ACTIVITY_ID_MAX || !ACTIVITY_ID_PATTERN.test(challenge))) {
    f.challengeId = "Please choose a challenge from the list.";
  }
  if (type === "challenge" && !challenge) f.challengeId = "Please choose the challenge this idea is for.";
  if (type === "independent") challenge = "";

  // Showing an idea publicly is a separate, optional permission (default: not given).
  if (raw.publicationConsent !== undefined && raw.publicationConsent !== null && typeof raw.publicationConsent !== "boolean") {
    f.publicationConsent = "Please answer yes or no.";
  }
  var publish = raw.publicationConsent === true;

  if (!member) consentBy = ideaConsent_(raw, age, f);

  if (Object.keys(f).length) return { ok: false, fields: f };
  return {
    ok: true,
    data: {
      studentName: studentName,
      age: age,
      guardianEmail: guardianEmail,
      consentBy: consentBy,
      ideaTitle: title,
      ideaDescription: description,
      problemNoticed: problem || "",
      proposedSolution: solution || "",
      challengeId: challenge,
      publish: publish,
    },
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
