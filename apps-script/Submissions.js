/**
 * Membership registrations and silly-idea submissions.
 * Both run inside the script lock (Main.js), so read → check → write never interleaves, and both
 * report success only after the record (and any file) has been stored.
 */

function fail_(code, message, fields) {
  var r = { ok: false, code: code, message: message };
  if (fields) r.fields = fields;
  return r;
}

function istTimestamp(date) {
  return Utilities.formatDate(date, "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss") + " IST";
}

function istYear(date) {
  return Utilities.formatDate(date, "Asia/Kolkata", "yyyy");
}

function same_(a, b) {
  return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
}

/** TG000001, TG000002, … — one higher than any reference already in the sheet. */
function nextMembershipReference(rows) {
  var col = MEMBERSHIP_COLUMNS.indexOf("Membership Reference");
  var max = 0;
  rows.forEach(function (r) {
    var m = /^TG(\d{6,})$/.exec(String(r[col] || "").trim());
    if (m) max = Math.max(max, Number(m[1]));
  });
  return "TG" + String(max + 1).padStart(6, "0");
}

/** SI-2026-00001, … — numbered per year. */
function nextIdeaReference(rows, year) {
  var col = IDEA_COLUMNS.indexOf("Submission ID");
  var pattern = new RegExp("^SI-" + year + "-(\\d{5,})$");
  var max = 0;
  rows.forEach(function (r) {
    var m = pattern.exec(String(r[col] || "").trim());
    if (m) max = Math.max(max, Number(m[1]));
  });
  return "SI-" + year + "-" + String(max + 1).padStart(5, "0");
}

/** After a failed append, the row may still have reached Google: look for it before reporting failure. */
function landed_(spreadsheetId, tab, columns, submissionKey) {
  try {
    var col = columns.indexOf("Submission Key");
    return readRows(spreadsheetId, tab, columns.length).some(function (r) {
      return r[col] === submissionKey;
    });
  } catch (e) {
    return false;
  }
}

/** Column → value for one row, as a lookup by header name (rows shorter than the header read as ""). */
function cell_(row, columns, name) {
  var i = columns.indexOf(name);
  return i === -1 || row[i] === undefined || row[i] === null ? "" : String(row[i]);
}

/** Every email and phone recorded for a member: lower-case emails and E.164 phones. */
function memberContacts_(row) {
  var C = MEMBERSHIP_COLUMNS;
  return [
    cell_(row, C, "Parent/Guardian Email").toLowerCase(),
    cell_(row, C, "Student Email").toLowerCase(),
    cell_(row, C, "Phone"),
    cell_(row, C, "Student Phone"),
  ].filter(function (x) {
    return x.trim() !== "";
  });
}

/**
 * Does `contact` (an email, or a phone typed with or without the country code) match one recorded
 * for this member? Phones compare digits only; a number typed without its country code matches the
 * recorded number if only the country code (1–3 digits) is missing.
 */
function contactMatches_(row, contact) {
  var c = String(contact || "").trim();
  if (!c) return false;
  var known = memberContacts_(row);
  if (c.indexOf("@") !== -1) return known.indexOf(c.toLowerCase()) !== -1;
  var digits = c.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length < 6) return false;
  return known.some(function (k) {
    if (k.charAt(0) !== "+") return false;
    var d = k.replace(/\D/g, "");
    return d === digits || (digits.length >= 8 && d.length - digits.length <= 3 && d.slice(-digits.length) === digits);
  });
}

/** The member row for this ID, only if `contact` matches it; otherwise null (which of the two failed is never revealed). */
function findMember_(rows, memberId, contact) {
  var row = rows.filter(function (r) {
    return cell_(r, MEMBERSHIP_COLUMNS, "Membership Reference").trim().toUpperCase() === memberId;
  })[0];
  return row && contactMatches_(row, contact) ? row : null;
}

function memberIdOf_(raw) {
  return typeof raw === "string" ? raw.trim().toUpperCase() : "";
}

function registerMember(raw, now) {
  if (looksLikeSpam(raw.website, raw.fillMs)) return fail_("REJECTED", MESSAGES.spam);
  if (!validSubmissionKey(raw.submissionKey)) return fail_("BAD_REQUEST", MESSAGES.badRequest);
  var v = validateMembership(raw);
  if (!v.ok) return fail_("INVALID", MESSAGES.invalid, v.fields);
  var data = v.data;
  var key = raw.submissionKey;
  var sheetId = prop_(PROP.membersSheet);
  var self = data.registeredBy === "student";

  var rows, schema;
  try {
    rows = readRows(sheetId, MEMBERSHIP_TAB, MEMBERSHIP_COLUMNS.length);
    schema = tabSchema(sheetId, MEMBERSHIP_TAB, LEGACY_MEMBERSHIP_COLUMNS, MEMBERSHIP_COLUMNS);
  } catch (e) {
    logError_("membership.read_failed", {}, e);
    return fail_("STORAGE_UNAVAILABLE", MESSAGES.membershipDown);
  }

  // The same form sent again (double click, retry after a timeout): return the original result.
  var replay = rows.filter(function (r) {
    return cell_(r, MEMBERSHIP_COLUMNS, "Submission Key") === key;
  })[0];
  if (replay) return { ok: true, reference: cell_(replay, MEMBERSHIP_COLUMNS, "Membership Reference") };

  // Before the V1 migration only the original columns exist: refuse what they cannot hold.
  if (schema !== "current" && data.needsV1Columns) return fail_("NOT_READY", MESSAGES.notReady);
  var columns = schema === "current" ? MEMBERSHIP_COLUMNS : LEGACY_MEMBERSHIP_COLUMNS;

  // Counted per family: by email when given, otherwise by the guardian's phone.
  var who = data.guardianEmail || data.studentEmail || data.studentPhoneE164 || data.phoneE164;
  if (!takeRateLimit_("membership", who)) return fail_("RATE_LIMITED", MESSAGES.rateLimited);

  // Same student name and any shared contact (guardian or student email or phone) = already registered.
  var contacts = [data.guardianEmail, data.studentEmail, data.phoneE164, data.studentPhoneE164].filter(Boolean);
  var duplicate = rows.some(function (r) {
    if (!same_(cell_(r, MEMBERSHIP_COLUMNS, "Student Name").replace(/\s+/g, " "), data.studentName)) return false;
    var known = memberContacts_(r);
    return contacts.some(function (c) {
      return known.indexOf(c) !== -1;
    });
  });
  if (duplicate) return fail_("DUPLICATE", MESSAGES.membershipDuplicate);

  var reference = nextMembershipReference(rows);
  var stamp = istTimestamp(now);
  var record = {
    "Membership Reference": reference,
    "Registration Date": stamp,
    "Student Name": data.studentName,
    Age: data.age,
    "Parent/Guardian Name": data.guardianName,
    "Parent/Guardian Email": data.guardianEmail,
    Phone: data.phoneE164,
    City: data.city,
    State: data.state,
    "Parent Expectations": data.parentExpectations,
    "Consent Status": self ? SELF_CONSENT_STATUS : CONSENT_STATUS,
    "Consent Policy Version": CONSENT_POLICY_VERSION,
    "Consent Timestamp": stamp,
    "Guardian Verification": self ? GUARDIAN_NOT_REQUIRED : GUARDIAN_VERIFICATION_PENDING,
    "Submission Key": key,
    School: data.school,
    Interests: data.interests.join(", "),
    "Registration Source": data.source,
    "Activity ID": data.activityId,
    "Registered By": self ? REGISTERED_BY.student : REGISTERED_BY.guardian,
    "Student Email": data.studentEmail,
    "Student Phone": data.studentPhoneE164,
    "Access Status": self ? ACCESS_STATUS.reviewPending : ACCESS_STATUS.guardianPending,
  };
  try {
    appendRow(sheetId, MEMBERSHIP_TAB, columns.map(function (c) {
      return record[c];
    }));
  } catch (e) {
    if (!landed_(sheetId, MEMBERSHIP_TAB, MEMBERSHIP_COLUMNS, key)) {
      logError_("membership.append_failed", { reference: reference }, e);
      return fail_("STORAGE_UNAVAILABLE", MESSAGES.membershipDown);
    }
  }
  // Stored. Emails come only now, and their outcome never changes the answer (Mail.js).
  sendMembershipEmails_({
    memberId: reference,
    studentName: data.studentName,
    email: data.guardianEmail || data.studentEmail || "",
    phone: data.phoneE164 || data.studentPhoneE164 || "",
    registeredAt: stamp,
  });
  return { ok: true, reference: reference };
}

/**
 * Existing-member check: { type: "verifyMember", memberId, contact }.
 * Answers only "confirmed" or "not confirmed" — never a name, age, email, phone or status — and the
 * same "not confirmed" for an unknown ID and for a wrong contact. Rate-limited per Member ID, per
 * contact and site-wide, so IDs (which are sequential) cannot be tried in bulk.
 */
function verifyMember(raw, now, onMatch) {
  if (typeof raw.website === "string" && raw.website.trim() !== "") return fail_("REJECTED", MESSAGES.spam);
  var f = {};
  var memberId = memberIdOf_(raw.memberId);
  if (!MEMBER_ID_PATTERN.test(memberId)) f.memberId = "Please enter your Member ID. It starts with TG, like TG000123.";
  var contact = typeof raw.contact === "string" ? raw.contact.trim() : "";
  if (contact.length < 3 || contact.length > 254) f.contact = "Please enter the email or phone number you registered with.";
  if (Object.keys(f).length) return fail_("INVALID", MESSAGES.invalid, f);

  if (!verifyAllowed_(memberId, contact)) return fail_("RATE_LIMITED", MESSAGES.verifyRateLimited);

  var rows;
  try {
    rows = readRows(prop_(PROP.membersSheet), MEMBERSHIP_TAB, MEMBERSHIP_COLUMNS.length);
  } catch (e) {
    logError_("verify.read_failed", {}, e);
    return fail_("STORAGE_UNAVAILABLE", MESSAGES.membershipDown);
  }
  var row = findMember_(rows, memberId, contact);
  var matched = !!row;
  noteVerify_(memberId, contact, matched);
  if (!matched) return fail_("NOT_VERIFIED", MESSAGES.notVerified);
  if (onMatch) onMatch(row);
  return { ok: true, verified: true, reference: memberId };
}

/** Where the members-only WhatsApp Community invitation is kept. Never write the address in code or docs. */
var COMMUNITY_INVITE_PROPERTY = "WHATSAPP_COMMUNITY_URL";
var COMMUNITY_INVITE_PATTERN = /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]{10,40}$/;

/**
 * The WhatsApp Community invitation, for a verified member only. The same check and the same limits as
 * verifyMember, plus the consent recorded at registration and the consent given now to joining.
 * Reads the membership sheet and never writes to it. The consent is noted once in Script Properties
 * ("COMMUNITY_<id>" = time|policy version). Not set up yet → NOT_READY.
 */
function communityInvite(raw, now) {
  if (raw.guardianConsent !== true) {
    return fail_("INVALID", MESSAGES.communityConsent, { guardianConsent: MESSAGES.communityConsent });
  }
  var member = null;
  var checked = verifyMember(raw, now, function (row) {
    member = row;
  });
  if (!checked.ok) return checked;
  if (!cell_(member, MEMBERSHIP_COLUMNS, "Consent Status").trim()) return fail_("NOT_READY", MESSAGES.communityNotReady);

  var props = PropertiesService.getScriptProperties();
  var invite = String(props.getProperty(COMMUNITY_INVITE_PROPERTY) || "").trim();
  if (!COMMUNITY_INVITE_PATTERN.test(invite)) return fail_("NOT_READY", MESSAGES.communityNotReady);

  var noteKey = "COMMUNITY_" + checked.reference;
  try {
    if (!props.getProperty(noteKey)) props.setProperty(noteKey, now.toISOString() + "|" + CONSENT_POLICY_VERSION);
  } catch (e) {
    // Consent must be on record before the invitation is given.
    logError_("community.consent_not_saved", { reference: checked.reference }, e);
    return fail_("STORAGE_UNAVAILABLE", MESSAGES.busy);
  }
  return { ok: true, reference: checked.reference, invite: invite };
}

/** A Drive file that could not be linked to a sheet row is deleted, or listed for the team. */
function removeOrRecord_(fileId, reference, reason) {
  for (var attempt = 0; attempt < 2; attempt++) {
    try {
      removeFile(fileId);
      return;
    } catch (e) {
      if (attempt === 1) logError_("idea.cleanup_failed", { reference: reference, fileId: fileId }, e);
    }
  }
  try {
    appendRow(prop_(PROP.ideasSheet), CLEANUP_TAB, [istTimestamp(new Date()), reference, fileId, reason]);
  } catch (e) {
    logError_("idea.orphan_record_failed", { reference: reference, fileId: fileId }, e);
  }
}

/**
 * Attachments: V1 sends `files` (a list of up to MAX_FILES), the current form sends `file` (one, or
 * null). Every file is checked on its own bytes (Files.js), and together they must stay under
 * MAX_TOTAL_UPLOAD_BYTES. Field errors are reported as `file` or `files`, like the request.
 */
function collectUploads_(raw, fields) {
  var hasList = raw.files !== undefined && raw.files !== null;
  var hasOne = raw.file !== undefined && raw.file !== null;
  if (hasList && hasOne) return void (fields.files = "Please attach files in one list.");
  if (hasOne) {
    var one = checkUpload(raw.file);
    if (!one.ok) return void (fields.file = one.message);
    return [one.file];
  }
  if (!hasList) return [];
  if (!Array.isArray(raw.files) || raw.files.length > MAX_FILES) {
    return void (fields.files = "You can attach up to " + MAX_FILES + " files.");
  }
  var out = [];
  var total = 0;
  for (var i = 0; i < raw.files.length; i++) {
    var c = checkUpload(raw.files[i]);
    if (!c.ok) return void (fields.files = (raw.files.length > 1 ? "File " + (i + 1) + ": " : "") + c.message);
    total += c.file.size;
    out.push(c.file);
  }
  if (total > MAX_TOTAL_UPLOAD_BYTES) {
    return void (fields.files = "Your files add up to more than " + MAX_TOTAL_UPLOAD_BYTES / (1024 * 1024) + " MB. Please attach smaller files.");
  }
  return out;
}

/**
 * Silly-idea / "what if" submissions.
 * Identity: either the student's name, age and a guardian email (as today), or a Member ID plus the
 * email or phone it was registered with (V1). The member's details are looked up here and never
 * returned. Ideas are never made public: Publication Permission only records what the family said.
 */
function submitIdea(raw, now) {
  if (looksLikeSpam(raw.website, raw.fillMs)) return fail_("REJECTED", MESSAGES.spam);
  if (!validSubmissionKey(raw.submissionKey)) return fail_("BAD_REQUEST", MESSAGES.badRequest);

  var memberId = memberIdOf_(raw.memberId);
  var isMember = !blank_(raw.memberId);
  // Script Property REQUIRE_MEMBERSHIP = "true": only members' entries are accepted (checked below against the sheet).
  if (!isMember && membershipRequired_()) return fail_("MEMBERSHIP_REQUIRED", MESSAGES.membershipRequired);
  var v = validateIdea(raw, { member: isMember });
  var fields = v.ok ? {} : v.fields;
  if (isMember) {
    if (!MEMBER_ID_PATTERN.test(memberId)) fields.memberId = "Please enter your Member ID. It starts with TG, like TG000123.";
    if (typeof raw.memberContact !== "string" || raw.memberContact.trim().length < 3 || raw.memberContact.length > 254) {
      fields.memberContact = "Please enter the email or phone number you registered with.";
    }
  }
  var uploads = collectUploads_(raw, fields);
  if (!v.ok || Object.keys(fields).length) return fail_("INVALID", MESSAGES.invalid, fields);

  var data = v.data;
  var key = raw.submissionKey;
  var sheetId = prop_(PROP.ideasSheet);
  var C = function (name) {
    return IDEA_COLUMNS.indexOf(name);
  };

  // A member: confirm the ID and contact, then take the student's details from the membership record.
  if (isMember) {
    if (!verifyAllowed_(memberId, raw.memberContact.trim())) return fail_("RATE_LIMITED", MESSAGES.verifyRateLimited);
    var members;
    try {
      members = readRows(prop_(PROP.membersSheet), MEMBERSHIP_TAB, MEMBERSHIP_COLUMNS.length);
    } catch (e) {
      logError_("idea.member_read_failed", {}, e);
      return fail_("STORAGE_UNAVAILABLE", MESSAGES.ideaSheetsDown);
    }
    var m = findMember_(members, memberId, raw.memberContact);
    noteVerify_(memberId, raw.memberContact.trim(), !!m);
    if (!m) return fail_("NOT_VERIFIED", MESSAGES.notVerified, { memberId: MESSAGES.notVerified });
    var M = function (name) {
      return cell_(m, MEMBERSHIP_COLUMNS, name);
    };
    data.studentName = M("Student Name");
    data.age = Number(M("Age"));
    data.guardianEmail = (M("Parent/Guardian Email") || M("Student Email")).toLowerCase();
    var cf = {};
    data.consentBy = ideaConsent_(raw, data.age, cf);
    if (!data.consentBy) return fail_("INVALID", MESSAGES.invalid, cf);
  }

  var rows, schema;
  try {
    rows = readRows(sheetId, IDEA_TAB, IDEA_COLUMNS.length);
    schema = tabSchema(sheetId, IDEA_TAB, LEGACY_IDEA_COLUMNS, IDEA_COLUMNS);
  } catch (e) {
    logError_("idea.read_failed", {}, e);
    return fail_("STORAGE_UNAVAILABLE", MESSAGES.ideaSheetsDown);
  }

  var replay = rows.filter(function (r) {
    return r[C("Submission Key")] === key;
  })[0];
  if (replay) return { ok: true, reference: replay[C("Submission ID")] };

  // Before the V1 migration, refuse what the original columns cannot hold (nothing is uploaded yet).
  var needsV1Columns = isMember || uploads.length > 1 || data.publish || !!data.challengeId || !!data.problemNoticed;
  if (schema !== "current" && needsV1Columns) return fail_("NOT_READY", MESSAGES.notReady);
  var columns = schema === "current" ? IDEA_COLUMNS : LEGACY_IDEA_COLUMNS;

  // Members are counted by Member ID, so siblings registered with one guardian email each have their own allowance.
  if (!takeRateLimit_("idea", isMember ? memberId : data.guardianEmail)) return fail_("RATE_LIMITED", MESSAGES.rateLimited);

  var sameIdea = rows.some(function (r) {
    if (!same_(r[C("Idea Title")], data.ideaTitle)) return false;
    return (data.guardianEmail && same_(r[C("Parent Email")], data.guardianEmail)) || (isMember && same_(r[C("Member ID")], memberId));
  });
  if (sameIdea) return fail_("DUPLICATE", MESSAGES.ideaDuplicate);

  var year = istYear(now);
  var reference = nextIdeaReference(rows, year);

  // 1. Files first: if Drive is unavailable nothing is recorded, and any file already stored is removed.
  var fileIds = [];
  var discard = function (reason) {
    fileIds.forEach(function (id) {
      removeOrRecord_(id, reference, reason);
    });
  };
  for (var i = 0; i < uploads.length; i++) {
    var upload = uploads[i];
    var fileId;
    try {
      fileId = uploadFile({
        name: reference + (uploads.length > 1 ? " (" + (i + 1) + ")" : "") + " - " + upload.name,
        mimeType: upload.mimeType,
        bytes: upload.bytes,
        year: year,
        description: "TinkerGram silly idea " + reference,
        submissionId: reference,
      });
    } catch (e) {
      logError_("idea.upload_failed", { reference: reference, file: i + 1 }, e);
      discard("upload of another file failed");
      return fail_("DRIVE_UNAVAILABLE", MESSAGES.ideaDriveDown);
    }
    fileIds.push(fileId);
    // 2. Privacy: no file may be reachable by link (e.g. if someone shared the folder publicly).
    var isPublic;
    try {
      isPublic = isPubliclyShared(fileId);
    } catch (e) {
      logError_("idea.permission_check_failed", { reference: reference, fileId: fileId }, e);
      discard("permission check failed");
      return fail_("DRIVE_UNAVAILABLE", MESSAGES.ideaDriveDown);
    }
    if (isPublic) {
      logError_("idea.folder_is_public", { reference: reference, fileId: fileId });
      discard("folder is publicly shared");
      return fail_("STORAGE_MISCONFIGURED", MESSAGES.ideaUnsafeStorage);
    }
  }

  // 3. Record in the sheet: one row holds every file, so a submission and its files land together.
  var first = uploads[0];
  var more = uploads.slice(1);
  var record = {
    "Submission ID": reference,
    "Submission Date": istTimestamp(now),
    "Student Name": data.studentName,
    Age: data.age,
    "Parent Email": data.guardianEmail,
    "Idea Title": data.ideaTitle,
    "Idea Description": data.ideaDescription,
    "Original Filename": first ? first.name : "",
    "Google Drive File ID": fileIds[0] || "",
    "File Type": first ? first.mimeType : "",
    "File Size": first ? first.size : "",
    "Consent Status": data.consentBy === "student" ? IDEA_SELF_CONSENT_STATUS : IDEA_CONSENT_STATUS,
    "Submission Key": key,
    "Member ID": isMember ? memberId : "",
    "Problem Noticed": data.problemNoticed,
    "Proposed Solution": data.proposedSolution,
    "Submission Type": data.challengeId ? "Challenge" : "Independent",
    "Challenge / Activity ID": data.challengeId,
    "File Count": uploads.length,
    "Additional Filenames": more
      .map(function (u) {
        return u.name;
      })
      .join(" | "),
    "Additional Drive File IDs": fileIds.slice(1).join(" | "),
    "Publication Permission": data.publish ? (data.consentBy === "student" ? PUBLICATION.student : PUBLICATION.guardian) : PUBLICATION.none,
    "Moderation Status": MODERATION_STATUS_NEW,
  };
  try {
    appendRow(sheetId, IDEA_TAB, columns.map(function (c) {
      return record[c];
    }));
  } catch (e) {
    if (landed_(sheetId, IDEA_TAB, IDEA_COLUMNS, key)) return { ok: true, reference: reference };
    logError_("idea.append_failed", { reference: reference, files: fileIds.length }, e);
    // 4. Never leave an unrecorded upload behind.
    discard("sheet append failed");
    return fail_("STORAGE_UNAVAILABLE", MESSAGES.ideaSheetsDown);
  }
  return { ok: true, reference: reference };
}
