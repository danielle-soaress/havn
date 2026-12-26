# ADR-025: Any computer as the device

- **Status:** Accepted
- **Date:** 2026-12-26
- **Decided by:** Dani
- **Partly supersedes:** ADR-014 ("1 device = 1 point in the MVP")
- **Complements:** ADR-005, ADR-012 and ADR-024 (where they say "Raspberry Pi" or "the Pi", read "the device")

## Context

Earlier ADRs treat the Raspberry Pi as the device a point runs on. Havn never depended on it: a point needs a camera and a computer that can run the detector. Requiring one board per camera also makes a small place, such as a store with two cameras, more expensive and harder to set up than it needs to be.

- **Device:** the computer that runs the detection. It can be a single-board computer (such as a Raspberry Pi), a mini PC, a laptop or a desktop.
- **Node:** the software on the device that watches one camera: the web node (browser) or the Python node.

## Options considered

- **A) A Raspberry Pi for every point:** small and low-cost, but ties Havn to one product and is too much for a simple place.
- **B) Any computer, with the setup chosen for each place:** from one computer for everything to one device per location.

## Decision

**B.** The Raspberry Pi is one example of a device, not a requirement.

| Setup | When it fits |
|---|---|
| **One computer for everything:** it watches the cameras and shows the monitoring center | A small place, with someone near the computer |
| **One device per location**, with the monitoring center on another computer | The recommended setup as an organization grows: each location keeps working on its own |

- **One device can run several points.** A point is still one camera with its own account (ADR-005) and its own credential (ADR-024), even when the device is shared.
- **For one device per location,** a single-board computer is recommended for its size and price.
- **Proof of concept:** one laptop with two cameras, simulating a location with two points. No Raspberry Pi is used in the tests for now.

## Consequences

- The minimum is a computer that runs MediaPipe, in a current browser or in Python. Microcontrollers (ESP32, Raspberry Pi Pico) do not have enough memory.
- How many cameras one device can handle depends on its hardware. Measure it on the proof of concept laptop.
- **Web node, one window per camera:** a hidden page stops detecting, so both windows must stay visible, side by side.
- **Web node, sessions:** pages of the same site share the browser's storage. Each point and the monitoring center need a separate session, or signing in to one replaces the other. The chosen camera, saved today under a single key, must also be saved per point.
- **Risk, a shared device fails as a whole:** all its points go offline together. If it also shows the monitoring center, nobody is left to see that they are offline.
- **Risk, security:** ADR-005 keeps a stolen point away from alerts and images. A computer that also has the monitoring center open loses that protection, so this setup is only for a computer in a controlled place, never on a bus.
- The names `apps/pi` and `pi_python` stay for now; they mean the Python node on any device.
