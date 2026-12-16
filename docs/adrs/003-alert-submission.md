# ADR-003: How a point submits an alert

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani (settled based on the alert diagrams)

## Context

The web node and the Python node on the Raspberry Pi need to send alerts to Supabase through the same path. Alert validation cannot depend on the client.

## Options considered

- **A) Direct insert into the** `alerts` **table** through supabase-js, protected by RLS.
- **B) SQL function `submit_alert(...)`** (Postgres RPC, `security definer`), which validates the contract and writes everything in a single transaction.
- **C) Edge Function** (Deno) `POST /submit-alert`.

## Decision

**B, SQL function `submit_alert`**, called via RPC over HTTPS.

- Receives the alert `id`, the path and hash of snapshot 1, `detected_at` and, for a point in a `vehicle` location, the GPS position at that moment.
- In a single transaction: creates the alert with status `new`, the `gesture_detected` event and snapshot `seq 1` in `alert_snapshots`.
- Later snapshots go through the `add_alert_snapshot()` function, along the same path.
- Rejects: a `disabled` point, a `detected_at` in the future and more than N alerts per minute from the same point.

## Consequences

- A single entry point for the web node and for the Pi (`supabase-py` calls RPC just like supabase-js).
- Validation lives in the database; the point's account gets no direct INSERT on `alerts`.
- Alert submission does not use an Edge Function. The project's only Edge Function is `create_member` (ADR-015).
- `security definer` functions must pin the `search_path` and identify the point from the session (`auth.uid()`), never from an id sent by the client.
- Diagram: [alert, part 1 · trigger](../diagrams/alerta/alerta.html).
