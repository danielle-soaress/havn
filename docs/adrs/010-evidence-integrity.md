# ADR-010: Evidence integrity

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

An alert's images may be used as evidence, so it must be possible to show they were not altered after capture.

## Options considered

- **A) SHA-256 on the point:** the point hashes each image at capture; the monitoring center recomputes and compares.
- **B) A plus a hash recomputed on the server** at upload. Stronger, but needs server-side code.

## Decision

**A for the competition; B is a future improvement.** The hash is stored in `alert_snapshots.evidence_hash`, and "Verify integrity" in the monitoring center records an `integrity_checked` event.

## Consequences

- Shows chain of custody without an extra server. The server's `created_at` complements the point's `detected_at`.
- The hash proves the image did not change after upload, not that the point is trustworthy. That comes from the point's own account (ADR-005) and the overwrite block in Storage (ADR-004).
