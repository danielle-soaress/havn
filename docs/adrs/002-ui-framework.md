# ADR-002: UI framework

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

Coding time until 2026-12-28 is short, and everything has to be explainable to the judges. The monitoring center has lists, state and realtime updates; the node is little more than a camera and a canvas.

## Options considered

- **A) Plain JavaScript (ES modules) + Vite:** fewer dependencies.
- **B) React + Vite:** helps with the monitoring center (lists, state, realtime).
- **C) Mixed:** node in plain JS, monitoring center in React. Not recommended: two ways of thinking in the same repository.

## Decision

**React + TypeScript** in `apps/web/`. Typing keeps the code more organized and catches contract errors before running.

## Consequences

- Database types generated with `supabase gen types typescript`, stored in `packages/contracts/`.
- The code will get a lot of help from AI, which the rules allow (AI for code only).
- More build dependencies than plain JS.
