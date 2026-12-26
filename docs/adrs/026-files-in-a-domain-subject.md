# ADR-026: Files in a domain subject

- **Status:** Accepted
- **Date:** 2026-12-26
- **Decided by:** Dani

## Context

ADR-021 split the front end's logic into `domain/<subject>/`, with a `*-repository.ts` for data access and a `*-service.ts` for business rules. In practice no service was created: types and rules ended up together in `accounts.ts`, `alerts.ts` and `points.ts`, and the code that stands in for the database sat inside `accounts-repository.ts`. The names did not say what each file holds.

Supabase is not connected to the website yet, so the temporary data needs a place that is easy to find and delete.

## Options considered

How screens reach the data:

- **A) Through the service only when there is a rule:** screens call the repository directly otherwise. Less code, but each call needs a decision, and adding a rule later means changing the screens.
- **B) Always through the service:** some functions only pass the call on, but there is one path to follow, and a new rule changes only the service.

## Decision

**B**, with one file per role in each subject:

```
domain/accounts/
├── accounts.ts              the shape of the data
├── accounts-service.ts      rules, and the functions screens call
├── accounts-repository.ts   data access
└── accounts-mock.ts         temporary stand-in for the database
```

```
screen → service → repository → mock (later, Supabase)
```

- `<subject>.ts` has the folder's name because it defines the subject. It holds types only.
- Screens and hooks call the service, never the repository or the mock. They may import types from `<subject>.ts`.
- Only the repository imports the mock.
- A file is created only when it has something to hold.

## Consequences

- Connecting Supabase changes the repository and deletes the mock. Screens stay the same.
- The service is a plain module, not an interface with two implementations: the mock and Supabase are never used at the same time.
- `accounts` follows this now. `alerts` and `points` still keep their rules in `alerts.ts` and `points.ts`, and the monitoring center's sample data is still in `pages/monitoring-center/`; they move in a separate pull request.
- `detection` has no data access, so its files keep names that say what they do, such as `camera.ts` and `recording.ts`.
