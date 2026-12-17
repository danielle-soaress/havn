# ADR-013: Detector as a library for other apps

- **Status:** Proposed
- **Date:** 2026-12-15
- **Decided by:** open

## Context

Other apps, including video calls such as Zoom and Google Meet, could embed Signal for Help detection. This ADR only assesses technical feasibility.

Platform constraints (researched on 2026-12-15):

- **Zoom Apps SDK:** draws over the video but does not hand camera frames to the app.
- **Zoom RTMS:** streams meeting video to the app's server, paid per use.
- **Google Meet Media API:** a Developer Preview being shut down (2027-01-15); the Add-ons SDK has no video access.
- **Microsoft Teams:** real-time media bots (.NET, Windows). Not verified.

On closed platforms, official video access is always through a server, which breaks "the video never leaves the device".

## Options considered

- **A) JS library (npm):** takes a `MediaStream` or `<video>` and emits `signal_confirmed` when the signal is confirmed, on the device. Fits web apps with their own video (telemedicine, Jitsi, Zoom Video SDK).
- **B) Virtual camera (desktop app):** sits between the webcam and any meeting app. Requires a native install.
- **C) Chrome extension** for web Meet and Zoom: breaks when the sites change and asks for sensitive permissions.
- **D) Official integrations** (Zoom RTMS, Teams bots): server-side, paid per use, needs every participant's consent.

## Decision

Open: this is a considered direction, but not yet refined.

**Direction: A, after the competition.** It reuses the planned modules and keeps processing local; B is the next step to reach any meeting app. Until 2026-12-28, only the package structure (ADR-012) and a mention in the README and pitch.

## Consequences

- **Privacy:** processing only the installer's own camera is simple; other participants' video (D) needs everyone's consent.
- **Responsibility:** the library only emits the event; the host app decides where the alert goes.
- **False positives:** video calls have many close-up hand gestures, so the presets will likely need their own values.
- **Supply chain:** publish with 2FA and provenance, verify the model file's hash, keep dependencies few.
- **Licenses:** MediaPipe is Apache 2.0; confirm the license of the `.task` model file.
