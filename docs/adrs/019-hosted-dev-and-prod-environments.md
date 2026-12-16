# ADR-019: Hosted dev and prod environments

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani
- **Partly supersedes:** ADR-015 (environments) and ADR-017 (deploy flow)

## Context

ADR-015 only planned for local development and production, and ADR-017 published straight to production on every push. The browser camera requires HTTPS outside `localhost`: to test the web node on a phone, on someone else's laptop or on the Pi, a hosted website is needed. Testing straight in production puts the judges' demo at risk.

## Options considered

- **A) Local dev only** and deploy straight to production.
- **B) Hosted dev:** a dev website and a dev Supabase project; production only receives what has gone through dev.

## Decision

**B, hosted dev.**

| Environment | Website | Supabase |
|---|---|---|
| **local** | `pnpm dev` on the machine | Local Supabase (CLI + Docker) |
| **dev** | HostGator, `/dev` subfolder of the temporary domain; `dev.` subdomain once there is a custom domain | 2nd Supabase Free project (dev) |
| **prod** | HostGator, domain root | Supabase Free production project (where the judges' demo lives) |

- Push to `main`: the Action runs the tests and publishes to **dev**.
- **Promotion to prod:** manual (`workflow_dispatch`) in the GitHub Environment `production`, with required approval. It publishes the same commit that is already in dev.
- Database migrations follow the same path: dev first, prod on promotion.

## Consequences

- The build receives, through environment variables, each environment's Supabase URL and `anon` key, and the base path (`/dev/` or `/`). Switching the subfolder to a subdomain later only means changing these variables.
- Each environment has its own Secrets on GitHub (Environments `dev` and `production`). No prod data goes to dev.
- The dev website must not be indexed (`noindex`) and only has test data.
- Both Supabase Free projects pause after 7 days without use: the keep-alive (ADR-011) has to cover both.
- Cost: two projects to keep in sync. The migrations versioned in the repository prevent drift between them.
