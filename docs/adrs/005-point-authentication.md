# ADR-005: Point authentication

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

A point (Raspberry Pi or web node) stays logged in all day, often in a public place such as a bus. If it is stolen, its account must not give access to anyone's alerts or images.

## Options considered

- **A) The point logs in with the location owner's account**, the same one used in the monitoring center.
- **B) Each point has its own account** in Supabase Auth, with the `node` role.
- **C) Anonymous point with its own key or token**, without Auth.

## Decision

**B.** Each surveillance point (`points`, ADR-014) has its own account with the `node` role. `points.auth_user_id` links the point to the account.

## Consequences

- RLS only lets the point's account insert alerts and upload snapshots for its own point. It cannot read the queue, the images or other points.
- A stolen device is shut off with `points.status = disabled`, without affecting the others.
- Cost: one account per point. Accounts are created by the company admin (ADR-015).
