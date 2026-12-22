/**
 * Web app entry points. Deployed as: Execute as = the YoungMinds account, Who has access = Anyone,
 * so visitors need no Google account. The website POSTs JSON as text/plain (a "simple" request,
 * so browsers send no CORS preflight, which Apps Script cannot answer).
 *
 * Requests (JSON): type "membership", "idea" or "verifyMember" (V1). See docs/BACKEND-API.md.
 * Apps Script always answers HTTP 200; success or failure is in the JSON body:
 *   { ok: true, reference } | { ok: true, verified: true, reference } | { ok: false, code, message, fields? }
 */

/** Largest accepted request body: a 10 MB file as base64 (~13.4 MB) plus the form fields. */
var MAX_BODY_CHARS = 14 * 1024 * 1024;

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Logs an operational error with a reference, never personal data. */
function logError_(event, details, err) {
  var reason = err ? String((err && err.message) || err) : undefined;
  var copy = {};
  Object.keys(details || {}).forEach(function (k) {
    if (details[k] !== undefined) copy[k] = details[k];
  });
  if (reason) copy.reason = reason;
  console.error("[tinkergram] " + event + " " + JSON.stringify(copy));
}

function hash_(s) {
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s).toLowerCase());
  return digest
    .map(function (b) {
      return ((b & 0xff) + 0x100).toString(16).slice(1);
    })
    .join("")
    .slice(0, 32);
}

/**
 * Hourly caps (Apps Script cannot see the visitor's IP). Counted per identity — a parent email, a
 * Member ID or a contact, hashed so none is kept in the cache — and for the whole site. Every
 * identity given must be under its cap. Runs inside the script lock.
 */
function takeRateLimit_(kind, identity) {
  var cache = CacheService.getScriptCache();
  var hour = Math.floor(Date.now() / 3600000);
  var limits = {
    membership: { one: RATE_LIMITS.membershipPerEmail, all: RATE_LIMITS.membershipAll },
    idea: { one: RATE_LIMITS.ideaPerEmail, all: RATE_LIMITS.ideaAll },
  }[kind];
  var keys = (Array.isArray(identity) ? identity : [identity])
    .filter(function (x) {
      return x !== undefined && x !== null && String(x) !== "";
    })
    .map(function (x) {
      return "rl:" + kind + ":" + hour + ":" + hash_(x);
    });
  var allKey = "rl:" + kind + ":" + hour + ":all";
  var all = Number(cache.get(allKey) || 0);
  if (all >= limits.all) return false;
  var counts = keys.map(function (k) {
    return Number(cache.get(k) || 0);
  });
  if (counts.some(function (n) { return n >= limits.one; })) return false;
  keys.forEach(function (k, i) {
    cache.put(k, String(counts[i] + 1), 3700);
  });
  cache.put(allKey, String(all + 1), 3700);
  return true;
}

/**
 * Member ID checks. Refused before the check when the site-wide cap is reached, or when this contact or
 * this Member ID has had too many FAILED matches this hour. Identities are hashed (none is kept).
 */
function verifyAllowed_(memberId, contact) {
  var cache = CacheService.getScriptCache();
  var k = verifyKeys_(memberId, contact);
  if (Number(cache.get(k.all) || 0) >= RATE_LIMITS.verifyAll) return false;
  if (Number(cache.get(k.contact) || 0) >= RATE_LIMITS.verifyFailPerContact) return false;
  if (Number(cache.get(k.member) || 0) >= RATE_LIMITS.verifyFailPerMember) return false;
  return true;
}

/** Records a Member ID check: always site-wide, and against the contact and Member ID only if it failed. */
function noteVerify_(memberId, contact, matched) {
  var cache = CacheService.getScriptCache();
  var k = verifyKeys_(memberId, contact);
  var bump = function (key) {
    cache.put(key, String(Number(cache.get(key) || 0) + 1), 3700);
  };
  bump(k.all);
  if (!matched) {
    bump(k.contact);
    bump(k.member);
  }
}

function verifyKeys_(memberId, contact) {
  var p = "rl:verify:" + Math.floor(Date.now() / 3600000) + ":";
  return { all: p + "all", contact: p + "c:" + hash_(String(contact).trim().toLowerCase()), member: p + "m:" + hash_(memberId) };
}

function handle_(body, now) {
  if (!isConfigured()) return fail_("NOT_CONFIGURED", MESSAGES.notConfigured);
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return fail_("BUSY", MESSAGES.busy);
  try {
    if (body.type === "membership") return registerMember(body, now);
    if (body.type === "idea") return submitIdea(body, now);
    if (body.type === "verifyMember") return verifyMember(body, now);
    if (body.type === "communityInvite") return communityInvite(body, now);
    return fail_("BAD_REQUEST", MESSAGES.badRequest);
  } finally {
    lock.releaseLock();
  }
}

function doPost(e) {
  try {
    var text = e && e.postData && typeof e.postData.contents === "string" ? e.postData.contents : "";
    if (!text) return json_(fail_("BAD_REQUEST", MESSAGES.badRequest));
    if (text.length > MAX_BODY_CHARS) {
      return json_(
        fail_("TOO_LARGE", "That upload is too large. Files can be up to 10 MB.", { file: "Files can be up to 10 MB." }),
      );
    }
    var body;
    try {
      body = JSON.parse(text);
    } catch (err) {
      return json_(fail_("BAD_REQUEST", MESSAGES.badRequest));
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) return json_(fail_("BAD_REQUEST", MESSAGES.badRequest));
    return json_(handle_(body, new Date()));
  } catch (err) {
    logError_("request.unexpected", {}, err);
    return json_(fail_("SERVER_ERROR", "Something went wrong. Please try again."));
  }
}

/** Health check: opening the web app URL in a browser shows whether it is set up. No data is exposed. */
function doGet() {
  return json_({ ok: true, service: "tinkergram", configured: isConfigured() });
}
