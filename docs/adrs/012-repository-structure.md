# ADR-012: Repository structure

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

Havn has a website (React + TypeScript), a Supabase backend and a Python node on the Raspberry Pi. The signal detector must exist in TypeScript and Python with the same behavior, and may become a library (ADR-013). The competition requires a single repository.

## Options considered

- **A) Monorepo** with everything together.
- **B) Two repositories** (web and Pi): the alert contract and the gesture rules would be duplicated.
- **Cross-platform detector:** one core compiled to WebAssembly (too complex for the deadline), or one specification + two implementations + shared tests.

## Decision

**A, a monorepo with `apps/` and `packages/`.** Rule: **an app depends on packages, never on another app.**

```
havn/
├── apps/
│   ├── web/                React + TypeScript, Vite multi-page (index, monitoring-center, node)
│   ├── supabase/           migrations/, functions/ (create_member), tests/, seed.sql
│   └── pi/                 Python node: havn_node/, tests/, havn-node.service
├── packages/
│   ├── sfh-detector/
│   │   ├── spec/           gesture rules, their schema and conformance/ cases
│   │   ├── ts/             @havn/sfh-detector
│   │   └── python/         havn-sfh-detector
│   └── contracts/          alert contract + generated database types
├── docs/                   adrs/, diagrams/
└── .github/workflows/
```

- **`sfh-detector`** only detects, it sends nothing. Specification + two implementations that pass the same `spec/conformance/` cases.
- **`apps/supabase/`** holds backend code, so it sits next to `web`. It must be named `supabase`; scripts use `--workdir apps` (`db:start`, `db:push`, `db:types`).
- **`contracts`** lets `web`, `pi` and `supabase` share the alert format without depending on each other.

## Consequences

- pnpm workspace (`workspace:*`, ADR-017) and `pip install -e` on the Pi use the local packages without publishing them.
- Order: `sfh-detector/ts` and `spec/conformance` first, then the Python port, which must pass the same cases.
- Every rule change goes into `spec/` and its test cases first.
- `infra/` only comes in if real infrastructure appears.
- Diagram: [packages](../diagrams/pacotes/pacotes.html).
