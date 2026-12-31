# ADR-021: Web code organization

- **Status:** Accepted · partly superseded by [ADR-022](022-web-test-location.md) (tests in `apps/web/tests/`) and [ADR-027](027-pages-grouped-by-section.md) (pages grouped by section) · complemented by [ADR-026](026-files-in-a-domain-subject.md) (files in a subject) and [ADR-033](033-one-place-for-each-rule-number.md) (rule numbers)
- **Date:** 2026-12-18
- **Decided by:** Dani

## Context

ADR-001 split the website into three pages (landing, monitoring center and web node), each a Vite entry point with its own code. It left open how code is organized inside `apps/web/src/`.

The front end holds real logic, not only screens: the web node runs the detector, orders uploads (ADR-004), hashes snapshots (ADR-010) and will queue alerts offline (ADR-009). shadcn/ui is already set up, with its components in `src/components/ui/` and `cn` in `src/lib/utils.ts`.

## Options considered

- **A) `features/<page>/` split by layer:** `features/monitoring-center/` with `pages/`, `components/`, `hooks/` and `service/`. One change to alerts touches four folders, and `pages/` inside a page clashes with ADR-001's meaning of "page".
- **B) Each page is a feature, split by subject inside it:** `monitoring-center/alerts/`, `node/detection/`. Logic and screens share folders, and logic used by two pages has to move.
- **C) `pages/` + `features/` + generic folders, as in bulletproof-react:** each feature holds its own `api/` and `components/`. Close to D, but screens live in features instead of next to the page that shows them.
- **D) `pages/` for screens, `domain/` for logic, `shared/` for generic code:** each page keeps its own components; `domain/` holds business rules and data access, split by subject, with no React.

## Decision

**D.** It keeps ADR-001's pages as the top level, keeps each screen next to its page, and puts the front end's logic in one place that can be tested without rendering anything.

```
src/
├── pages/
│   ├── home/                     the landing page
│   │   ├── main.tsx              mounts the page
│   │   ├── Home.tsx
│   │   └── components/
│   ├── monitoring-center/
│   │   ├── main.tsx
│   │   ├── MonitoringCenter.tsx
│   │   ├── components/
│   │   └── hooks/
│   └── node/
│       ├── main.tsx
│       ├── Node.tsx
│       ├── node.css
│       └── components/
├── domain/
│   ├── alerts/                   alerts-repository.ts, alerts-service.ts
│   ├── detection/
│   └── points/
└── shared/
    ├── components/ui/            shadcn
    ├── lib/                      utils.ts (cn)
    ├── theme/                    index.css, the preset's tokens
    └── brand/
```

`env.d.ts` stays at the root of `src/`.

- **`pages/<page>/`** is one HTML entry point. `main.tsx` only mounts the page; the page's component, its components and its hooks sit next to it.
- **`domain/<subject>/`** is the front end's logic. A `*-repository.ts` talks to Supabase; a `*-service.ts` holds business rules. Subjects use the glossary's terms (`alerts`, `points`, `detection`).
- **`shared/`** is code any page could use and that knows nothing about Havn's subjects.

Rules:

- `pages/` imports from `domain/` and `shared/`. A page never imports from another page.
- `domain/` imports only from `shared/lib/` and never imports React.
- `shared/` imports nothing from `pages/` or `domain/`.
- Only `*-repository.ts` files talk to Supabase.
- No `index.ts` barrels: imports name the file they come from.
- Tests sit next to the file they test.

## Consequences

- The current code moves: the landing page to `pages/home/`, `node/` and `monitoring-center/` into `pages/`, `node/detection.ts` to `domain/detection/`, and shadcn's `components/ui/` and `lib/` into `shared/`, with the aliases in `components.json` updated. The glossary's `src/monitoring-center/` becomes `src/pages/monitoring-center/`.
- `domain/` without React is what lets `domain/detection/` later become the detector library's high-level layer (ADR-013).
- A subject that grows large may get subfolders inside it, never a split by layer across `domain/`.
- The import rules are checked in review, and by the linter where it can express them.
