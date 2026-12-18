# ADR-005: Point authentication

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

A point stays logged in all day, often in a public place such as a bus. If it is stolen, its account must not open anyone's alerts or images.

## Options considered

- **A) The point uses the organization's account:** a stolen device can read every alert of the organization.
- **B) Each point has its own account:** it logs in once and gets a Supabase Auth **JWT** (expires in about 1 h, renewed by a refresh token), so RLS knows which point is calling.
- **C) A static secret key per point, without login:** our own authentication to build, ignored by RLS and Realtime, and valid until replaced.

## Decision

**B.** Each surveillance point (`points`, ADR-014) has its own account with the `node` role and authenticates with a Supabase Auth JWT. `points.auth_user_id` links the point to the account.

## Consequences

- A leaked access token expires within the hour; the refresh token stays on the device.
- The point's Realtime presence (ADR-007) works because the point is an authenticated user.
- The point can only submit alerts (ADR-003) and upload images for itself. It cannot read the queue, the images or other points.
- A stolen device is shut off with `points.status = disabled`.
- One account per point, created by the organization admin (ADR-015).
