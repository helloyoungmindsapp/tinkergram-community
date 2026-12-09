/**
 * Web app entry points. Deployed as: Execute as = the YoungMinds account, Who has access = Anyone,
 * so visitors need no Google account. The website POSTs JSON as text/plain (a "simple" request,
 * so browsers send no CORS preflight, which Apps Script cannot answer).
 *
 * Apps Script always answers HTTP 200; success or failure is in the JSON body:
 *   { ok: true, reference } | { ok: false, code, message, fields? }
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
 * Hourly caps (Apps Script cannot see the visitor's IP). Counted per parent email (hashed, so no
 * email address is kept in the cache) and for the whole site. Runs inside the script lock.
 */
function takeRateLimit_(kind, email) {
  var cache = CacheService.getScriptCache();
  var hour = Math.floor(Date.now() / 3600000);
  var limits =
    kind === "membership"
      ? { one: RATE_LIMITS.membershipPerEmail, all: RATE_LIMITS.membershipAll }
      : { one: RATE_LIMITS.ideaPerEmail, all: RATE_LIMITS.ideaAll };
  var oneKey = "rl:" + kind + ":" + hour + ":" + hash_(email);
  var allKey = "rl:" + kind + ":" + hour + ":all";
  var one = Number(cache.get(oneKey) || 0);
  var all = Number(cache.get(allKey) || 0);
  if (one >= limits.one || all >= limits.all) return false;
  cache.put(oneKey, String(one + 1), 3700);
  cache.put(allKey, String(all + 1), 3700);
  return true;
}

function handle_(body, now) {
  if (!isConfigured()) return fail_("NOT_CONFIGURED", MESSAGES.notConfigured);
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return fail_("BUSY", MESSAGES.busy);
  try {
    if (body.type === "membership") return registerMember(body, now);
    if (body.type === "idea") return submitIdea(body, now);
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
