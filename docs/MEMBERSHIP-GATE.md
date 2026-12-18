# Membership for programme entries

Every challenge entry form (the popup, `/challenges/<slug>/enter/` and the Christmas in 2050 entry section) starts
with **"Are you a member?"**:

- **I'm a member:** Member ID and the parent or guardian's mobile number used to register. The site sends
  `verifyMember` (live V1 backend). The answer is only yes or no; an unknown Member ID and a wrong number get the same
  message, and failed checks are rate-limited per Member ID, per number and site-wide (V1).
- **Become a member:** the normal registration form, inside the same window. After "Welcome to TinkerGram!" (with the
  new Member ID) the button carries the student straight back to the entry.

The confirmed Member ID and number are kept in `sessionStorage` for that tab only (gone when it closes), so a student
is not asked twice in one visit. It is not a login: no password, OTP, new account system or new database.

## What is enforced on the server

With `NEXT_PUBLIC_MEMBER_ENTRIES` unset (the default), the entry is sent as a **member entry**
(`memberId` + `memberContact`, no name, age or email). The V1 backend checks the Member ID and number against the
membership sheet again and copies the student's details from it, so a forged entry with a wrong ID or number is refused
(`NOT_VERIFIED`).

To refuse entries **without** a Member ID as well (direct requests that skip the form), set the Script Property
`REQUIRE_MEMBERSHIP = true` on the backend (`backend/membership-email`, docs/MEMBERSHIP-EMAIL.md). Turn it on only
after this website is live: the current live site sends anonymous entries.

Member entries need the Ideas sheet on the V1 columns. Run `inspectTinkerGramStorage()` or `checkTinkerGram()` on the
production project before deploying. If the sheets are still on the original columns, either migrate them
(`previewMigrationV1()`, then `migrateTinkerGramV1()`, with approval) or set the repository variable
`MEMBER_ENTRIES = 0`: the forms still ask for membership, but send the older anonymous entry. **That fallback is a
browser-only check, not access control.**

## Challenges with an official Google Form (REGISTER NOW)

Christmas in 2050 and The 2027 Upgrade take entries through their official Google Forms (`OFFICIAL_FORMS` in
`src/content/challenges.ts`; the form IDs exactly as shared, without the share-link `usp`/`ouid` extras). For these
two challenges the site's own entry form is not offered, so entries are not split between two places; its code stays,
and comes back for a challenge if its form address is removed.

**REGISTER NOW** (event cards, challenge pages, `/challenges/the-2027-upgrade/enter/`) opens `RegisterButton`:

- **Existing member:** Member ID + the parent or guardian's mobile (`verifyMember`, same generic answer on failure).
  On success: "Membership confirmed", then the form opens in the same tab after 2.5 s (with an "Open the form now" link).
- **New student:** "Become a member" registers in the same window (existing form, backend, Member ID generation and
  duplicate check). The success screen shows the new Member ID and carries on to the selected challenge's form by
  itself after 10 s ("Stay here" stops the countdown; "Continue to …" goes at once).
- **Already confirmed in this tab:** "Entering as member TG…" and "Continue to the form".

The window reminds students to give the same parent or guardian number in the form, and that Google asks them to sign
in first (both forms take uploads, so Google requires a sign-in before the form opens).

### What this does not enforce

This check runs in the browser only. Anyone with a form's address can open it directly, and the forms cannot call the
backend. As of 18 December 2026 neither form asks for a Member ID and neither has a guardian consent question (they ask
for name, class/age, city, the parent or guardian's contact number, the task answers and optional uploads).

Ways to check entries against memberships, from simplest:

1. **After the deadline, match by the guardian's number:** compare each response's "Parents or Guardians Contact
   Number" with the membership sheet (digits only, with or without +91). Responses with no match are not members.
   **Chosen.** Done on this computer with `scripts/match-form-entries.mjs`; steps in
   [MATCH-FORM-ENTRIES.md](MATCH-FORM-ENTRIES.md).
2. **Add a required "TinkerGram Member ID" short-answer question** (pattern `TG` + 6 digits, using the form's own
   response validation) and, optionally, a guardian consent checkbox. The site can then also prefill the Member ID
   once the question's entry ID is known.
3. **A small Apps Script bound to each responses sheet** that marks rows whose Member ID or number is not in the
   membership sheet (read-only on the membership data). This is a new script, so it needs approval first.

Options 2 and 3 were not done: the forms were only read, not changed.
