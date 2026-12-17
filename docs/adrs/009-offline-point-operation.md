# ADR-009: Offline point operation

- **Status:** Proposed
- **Date:** 2026-12-15
- **Decided by:** open

## Context

Buses lose signal often. An alert detected without internet must not be lost.

## Options considered

- **A) Local queue:** the alert waits on the device (IndexedDB on the web node, a file on the Pi) and is resent with the same id when the network returns.
- **B) No queue:** the alert is lost if the internet drops.
- **C) Service Worker with Background Sync:** Chromium only, and more complex.

## Decision

Open: this is a considered direction, but not yet refined.

**Direction: A.** Simple and covers the case. The Service Worker only caches the model and the WASM, not the queue.

## Consequences

- Retry limits come from ADR-016: up to 24 h, backoff capped at 60 s, a queue with a maximum size.
- **Security:** the queue holds images of people. On the Pi, encrypt it on the SD card.
- The id generated on the point (ADR-004) prevents duplicate alerts.
