# @havn/web

The Havn website: React + TypeScript on Vite, with one page per part ([ADR-001](../../docs/adrs/001-frontend-organization.md)).

| Page | Entry | Code |
|---|---|---|
| Landing | `index.html` | `src/main.tsx`, `src/App.tsx` |
| Monitoring center | `monitoring-center.html` | `src/monitoring-center/` |
| Web node | `node.html` | `src/node/` |

Copy `.env.example` to `.env`, then from the repository root:

```bash
pnpm dev      # start the dev server
pnpm build    # type-check and build to dist/
pnpm test     # run the tests
```

Run `pnpm lint` from this folder to lint with oxlint.
