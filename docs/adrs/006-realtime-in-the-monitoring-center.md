# ADR-006: Realtime updates in the monitoring center

- **Status:** Accepted · complemented by [ADR-029](029-who-receives-an-alert.md) (who receives an alert)
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

When a point sends an alert, the operator must see it on screen within seconds, without reloading the page. If the operator's connection drops, no alert can be lost.

- **WebSocket (`wss://`):** a connection that stays open, so Supabase can push data to the browser as soon as it happens.
- **RLS (Row Level Security):** database rules on which rows each user can see, e.g. an operator only sees their organization's alerts.

## Options considered

- **A) `postgres_changes`: Supabase watches the database** and pushes new rows over WebSocket, filtered by RLS. Little code, but heavier with many operators.
- **B) Broadcast: the database tells Supabase**, the inverse of A. A trigger publishes to a channel the monitoring center listens to. Scales better, but more to build.
- **C) Polling:** ask for new alerts every 5 to 10 s. Simplest, but up to 10 s late and many requests.

## Decision

**A, `postgres_changes` over WebSocket, with a fetch on reconnect.**

- It listens to new `alerts` and `alert_snapshots` and to alert status changes (e.g. another operator took the alert).
- **Fetch on reconnect:** the WebSocket does not replay missed messages, so on reconnect it fetches every `new` and `acknowledged` alert.

## Consequences

- The alert shows up live in the demo, and RLS keeps each organization's alerts apart (ADR-014).
- B is the path if operators grow; its Realtime Authorization already exists for point presence (ADR-007).
- With the monitoring center closed, nobody is notified. Push notifications are a future improvement.
- The point gets requests for a new image (ADR-016) over the same WebSocket.
- Diagrams: [alert, parts 1, 2 and 3](../diagrams/alerta/alerta.html).
