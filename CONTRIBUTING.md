# Contributing to Havn

Thanks for helping! Here is how a change gets into Havn.

## Language

Everything that goes into the repository is written in English: code, comments, documentation, ADRs, commit messages and pull requests.

Use the words of the [glossary](docs/glossary.md): one word for each concept. A new concept goes into the glossary before it gets a name in code.

## Branches and pull requests

We use **trunk-based development** ([ADR-020](docs/adrs/020-branching-strategy.md)): short branches that go back into `main` quickly. Prod is deployed by hand from `main`, so `main` must always work.

1. [Fork](https://github.com/danielle-soaress/havn/fork) the repository; maintainers can work in it directly. Branch from `main` and name the branch like a commit type: `feat/detector-hold-timer`, `fix/monitoring-center-reconnect`.
2. Open a pull request into `main` and fill in the template. Write its title as a [commit message](#commit-messages).
3. The Tests workflow runs Vitest and pytest on it, and both must pass. A maintainer reviews it. Resolve every conversation; a new push asks for a new approval.
4. It is merged with **rebase**, and the branch is deleted. Every commit lands in `main` as it is, so each one must be a [commit message](#commit-messages) of its own: fold fixups into the commit they fix before the merge.

Try to merge within days, not weeks. Nobody can force-push to `main` or delete it.

**`apps/supabase/` and `.github/` are maintainer-only for now.** The database, RLS and Edge Functions guard every alert and image, and the workflows deploy with the SSH key, so the required "Maintainer-only paths" check blocks pull requests from contributors that touch them. If something there needs to change, open an issue.

## Environments and secrets

| Environment | Website | Supabase | Configuration |
|---|---|---|---|
| local | `pnpm dev` | Local (CLI + Docker) | your `.env` files |
| prod | HostGator root | Production project | GitHub Environment `production` |

- To run locally, copy [`apps/web/.env.example`](apps/web/.env.example) (and [`apps/pi/.env.example`](apps/pi/.env.example) for the Python node) to `.env` next to it. Git ignores `.env` files.
- Anything starting with `VITE_` ends up in the website and is public. Only the Supabase `anon` key goes there.
- The `service_role` key never goes into the repository, a `.env` file or a workflow (ADR-015).
- Deploying to prod is started by hand and needs a maintainer's approval ([ADR-023](docs/adrs/023-local-dev-and-manual-prod-deploy.md)).
- GitHub blocks pushes that contain known keys. If one leaks anyway, revoke it first, then clean the history.

## Commit messages

Havn follows [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/).

```
<type>(<optional scope>): <description>

[optional body]

[optional footer(s)]
```

### Types

| Type | Use it for |
|---|---|
| `feat` | A new feature |
| `fix` | A bug fix |
| `docs` | Documentation only (README, ADRs, diagrams) |
| `style` | Formatting that does not change behavior |
| `refactor` | A code change that neither fixes a bug nor adds a feature |
| `perf` | A performance improvement |
| `test` | Adding or fixing tests |
| `build` | Build system or dependencies (pnpm, Vite, pip) |
| `ci` | GitHub Actions workflows |
| `chore` | Maintenance that fits none of the above (e.g. `.gitignore`) |
| `revert` | Reverting a previous commit |

### Scopes

The scope is optional and names the part of the monorepo the commit touches:

| Scope | Path |
|---|---|
| `web` | `apps/web/` |
| `supabase` | `apps/supabase/` |
| `pi` | `apps/pi/` |
| `detector` | `packages/sfh-detector/` |
| `contracts` | `packages/contracts/` |
| `adrs` | `docs/adrs/` |
| `diagrams` | `docs/diagrams/` |
| `ci` | `.github/workflows/` |

Leave the scope out when a commit spans several parts.

### Description

- Use the imperative mood: "add", not "added" or "adds".
- Start with a lowercase letter and do not end with a period.
- Keep the whole first line within 72 characters.

### Body and footer

- Use the body to explain *what* changed and *why*, not *how*. Wrap it at 72 characters.
- Reference issues in the footer, e.g. `Refs: #12` or `Closes: #12`.
- Mark a breaking change with `!` after the type or scope, and describe it in a `BREAKING CHANGE:` footer.

### Examples

```
feat(detector): confirm the signal after the fist is held for 3 s
```

```
fix(web): reconnect the monitoring center after a dropped WebSocket
```

```
docs(adrs): add ADR-020 on the branching strategy
```

```
feat(supabase)!: reject alerts from disabled points

BREAKING CHANGE: submit_alert now returns an error instead of
silently ignoring alerts sent by a point with status "disabled".
```

### Keep commits small

One logical change per commit. If the description needs an "and", consider splitting the commit.

## Architecture decisions

Decisions that shape the architecture live in [`docs/adrs/`](docs/adrs/README.md), using the [template](docs/adrs/000-template.md). If a decision changes, write a new ADR and mark the old one as superseded.
