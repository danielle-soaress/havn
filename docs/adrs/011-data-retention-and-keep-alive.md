# ADR-011: Data retention (LGPD) and keeping Supabase awake

- **Status:** Accepted
- **Date:** 2026-12-17
- **Decided by:** Dani

## Context

Alert images show people, so under the LGPD (Brazil's data protection law) they are personal data and cannot be kept forever. They may also become evidence, so they cannot be deleted too soon. Separately, Supabase Free pauses a project after 7 days without use, and the demo must be online for the judges.

- **`pg_cron`:** a scheduler inside Postgres that runs a job at set times.

## Options considered

- **What to delete:** only the images (the heavy, personal part), or the whole alert.
- **Retention job:** `pg_cron` in the database, calling the Storage API to delete the files.
- **Keep-alive:** a weekly GitHub Action that runs a light query on each project.

## Decision

- **Delete only the images.** After the retention period, an ended or dismissed alert loses its image files; the alert, its events and its hashes stay as history.
- **Period per organization:** `organization_settings.retention_days`, **default 30 days**, editable by the `admin` from 7 to 90 days (ADR-014).
- **Daily job:** `pg_cron` calls an Edge Function that deletes the files through the Storage API and marks the snapshots as deleted. Deleting the database rows alone does not remove the files.
- **Keep-alive:** a weekly GitHub Action queries the dev and prod projects (ADR-019).

## Consequences

- Open alerts (`new`, `acknowledged`) are never cleaned up.
- The history keeps `evidence_hash`, which still shows what was captured after the image is gone (ADR-010).
- The job also removes orphaned uploads (ADR-004) and cleans demo organizations, checking `org_id` and `is_demo = true` (ADR-018).
- GitHub Actions are free on public repositories. Scheduled runs may be delayed, and GitHub disables them after 60 days without commits.
- The Action lives in `.github/workflows/` (ADR-012).
