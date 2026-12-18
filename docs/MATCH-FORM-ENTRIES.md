# Checking Google Form entries against memberships (Dec 25)

The two challenge forms (The 2027 Upgrade, Christmas in 2050) can be opened by anyone with the link, so after the
deadline each entry is checked against the membership sheet by the **parent or guardian's mobile number**. The check
runs on your own computer: it reads two files you download and writes a third. It changes no form, sheet or
backend, and it sends nothing anywhere.

You need Node.js (any recent version; the site already needs it) and this repository.

## 1 · Download the two files

Do this signed in to the TinkerGram Google account. These files hold private student data, so save them in a
private folder on your computer (for example `Documents\TinkerGram private`), **not** inside this repository, a
shared Drive folder or a chat.

1. **Form responses.** Open the form → *Responses* → *View in Sheets* (or *Link to Sheets* if it has no sheet yet).
   In the sheet: *File → Download → Comma-separated values (.csv)*. Do this for each of the two forms.
2. **Memberships.** Open the membership spreadsheet, select the members tab (the one whose first column is
   "Membership Reference"), then *File → Download → Comma-separated values (.csv)*. CSV downloads only the tab you
   are on.

## 2 · Run the check

In a terminal, in this repository's folder, once per form:

```powershell
node scripts/match-form-entries.mjs "C:\Users\you\Documents\TinkerGram private\The 2027 Upgrade (Responses).csv" "C:\Users\you\Documents\TinkerGram private\Membership.csv"
```

It writes `… - checked.csv` next to the responses file (choose another name with `--out "<file>"`), and prints
counts only, never names or numbers:

```
Entries checked: 42 (against 180 memberships)
  Member: 38
  Several members on the number (check the name): 2
  Not found: 1
  No usable number: 1
```

If the form's number question is ever renamed, add `--phone-column "<the question text>"`.

## 3 · Read the result

Open `… - checked.csv` in Google Sheets or Excel. Four columns are added in front of the original ones:

| Column | Meaning |
|---|---|
| **Membership check** | `Member`, `Several members on this number: check the name`, `Not found: no membership with this number`, or `No usable number` |
| **Member ID** | The matching Member ID(s) |
| **Member student name** | The name on the membership, to compare with the name in the entry |
| **Entries from this number** | How many entries came from the same number (more than 1 = repeat entries, or siblings) |

- **Member:** the number belongs to exactly one membership. Glance at the two names; they should be the same student.
- **Several members:** brothers and sisters registered with the same parent's number. Use the name to pick the
  right Member ID.
- **Not found:** the number isn't on any membership. Usually a typo or a different parent's number: try finding the
  student's name in the membership sheet before deciding. A student who never registered isn't a member.
- **No usable number:** the answer has fewer than 6 digits.

Numbers are compared the way the site compares them when a member signs in: digits only, spaces, dashes and a
leading 0 ignored, and a number typed without +91 still matches.

## 4 · Clean up

When judging is done, delete the downloaded files and the `… - checked.csv` files (and empty the Recycle Bin).

Entries sent earlier through the site's own form are already in the Ideas sheet with their Member ID; they don't
need this check.
