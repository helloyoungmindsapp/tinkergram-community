/**
 * Membership emails, sent with MailApp from the account that deploys the web app (no other mail service).
 *
 *  - Welcome email: only when the registration gave an email address, and only after the membership row
 *    is stored. Never for a replayed request (same submission key), which returns before this runs.
 *  - Team notification: only when the Script Property TEAM_NOTIFY_EMAIL holds an address. Off by default.
 *
 * Each email has a persistent status per Member ID in Script Properties ("MAIL_W_<id>", "MAIL_T_<id>"):
 * Pending → Sent or Failed. A status is written BEFORE sending; if one already exists, nothing is sent
 * again, and a leftover Pending (the run stopped mid-send, so delivery is uncertain) becomes "Requires review".
 * Email can never undo or duplicate a membership: every step is wrapped, and the registration answer
 * does not depend on it. Requests are already serialised by the script lock in handle_.
 *
 * Optional Script Properties: TEAM_NOTIFY_EMAIL (recipient for team notifications), MAIL_DISABLED
 * ("true" stops all membership emails, e.g. on the TEST project).
 */
var MAIL_STATUS = { pending: "Pending", sent: "Sent", failed: "Failed", review: "Requires review" };
var MAIL_KIND = { welcome: "W", team: "T" };
var MAIL_SENDER_NAME = "TinkerGram Community";
var MAIL_LINKS = { home: "https://www.tinkergram.org/", happening: "https://www.tinkergram.org/whats-happening/" };
/** Public contact shown in the welcome email. Not the sender: emails still go out from the deploying account. */
var MAIL_CONTACT = { email: "admin@tinkergram.org", phone: "+91 94978 40431", tel: "+919497840431" };

function mailKey_(kind, memberId) {
  return "MAIL_" + kind + "_" + memberId;
}

/** { status, at, note } or null. */
function mailStatus(kind, memberId) {
  var raw = PropertiesService.getScriptProperties().getProperty(mailKey_(kind, memberId));
  if (!raw) return null;
  var p = raw.split("|");
  return { status: p[0], at: p[1] || "", note: p.slice(2).join("|") };
}

function setMailStatus_(kind, memberId, status, note) {
  // Compact on purpose (Script Properties hold about 500 KB in all): "Sent|2026-12-18T05:00:00Z|note".
  var value = status + "|" + new Date().toISOString() + (note ? "|" + String(note).slice(0, 80) : "");
  PropertiesService.getScriptProperties().setProperty(mailKey_(kind, memberId), value);
}

function mailOff_() {
  return String(PropertiesService.getScriptProperties().getProperty("MAIL_DISABLED") || "").toLowerCase() === "true";
}

/** The team address, or "" when not set (notifications off). An invalid value counts as not set. */
function teamNotifyEmail_() {
  var v = String(PropertiesService.getScriptProperties().getProperty("TEAM_NOTIFY_EMAIL") || "").trim();
  return v && EMAIL_PATTERN.test(v) ? v : "";
}

/**
 * Sends one email at most once per Member ID and kind. Returns the resulting status, or null when the
 * email was not attempted (mail disabled). Never throws.
 */
function sendOnce_(kind, memberId, message) {
  try {
    var prev = mailStatus(kind, memberId);
    if (prev) {
      if (prev.status === MAIL_STATUS.pending) setMailStatus_(kind, memberId, MAIL_STATUS.review, "found pending: delivery uncertain");
      return prev.status === MAIL_STATUS.pending ? MAIL_STATUS.review : prev.status;
    }
    if (mailOff_()) return null;
    var quota = MailApp.getRemainingDailyQuota();
    if (!(quota > 0)) {
      setMailStatus_(kind, memberId, MAIL_STATUS.failed, "daily quota used up");
      logError_("mail.quota", { kind: kind, reference: memberId });
      return MAIL_STATUS.failed;
    }
    // Recorded first: if this cannot be stored, nothing is sent (no unrecorded, repeatable email).
    setMailStatus_(kind, memberId, MAIL_STATUS.pending);
  } catch (e) {
    logError_("mail.status_unavailable", { kind: kind, reference: memberId }, e);
    return null;
  }
  try {
    MailApp.sendEmail({
      to: message.to,
      subject: message.subject,
      htmlBody: message.html,
      body: message.text,
      name: MAIL_SENDER_NAME,
    });
  } catch (e) {
    logError_("mail.send_failed", { kind: kind, reference: memberId }, e);
    try {
      setMailStatus_(kind, memberId, MAIL_STATUS.failed, "send failed");
    } catch (e2) {
      // Stays Pending, which is reported as Requires review: never resent blindly.
    }
    return MAIL_STATUS.failed;
  }
  try {
    setMailStatus_(kind, memberId, MAIL_STATUS.sent);
  } catch (e) {
    logError_("mail.status_after_send", { kind: kind, reference: memberId }, e);
  }
  return MAIL_STATUS.sent;
}

function escapeHtml_(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function welcomeMessage_(to, studentName, memberId) {
  var name = escapeHtml_(studentName);
  var id = escapeHtml_(memberId);
  var html =
    '<div style="margin:0;padding:24px 12px;background:#FFFFFF;font-family:Arial,Helvetica,sans-serif;color:#111111">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;border:3px solid #111111;background:#FFFFFF">' +
    '<tr><td style="background:#3F408C;padding:20px 24px;color:#FFFFFF;font-size:13px;font-weight:bold;letter-spacing:1px">TINKERGRAM COMMUNITY</td></tr>' +
    '<tr><td style="padding:28px 24px 8px">' +
    '<h1 style="margin:0 0 16px;font-size:28px;line-height:1.15;color:#111111">Welcome to TinkerGram, ' + name + "!</h1>" +
    '<p style="margin:0 0 16px;font-size:16px;line-height:1.6">Your membership registration is confirmed. We\'re excited to have you in the community.</p>' +
    '<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border:3px solid #111111;background:#FED700">' +
    '<tr><td style="padding:12px 18px"><div style="font-size:12px;font-weight:bold;letter-spacing:1px">MEMBER ID</div>' +
    '<div style="font-family:Consolas,Menlo,monospace;font-size:24px;font-weight:bold">' + id + "</div></td></tr></table>" +
    '<p style="margin:0 0 16px;font-size:16px;line-height:1.6">Keep this Member ID. You\'ll use it with the parent or guardian\'s mobile number to take part in challenges and programmes.</p>' +
    '<p style="margin:0 0 16px;font-size:16px;line-height:1.6">TinkerGram is an open innovation and entrepreneurship community for school students: think, experiment, take on challenges, turn ideas into startups and meet other young founders. A member of our team may contact the parent or guardian to confirm the registration.</p>' +
    '<p style="margin:24px 0"><a href="' + MAIL_LINKS.happening + '" style="display:inline-block;background:#FED700;color:#111111;border:3px solid #111111;padding:12px 20px;font-weight:bold;text-decoration:none">See What\'s Happening</a></p>' +
    '<p style="margin:0 0 24px;font-size:14px;line-height:1.6"><a href="' + MAIL_LINKS.home + '" style="color:#3F408C">www.tinkergram.org</a></p>' +
    '<p style="margin:0 0 24px;font-size:14px;line-height:1.6">Questions? <a href="mailto:' + MAIL_CONTACT.email + '" style="color:#3F408C">' + MAIL_CONTACT.email + '</a> or <a href="tel:' + MAIL_CONTACT.tel + '" style="color:#3F408C">' + MAIL_CONTACT.phone + "</a></p>" +
    "</td></tr>" +
    '<tr><td style="border-top:3px solid #111111;padding:14px 24px;font-size:12px;color:#111111">You received this because this email address was given when registering for TinkerGram Community. No idea is a bad idea.</td></tr>' +
    "</table></div>";
  var text =
    "Welcome to TinkerGram, " + studentName + "!\n\n" +
    "Your membership registration is confirmed.\n\nMember ID: " + memberId + "\n\n" +
    "Keep this Member ID. You'll use it with the parent or guardian's mobile number to take part in challenges and programmes.\n\n" +
    "TinkerGram is an open innovation and entrepreneurship community for school students.\n\n" +
    "What's Happening: " + MAIL_LINKS.happening + "\nWebsite: " + MAIL_LINKS.home + "\nQuestions: " + MAIL_CONTACT.email + " or " + MAIL_CONTACT.phone + "\n";
  return { to: to, subject: "Welcome to TinkerGram Community!", html: html, text: text };
}

function teamMessage_(to, info) {
  var lines = [
    ["Student name", info.studentName],
    ["Member ID", info.memberId],
    ["Registration date", info.registeredAt],
    ["Contact phone", info.phone],
    ["Contact email", info.email || "(none given)"],
  ];
  var html =
    '<div style="font-family:Arial,Helvetica,sans-serif;color:#111111"><p style="font-size:15px"><strong>New TinkerGram membership</strong></p><table cellpadding="6" style="border-collapse:collapse;font-size:14px">' +
    lines
      .map(function (l) {
        return '<tr><td style="border:1px solid #111111;font-weight:bold">' + escapeHtml_(l[0]) + '</td><td style="border:1px solid #111111">' + escapeHtml_(l[1]) + "</td></tr>";
      })
      .join("") +
    "</table></div>";
  var text = "New TinkerGram membership\n\n" + lines.map(function (l) { return l[0] + ": " + l[1]; }).join("\n") + "\n";
  return { to: to, subject: "New TinkerGram member: " + info.memberId, html: html, text: text };
}

/**
 * After a membership row is stored. `info`: memberId, studentName, email ("" when none), phone, registeredAt.
 * Returns { welcome, team } statuses (null = not attempted). Never throws.
 */
function sendMembershipEmails_(info) {
  var out = { welcome: null, team: null };
  try {
    if (info.email && EMAIL_PATTERN.test(info.email)) {
      out.welcome = sendOnce_(MAIL_KIND.welcome, info.memberId, welcomeMessage_(info.email, info.studentName, info.memberId));
    }
    var team = teamNotifyEmail_();
    if (team) out.team = sendOnce_(MAIL_KIND.team, info.memberId, teamMessage_(team, info));
  } catch (e) {
    logError_("mail.unexpected", { reference: info.memberId }, e);
  }
  return out;
}

/**
 * Run from the editor: lists every membership email status (Member IDs and statuses only), and marks any
 * leftover Pending as Requires review. Nothing is resent; resend by hand only after checking the Sent folder.
 */
function membershipEmailReport() {
  var props = PropertiesService.getScriptProperties();
  var all = props.getProperties();
  var rows = [];
  Object.keys(all)
    .filter(function (k) {
      return /^MAIL_[WT]_/.test(k);
    })
    .sort()
    .forEach(function (k) {
      var kind = k.charAt(5);
      var memberId = k.slice(7);
      var s = mailStatus(kind, memberId);
      if (s.status === MAIL_STATUS.pending) {
        setMailStatus_(kind, memberId, MAIL_STATUS.review, "found pending in report");
        s = mailStatus(kind, memberId);
      }
      rows.push(memberId + "  " + (kind === "W" ? "welcome" : "team   ") + "  " + s.status + "  " + s.at + (s.note ? "  (" + s.note + ")" : ""));
    });
  var quota = MailApp.getRemainingDailyQuota();
  var report = "Membership emails (" + rows.length + "), remaining daily quota " + quota + "\n" + rows.join("\n");
  console.log(report);
  return report;
}
