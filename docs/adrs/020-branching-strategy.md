# ADR-020: Branching strategy

- **Status:** Accepted
- **Date:** 2026-12-17
- **Decided by:** Dani

## Context

Every push to `main` is deployed to dev, and prod receives the same commit by promotion (ADR-019). The project has one maintainer for now.

## Options considered

- **A) Trunk-based:** short-lived branches merged into `main` through pull requests; `main` is always deployable.
- **B) GitFlow:** long-lived `main` and `develop`, plus `release/` and `hotfix/` branches. Built for planned, versioned releases, at the cost of more branches and merges.

## Decision

**A, trunk-based, for now.** Havn moves to **B, GitFlow**, as the project grows.

## Consequences

- Fits the dev → prod promotion of ADR-019: what reaches prod is exactly what was tested in dev.
- Branches live for days, not weeks, and are deleted after the merge.
- Moving to GitFlow means revisiting the deploy flow (e.g. `develop` → dev, `main` → prod) and the branch rules on GitHub, in a new ADR.
