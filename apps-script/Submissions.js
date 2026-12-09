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

function registerMember(raw, now) {
  if (looksLikeSpam(raw.website, raw.fillMs)) return fail_("REJECTED", MESSAGES.spam);
  if (!validSubmissionKey(raw.submissionKey)) return fail_("BAD_REQUEST", MESSAGES.badRequest);
  var v = validateMembership(raw);
  if (!v.ok) return fail_("INVALID", MESSAGES.invalid, v.fields);
  var data = v.data;
  var key = raw.submissionKey;
  var sheetId = prop_(PROP.membersSheet);
  var C = function (name) {
    return MEMBERSHIP_COLUMNS.indexOf(name);
  };

  var rows;
  try {
    rows = readRows(sheetId, MEMBERSHIP_TAB, MEMBERSHIP_COLUMNS.length);
  } catch (e) {
    logError_("membership.read_failed", {}, e);
    return fail_("STORAGE_UNAVAILABLE", MESSAGES.membershipDown);
  }

  // The same form sent again (double click, retry after a timeout): return the original result.
  var replay = rows.filter(function (r) {
    return r[C("Submission Key")] === key;
  })[0];
  if (replay) return { ok: true, reference: replay[C("Membership Reference")] };

  if (!takeRateLimit_("membership", data.guardianEmail)) return fail_("RATE_LIMITED", MESSAGES.rateLimited);

  var duplicate = rows.some(function (r) {
    return same_(r[C("Parent/Guardian Email")], data.guardianEmail) && same_(r[C("Student Name")], data.studentName);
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
    "Consent Status": CONSENT_STATUS,
    "Consent Policy Version": CONSENT_POLICY_VERSION,
    "Consent Timestamp": stamp,
    "Guardian Verification": GUARDIAN_VERIFICATION_PENDING,
    "Submission Key": key,
  };
  try {
    appendRow(sheetId, MEMBERSHIP_TAB, MEMBERSHIP_COLUMNS.map(function (c) {
      return record[c];
    }));
  } catch (e) {
    if (landed_(sheetId, MEMBERSHIP_TAB, MEMBERSHIP_COLUMNS, key)) return { ok: true, reference: reference };
    logError_("membership.append_failed", { reference: reference }, e);
    return fail_("STORAGE_UNAVAILABLE", MESSAGES.membershipDown);
  }
  return { ok: true, reference: reference };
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

function submitIdea(raw, now) {
  if (looksLikeSpam(raw.website, raw.fillMs)) return fail_("REJECTED", MESSAGES.spam);
  if (!validSubmissionKey(raw.submissionKey)) return fail_("BAD_REQUEST", MESSAGES.badRequest);
  var v = validateIdea(raw);
  var fields = v.ok ? {} : v.fields;
  var upload = null;
  if (raw.file !== undefined && raw.file !== null) {
    var checked = checkUpload(raw.file);
    if (checked.ok) upload = checked.file;
    else fields.file = checked.message;
  }
  if (!v.ok || Object.keys(fields).length) return fail_("INVALID", MESSAGES.invalid, fields);

  var data = v.data;
  var key = raw.submissionKey;
  var sheetId = prop_(PROP.ideasSheet);
  var C = function (name) {
    return IDEA_COLUMNS.indexOf(name);
  };

  var rows;
  try {
    rows = readRows(sheetId, IDEA_TAB, IDEA_COLUMNS.length);
  } catch (e) {
    logError_("idea.read_failed", {}, e);
    return fail_("STORAGE_UNAVAILABLE", MESSAGES.ideaSheetsDown);
  }

  var replay = rows.filter(function (r) {
    return r[C("Submission Key")] === key;
  })[0];
  if (replay) return { ok: true, reference: replay[C("Submission ID")] };

  if (!takeRateLimit_("idea", data.guardianEmail)) return fail_("RATE_LIMITED", MESSAGES.rateLimited);

  var sameIdea = rows.some(function (r) {
    return same_(r[C("Parent Email")], data.guardianEmail) && same_(r[C("Idea Title")], data.ideaTitle);
  });
  if (sameIdea) return fail_("DUPLICATE", MESSAGES.ideaDuplicate);

  var year = istYear(now);
  var reference = nextIdeaReference(rows, year);

  // 1. File first: if Drive is unavailable nothing is recorded.
  var fileId = "";
  if (upload) {
    try {
      fileId = uploadFile({
        name: reference + " - " + upload.name,
        mimeType: upload.mimeType,
        bytes: upload.bytes,
        year: year,
        description: "TinkerGram silly idea " + reference,
        submissionId: reference,
      });
    } catch (e) {
      logError_("idea.upload_failed", { reference: reference }, e);
      return fail_("DRIVE_UNAVAILABLE", MESSAGES.ideaDriveDown);
    }
    // 2. Privacy: the file must not be reachable by link (e.g. if someone shared the folder publicly).
    var isPublic;
    try {
      isPublic = isPubliclyShared(fileId);
    } catch (e) {
      logError_("idea.permission_check_failed", { reference: reference, fileId: fileId }, e);
      removeOrRecord_(fileId, reference, "permission check failed");
      return fail_("DRIVE_UNAVAILABLE", MESSAGES.ideaDriveDown);
    }
    if (isPublic) {
      logError_("idea.folder_is_public", { reference: reference, fileId: fileId });
      removeOrRecord_(fileId, reference, "folder is publicly shared");
      return fail_("STORAGE_MISCONFIGURED", MESSAGES.ideaUnsafeStorage);
    }
  }

  // 3. Record in the sheet.
  var record = {
    "Submission ID": reference,
    "Submission Date": istTimestamp(now),
    "Student Name": data.studentName,
    Age: data.age,
    "Parent Email": data.guardianEmail,
    "Idea Title": data.ideaTitle,
    "Idea Description": data.ideaDescription,
    "Original Filename": upload ? upload.name : "",
    "Google Drive File ID": fileId,
    "File Type": upload ? upload.mimeType : "",
    "File Size": upload ? upload.size : "",
    "Consent Status": IDEA_CONSENT_STATUS,
    "Submission Key": key,
  };
  try {
    appendRow(sheetId, IDEA_TAB, IDEA_COLUMNS.map(function (c) {
      return record[c];
    }));
  } catch (e) {
    if (landed_(sheetId, IDEA_TAB, IDEA_COLUMNS, key)) return { ok: true, reference: reference };
    logError_("idea.append_failed", { reference: reference, fileId: fileId || undefined }, e);
    // 4. Never leave an unrecorded upload behind.
    if (fileId) removeOrRecord_(fileId, reference, "sheet append failed");
    return fail_("STORAGE_UNAVAILABLE", MESSAGES.ideaSheetsDown);
  }
  return { ok: true, reference: reference };
}
