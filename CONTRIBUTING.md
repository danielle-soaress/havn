# Contributing to Havn

Thanks for helping out. This guide covers how changes reach `main`, how commits are written and how secrets are kept out of the repository.

## Language

Everything that goes into the repository is written in English: code, comments, documentation, ADRs, commit messages and pull requests.

## Branches and pull requests

`main` is protected. Every push to it is deployed to the dev environment (ADR-019), so changes reach it through a pull request.

- Branch from `main` and name the branch `<type>/<short-description>`, with the same types as commits: `feat/detector-hold-timer`, `fix/central-reconnect`, `docs/adr-020`.
- Open a pull request into `main` and fill in the template.
- The pull request title becomes the commit on `main`, so it follows [Conventional Commits](#commit-messages).
- A pull request needs **one approval from a code owner** (see [`.github/CODEOWNERS`](.github/CODEOWNERS)). A new push dismisses earlier approvals, and every review conversation must be resolved before merging.
- Pull requests are merged with **squash** only, which keeps the history of `main` linear. The branch is deleted after the merge.
- Nobody can force-push to `main` or delete it. Repository admins may push to `main` directly; contributors cannot.

## Environments and secrets

| Environment | Website | Supabase | Where the configuration lives |
|---|---|---|---|
| local | `pnpm dev` | Local Supabase (CLI + Docker) | `.env` files on your machine |
| dev | HostGator `/dev` | Dev project | GitHub Environment `dev` |
| prod | HostGator root | Production project | GitHub Environment `production` |

- Each app that needs configuration has a `.env.example`: [`apps/web/.env.example`](apps/web/.env.example) and [`apps/pi/.env.example`](apps/pi/.env.example). Copy it to `.env` next to it and fill it in. `.env` files are ignored by git; only the templates are committed.
- `VITE_*` variables are bundled into the website and are public. Only the Supabase `anon` (publishable) key goes there.
- The Supabase `service_role` (secret) key never goes into the repository, a `.env` file, the website build or a deploy workflow. It only exists as an Edge Function secret (ADR-015).
- Deploying to `production` requires a maintainer's approval and only runs from `main`.
- Secret scanning with push protection is on: a push that contains a known key is blocked. If a key leaks anyway, revoke it first, then remove it from the history.
- Dependabot opens pull requests for dependencies with known vulnerabilities. They follow the same review rules.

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
docs(adrs): add ADR-020 on snapshot retention
```

```
feat(supabase)!: reject alerts from disabled points

BREAKING CHANGE: submit_alert now returns an error instead of
silently ignoring alerts sent by a point with status "disabled".
```

### Keep commits small

One logical change per commit. If the description needs an "and", consider splitting the commit.

## Architecture decisions

Decisions that shape the architecture are recorded as ADRs in [`docs/adrs/`](docs/adrs/README.md), following [`000-template.md`](docs/adrs/000-template.md). An accepted ADR is never rewritten: if a decision changes, add a new ADR and mark the old one as superseded.
