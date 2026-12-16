# ADR-018: Roles, company approval and demo accounts

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani
- **Partly supersedes:** ADR-014 (`viewer` role) and ADR-015 (open company sign-up)

## Context

The previous model had three roles (`admin`, `operator`, `viewer`) and open company sign-up. The `viewer` role had no clear purpose. Open sign-up on a Free-plan backend exposes the project to abuse: fake accounts, mass uploads and alerts until the limits run out. At the same time, visitors to the website (including the judges) need to be able to try the system.

## Options considered

- **Roles:** keep all three or keep only `admin` and `operator`.
- **Havn super admin:** inside the app (its own screen with MFA) or outside it (Supabase dashboard and scripts).
- **Demo account:** a dedicated demo company per sign-up, a shared demo company, or a ready-made demo login with no sign-up.
- **Auditing (`audit_log`):** in the MVP or right after.

## Decision

- **Two roles in the app:** `admin` and `operator`. `viewer` is removed.
  - `operator` does the monitoring center's work: receive, take, view images, request a new image, call the police, dismiss, end, add notes, verify integrity, see point status and filter.
  - `admin` does everything the `operator` does and also registers operators and points, organizes units and locations, edits the company's preferences and disables points.
- **Havn super admin, outside the app:** internal use, through the Supabase dashboard or scripts. They approve companies. No super admin screen on the website.
- **Company sign-up with approval:** anyone can request a company sign-up, but it stays pending until the super admin approves it.
- **Demo account:** website visitors can create a demo account, with sign-up. Each sign-up gets its **own demo company**, isolated from the others, with usage limits and deleted automatically after a few days.
- **Auditing:** deferred until after the MVP. In the MVP, each alert's history (`alert_events`) already shows who did what.

## Consequences

- **Database:**
  - `memberships.role` only accepts `admin` and `operator`. RLS treats `admin` as `operator` plus management permissions.
  - `organizations` gets a `status` (`pending`, `approved` or `rejected`). Until it is `approved`, the company cannot create points or operators and does not receive alerts.
  - The demo company is created with `is_demo = true` and already approved.
- **Demo limits:** maximum points per demo company, maximum alerts per day and a lifetime, with initial values still to be defined. The limits are controlled by Havn, outside `organization_settings`, like `is_demo`. They are checked in the database (`submit_alert` and `create_member`), not in the front end.
- **Abuse protection** (technical direction):
  - CAPTCHA on sign-up and login (Supabase Auth with Cloudflare Turnstile).
  - Email confirmation turned on and Supabase Auth rate limits.
  - Snapshot bucket accepting only JPEG, with a maximum size per file.
  - The Free plan never bills: if a limit is exceeded, the project is restricted, with no bill to pay. That is why the demo limits matter.
- **Email:** Supabase's default email service is for testing only (very low limit). For visitors to receive the confirmation, a custom SMTP must be configured in Supabase Auth.
- **Demo cleanup:** the job checks `is_demo = true` before deleting and also removes the files in Storage (ADR-011, still open).
- The use cases that depend on this model are in the [use case diagram](../diagrams/casos-de-uso/casos-de-uso.html).
