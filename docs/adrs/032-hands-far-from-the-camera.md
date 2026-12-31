# ADR-032: Hands far from the camera

- **Status:** Proposed
- **Date:** 2026-12-31
- **Decided by:** Dani (a distance for each type of location); the rest is open

## Context

In use, the detector often misses the signal when the person is far from the camera, which is common in a bus, a station or a store. A first test with a photo of an open hand gave the same result: detection was only reliable up to about 1 m.

## Options considered

**How to see farther:**

- **A) Accept smaller hands (lower `min_scale`):** the simplest change, but in the test the hand was already lost before this rule applied.
- **B) Look for the hand in enlarged pieces of the image:** found the hand about three times farther away in the test, but asks more of the device.

**How far to see:**

- **C) The same distance everywhere:** simpler, but treats a van and a terminal alike.
- **D) A distance for each type of location:** one for vehicles and another for fixed sites.

## Decision

Open: this is a considered direction, but not yet refined.

**Direction: B with D, after the competition.** Havn should see the signal from farther away, with one distance for vehicles and another for fixed sites.

Still open: the two distances, what to do in `remote` locations, and whether modest devices can keep up.

## Consequences

- The signal can be seen without the person having to come close to the camera.
- It has to be tested with a real camera and the whole signal before it is accepted.
- Until then, the camera should be close to where people are.
