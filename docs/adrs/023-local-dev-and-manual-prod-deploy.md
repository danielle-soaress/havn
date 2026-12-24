# ADR-023: Local dev and a manual deploy to prod

- **Status:** Accepted
- **Date:** 2026-12-23
- **Decided by:** Dani
- **Partly supersedes:** ADR-019 (hosted dev and promotion to prod)

## Context

ADR-019 has a hosted dev website and a dev Supabase project. The website part is running, but the Supabase projects do not exist yet, and a second one means more keys, another keep-alive and two databases to keep in sync. There is little time left before the delivery.

## Options considered

- **A) Keep the hosted dev** of ADR-019: a dev website and a dev Supabase project.
- **B) Local dev, with only prod hosted.**

## Decision

**B, local dev, for now.**

| Environment | Website | Supabase |
|---|---|---|
| **local** | `pnpm dev` | Local Supabase (CLI + Docker) |
| **prod** | HostGator root | Production project (Free), with the judges' demo |

- A push to `main` no longer publishes anything.
- **Deploy prod** is started by hand from `main`. It runs the tests, waits for a maintainer's approval in the GitHub Environment `production`, and publishes.
- The dev workflow, its GitHub Environment and its secrets stay in place, paused.

## Consequences

- One Supabase project to create, configure and keep awake (ADR-011).
- Nothing hosted is tested before prod, so a problem that only shows up on the host reaches the judges' demo. Avoid deploying close to a presentation.
- The browser camera needs HTTPS outside `localhost`, and test mode is left out of the prod build. Test mode therefore runs on the computer; on an Android phone, through Chrome's USB port forwarding to `localhost`.
- The database only changes through versioned migrations, tried on the local Supabase first, never by hand in the prod panel. How they reach prod is still open.
- **Going back to a hosted dev:** restore the push trigger in `deploy-dev.yml` and the check in `deploy-prod.yml` that dev has the commit, create the dev Supabase project, apply the migrations and fill in its variables in the Environment `dev`.
