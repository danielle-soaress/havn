# ADR-011: Data retention (LGPD) and keeping Supabase awake

- **Status:** Proposed
- **Date:** 2026-12-15
- **Decided by:** open

## Context

Images of people are personal data under the LGPD (Brazil's data protection law) and should not be kept forever. In addition, Supabase Free pauses a project after 7 days without use, and the system has to stay online until 2027-01-09.

## Options considered

- **Retention:** a `pg_cron` job that deletes snapshots and ended alerts after X days.
- **Keep-alive:** a weekly GitHub Action that runs a light query against the project.

## Decision

Open: this is a considered direction, but not yet refined.

**Direction:** `pg_cron` with the period in `organization_settings.retention_days` (ADR-014), with a default value still to be defined (for example, 30 days), plus the weekly GitHub Action.

## Consequences

- The job also cleans up orphaned uploads (ADR-004) and deletes the files in Storage, not just the rows.
- Cleanup of the demo organization checks `org_id` and `is_demo = true` (ADR-014).
- The Action lives in `.github/workflows/`, at the repository root (ADR-012).
