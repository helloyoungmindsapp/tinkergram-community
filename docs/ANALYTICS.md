# TinkerGram website analytics

TinkerGram's own Google Tag Manager container and Google Analytics 4 property, separate from every other site. **Off by
default:** without `NEXT_PUBLIC_GTM_ID` (GitHub variable `GTM_ID`) the site loads nothing, shows no notice, and the privacy
texts say that no analytics is used.

## Before switching it on

Most visitors are under 18. India's Digital Personal Data Protection Act restricts tracking and behavioural monitoring of
children, and asks for verifiable parental consent. A click on "Allow" is not verifiable parental consent. **Get advice
first.** The notice and the Privacy Policy section are written, but have not been legally reviewed.

## Set up (by the owner of the Google account)

1. **Google Analytics:** Admin, Create, Property: `TinkerGram Community Website`, time zone India, currency INR. Do not reuse
   the YoungMinds.app property. Add a Web stream for `https://www.tinkergram.org`. In the stream, turn **Enhanced
   measurement off** (the site sends its own page views; leaving it on would count pages twice). Keep Google signals off.
2. **Tag Manager:** create a new Web container, `TinkerGram Community Website`. Admin, Import container:
   `docs/analytics/gtm-container.json`. Put the stream's Measurement ID in the variable `GA4 Measurement ID`.
3. **Preview** the container, check the events in GA4 DebugView, then publish the container.
4. **GitHub:** Settings, Secrets and variables, Actions, Variables: add `GTM_ID`. The next deployment switches analytics on,
   with the notice, the privacy texts and the security policy (CSP) that allow it.
5. In GA4, register the parameters below as event-scoped custom dimensions, and mark `membership_registration_success` and
   `activity_submission_success` as key events.

## Events

| Event | When |
| --- | --- |
| `page_view` | Once for each page |
| `cta_click`, `nav_click` | A main button; a header or footer link |
| `membership_page_view`, `membership_form_start`, `membership_registration_success` | Registration page or window; first typing; after the backend has stored it |
| `tinkering_series_view`, `tech_session_view` | The Tinkering Series page; the Tech Sessions box scrolled into view |
| `session_category_select`, `session_details_expand`, `poster_view` | Category filter; View details; the full poster shown |
| `young_maker_apply_click` | Become a Young Mentor |
| `activity_view`, `activity_submission_start`, `activity_attachment_add`, `activity_submission_attempt` | Activity page; first typing; file chosen; submit pressed |
| `activity_submission_success`, `activity_submission_error` | After the backend has stored it; otherwise, with the error code |
| `instagram_click`, `whatsapp_click` | Those links |

Parameters: `activity_id`, `activity_category`, `session_category`, `cta_name`, `cta_location`, `page_type`, `form_type`,
`submission_status`. For another form, call `track()` from `src/lib/analytics.ts` with the same events.

**Never sent:** names, ages, phone numbers, emails, Member IDs, idea text, file names or addresses. `track()` accepts only the
parameters above and drops values that look like contact details. Campaign (UTM) parameters are kept; anything else after
`?` in the address is removed from `page_location`.

## Looker Studio: "TinkerGram — Website Analytics"

Source: the TinkerGram GA4 property only. Never the membership or ideas spreadsheets. Add a date range control with
comparison to the previous period on every page.

| Page | Charts |
| --- | --- |
| 01 Website Overview | Total users, New users, Returning users, Sessions, Views, Engagement rate; users by day; views by page |
| 02 Traffic Acquisition | Sessions by default channel group, by source / medium, by campaign; by device category |
| 03 Community Growth | `membership_page_view` → `membership_form_start` → `membership_registration_success`; `whatsapp_click`, `instagram_click` |
| 04 Programme Engagement | `tinkering_series_view`, `tech_session_view`; `session_details_expand` by session (`cta_name`) and `session_category`; `young_maker_apply_click` |
| 05 Activity Performance | By `activity_id`: `activity_view` → `_start` → `_attempt` → `_success`; errors by `submission_status` |
