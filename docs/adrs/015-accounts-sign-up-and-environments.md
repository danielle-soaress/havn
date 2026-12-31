# ADR-015: Accounts, sign-up and environments

- **Status:** Accepted · partly superseded by [ADR-018](018-roles-organization-approval-and-demo-accounts.md) (organization sign-up with approval and demo accounts) and by [ADR-019](019-hosted-dev-and-prod-environments.md) (hosted dev)
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

Organizations, operators and points need accounts. Creating someone else's account requires the Supabase `service_role` key, which bypasses RLS and must never be in the front end, on the Pi or in the repository. The `anon` key lives in the front end and can only do what RLS allows.

## Options considered

- **Who signs up:** everyone signs themselves up, or the organization signs up and registers the rest.
- **Where accounts are created:** in the front end (would expose the `service_role`) or in a server-side function.
- **Havn admin:** inside the app or outside it.

## Decision

- The **organization signs up**, and `create_organization()` creates the organization and its `admin` membership.
- The **organization admin registers operators and points** through the `create_member` Edge Function, which checks that the caller is an `admin` of that organization and creates the account with the `service_role` on the server.
- **First access:** the account starts with a temporary password, shown once to the admin, who sends it to the person. They create their own password the first time they sign in.
- The **Havn admin stays outside the app**, using the Supabase dashboard and scripts.
- **Environments:** local (Supabase CLI + Docker) and prod. The same migrations apply to both.

## Consequences

- An in-app superadmin would be the most valuable target for an attacker; keeping it outside removes it.
- Open sign-up requires email confirmation and the Auth sign-up limit checked.
- `.env` is in `.gitignore`; the `service_role` only exists as an Edge Function secret.
- The account does not confirm the email: the admin answers for it. An email that already has an account is refused, except when the same organization opened that account and removed the person.
- Until the first access, the admin also knows the password, so the list of operators shows who has not entered yet.
- Points did not need `create_member`: their credentials come from a database function (ADR-024).
- Later: email invitations and point pairing codes.
