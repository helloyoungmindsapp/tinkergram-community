# Add an activity (What If Wednesday and others)

An activity has its own page and form on this site. No Google Form and no new backend code.

1. **Website:** in `src/content/activities.ts`, copy the last object and change it. The `id` (e.g. `WIW-003`) and `slug` are
   permanent. A cover (`artwork`) is optional: put it in `public/activities/`, uncropped, in three sizes (640, 1200 and
   the original). Leave `closes` out until the deadline is confirmed; the activity then stays open.
2. **Backend:** give it the same ID, name and dates, in one of two ways:
   - In the Apps Script project: Project Settings, Script Properties, add `ACTIVITY_WIW-003` with
     `{"name":"...","category":"What If Wednesday","opens":"2027-01-13T00:00:00+05:30","closes":"2027-01-19T23:59:59+05:30"}`.
     Works at once, with no redeployment.
   - Or add it to `ACTIVITIES` in `apps-script/Activities.js` and deploy a new version.
3. Publish the website before the opening date.

It is under **Coming Next** (readable, without the form) before `opens`, under **This Week** until `closes`, then under **Past Activities**, with the form closed. The
visitor's clock decides what is shown; the backend's clock decides what is accepted.

To set or extend a deadline, change `closes` in both places.

**Preview another day:** build with `NEXT_PUBLIC_REVIEW_CLOCK=1` and open `/whats-happening/?now=2027-01-07`
(`?now=off` goes back). Never set it on the live site.
