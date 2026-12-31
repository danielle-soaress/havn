# ADR-031: Shorter fist hold

- **Status:** Accepted
- **Date:** 2026-12-31
- **Decided by:** Dani
- **Partly supersedes:** ADR-008 (the 3 s fist hold in the Standard preset)

## Context

In the Standard preset (ADR-008), the fist had to stay closed for 3 s to confirm the signal. In use, that proved too long for someone in despair, who may have only an instant.

## Options considered

- **A) Keep 3 s:** fewer false alarms, but too long for the person asking for help.
- **B) 1 s:** the fastest, but the easiest to confuse with an ordinary movement.
- **C) 1.5 s:** half of today's time, with some margin against ordinary movements.

## Decision

**C.** In the Standard preset, the fist must stay closed for **1.5 s**. The Repetitions preset does not change.

## Consequences

- The alert goes out sooner, and the person exposes the signal for less time.
- False alarms may increase. The operator can dismiss them; a missed signal cannot be recovered.
- 1.5 s still has to be tested on camera, with the real signal and with ordinary movements.
