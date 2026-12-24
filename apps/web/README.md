# @havn/web

The Havn website: React + TypeScript on Vite, with one page per part ([ADR-001](../../docs/adrs/001-frontend-organization.md)).

| Page | Entry | Code |
|---|---|---|
| Landing | `index.html` | `src/pages/home/` |
| Monitoring center | `monitoring-center.html` | `src/pages/monitoring-center/` |
| Web node | `node.html` | `src/pages/node/` |

Screens live in `src/pages/`, the front end's logic in `src/domain/` and generic code in `src/shared/` ([ADR-021](../../docs/adrs/021-web-code-organization.md)). Tests live in `tests/`, at the same path as the file they test ([ADR-022](../../docs/adrs/022-web-test-location.md)).

Every color lives in `src/shared/theme/colors.css`. Screens use the names from there (`bg-success`, `text-brand`), never a hex value or a Tailwind palette color (`bg-emerald-400`).

Copy `.env.example` to `.env`, then from the repository root:

```bash
pnpm dev      # start the dev server
pnpm build    # type-check and build to dist/
pnpm test     # run the tests
```

Run `pnpm lint` from this folder to lint with oxlint.
