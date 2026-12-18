# ADR-003: How a point submits an alert

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

The web node and the Pi send alerts to Supabase through the same path, and validation cannot depend on the client.

## Options considered

Sending an alert means three writes (alert, `signal_confirmed` event, first snapshot) that must succeed or fail together.

- **A) Insert straight into the tables:** three separate requests, so a failure can leave a half-written alert.
- **B) SQL function `submit_alert(...)`:** Supabase exposes it as an HTTPS route, with no server of our own. It validates and writes all three in one transaction.
- **C) Edge Function:** our own HTTP endpoint hosted by Supabase. A server in the middle that would still need a SQL function for the transaction.

## Decision

**B, the SQL function `submit_alert`**, called by the point over HTTPS.

- Receives the alert `id`, path and hash of snapshot 1, `detected_at` and, in a vehicle, the GPS position.
- Creates the alert (`new`), the `signal_confirmed` event and snapshot 1 in one transaction. Later snapshots go through `add_alert_snapshot()`.
- Rejects a `disabled` point, a `detected_at` in the future and more than N alerts per minute per point.

## Consequences

- One entry point for the web node and the Pi; the point's account has no direct INSERT on `alerts`.
- The project's only Edge Function is `create_member` (ADR-015).
- `security definer` functions pin the `search_path` and identify the point by `auth.uid()`, never by an id sent by the client.
- Diagram: [alert, part 1 · trigger](../diagrams/alerta/alerta.html).
