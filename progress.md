# Olympiad Dashboard: progress

Last updated: 11 December 2026 · code at `ba3c5cd` on `main` · live at https://the-olympiad-dashboard.web.app

How Firebase is set up, and which deploy commands are safe, is in [FIREBASE.md](FIREBASE.md).

## Where things stand

- **Live papers (3):** IMO 2018-19 Class 6 Set A, IMO 2024-25 Class 6 Set B (the one with the 3D dice game), IMO Class 6 Set B #2.
- **Accounts:** 5 super admins, 3 teachers, 1 student (a leftover demo account, see "Open").
- **Results:** test results cleared on 11 Dec; the latest 5 reports were kept.
- **Emails:** all four (password reset, teacher waiting for approval, approved, not approved) are branded, with a plain-text copy. Samples checked in the owner's inbox on 11 Dec.
- **Teacher sign-up:** works end to end. A real teacher signed up and was approved on 11 Dec, and both emails were delivered.

## Done

### 11 December
- **One Set A paper.** The 3D and Classic editions of IMO 2018-19 Set A are merged into one paper, with the better activity chosen per question: 18 Classic, 32 newer. The Classic paper is removed from the site.
- **School sections.** Sections are Aura, Neo, Zen, A, B, C, D and Nexa everywhere: drop-downs, class lists, reports, the live monitor and class-list upload.
- **Exam page.** School picker (CCWS, CCIS, CCHS). Staff open papers directly. Fixed the full-screen exit and the hint dialog. Marks show two decimals.
- **Grading.** Fixed answer checking and hint penalties. Reports now show the question number the student saw when the paper was shuffled.
- **Teacher sign-up.** The "Send request" button works even before a class exists. Teachers can add their own class. Approval emails go to all super admins.
- **Menus.** Reorganised into Exams & results, People, Question bank and Settings. Dashboard numbers no longer flash 0 while loading.
- **Security.** Old passwords removed from the code and from the public GitHub history. Staff logins are kept only in a local file that is never committed.
- **Housekeeping.** ESLint set up, leftover test records cleared, old function builds now delete themselves after a day.

### 10 December
- Separate accounts: students sign in with name and class from the class list; teachers see only their own classes and papers; new teachers need approval.
- Class-list upload warns about other teachers' classes and extra sheets.
- Reports print cleanly on A4.

## Checks (all passing on 11 Dec)

| Check | Result |
|---|---|
| App tests | 84 pass |
| Email/function tests | 6 pass |
| Database rule tests | 15 pass |
| Every activity renders | 1600 renders, no errors |
| Answer keys | no disagreements |
| Role access (`verify:rbac`) | pass |
| Type check and build | clean |

## Open

- **Demo student.** "DemoStudent1" is still in the database. It has no section, so it can't sign in. Delete it if it isn't needed.
- **Unused activity code.** 50 activities not picked for the merged Set A paper are still in the code. Safe to delete later.
- **Old copies of the repository.** The GitHub history was rewritten on 11 Dec. Any copy cloned before that must be re-cloned, not pushed.
- **Sentinel token.** A Sentinel project token was shown in a working session earlier. It should be replaced.
- **Optional:** ask GitHub Support to purge cached old commits that still hold the removed password.
- **Known gap:** scores are worked out in the student's browser. See FIREBASE.md.
