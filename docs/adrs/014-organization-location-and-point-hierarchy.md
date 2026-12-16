# ADR-014: Organization, location and point hierarchy

- **Status:** Accepted · partly superseded by [ADR-018](018-roles-company-approval-and-demo-accounts.md) (`viewer` role removed)
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

In Havn, organizations (companies) have locations, and within them surveillance points. Locations need to be filterable by region. The model has to work for buses, subways, physical sites and remote posts, and allow grouping locations (for example: Subway X → Brasília and São Paulo branches → fleets → buses).

## Options considered

- **A) Fixed levels** (`organizations → branches → fleets → locations → points`): simple but rigid. A store has no fleet, a remote post has no branch.
- **B) Generic grouping tree + locations + points.**
- **C) B + overlapping groups** (`location_groups`: a location in "North Fleet" and "Line 3" at the same time). Left as a future improvement.

## Decision

**B.**

| Entity | Definition | Customizable label |
|---|---|---|
| **Organization** (`organizations`) | The Havn customer; the boundary of data isolation | Yes (`display_labels.organization`, e.g. "Operator") |
| **Unit** (`units`) | Internal division; only organizes; contains units and locations at any depth (`parent_id`, `ltree` tree); basis for permissions and filtering | Yes: `units.kind` as free text ("Branch", "Fleet", "Line") |
| **Location** (`locations`) | Where people are and where the alert comes from; fixed type `vehicle`, `fixed_site` or `remote` | The type is fixed; the display name of each type is customizable |
| **Surveillance point** (`points`) | One camera + the device that processes it; its own account with the `node` role (ADR-005); belongs to a location | No (only each point's `name`) |
| **Alert** (`alerts`) | One trigger from a point (snapshots, hash, status) | No |
| **Membership** (`memberships`) | A person's role (`admin`, `operator`, `viewer`) in an organization or unit, applying to everything below it | No |

**Point fields:** `id`, `org_id`, `location_id`, `auth_user_id` (unique), `name`, `node_type` (`web` or `pi_python`), `status` (`active` or `disabled`), `rules_override` (jsonb), `app_version`, `hardware_model` (optional), `last_seen_at`, `created_at`.

**Per-company preferences: `organization_settings`:** whatever varies from company to company lives in a single table, editable by the admin.

- One row per organization, `org_id` as PK and FK, one typed column per preference, with a default value and a range `CHECK` (e.g. `retry_window_hours int default 24 check (between 1 and 72)`).
- Initial columns: `display_labels` (jsonb), `timezone`, `retention_days`, `retry_window_hours` (24), `extra_snapshots_max`, `late_alert_minutes` (5), `updated_at`, `updated_by`.
- `organizations` keeps only the identity: `id`, `name`, `is_demo`, `created_at`.

**Additions:**

- `organizations.is_demo` marks the judges' organization.
- `archived_at` on `units` and `locations` (soft delete); names are unique only among active rows (partial index).
- `alert_snapshots`: an alert has about 5 snapshots, each with its own hash (ADR-016).
- An alert from a `vehicle` location carries the GPS position at that moment (ADR-016).
- Personal mode is out of the MVP: `trusted_contacts`, `pin_hash`, `public_token` and `operation_mode` are dropped.

## Consequences

- **`org_id` on every data table**, even when it can be derived from the tree: the base RLS rule isolates one organization from another even if another rule fails. Snapshots in Storage under `{org_id}/{point_id}/{alert_id}...`.
- RLS checks whether the location is below one of the user's units (tree query with `ltree`).
- `organization_settings`: only the `admin` changes it; `operator`, `viewer` and `node` only read it. The point keeps the latest version and uses it offline. `is_demo` and the alerts-per-minute limit stay out of it, controlled by Havn.
- Demo cleanup checks `org_id` **and** `is_demo = true`, also deletes the files in Storage and is never triggered by the judges' account.
- **Privacy:** do not store the point's IP, MAC, serial number, Wi-Fi, SSH user or location history. The `remote` type is probably someone's home: do not store an address.
- Region: city and state fields on the location for cuts that do not follow the tree; a `regions` table only if needed.
- 1 device = 1 point in the MVP. If a Pi ever has two cameras, account (device) and point split apart.
- Future improvements: `unit_kinds` (if free text produces duplicates), `audit_log` with triggers right after the MVP.
- Diagram: [database](../diagrams/banco/banco.html).
