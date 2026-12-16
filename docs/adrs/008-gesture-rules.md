# ADR-008: Gesture rules and signal confirmation

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani
- **Complements:** ADR-016 (repeated signal while an alert is open)

## Context

The detector needs to confirm the Signal for Help without firing for no reason and without ignoring someone asking for help. How strict it should be depends on the place (crowded bus, store, remote post), but changing the confirmation affects the system's reliability. The rules must be the same on the web node and on the Pi.

The signal has two poses: (1) open hand with the thumb folded over the palm; (2) fingers closing over the thumb. Pose 1 followed by pose 2 counts as **1 signal**.

## Options considered

- **Where the rules live:** only a file in the repository; only in the database; default file + per-point override (`points.rules_override`); default file + choice per company.
- **Configuration:** free numbers or preset options.
- **"Repetitions" mode:** only repeated signals count (A), or repetitions and fist both count (B).
- **New signal while an alert is open:** a cooldown that ignores signals, a new alert for each signal, or grouping into the open alert.
- **Different people:** mark the hand position (1), a minimum distance in the image (2), or match hand and body with another model (3).

## Decision

- **Two levels of rules:**
  - **Algorithm, fixed:** pose geometry, minimum confidence and time between pose 1 and pose 2. It lives in the specification (`packages/sfh-detector/spec/`), covered by the conformance tests. It is never configurable.
  - **Confirmation policy, configurable per company:** chosen from **preset options** with tested values, defined in the same rules file.
- **Preset options:**
  - **Standard:** 1 signal + fist held for **3 s**.
  - **Repetitions:** **3 signals**, with at most **2 s** from the end of one signal to the start of the next; if the window runs out, the count resets to zero. In this option **only repetitions count** (approach A): 1 signal + fist does not fire.
- **Safe ranges:** the option values stay within ranges checked by the schema (for example, 2 to 5 repetitions and a 2 to 5 s fist). Only the `admin` picks the company's option.
- **Record:** each alert stores the rules version and the option that fired it (`rules_version`).
- **No signal ignored; one incident, one alert:** while the point has an open alert (`new` or `acknowledged`), a new signal **does not create another alert**. It joins the open alert as a `gesture_repeated` event, with a new burst of images, and the monitoring center is notified again. Once the alert is ended or dismissed, the next signal opens a new alert.
- **Different people (approach 1):** each signal stores the **hand position in the frame**, and the monitoring center marks that position on the images. If two people make the signal, two marks appear, and whoever handles the alert judges it. The system does not identify or count people.

## Consequences

- **Database:**
  - `organization_settings.confirmation_preset` (`standard` or `repetitions`, default `standard`).
  - `alert_snapshots.hand_box`: the box of the hand that made the signal, in frame coordinates from 0 to 1, when available. The same box goes into the signal event's `payload`.
  - New event type: `gesture_repeated`.
- **`submit_alert`:** if the point already has an open alert, it records `gesture_repeated` on it and returns that alert's id; the images of the new signal join that alert, continuing the numbering (`seq`). The Storage folder uses the id the point generated for the signal.
- **Abuse:** every signal becomes an event, but images have a cap per alert. The alerts-per-minute limit only counts new alerts.
- **Detector:** tracks more than one hand per frame, with a separate signal count per hand. More hands weigh on the Pi 3B: measure it.
- **Later:** per-point override (`points.rules_override`, no column in the MVP), automatic people counting (approaches 2 and 3) and a calibration screen.
- Technical calibration values (geometry thresholds, confidence, time between poses) are measured in the web node's test mode (issue H-08) and recorded in the specification.
