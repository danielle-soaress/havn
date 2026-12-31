# ADR-034: Database schema files by domain

- **Status:** Accepted
- **Date:** 2026-12-31
- **Decided by:** Dani
- **Complements:** ADR-012 (what `apps/supabase/` holds)

## Context

The database is written only as migrations: SQL files that run once, in order. They are its history, not a picture of how it is today.

It has about 70 functions, and nothing shows which domain each one belongs to, which ones the website calls, which ones only help the others, or which migration holds the current version. In an API, the routes and the folders answer that.

## Options considered

- **A) Only migrations:** nothing new to learn, but finding a function means searching every file.
- **B) Schema files too:** a `schemas/` folder describes the database as it is today, and the Supabase CLI compares it with the migrations and writes the next one.

## Decision

**B**, following Supabase's `schemas/` folder and organized by domain:

```
apps/supabase/
├── schemas/                      the database as it is today
│   ├── alerts/
│   │   ├── tables/               tables and who can read them
│   │   ├── public/               the routes: functions called through the API
│   │   │   └── take_alert.sql
│   │   └── private/              helpers the API does not expose
│   │       └── can_open_alert.sql
│   ├── points/
│   └── …
├── migrations/                   the history, written from schemas/
└── functions/                    Edge Functions: TypeScript, outside the database
```

- **By domain:** a domain that also exists on the website has the same name as in `apps/web/src/domain/`.
- **`public/` and `private/` are like the controllers and the services of an API.** The API only exposes the first; the second does the work behind them.
- **One file per function,** so the list of files is the list of functions.
- **To change the database,** edit the file in `schemas/`, let the CLI write the migration, review it and commit both.

## Consequences

- The migrations that exist stay as they are, because they already ran in production. The first `schemas/` is exported from the database and must not produce a new migration.
- Every function file says who can call it. In a trial, a new function without this was opened to people who had not signed in, so a test must check that nobody calls a function without signing in.
- The website does not change: the functions keep their names.
- Rows of data do not go in `schemas/`. They stay in migrations or in `seed.sql`.
- **Not applied yet:** until the files are reorganized, the functions are only in `migrations/`.

## Still open

- **Names that tell reading from writing,** as GET and POST do in an API. For example, `list_` and `has_` to read, `add_`, `save_` and `remove_` to write. Renaming a function also changes the website.
