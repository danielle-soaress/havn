# ADR-008: Gesture rules and signal confirmation

- **Status:** Accepted · partly superseded by [ADR-031](031-shorter-fist-hold.md) (fist held for 1.5 s)
- **Date:** 2026-12-16
- **Decided by:** Dani
- **Complements:** ADR-016 (repeated signal while an alert is open)

## Context

The detector must confirm the Signal for Help without firing for no reason and without ignoring a real request. How strict it should be depends on the place, and the rules must be the same on the web node and the Pi.

The signal has two poses: (1) open hand with the thumb folded over the palm; (2) fingers closing over the thumb. Pose 1 then pose 2 counts as **1 signal**.

## Options considered

- **Where the rules live:** a file in the repository, the database, a file + per-point override, or a file + a choice per organization.
- **Configuration:** free numbers or presets.
- **"Repetitions" mode:** only repeated signals count, or repetitions and a held fist both count.
- **New signal while an alert is open:** ignore it (cooldown), open a new alert, or join the open alert.
- **Different people:** mark the hand position, require a minimum distance in the image, or match hand and body with another model.

## Decision

- **Fixed algorithm:** pose geometry, minimum confidence and time between poses live in `packages/sfh-detector/spec/`, covered by the conformance tests. Never configurable.
- **Confirmation preset per organization:** the `admin` picks a preset, with values within ranges checked by the schema:
  - **Standard:** 1 signal + fist held for **3 s**.
  - **Repetitions:** the signal made **3 times**, at most **2 s** apart; otherwise the count resets. Only repetitions count here.
- **Record:** each alert stores the rules version and preset that fired it (`rules_version`).
- **One incident, one alert:** while the point has an open alert, a new signal joins it as a `signal_repeated` event, with new images, and the monitoring center is notified again. After the alert ends, the next signal opens a new one.
- **Different people:** each signal stores the **hand position in the frame**, marked on the images. Two people signalling show two marks, and the operator judges. The system does not identify or count people.

## Consequences

- **Database:** `organization_settings.confirmation_preset` (`standard` by default), `alert_snapshots.hand_box` (hand box in 0–1 frame coordinates) and the `signal_repeated` event.
- **`submit_alert`:** with an alert already open, it records `signal_repeated` and returns that alert's id; the new images continue its numbering.
- **Abuse:** images per alert are capped; the alerts-per-minute limit only counts new alerts.
- **Detector:** tracks several hands, with a separate count per hand. Measure the cost on the Pi 3B.
- **Later:** per-point override, automatic people counting, a calibration screen and a `standard` preset that also accepts the signal repeated (for people who make it quickly without holding the fist).
- Calibration values are measured in the web node's test mode and recorded in the specification.
