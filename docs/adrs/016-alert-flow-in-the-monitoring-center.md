# ADR-016: Alert flow in the monitoring center

- **Status:** Accepted · complemented by [ADR-008](008-gesture-rules.md) (repeated signal while an alert is open), [ADR-024](024-camera-registration-and-credential.md) (test image during setup) and [ADR-029](029-who-receives-an-alert.md) (who receives an alert)
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

When a point detects the signal, the operator must notice the alert at once, see the images and act. Network failures on either side must not lose or duplicate the alert.

## Options considered

- **Images:** live video over WebRTC (paid TURN server, too heavy for the Pi 3B) or snapshots.
- **Calling the police:** a paid calling API (e.g. Twilio) or the operator calls, with the details on screen.

## Decision

The alert arrives with sound and a visual cue; the operator sees the images and can call the police, dismiss or end it.

- **Sound:** browsers block sound until a click, so on entry the monitoring center asks to enable sound and notifications. The tab title flashes too.
- **Images:** about 5 snapshots per alert, no live video, in `alert_snapshots`. `submit_alert` carries the first; the rest go through `add_alert_snapshot()`.
- **Burst:** the moment the signal is confirmed, plus 2 images before and 2 after, ~2 s apart (−4, −2, 0, +2, +4 s). The operator can also request a new image.
- **GPS:** a point in a vehicle sends latitude, longitude and accuracy with the alert. No location history. The position is in `alert_positions`, not in `alerts`: like the images, only who can open the alert reads it (ADR-029).
- **Calling the police:** the operator calls. The button shows 190 (police), 193 (fire department) and 192 (ambulance) with the location, opens `tel:190` on a phone and records `police_called`.
- **Status:** `new → acknowledged → ended` or `dismissed`. Every action is an event in `alert_events` (`signal_confirmed`, `acknowledged`, `snapshots_viewed`, `snapshot_requested`, `police_called`, `note`, `integrity_checked`, `dismissed`, `ended`).
- **Retry:** the point keeps trying for up to **24 h** (`retry_window_hours`, which each organization can set from 5 to 48 h), then keeps a record of the unsent alert on the device.
- **Late alert:** arriving more than **5 min** after `detected_at` (`late_alert_minutes`), it is flagged as late and plays no emergency sound on arrival (if nobody takes it, see [ADR-029](029-who-receives-an-alert.md)).
- **New image on demand:** `request_snapshot(alert_id)` records `snapshot_requested`; the point receives it over WebSocket (ADR-006) and uploads one more image. Only while the alert is open, up to `extra_snapshots_max` images: **3** by default, and each organization can set from 0 to 10, where 0 turns requests off. Anything more would be remote surveillance. If the image does not arrive within **15 s**, the screen says that the camera did not answer and lets the operator ask again. Calling for help stays available the whole time.

## Consequences

- **Burst:** the point keeps the last few frames as JPEG in RAM, one every ~2 s, and overwrites the oldest. Nothing goes to disk and nothing leaves without an alert. Each frame is hashed at capture (ADR-010).
- **Retry:** backoff 2, 4, 8… s capped at 60 s with jitter, only when online, with a queue size limit. `submit_alert` rejects disabled points and more than N alerts per minute.
- **Delay:** measured as `created_at − detected_at`, so the point needs NTP, and a `detected_at` in the future is rejected.
- **Two clocks:** `detected_at` comes from the point's clock, which can be wrong; `created_at` comes from the server and is the reliable reference (the signal happened at that time or before). When the two are close, the monitoring center shows one time. When they differ, it shows both ("received at 15:40, detected at 14:10 by the point"). Correcting the point's clock (sending the time elapsed since detection, or checking the point's clock in the heartbeat) is left for later, if wrong clocks show up in practice.
- **Privacy:** the video never leaves the device; only an alert's images do, and every view is recorded.
- GPS needs a USB module on the Pi; the web node uses the browser's Geolocation API.
- The local queue's shape is still open (ADR-009).
- Diagrams: [alert](../diagrams/alerta/alerta.html) (trigger, handling and failures).
