# ADR-016: Alert flow in the monitoring center

- **Status:** Accepted · complemented by [ADR-008](008-gesture-rules.md) (repeated signal while an alert is open)
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

When a point detects the signal, the operator needs to notice the alert immediately, see the images and act. Network failures on the point or in the monitoring center must not cause the alert to be lost or duplicated.

## Options considered

- **Images:** live video over WebRTC (discarded: paid TURN server, Pi 3B lacks headroom, deadline) or snapshots.
- **Calling the police:** a call through a paid API (e.g. Twilio) or a call made by the operator with the details on screen.

## Decision

**Flow:** the alert arrives with a sound and a visual cue; the operator sees the point's images and can call the police, dismiss or end the alert.

- **Sound and notification:** the browser blocks autoplay sound until a click. On entry, the monitoring center asks the operator to enable sound and the Notification API, and explains why. A flashing tab title as reinforcement.
- **Images:** about 5 snapshots per alert, no live video, in the `alert_snapshots (alert_id, seq, path, evidence_hash, captured_at)` table. `submit_alert` carries the 1st snapshot; the following ones go through `add_alert_snapshot()`.
- **Snapshots in both modes:** the burst right after the trigger **and** a new image on demand, requested by the operator.
- **Burst order:** snapshot 1 = the exact moment of the signal, plus 2 from before and 2 from after, every ~2 s (−4 s, −2 s, signal, +2 s, +4 s). The moment of the signal is when the gesture is **confirmed**, the same instant as `detected_at`.
- **GPS:** a point in a `vehicle` location sends latitude, longitude and accuracy at the moment of the alert, in columns of `alerts`. No location history.
- **Calling the police:** the operator makes the call. The button shows 190 (Military Police), 193 (Fire Department) and 192 (SAMU, ambulance) with the location details, opens `tel:190` on a phone and records the `police_called` event.
- **Status:** `new → acknowledged → ended` or `dismissed`. Actions become events in `alert_events`: `gesture_detected`, `acknowledged`, `snapshots_viewed`, `snapshot_requested`, `police_called`, `note`, `integrity_checked`, `dismissed`, `ended`.
- **Retry limit:** the point keeps trying for up to **24 h** (default), configurable by the admin in `organization_settings.retry_window_hours`. After that it gives up and keeps a record of the unsent alert on the device.
- **Late alert:** if it arrives more than **5 min** after `detected_at` (default, `organization_settings.late_alert_minutes`), it is shown flagged as late (e.g. "detected at 14:02") and without the emergency sound.

## Consequences

- **Burst (technical):** the point keeps a ring buffer in RAM with the last 2 frames, already in JPEG, overwritten every ~2 s; nothing goes to disk and, without an alert, nothing leaves the device. The 5 images arrive within ~4 to 5 s; the monitoring center sorts them by `captured_at`. The SHA-256 of each frame is computed at capture.
- **Retry (technical):** increasing backoff (2, 4, 8… s) capped at 60 s with random jitter, only tries when there is a network, a queue with a maximum size, and `submit_alert` rejects more than N alerts per minute per point. A `disabled` point is rejected.
- **Delay (technical):** the delay is `created_at` (arrival at the server) minus `detected_at`; that is why the point needs NTP, and a `detected_at` in the future is rejected.
- **Disconnected monitoring center:** on WSS reconnect, it fetches the `new` and `acknowledged` alerts over REST (ADR-006). With the monitoring center closed there is no notification; Web Push is a future improvement.
- **Privacy:** "the video never leaves the device" remains true; only the snapshots of an alert leave, and each view is recorded.
- GPS requires a USB GPS module on the Pi (or integration with the vehicle's tracker); the web node uses the Geolocation API, with permission.
- The failure diagrams use the UUID generated on the point (ADR-004). The shape of the local queue is still open (ADR-009).

**On-demand request** (settled on 2026-12-16 based on the handling diagram): the monitoring center calls `request_snapshot(alert_id)`, which writes `snapshot_requested` to `alert_events`; the point receives it through `postgres_changes` and responds with an upload + `add_alert_snapshot()`. It is audited and the rules live in the database: only while the alert is `new` or `acknowledged`, and up to `organization_settings.extra_snapshots_max` extra images (default value still to be defined). Anything beyond that would be remote surveillance.

Diagrams: [alert](../diagrams/alerta/alerta.html) (trigger, handling and failures).
