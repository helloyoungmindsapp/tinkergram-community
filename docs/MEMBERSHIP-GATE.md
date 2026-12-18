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

## External forms (Google Forms)

If a challenge's official entry is a Google Form (`CHALLENGE_2027_UPGRADE_FORM_URL`), the "Submit your work" button
confirms membership first and then links to the form. This is **browser-only**: anyone with the form's address can
open it. Google Forms cannot call the backend. The safe option, without changing the backend: add a required
"Member ID" question to the form, then check the responses against the membership sheet before judging (a short
Apps Script on the responses sheet can mark rows whose Member ID does not exist). No Google Form is configured today;
The 2027 Upgrade uses the site's own entry form, which goes to the Apps Script backend as before.
