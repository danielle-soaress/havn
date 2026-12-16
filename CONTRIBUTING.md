# Contributing to Havn

Thanks for helping out. This guide covers how commits are written in this repository.

## Language

Everything that goes into the repository is written in English: code, comments, documentation, ADRs, commit messages and pull requests.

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
