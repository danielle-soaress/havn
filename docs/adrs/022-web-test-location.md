# ADR-022: Web test location

- **Status:** Accepted
- **Date:** 2026-12-19
- **Decided by:** Dani

## Context

ADR-021 put each test next to the file it tests. The first test in `apps/web` (`drawOverlay`) showed what that looks like: `src/` mixes production code and tests. The detector already keeps its tests apart, in `packages/sfh-detector/ts/test/`.

## Options considered

- **A) Next to the file, as in ADR-021:** `src/pages/node/lib/drawOverlay.test.ts`. Short imports and a test moves with its file, but `src/` holds tests.
- **B) `apps/web/tests/` mirroring `src/`:** one folder beside `src/`, with the same tree inside. `src/` holds only production code, as the detector's `ts/test/` does. The mirror must follow when `src/` moves.
- **C) A `tests/` folder in each page and subject:** `src/pages/node/tests/`, `src/domain/detection/tests/`. A smaller mirror, but many `tests/` folders across `src/`.

## Decision

**B.** `src/` stays production code only, and the website follows the same split as the detector.

```
apps/web/
├── src/
│   └── pages/node/lib/drawOverlay.ts
└── tests/
    └── pages/node/lib/drawOverlay.test.ts
```

- A test sits at the same path as the file it tests, under `tests/` instead of `src/`, and is named `<file>.test.ts(x)`.
- Tests import the code through the `@/` alias (`@/pages/node/lib/drawOverlay`), never through `../src/`.

## Consequences

- Replaces ADR-021's rule "Tests sit next to the file they test"; the rest of ADR-021 stands.
- `tsconfig.app.json` includes `tests/`, so `tsc -b` and the build check the tests too.
- Moving or renaming a file in `src/` means moving its test in `tests/`. Review checks it; a test whose file no longer exists fails on its import.
