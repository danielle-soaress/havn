# ADR-019: Hosted dev and prod environments

- **Status:** Accepted · partly superseded by [ADR-023](023-local-dev-and-manual-prod-deploy.md) (dev is local for now, and prod is deployed by hand from `main`)
- **Date:** 2026-12-16
- **Decided by:** Dani
- **Partly supersedes:** ADR-015 (environments) and ADR-017 (deploy flow)

## Context

The browser camera needs HTTPS outside `localhost`, so testing the web node on a phone or on the Pi needs a hosted website. Testing straight in production puts the judges' demo at risk.

## Options considered

- **A) Local dev only,** deploying straight to production.
- **B) Hosted dev:** a dev website and a dev Supabase project; production only gets what passed through dev.

## Decision

**B, hosted dev.**

| Environment | Website | Supabase |
|---|---|---|
| **local** | `pnpm dev` | Local Supabase (CLI + Docker) |
| **dev** | HostGator `/dev` (later a `dev.` subdomain) | Dev project (Free) |
| **prod** | HostGator root | Production project (Free), with the judges' demo |

- A push to `main` runs the tests and publishes to **dev**.
- **Promotion to prod** is manual, in the GitHub Environment `production`, with required approval, and publishes the same commit already in dev. Migrations follow the same path.

## Consequences

- The build gets each environment's Supabase URL and base path (`/dev/` or `/`) as variables, and the `anon` key as a secret, from the GitHub Environments `dev` and `production`. The key is still public in the website; the secret only keeps it out of the deploy logs and the settings page.
- No prod data goes to dev. The dev website is `noindex` and only has test data.
- Both Free projects pause after 7 days unused, so the keep-alive (ADR-011) covers both.
- Two projects to keep in sync; the versioned migrations prevent drift.
