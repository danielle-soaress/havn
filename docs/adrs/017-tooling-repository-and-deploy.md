# ADR-017: Tooling, repository and deploy

- **Status:** Accepted · partly superseded by [ADR-019](019-hosted-dev-and-prod-environments.md) (deploy flow: dev first, prod by promotion)
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

The monorepo (ADR-012) has TypeScript and Python code, and must be in a public GitHub repository with a README by 2027-01-09. HostGator Plan P only serves static files, and manual FTP is slow and error-prone.

## Options considered

- **Node packages:** npm or pnpm (understands `workspace:*`).
- **Tests:** Vitest or Jest; pytest or unittest.
- **Website deploy:** manual FTP or a GitHub Action.

## Decision

- **Repository:** public on GitHub.
- **Packages:** pnpm workspaces (`apps/*`, `packages/*`).
- **Tests:** Vitest (native to Vite) and pytest.
- **Deploy:** a GitHub Action that runs the tests, builds `apps/web` and uploads `dist/` over rsync + SSH. If a test fails, nothing is published.

## Consequences

- **Deploy key:** an ed25519 key made only for the Action, stored in a GitHub Secret, with the server fingerprint pinned (`known_hosts`). If it leaks, revoke it in the HostGator panel.
- **Secrets:** HostGator credentials only in GitHub Secrets. `.env` is ignored by git; `.env.example` documents the variables.
- The `anon` key goes into the build; the `service_role` never goes into the repository, the build or the Action.
- Secret scanning with push protection is on.
- The Supabase keep-alive (ADR-011) lives in the same `.github/workflows/`.
- Still open: how migrations reach the production project.
