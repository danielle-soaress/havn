# ADR-017: Tooling, repository and deploy

- **Status:** Accepted · partly superseded by [ADR-019](019-hosted-dev-and-prod-environments.md) (deploy flow: dev first, prod by promotion)
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

The monorepo (ADR-012) has TypeScript and Python code. The rules require the code in a public GitHub repository, with a README, by 2027-01-09. The website is hosted on HostGator Plan P, which only serves static files. Publishing by manual FTP is slow and error-prone.

## Options considered

- **Node packages:** npm (ships with Node) or pnpm (the monorepo standard, understands `workspace:*`).
- **Tests:** Vitest or Jest (TypeScript); pytest or unittest (Python).
- **Website deploy:** manual FTP or a GitHub Action.

## Decision

- **Repository:** GitHub, public.
- **Node packages:** pnpm, with workspaces (`pnpm-workspace.yaml` with `apps/*` and `packages/*`).
- **Tests:** Vitest for TypeScript (native to Vite, which the website already uses) and pytest for Python.
- **Website deploy:** GitHub Action. Manual FTP is discarded.

## Consequences

- **Deploy flow:** on every push to `main`, the Action installs dependencies, runs the tests (Vitest and pytest), builds `apps/web` and uploads `dist/` to HostGator. If a test fails, nothing is published.
- **Upload protocol:** rsync over SSH (Plan P allows SSH access), on the port shown in the HostGator panel. FTP is discarded.
- **Deploy key:** an SSH key pair (ed25519) created only for the Action, never a personal key. The private key lives in a GitHub Secret, and the public key is authorized in the HostGator panel. The server fingerprint is pinned (`known_hosts` in a Secret), so the Action does not accept a fake server. If the key leaks, revoke it in the panel and generate another.
- **Public repository security:**
  - HostGator credentials only in GitHub Secrets; the deploy uploads only `dist/` to the website folder.
  - `.env` in `.gitignore` from the first commit; a `.env.example` without values documents the variables.
  - The Supabase `anon` key goes into the build as an environment variable; the `service_role` never goes into the repository, the website build or the deploy Action.
  - Turn on GitHub *secret scanning* with *push protection*, which blocks a commit with an exposed key.
- The same `.github/workflows/` folder holds the Supabase keep-alive Action (ADR-011, still open).
- Still open: how database migrations reach the production project (manual CLI or an Action).
