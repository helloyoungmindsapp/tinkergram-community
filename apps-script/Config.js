/**
 * TinkerGram backend (Google Apps Script) — shared constants.
 *
 * Keep in step with the website's src/config/*.ts (tests/apps-script.test.ts checks they match).
 * Nothing in this project is secret: the spreadsheet and folder IDs live in Script Properties.
 */

var CONSENT_POLICY_VERSION = "2026-12-v2";

/** Which code this is. checkTinkerGramCode() (Setup.js) reports it after the files are pasted in. */
var BACKEND_CODE_VERSION = "v1-2026-12-22-community";

var STUDENT_AGE = { min: 6, max: 19 };
var PARENT_EXPECTATIONS_MAX = 2000;
var IDEA_TITLE_MAX = 120;
var IDEA_DESCRIPTION = { min: 10, max: 3000 };

/** 10 MB per file. V1: up to MAX_FILES files per idea, MAX_TOTAL_UPLOAD_BYTES in total (one request). */
var MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
var MAX_FILES = 3;
var MAX_TOTAL_UPLOAD_BYTES = 10 * 1024 * 1024;

/* ---------------------------------------------------------------------------------------------
   V1 additions (December 2026). Everything below is optional in requests, so the forms that are
   live today keep working unchanged.
   --------------------------------------------------------------------------------------------- */

/** From this age a student may register themselves (with their own contact details and consent). */
var ADULT_AGE = 18;

var SCHOOL_MAX = 120;

/** Interests a member can tick (values sent by the form). */
var INTERESTS = ["making", "technology", "design", "innovation", "entrepreneurship", "exploring"];

/** Where a registration came from (a hidden field). Anything else is stored as "other". */
var REGISTRATION_SOURCES = [
  "direct", "home", "activities", "challenge", "event", "workshop", "space", "idea",
  "instagram", "whatsapp", "school", "referral",
];

/**
 * Challenge / activity IDs are slugs such as "christmas-in-2050", "the-2027-upgrade", "build-room".
 * They are checked by shape, not against a list, so a new challenge needs no backend release.
 */
var ACTIVITY_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,8}$/;
var ACTIVITY_ID_MAX = 60;

/** V1 ideas: "what I noticed" and "what if…" are separate. Each has these limits. */
var IDEA_PART = { min: 10, max: 1500 };

var REGISTERED_BY = { guardian: "Parent/Guardian", student: "Student (18-19)" };
var SELF_CONSENT_STATUS = "Declared online by the student (18-19)";
var GUARDIAN_NOT_REQUIRED = "Not required (student 18-19)";
var ACCESS_STATUS = {
  guardianPending: "Awaiting guardian verification",
  reviewPending: "Awaiting team review",
};
var IDEA_SELF_CONSENT_STATUS = "Declared online by the student (18-19)";
var PUBLICATION = {
  guardian: "Given by parent/guardian - not yet published",
  student: "Given by student (18-19) - not yet published",
  none: "Not given",
};
/** Ideas are never published automatically: the team reviews them first. */
var MODERATION_STATUS_NEW = "Not reviewed";

/**
 * Every country calling code (206), from intl-tel-input 29.5.13, the phone field's country list. Was 11 codes
 * until Dec 2026. The site checks the same list (src/config/membership.ts on the redesign branch).
 */
var COUNTRY_CODES = [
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
];

var STATE_OPTIONS = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan",
  "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
  "Outside India",
];

/** Accepted attachments: extension → MIME type detected from the file's own bytes. */
var ALLOWED_UPLOADS = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

var CONSENT_STATUS = "Declared online - guardian verification pending";
var GUARDIAN_VERIFICATION_PENDING = "Pending";
var IDEA_CONSENT_STATUS = "Declared online - guardian confirmation pending";

/**
 * Sheet columns. The LEGACY lists are the columns already in the live spreadsheets and must never be
 * reordered, renamed or removed. V1 columns are only ever added AFTER them (Migrate.js adds the
 * header cells; existing rows are not touched). Keep each sheet within 26 columns (A–Z).
 */
var LEGACY_MEMBERSHIP_COLUMNS = [
  "Membership Reference", "Registration Date", "Student Name", "Age", "Parent/Guardian Name",
  "Parent/Guardian Email", "Phone", "City", "State", "Parent Expectations", "Consent Status",
  "Consent Policy Version", "Consent Timestamp", "Guardian Verification", "Submission Key",
];
var V1_MEMBERSHIP_COLUMNS = [
  "School", "Interests", "Registration Source", "Activity ID", "Registered By", "Student Email",
  "Student Phone", "Access Status",
];
var MEMBERSHIP_COLUMNS = LEGACY_MEMBERSHIP_COLUMNS.concat(V1_MEMBERSHIP_COLUMNS);

var LEGACY_IDEA_COLUMNS = [
  "Submission ID", "Submission Date", "Student Name", "Age", "Parent Email", "Idea Title",
  "Idea Description", "Original Filename", "Google Drive File ID", "File Type", "File Size",
  "Consent Status", "Submission Key",
];
var V1_IDEA_COLUMNS = [
  "Member ID", "Problem Noticed", "Proposed Solution", "Submission Type", "Challenge / Activity ID",
  "File Count", "Additional Filenames", "Additional Drive File IDs", "Publication Permission",
  "Moderation Status",
];
var IDEA_COLUMNS = LEGACY_IDEA_COLUMNS.concat(V1_IDEA_COLUMNS);

var MEMBERSHIP_TAB = "Members";
var IDEA_TAB = "Ideas";
/** Drive files that could not be linked to a sheet row and could not be deleted, for the team to remove. */
var CLEANUP_TAB = "Cleanup";

/** Minimum time a person needs to fill a form; faster submissions are almost always bots. */
var MIN_FILL_MS = 3000;

/**
 * Hourly caps. Apps Script cannot see the visitor's IP address, so limits are per parent email
 * and for the whole site (protecting the Sheets/Drive quota from a flood).
 */
var RATE_LIMITS = {
  membershipPerEmail: 5,
  membershipAll: 200,
  ideaPerEmail: 10,
  ideaAll: 120,
  /**
   * Existing-member checks (verifyMember, and ideas sent with a Member ID). Only FAILED matches count
   * per contact entered and per Member ID, so a member who enters the right details is never slowed
   * down and nobody can lock a member out with a few wrong guesses. Every attempt counts site-wide.
   */
  verifyFailPerContact: 5,
  verifyFailPerMember: 20,
  verifyAll: 300,
};

var MESSAGES = {
  rateLimited: "Too many submissions right now. Please try again in an hour.",
  verifyRateLimited: "Too many attempts to confirm a membership. Please try again in an hour.",
  spam: "We couldn't accept this form. Please wait a moment and try again.",
  badRequest: "Invalid request. Please reload the page and try again.",
  invalid: "Please check the highlighted fields.",
  busy: "We're receiving a lot of submissions right now. Please try again in a minute.",
  notConfigured: "Submissions aren't open yet. Please try again later.",
  membershipDown:
    "We couldn't save your registration right now, so nothing has been submitted. Please try again in a few minutes.",
  membershipDuplicate:
    "This student is already registered. If you're already a member, confirm your membership with your Member ID instead, or contact us to change any details.",
  ideaDriveDown:
    "We couldn't upload your file right now, so your idea hasn't been submitted yet. Please try again in a few minutes.",
  ideaSheetsDown: "We couldn't save your idea right now, so it hasn't been submitted yet. Please try again in a few minutes.",
  ideaDuplicate: "We've already received an idea with this title from this email. Try a different title for a new idea!",
  ideaUnsafeStorage: "We couldn't store your file safely right now. Our team has been alerted — please try again later.",
  notVerified:
    "We couldn't confirm that membership. Check your Member ID and the email or phone number you registered with.",
  communityConsent: "A parent or guardian needs to agree first (members aged 18 or 19 can agree themselves).",
  communityNotReady: "The invitation isn't available yet. Please contact us.",
  notReady: "This form isn't available yet. Please try again later.",
  membershipRequired: "Challenge entries are for TinkerGram members. Please use your Member ID, or register for free first.",
};

/** Script Property REQUIRE_MEMBERSHIP: "true" refuses idea entries without a verified Member ID. Default off. */
function membershipRequired_() {
  return String(PropertiesService.getScriptProperties().getProperty("REQUIRE_MEMBERSHIP") || "").toLowerCase() === "true";
}
