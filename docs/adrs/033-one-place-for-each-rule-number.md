# ADR-033: One place for each rule number

- **Status:** Accepted
- **Date:** 2026-12-31
- **Decided by:** Dani
- **Complements:** ADR-021 (where the website's rules live) and ADR-028 (numbers inside texts)

## Context

Some numbers define how Havn works, such as the 1.5 s of closed fist or the 24 h of a credential. The website repeated them in texts and in different files, so changing one meant finding every copy (shotgun surgery).

## Options considered

Where the numbers live:

- **A) One file for all of them:** opening it shows every rule of Havn.
- **B) Each number in the file of its subject:** closer to ADR-026, but you need to know which file to open.

When the database also defines the number:

- **C) The website reads it from the database:** one source, but the number only arrives after the page loads.
- **D) A constant in the website too:** always ready, but it is a second copy.

## Decision

**A**, in `apps/web/src/domain/rules.ts`, for every number that would otherwise be repeated.

- **Texts never have the number typed in.** They receive it from the code.
- **The gesture's numbers stay in `gesture-rules.json`,** because the Python detector reads them too. `rules.ts` takes them from there.
- **When the database defines the number, C:** the website reads it, as it does with the demo limits, and it does not go into `rules.ts`.
- **D only when a text cannot wait for the database,** such as how long a credential lasts.

## Consequences

- One test fails if a constant differs from the database or from the Supabase configuration, and another if a text has a rule number typed in.
- Changing a number that the database also defines still needs a migration.
- Each organization's alert limits come from the database. `rules.ts` keeps only the range each one accepts, because the form checks it before saving.
