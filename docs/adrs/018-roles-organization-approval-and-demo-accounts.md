# ADR-018: Roles, organization approval and demo accounts

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani
- **Partly supersedes:** ADR-014 (`viewer` role) and ADR-015 (open organization sign-up)

## Context

The `viewer` role had no clear purpose. Open organization sign-up on a Free-plan backend invites abuse (fake accounts, mass uploads) until the limits run out. Yet website visitors, the judges included, need to try the system.

## Options considered

- **Roles:** keep `admin`, `operator` and `viewer`, or only `admin` and `operator`.
- **Havn super admin:** inside the app (own screen with MFA) or outside it (Supabase dashboard and scripts).
- **Demo:** one demo organization per sign-up, a shared demo organization, or a ready-made login.
- **Demo limits:** fixed numbers inside the database functions, or one table for every demo account.
- **Audit log:** in the MVP or right after.

## Decision

- **Two roles:** `operator` handles alerts (take, view images, request an image, call the police, dismiss, end, notes, verify integrity, point status). `admin` does the same and also manages operators, points, units, locations and the organization's preferences.
- **Removing people:** an `admin` removes operators, never another `admin` or themselves. The database refuses it too.
- **Super admin outside the app:** approves organizations through the Supabase dashboard or scripts.
- **Organization sign-up with approval:** anyone can request it; it stays pending until approved.
- **Demo:** each visitor sign-up gets its **own demo organization**, isolated, with usage limits and deleted after 7 days.
- **One table for the demo limits:** `demo_limits` has a single row, valid for every demo account. The database enforces it and the website shows it, so the numbers live in one place.
- **Audit log after the MVP:** each alert's `alert_events` already shows who did what.

## Consequences

- **Database:** `memberships.role` accepts only `admin` and `operator`. `organizations.status` is `pending`, `approved` or `rejected`; until approved, the organization has no points, operators or alerts. Demo organizations are created approved, with `is_demo = true`, when the visitor confirms the email.
- **Demo limits:** 5 points, 2 units, 5 operators besides the person who created the account, 10 new alerts per day for the whole organization, and 7 days of lifetime.
  - Anyone can read the table, because the sign-up page shows it. Only Havn changes it, through a migration or the Supabase dashboard.
  - Triggers on `points`, `units`, `memberships` and `alerts` check it, so no path into the database skips the limits. Over a limit, the error is `PT403`.
  - Disabled points and archived units do not count. A day starts at midnight in the organization's time zone, and a repeated signal in an open alert does not count (ADR-008).
- **Why 10 alerts:** with about 5 images of 180 KB each, an account that uses the whole limit for 7 days takes about 60 MB of the 1 GB of storage in the Free plan.
- **Abuse protection:** CAPTCHA on sign-up and login (Cloudflare Turnstile), email confirmation, Auth rate limits, and a snapshot bucket that only accepts JPEG up to a maximum size.
- The Free plan never bills; over a limit, the project is restricted. That is why the demo limits matter.
- **Email:** Supabase's default email is for testing only, so confirmation emails need a custom SMTP.
- **Demo cleanup** checks `is_demo = true` and removes the Storage files too (ADR-011).
- Use cases: [use case diagram](../diagrams/casos-de-uso/casos-de-uso.html).
