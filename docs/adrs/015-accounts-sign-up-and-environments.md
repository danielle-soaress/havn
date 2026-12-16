# ADR-015: Accounts, sign-up and environments

- **Status:** Accepted · partly superseded by [ADR-018](018-roles-company-approval-and-demo-accounts.md) (company sign-up with approval and demo accounts) and by [ADR-019](019-hosted-dev-and-prod-environments.md) (environments: hosted dev)
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

Companies, operators and points need accounts. Creating someone else's account requires the Supabase `service_role` key, which bypasses RLS and must never be in the front end, on the Pi or in the repository. The `anon` (*publishable*) key lives in the front end and can only do what RLS allows.

## Options considered

- Who signs up: everyone signs themselves up, or the company signs up and registers everyone else.
- Where account creation runs: in the front end (impossible without exposing the `service_role`) or in a server-side function.
- Havn admin inside the app (superadmin) or outside it.

## Decision

- The **company signs up** (account + `create_organization()`, which creates the organization and the `admin` membership).
- The **company admin registers operators and points** manually, through the `create_member` Edge Function. It checks in the JWT that the caller is an `admin` of that organization, creates the account with the `service_role` on the server and writes the membership in `memberships` or the record in `points`.
- Only the **company admin** exists in the app. The Havn admin (jobs, support) uses the Supabase dashboard and scripts, outside the app.
- **Environments:** dev (local Supabase via the CLI + Docker) and prod (cloud project, where the demo organization lives). The repository's migrations apply the same way to both.

## Consequences

- A superadmin inside the app would be the most valuable target for an attacker; keeping it outside the app removes that target.
- Open sign-up requires email confirmation turned on and the Supabase Auth sign-up limit checked.
- `.env` is in `.gitignore`; the `service_role` only exists as an Edge Function secret.
- Staging only when there is a real customer.
- Future improvements: email invitations (`invitations`), point pairing codes (`point_pairing_codes`).
