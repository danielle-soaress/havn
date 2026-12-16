# ADR-004: Snapshot and alert upload order

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani (settled based on the alert diagrams)

## Context

Each alert carries images (snapshots) in Storage and a row in the database. If either part fails, the monitoring center must not receive an incomplete alert, and a retry must not duplicate the alert.

## Options considered

- **A) Upload first, then the RPC.** The point generates the alert id (UUID), uploads the image and calls `submit_alert` with the path and the hash.
- **B) RPC first, upload afterwards**, plus an UPDATE with the path.

## Decision

**A, upload first and id generated on the point.**

- The point generates the alert UUID at detection time.
- It uploads snapshot 1 to the private bucket and only then calls `submit_alert`.
- Resending the same id does not create another alert: the duplicate is ignored and the response is "ok".

## Consequences

- The monitoring center never receives an alert without an image.
- Retrying from the local queue is idempotent (ADR-016, failure diagram).
- Storage path: `{org_id}/{point_id}/{alert_id}/{seq}.jpg`. The bucket policy only lets the point write to its own folder and does not allow overwriting a file already uploaded.
- An upload without an alert (the RPC failed and the point gave up) is left orphaned in Storage. Cleaning it up depends on the retention job, which is still open (ADR-011).
- Diagrams: [alert, parts 1 and 3](../diagrams/alerta/alerta.html).
