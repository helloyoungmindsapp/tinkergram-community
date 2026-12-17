# TinkerGram backend: requests and responses (V1)

There is one Google Apps Script web app at one `/exec` URL, as today. The website sends `POST` with a JSON body as `text/plain;charset=utf-8`, which avoids a CORS preflight. The app always answers HTTP 200, with the outcome in the JSON body.

**V1 is additive.** Every request the live forms send today is still accepted unchanged and stored exactly as before. Every new field is optional, unless a section below says otherwise.

| `type` | Purpose | Status |
|---|---|---|
| `membership` | Register a student | Existing, extended |
| `idea` | Submit an idea or a challenge entry | Existing, extended |
| `verifyMember` | Confirm an existing membership | **New** |

`GET` on the URL is the health check: `{ ok: true, service: "tinkergram", configured: true|false }`. It exposes no data.

## Responses

```jsonc
{ "ok": true, "reference": "TG000123" }                     // membership
{ "ok": true, "reference": "SI-2026-00042" }                // idea
{ "ok": true, "verified": true, "reference": "TG000123" }   // verifyMember
{ "ok": false, "code": "INVALID", "message": "Please check the highlighted fields.", "fields": { "age": "…" } }
```

No response ever contains a name, age, email, phone, school or any other stored detail.

| `code` | Meaning | Status |
|---|---|---|
| `INVALID` | Field errors in `fields` (keys are request field names) | Existing |
| `DUPLICATE` | Already registered, or the same idea title from the same family or member | Existing |
| `RATE_LIMITED` | Too many attempts this hour | Existing |
| `REJECTED` | Spam checks: the honeypot was filled in, or the form was completed in under 3 s | Existing |
| `BAD_REQUEST` | Malformed JSON, an unknown `type`, or a bad submission key | Existing |
| `TOO_LARGE` | Request over 14 MB | Existing |
| `NOT_CONFIGURED` | Storage is not set up | Existing |
| `BUSY` | The script lock is busy | Existing |
| `STORAGE_UNAVAILABLE` | Sheets can't be reached; nothing was saved | Existing |
| `DRIVE_UNAVAILABLE` | Drive can't be reached; nothing was saved | Existing |
| `STORAGE_MISCONFIGURED` | The uploads folder is shared publicly; the file was deleted | Existing |
| `SERVER_ERROR` | Unexpected error | Existing |
| `NOT_VERIFIED` | Member ID and contact don't match a member. The same answer is given for an unknown ID and for a wrong contact. | **New** |
| `NOT_READY` | The request uses V1 fields, but the sheet hasn't been migrated yet. Nothing was stored or uploaded. | **New** |

## `membership`

The fields every registration sends today are unchanged:
- `studentName`, `age` (6–19);
- `guardianName`, `guardianEmail`, `countryCode`, `phone`;
- `city`, `state`, `parentExpectations`;
- `confirmGuardian`, `acceptPolicies`;
- the spam and retry fields `website` (honeypot), `fillMs` and `submissionKey`.

V1 adds these optional fields:

| Field | Type | Rule |
|---|---|---|
| `registeredBy` | `"guardian"` (default) or `"student"` | `"student"` is allowed only for ages **18–19** |
| `school` | string | Optional, at most 120 characters: letters, digits, spaces and `. , ' & ( ) / -` |
| `interests` | string[] | Values taken from `making`, `technology`, `design`, `innovation`, `entrepreneurship`, `exploring` |
| `source` | string | A hidden field. Known values: `direct`, `home`, `activities`, `challenge`, `event`, `workshop`, `space`, `idea`, `instagram`, `whatsapp`, `school`, `referral`. Anything else is stored as `other`, and an empty value as `direct`. Never refused. |
| `activityId` | slug | A hidden field, e.g. `christmas-in-2050`. A malformed value is dropped. Never refused. |
| `studentEmail` | email | Ages 18–19 registering themselves only |
| `studentCountryCode` + `studentPhone` | phone | Ages 18–19 registering themselves only |
| `selfConsent` | `true` | Ages 18–19 registering themselves only |

**Under 18, or `registeredBy: "guardian"`.** Exactly today's rules: the guardian's name, email and phone, and `confirmGuardian: true`, are all **required**. The record is saved with:
- Guardian Verification: `Pending`
- Access Status: `Awaiting guardian verification`

The team confirms the guardian before giving community access.

**Ages 18–19 with `registeredBy: "student"`.**
- `studentEmail`, or `studentCountryCode` + `studentPhone`, is required (at least one).
- `selfConsent: true` and `acceptPolicies: true` are required.
- Guardian fields are optional, but are checked if given.
- The record is saved with:
  - Consent Status: `Declared online by the student (18-19)`
  - Guardian Verification: `Not required (student 18-19)`
  - Access Status: `Awaiting team review`

**Duplicates.** A registration is refused with `DUPLICATE` when it has the same student name (ignoring case and spaces) **and** any contact matches an existing member: guardian email, guardian phone, student email or student phone. Previously only the guardian email was compared. The message tells the family to confirm with their Member ID instead.

## `verifyMember` (new)

```jsonc
{ "type": "verifyMember", "memberId": "TG000123", "contact": "parent@example.com", "website": "" }
```

- `contact` can be any email or phone recorded for that member: guardian or student. A phone may be typed with or without its country code, and spaces and dashes are ignored.
- The answer is either `{ ok: true, verified: true, reference }` or `NOT_VERIFIED`.
- Rate-limited:
  - 5 attempts per Member ID per hour;
  - 5 attempts per contact per hour;
  - 300 attempts site-wide per hour.

  Because Member IDs are sequential, these limits stop anyone from trying many IDs or contacts.
- It reads the membership sheet inside the script and changes nothing.

## `idea`

The fields every idea sends today are unchanged:
- `studentName`, `age`, `guardianEmail`;
- `ideaTitle`, `ideaDescription`, `guardianConsent`;
- `website`, `fillMs`, `submissionKey`;
- `file` (`{ name, base64 }` or `null`).

V1 adds these optional fields:

| Field | Type | Rule |
|---|---|---|
| `memberId` + `memberContact` | string | Identifies the student by membership, instead of `studentName`, `age` and `guardianEmail`. Both are checked as in `verifyMember`; the name, age and email are copied from the member record. On a mismatch: `NOT_VERIFIED`. |
| `problemNoticed` + `proposedSolution` | string | Each 10–1,500 characters. If `ideaDescription` is left out, it is filled in as `What I noticed: … / What if: …`. |
| `submissionType` | `"independent"` or `"challenge"` | `"challenge"` requires `challengeId` |
| `challengeId` (alias `challengeSlug`) | slug | e.g. `christmas-in-2050`. Checked by shape, so a new challenge needs no backend change. |
| `files` | `[{ name, base64 }]` | Up to **3** files, **10 MB in total**. Each file is checked like `file` today. Send either `files` or `file`, not both. |
| `publicationConsent` | boolean | Permission to show the idea publicly. Default: not given. |
| `selfConsent` | `true` | Ages 18–19 only: the student's own agreement, in place of `guardianConsent` |

**Consent to share.**
- Under 18: `guardianConsent: true` is always required.
- Ages 18–19: `guardianConsent` **or** `selfConsent`.

**Nothing is published automatically.**
- Publication Permission is recorded as `Not given`, `Given by parent/guardian - not yet published` or `Given by student (18-19) - not yet published`.
- Moderation Status starts as `Not reviewed`.
- Files are never shared by link. If a file turns out to be public, it is deleted and the submission is refused.

**Files.**
- Every file is uploaded to the private `Idea uploads/<year>/` folder.
- All of a submission's files are recorded on its one sheet row:
  - the first file in the existing columns;
  - any others in `Additional Filenames` and `Additional Drive File IDs`.

  So a submission and its files are always saved together.
- If any upload, permission check or sheet write fails, every file already uploaded for that submission is deleted. If a file can't be deleted, it is listed in the `Cleanup` tab.

## Example V1 requests (fictional data)

```jsonc
// 18-year-old registering themselves
{ "type": "membership", "registeredBy": "student", "studentName": "Test Student", "age": 18,
  "studentEmail": "student@example.test", "city": "Kochi", "state": "Kerala",
  "school": "Test School", "interests": ["technology", "making"], "source": "instagram",
  "selfConsent": true, "acceptPolicies": true, "website": "", "fillMs": 40000, "submissionKey": "…" }

// A member's challenge entry with three files
{ "type": "idea", "memberId": "TG000123", "memberContact": "+91 91234 56780",
  "ideaTitle": "Rolling study table", "problemNoticed": "…", "proposedSolution": "…",
  "submissionType": "challenge", "challengeId": "christmas-in-2050", "publicationConsent": false,
  "guardianConsent": true, "files": [{ "name": "1.png", "base64": "…" }, { "name": "2.png", "base64": "…" }],
  "website": "", "fillMs": 60000, "submissionKey": "…" }
```

## Website (Stage 3)

The website now sends the V1 requests above (src/lib/backend/apps-script.ts); the old
`NEXT_PUBLIC_FORM_CONTRACT` switch has been removed.
- Ideas always send `problemNoticed` / `proposedSolution` (or, for a mission entry, `ideaDescription`),
  plus `submissionType`, `publicationConsent` and `files`. These need the migrated Ideas sheet.
- A parent/guardian registration without a school or interests sends only the original fields plus
  `registeredBy`, `source` and `activityId`, so it works on either sheet layout.
- **Before these forms go live, the production backend must run this V1 code with migrated sheets.**
  Otherwise every idea is refused with `NOT_READY`.
