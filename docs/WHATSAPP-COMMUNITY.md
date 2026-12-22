# Join Community: the members-only WhatsApp Community

**Join Community** is on Build Room, Startup IRL and the Tinkering Series page. All open the same WhatsApp Community.

1. The visitor confirms a membership (Member ID + parent or guardian's number) or registers in the same window.
2. They read the privacy and age note, and a parent or guardian agrees (members aged 18 or 19 agree themselves).
3. The website asks the backend for the invitation (`communityInvite`). The backend checks the member **again**, checks the
   consent, notes it (Script Property `COMMUNITY_<Member ID>`) and only then returns the address.

**Never write the invitation address in this repository.** It is public, and so is everything in the website's files.
It belongs only in the Script Property `WHATSAPP_COMMUNITY_URL` of the Apps Script project.

## What works before the backend update

The live backend (`v1-2026-12-17-ratelimit`) can confirm a member but doesn't know `communityInvite`. Until it is updated,
a confirmed member is told that the team sends invitations by hand, with the official email, phone and WhatsApp contact.

## Turning it on (needs the owner's approval)

The code is on the `backend/membership-email` branch, version `v1-2026-12-22-community`. No spreadsheet changes.

1. Test it first in the separate TEST Apps Script project, with a made-up invitation address.
2. In the production project: **Project Settings → Script Properties → Add** `WHATSAPP_COMMUNITY_URL` with the invitation.
3. Replace the changed files, run `checkTinkerGramCode`, then **Deploy → Manage deployments → Edit → New version**
   (keep the same deployment, so the web address stays the same).
4. The website needs no change: the button starts returning the invitation.

## Limits to know about

- A member can still forward the invitation. Turn on **Approve new members** in WhatsApp, and compare requests with the sheet.
- If it leaks, reset the link in WhatsApp and update the Script Property. No website change is needed.
- Registration is a parent's online declaration. It does not prove who someone is.
