# ADR-009: Offline point operation

- **Status:** Proposed
- **Date:** 2026-12-15
- **Decided by:** open

## Context

Buses lose signal often. An alert detected without internet must not be lost.

## Options considered

- **A) Local queue** (on the web node, IndexedDB with the snapshot as a Blob and the payload), resent when the network comes back, with the same `alert_id`.
- **B) No queue:** the alert is lost if the internet drops.
- **C) Service Worker with Background Sync:** Chromium only, and more complex.

## Decision

Open: this is a considered direction, but not yet refined.

**Direction: A.** It is simple and covers the case. The Service Worker is used only to cache the model and the WASM (PWA), not for the queue. On the Pi, the equivalent queue is a local file.

## Consequences

- The retry limits were already decided in ADR-016: up to 24 h by default (`organization_settings.retry_window_hours`), increasing backoff capped at 60 s, a queue with a maximum size.
- **Security:** the queue stores images of people on the device. On the Pi, encrypt the queue on the SD card.
- Depends on the UUID generated on the point (ADR-004) to avoid duplicate alerts.
