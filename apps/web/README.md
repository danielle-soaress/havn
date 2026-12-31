# @havn/web

The Havn website: React + TypeScript on Vite, with one page per part ([ADR-001](../../docs/adrs/001-frontend-organization.md)).

| Page | Entry | Code |
|---|---|---|
| Landing | `index.html` | `src/pages/landing/home/` |
| Pitch (temporary) | `pitch.html` | `src/pages/landing/pitch/` |
| About (hidden for now, no link leads to it) | `about.html` | `src/pages/landing/about/` |
| Contribute | `contribute.html` | `src/pages/landing/contribute/` |
| Use Havn | `use.html` | `src/pages/landing/use/` |
| Sign in | `sign-in.html` | `src/pages/access/sign-in/` |
| Organization sign-up | `organization-sign-up.html` | `src/pages/access/organization-sign-up/` |
| Demo sign-up | `demo-sign-up.html` | `src/pages/access/demo-sign-up/` |
| Monitoring center | `monitoring-center.html` | `src/pages/monitoring-center/` |
| Web node | `node.html` | `src/pages/node/` |

Screens live in `src/pages/`, grouped by section ([ADR-027](../../docs/adrs/027-pages-grouped-by-section.md)), the front end's logic in `src/domain/` and generic code in `src/shared/` ([ADR-021](../../docs/adrs/021-web-code-organization.md), [ADR-026](../../docs/adrs/026-files-in-a-domain-subject.md)). Tests live in `tests/`, at the same path as the file they test ([ADR-022](../../docs/adrs/022-web-test-location.md)).

Every text on screen lives in `src/shared/i18n/pt-BR.json`, never in a component ([ADR-028](../../docs/adrs/028-interface-texts-with-i18next.md)). Screens read it with `t('landing.home.hero.action')`, and the build fails on a key that does not exist. The title and description of each page stay in its `.html` file.

Every color, corner radius, icon size, shadow and font lives in `src/shared/theme/tokens.css`. Screens use the names from there (`bg-success`, `rounded-card`, `size-icon`), never a raw value or a Tailwind palette color (`bg-emerald-400`).

| Radius | For |
|---|---|
| `rounded-control` | fields, options and other controls |
| `rounded-tile` | a block inside a card, a notice |
| `rounded-card` | cards and dialogs |
| `rounded-full` | buttons, filters and icon circles |

Screens are built from the elements in `src/shared/components/`, and the linter rejects a loose `<button>`, `<input>` or `<select>` in `src/pages/`:

| Element | Component |
|---|---|
| Button, icon-only button, text link | `Button`, `IconButton`, `TextLink` |
| Form field, choice between options | `Field`, `OptionCard` |
| Card, card with a title, notice | `Card`, `Panel`, `Notice` |
| Circle with an icon | `IconCircle` |
| Dialog, dialog that demands an answer | `Dialog`, `NoticeDialog` |
| Search, select, toggle and options filters | `filters/` |

Copy `.env.example` to `.env` and replace the example key with the publishable key printed by `pnpm db:start`. Then, from the repository root:

```bash
pnpm dev      # start the dev server
pnpm build    # type-check and build to dist/
pnpm test     # run the tests
```

Run `pnpm lint` from this folder to lint with oxlint.
