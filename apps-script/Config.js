/**
 * TinkerGram backend (Google Apps Script) — shared constants.
 *
 * Keep in step with the website's src/config/*.ts (tests/apps-script.test.ts checks they match).
 * Nothing in this project is secret: the spreadsheet and folder IDs live in Script Properties.
 */

var CONSENT_POLICY_VERSION = "2026-12-v2";

var STUDENT_AGE = { min: 6, max: 19 };
var PARENT_EXPECTATIONS_MAX = 2000;
var IDEA_TITLE_MAX = 120;
var IDEA_DESCRIPTION = { min: 10, max: 3000 };

/** 10 MB per file, one file per idea. */
var MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

var COUNTRY_CODES = ["+91", "+971", "+966", "+974", "+965", "+968", "+973", "+65", "+1", "+44", "+61"];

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

var MEMBERSHIP_COLUMNS = [
  "Membership Reference", "Registration Date", "Student Name", "Age", "Parent/Guardian Name",
  "Parent/Guardian Email", "Phone", "City", "State", "Parent Expectations", "Consent Status",
  "Consent Policy Version", "Consent Timestamp", "Guardian Verification", "Submission Key",
];

var IDEA_COLUMNS = [
  "Submission ID", "Submission Date", "Student Name", "Age", "Parent Email", "Idea Title",
  "Idea Description", "Original Filename", "Google Drive File ID", "File Type", "File Size",
  "Consent Status", "Submission Key",
];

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
};

var MESSAGES = {
  rateLimited: "Too many submissions right now. Please try again in an hour.",
  spam: "We couldn't accept this form. Please wait a moment and try again.",
  badRequest: "Invalid request. Please reload the page and try again.",
  invalid: "Please check the highlighted fields.",
  busy: "We're receiving a lot of submissions right now. Please try again in a minute.",
  notConfigured: "Submissions aren't open yet. Please try again later.",
  membershipDown:
    "We couldn't save your registration right now, so nothing has been submitted. Please try again in a few minutes.",
  membershipDuplicate:
    "This student is already registered with this parent/guardian email. If you need to change any details, please contact us.",
  ideaDriveDown:
    "We couldn't upload your file right now, so your idea hasn't been submitted yet. Please try again in a few minutes.",
  ideaSheetsDown: "We couldn't save your idea right now, so it hasn't been submitted yet. Please try again in a few minutes.",
  ideaDuplicate: "We've already received an idea with this title from this email. Try a different title for a new idea!",
  ideaUnsafeStorage: "We couldn't store your file safely right now. Our team has been alerted — please try again later.",
};
