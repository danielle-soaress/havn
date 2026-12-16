# ADR-013: Detector as a library for other apps

- **Status:** Proposed
- **Date:** 2026-12-15
- **Decided by:** open

## Context

Havn could offer Signal for Help detection for other applications to embed, including video call apps such as Zoom and Google Meet. This ADR only assesses technical feasibility; what to do with the alert during a call is a separate product decision.

Platform constraints (researched on 2026-12-15):

- **Zoom Apps SDK:** Camera Mode only draws over the video; it does not hand camera frames to the app.
- **Zoom RTMS (Realtime Media Streams):** available since 2025-06-25. Delivers video, audio and transcript over WebSocket to the app's server, billed in Developer Pack credits. The app shows up in the list of apps accessing the meeting.
- **Google Meet Media API:** only ever existed as a Developer Preview and is being shut down (announced date: 2027-01-15). The Meet Add-ons SDK remains, but gives no access to the video.
- **Microsoft Teams:** real-time media bots (.NET, Windows hosting). Not verified.

On closed platforms a library cannot be embedded in the client: official access to the video is always through the server, which goes against the principle "the video never leaves the device".

## Options considered

- **A) JS library (npm)** with `detector` + `gesture-engine`: takes a `MediaStream` or `<video>` and emits an event (`detector.on('signal', cb)`). Runs on the device. Fits web apps with their own video (telemedicine, Jitsi, apps built with the Zoom Video SDK).
- **B) Virtual camera (desktop app):** sits between the webcam and any meeting app, processes locally and passes the video through unchanged. Requires installing a native program.
- **C) Chrome extension** for the web versions of Meet and Zoom: fragile (breaks when the site changes), goes through Chrome Web Store review and asks for sensitive permissions.
- **D) Official integrations** (Zoom RTMS, Teams bots): server-side processing, per-use cost and consent from every participant.

## Decision

Open: this is a considered direction, but not yet refined.

**Direction: A, as a future improvement, not for the competition.** It reuses the modules already planned and keeps processing local. B is the next path to reach any meeting app. Until 2026-12-28 the only thing in scope is organizing the code as a package (`packages/sfh-detector`, ADR-012) and mentioning the library in the README and the pitch.

## Consequences

- **Privacy and LGPD:** processing only the camera of whoever installed it is simple; processing other participants' video (D) requires everyone's consent and sends video to a server.
- **Responsibility:** the library only detects and emits the event; where the alert goes is up to the app using it.
- **False positives:** video calls have a lot of close-up hand gestures; `repetitions` and `hold_ms` will probably need their own values.
- **Supply chain:** publish to npm with 2FA and provenance, verify the integrity of the model file (SRI or hash), keep dependencies few.
- **Licenses:** MediaPipe is Apache 2.0; also confirm the license of the `.task` model file.
