# ADR-002: UI framework

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

Coding time until 2026-12-28 is short, and everything has to be explainable to the judges. The monitoring center has lists, state and realtime updates; the node is little more than a camera and a canvas.

## Options considered

- **A) Plain JavaScript + Vite:** fewer dependencies, but the monitoring center's lists and state are handled by hand.
- **B) React + Vite:** components and state fit the monitoring center.

## Decision

**React + TypeScript** in `apps/web/`. Typing keeps the code more organized and catches contract errors before running.

## Consequences

- Database types generated with `supabase gen types typescript`, stored in `packages/contracts/`.
- The code will get a lot of help from AI, which the rules allow (AI for code only).
- More build dependencies than plain JS.
