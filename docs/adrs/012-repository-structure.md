# ADR-012: Repository structure

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

Havn has a website (React + TypeScript), a Supabase backend and a Python node on the Raspberry Pi. The signal detector has to exist in TypeScript and in Python, with the same behavior, and may become a library later (ADR-013). The competition requires a single repository.

## Options considered

- **A) Monorepo** with everything together.
- **B) Two repositories** (web and Pi). Discarded: the alert contract and the gesture rules would be duplicated.
- **Cross-platform detector:** a single core compiled to WebAssembly (discarded: too complex for the deadline) or a specification + two implementations + shared tests.

## Decision

**A, a monorepo with `apps/` and `packages/`**, the usual monorepo convention (Turborepo, Nx, pnpm). Rule: **an app depends on packages, never on another app.**

```
havn/
├── README.md
├── apps/
│   ├── web/                ← React + TypeScript, Vite multi-page (index, central, node)
│   ├── supabase/           ← migrations/ (tables, RLS, functions), functions/ (create_member), tests/, seed.sql
│   └── pi/                 ← Python node: havn_node/ (camera, queue, upload, connection, GPS), tests/, havn-node.service
├── packages/
│   ├── sfh-detector/
│   │   ├── spec/           ← gesture-rules.json, gesture-rules.schema.json, conformance/
│   │   ├── ts/             ← @havn/sfh-detector (detector + gesture-engine)
│   │   └── python/         ← havn-sfh-detector (same logic)
│   └── contracts/          ← alert-contract.schema.json + database.types.ts (generated)
├── docs/
│   ├── adrs/
│   └── diagrams/
└── .github/workflows/      ← weekly keep-alive (must live at the root)
```

- **`sfh-detector`** (Signal for Help): only detects and notifies, sends nothing. It lives outside `web/` so it can become a library. It is cross-platform by specification (`spec/`) + two implementations (`ts/`, `python/`) that pass the same cases in `spec/conformance/`.
- **`apps/supabase/`:** the folder holds the backend (SQL functions, RLS, Edge Functions, tests), so it sits next to `web`, not in `infra/`. It must be named `supabase`; commands use `--workdir apps`, in `package.json` scripts (`db:start`, `db:push`, `db:types`).
- **`packages/contracts/`:** the alert contract and the generated database types. `web`, `pi` and `supabase` agree on the format without one app depending on another.
- **`apps/pi/`:** a separate application that uses `sfh-detector/python`, just as `web` uses `ts/`.

## Consequences

- Tooling: pnpm workspace (`"@havn/sfh-detector": "workspace:*"`, settled in ADR-017) and `pip install -e` on the Pi, to use the local packages without publishing them.
- Writing order: first `sfh-detector/ts` + `spec/conformance`, then the port to `python/`, which must pass the same cases.
- Two implementations require discipline: every rule change goes into `spec/` and the test cases first.
- `infra/` only comes in if real infrastructure appears (for example, a script that sets up the Pi from scratch).
- Diagram: [packages](../diagrams/pacotes/pacotes.html).
