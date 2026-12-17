# ADR-007: Point online status

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

The monitoring center needs to know whether each point is working now and, if not, since when, without using up the Supabase Free plan's writes.

- **Presence:** a Realtime feature where each client on a WebSocket channel (ADR-006) announces "I am here", and the others see it join and leave.

## Options considered

- **A) Heartbeat in the database:** the point writes `last_seen_at` every 30 s. Simple, but about 29,000 writes a day with 10 points.
- **B) Presence over WebSocket:** no database writes, and a disconnect shows in seconds. But it cannot say since when a point is offline.

## Decision

**B, Presence**, plus a write of `last_seen_at` on connect and every 5 min, to show "last seen at 14:05" for an offline point.

## Consequences

- An abrupt disconnect (power or signal loss) takes tens of seconds to show. Measure it in testing.
- The Pi uses the same mechanism (the Python client supports Presence).
- **Security:** presence channels are private (Realtime Authorization), so nobody with the `anon` key can fake an online point.
- **Security:** `last_seen_at` is written only through `point_heartbeat()`; the point has no UPDATE on `points`.
- No connection history: `last_seen_at` is overwritten.
