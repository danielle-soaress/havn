# ADR-007: Point online status

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

The monitoring center needs to know whether each point is working. Writing to the database every few seconds, with several points, uses up many writes on the Supabase Free plan.

## Options considered

- **A) UPDATE `points.last_seen_at` every 30 s.**
- **B) Realtime Presence** for "online now", writing `last_seen_at` only from time to time.

## Decision

**B, the hybrid.** Presence shows who is online right now, and `points.last_seen_at` is written on connect and every 5 min, to show "last seen" when the point is offline.

## Consequences

- On a clean disconnect, the monitoring center knows within seconds. On an abrupt one (power loss, signal loss), it takes tens of seconds, because Presence depends on the WebSocket heartbeat. Measure this in testing.
- The Supabase Python client supports Presence (`track`, `untrack`, `sync`, `join` and `leave` events), so the Pi uses the same mechanism.
- **Security:** Presence channels are private (Realtime Authorization). Without that, anyone with the `anon` key could join the channel and fake an online point.
- **Security:** `last_seen_at` is written by the `point_heartbeat()` function, which only updates that field for the calling point. The point's account has no UPDATE on the `points` table.
- No periodic cleanup: the field is overwritten (one row per point). A connection history table only comes in if offline time needs to be measured.
