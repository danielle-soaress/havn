# ADR-004: Snapshot and alert upload order

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

An alert is an image in Storage plus a row in the database. If either fails, the monitoring center must not get an incomplete alert, and a retry must not duplicate it.

## Options considered

- **A) Upload first, then `submit_alert`:** the point generates the alert id (UUID), uploads the image and sends its path and hash.
- **B) `submit_alert` first, upload afterwards:** the alert exists without an image until a second update adds the path.

## Decision

**A, upload first, with the id generated on the point.** Resending the same id does not create another alert: the duplicate is ignored and the answer is "ok".

## Consequences

- The monitoring center never gets an alert without an image, and retries from the local queue are safe (ADR-016).
- Storage path: `{org_id}/{point_id}/{alert_id}/{seq}.jpg`. A point can only write to its own folder and cannot overwrite a file.
- If the point gives up after uploading, the image is left orphaned until the retention job cleans it up (ADR-011).
- Diagrams: [alert, parts 1 and 3](../diagrams/alerta/alerta.html).
