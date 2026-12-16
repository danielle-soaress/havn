# ADR-006: Realtime updates in the monitoring center

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani (settled based on the alert diagrams)

## Context

The monitoring center needs to see an alert arrive immediately, without reloading the page, and must not lose an alert if the connection drops.

## Options considered

- **A) Realtime `postgres_changes`** on the alert tables. It respects RLS, and the monitoring center is logged in.
- **B) Realtime Broadcast** fired by a trigger.
- **C) Polling** every 5 to 10 s.

## Decision

**A, `postgres_changes`, with a fetch on reconnect.**

- Over WSS, the monitoring center listens to INSERTs on `alerts` and `alert_snapshots` and to status changes on `alerts` (for example, another operator took the alert).
- When the WSS connection drops and comes back, the monitoring center fetches the `new` and `acknowledged` alerts over REST, so nothing from the disconnected period is lost.

## Consequences

- It is the most direct path and shows the alert "arriving" in the demo.
- RLS also applies to realtime: each operator only receives alerts for what they are allowed to see (ADR-014).
- With the monitoring center closed there is no notification; Web Push is a future improvement.
- The same mechanism delivers the request for a new image to the point (`snapshot_requested`, ADR-016).
- Diagrams: [alert, parts 1, 2 and 3](../diagrams/alerta/alerta.html).
