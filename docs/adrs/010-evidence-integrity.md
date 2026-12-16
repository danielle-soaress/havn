# ADR-010: Evidence integrity

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani (settled based on the alert diagrams)

## Context

An alert's images may be used as evidence. It must be possible to show they were not altered after capture.

## Options considered

- **A) SHA-256 computed on the point** and stored with each snapshot. The monitoring center downloads the image, recomputes and compares.
- **B) A plus the hash recomputed on the server** at upload time (Edge Function or extension).

## Decision

**A for the competition; B is a future improvement.**

- The point computes the SHA-256 of each frame at capture time and sends it along (`alert_snapshots.evidence_hash`).
- The monitoring center offers "Verify integrity": it downloads the image, recomputes the hash and compares. Each check becomes an `integrity_checked` event.

## Consequences

- Demonstrates the chain-of-custody concept without an extra server.
- The server's `created_at` complements the point's `detected_at`.
- Limitation: the hash proves the image did not change after upload, not that the point is trustworthy. That is covered by the point's own account (ADR-005) and the overwrite block in Storage (ADR-004).
