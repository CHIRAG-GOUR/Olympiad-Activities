# Firebase — `olympiad-dashboard`

Written for: whoever runs this project's Firebase setup.

---

## ⚠️ The one thing to know first

This Firebase project is **shared with the Minty Finance app**, whose data lives in
the `(default)` Firestore database.

Firestore security rules are **per database and replace wholesale**. Deploying the
Olympiad's rules to `(default)` would revoke Minty Finance's access, because they
end in a catch-all deny.

So the Olympiad has **its own database**:

| Database | Edition | Region | Belongs to |
| --- | --- | --- | --- |
| `(default)` | Standard | — | **Minty Finance — do not deploy rules here** |
| `default` | Enterprise | — | pre-existing, untouched |
| **`olympiad`** | Standard | asia-south1 | **this app** |

Three things keep them apart:

- `firebase.json` declares `firestore` as an **array** with `"database": "olympiad"`.
  The object form deploys to `(default)`. Do not convert it back.
- `src/services/firebase/config.ts` calls `getFirestore(app, "olympiad")`.
  Plain `getFirestore(app)` would read and write Minty Finance's data.
- `storage.rules` is deliberately **not** wired into `firebase.json`: the storage
  bucket is shared too.

Never run `firebase deploy` without `--only`.

---

## What is live

| | |
| --- | --- |
| Project | `olympiad-dashboard`, number `669684257120` |
| Website | Firebase Hosting site `the-olympiad-dashboard` → https://the-olympiad-dashboard.web.app (static export of the Next.js app, `out/`) |
| Database | `olympiad` — rules `firestore.rules`, indexes `firestore.indexes.json` |
| Cloud Functions | codebase `olympiad-ai`, region `asia-south1` (see below) |
| Email | Trigger Email extension, watching the `mail` collection in `olympiad` |
| Web config | `.env.local` (git-ignored), `NEXT_PUBLIC_DATA_PROVIDER=firebase` |
| Function settings | `functions/.env` (git-ignored): `APP_URL`, `APPROVER_EMAILS` |
| Staff passwords | only in `.env.staff.local` (git-ignored). Never in the repository. |
| Old build images | cleanup rule on `gcf-artifacts` in `asia-south1`: images older than 1 day are deleted |

### Cloud Functions

| Function | What it does |
| --- | --- |
| `studentLogin` | Student types name + class. If the class roster has exactly that student, returns a sign-in token (custom claims `role: STUDENT`, `classKey`). No password. Rate-limited. |
| `requestPasswordReset` | Staff password reset. Sends a branded email with a link to `/reset-password`. Answers the same way whether or not the address exists. |
| `onTeacherSignup` | A new teacher profile with `status: pending` → emails everyone in `APPROVER_EMAILS`. |
| `onTeacherDecision` | Pending → active or rejected → emails the teacher. |
| `aiGenerate` | **Exported but must never be called or deployed.** The app makes no AI calls. |

Because `aiGenerate` sits in the same codebase, deploy functions **by name**, never the
whole codebase (see Commands).

All emails share one layout in `functions/emailLayout.js`: navy header, coloured status
tag, button with a paste-able link, and a plain-text copy of every message.

---

## Accounts and access

| Who | How they sign in | What they see |
| --- | --- | --- |
| Super Admin | Email + password | Everything |
| Teacher | Email + password, after approval | Students of their classes; results only for papers they gave |
| Student | Name + class, matched against the class roster | Their own papers and results |

- **Teachers** sign up at `/login?action=signup`, choose their classes, and wait as
  `pending`. A Super Admin approves, declines, suspends or edits their classes at
  `/admin/teachers`. A teacher can be given every class with `allClasses: true`.
- **Students** exist only as roster entries in `/users` (`role: STUDENT`, `classKey`
  like `6A`, `nameKey` = normalised name). Teachers add them one by one or by uploading
  an Excel/CSV class list (Name, Class, Section).
- **Super Admins**: the founding addresses are listed in `isFoundingAdmin()` in
  `firestore.rules` and must keep their Firebase Auth accounts, or someone could register
  the address and inherit admin rights. Anyone else is made Super Admin by setting
  `role: SUPER_ADMIN` on their `/users` document. Don't add new staff emails to code.
- `npm run firebase:staff` only creates the founding accounts. New staff use sign-up.

### How a role is resolved (rules and app agree)

1. `role` custom claim on the ID token (students get it from `studentLogin`).
2. `/users/{uid}.role`, and for staff `status` must be `active`.
3. The founding-admin list.

A user may edit their own `/users/{uid}` but **not** its `role` or `status`.

---

## Collections (`olympiad` database)

| Collection | Holds | Written by |
| --- | --- | --- |
| `exams`, `questions`, `subjects` | Papers, questions with answer keys, subjects | Staff |
| `users` | Staff profiles and student roster entries | Admins; teachers for their own classes' students |
| `classes` | One document per class (`6A`), readable before sign-in for the login class picker | Admins, all-class teachers |
| `exam_access` | `{teacherUid}__{examId}`: a teacher's lock, allowed students and retakes for a paper | That teacher |
| `examSessions` | A sitting in progress | The candidate |
| `attempts` | Submitted papers | The candidate |
| `reports` | Graded results, id `rep_<attemptId>` | The candidate |
| `mail` | Outgoing email for the Trigger Email extension | Cloud Functions, admins |

Sittings, attempts and reports carry `ownerUid` and `teacherIds`, which is how a teacher
sees only the results of papers they gave.

`exam_locks` and `faculty_invitations` belong to the old invitation-and-password system.
They were emptied on 2026-12-11; their rules remain only so nothing breaks if an old
client is still open.

### Known gap

Scoring runs in the browser (`src/engine/scoring-engine.ts`), so a signed-in candidate
could read answer keys from `questions`. Moving grading into a Cloud Function that strips
keys from client reads is the fix, worth doing before a paper that counts.

---

## Checks before a deploy

```bash
npx tsc --noEmit -p .        # types
npm run lint                 # ESLint (errors block; warnings are existing clean-up)
npm test                     # includes tests/grading.test.ts: every paper's key and marks
npm run verify:keys          # answer-key audit
npm run test:rules           # security rules in the emulator
(cd functions && npm test)   # roster matching, limiter, email escaping
npm run build                # static export into out/
```

---

## Commands

```bash
# website
npx firebase deploy --only hosting:the-olympiad-dashboard

# rules and indexes (scoped to the olympiad database by firebase.json)
npx firebase deploy --only firestore

# functions: by name, so aiGenerate is never deployed
npx firebase deploy --only "functions:olympiad-ai:studentLogin,functions:olympiad-ai:requestPasswordReset,functions:olympiad-ai:onTeacherSignup,functions:olympiad-ai:onTeacherDecision"

# what databases exist
npx firebase firestore:databases:list --project olympiad-dashboard
```

Never add `storage` to `firebase.json`, and never deploy without `--only`: both would
reach Minty Finance's resources.
