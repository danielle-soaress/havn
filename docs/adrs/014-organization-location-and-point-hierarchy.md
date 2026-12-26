# ADR-014: Organization, location and point hierarchy

- **Status:** Accepted · partly superseded by [ADR-018](018-roles-organization-approval-and-demo-accounts.md) (`viewer` role removed) and [ADR-025](025-any-computer-as-the-device.md) (one device can run several points) · columns added by [ADR-029](029-who-receives-an-alert.md)
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

Organizations have locations, and locations have surveillance points. The model must fit buses, subways, physical sites and remote posts, allow grouping (e.g. Subway X → Brasília branch → fleet → bus) and filtering by region.

## Options considered

- **A) Fixed levels** (organization → branch → fleet → location → point): simple but rigid; a store has no fleet.
- **B) A free grouping tree + locations + points.**
- **C) B + overlapping groups** (a location in "North Fleet" and "Line 3" at once). Left for later.

## Decision

**B.**

| Entity | What it is | Custom label |
|---|---|---|
| **Organization** (`organizations`) | The Havn customer; the data isolation boundary | Yes |
| **Unit** (`units`) | Internal division at any depth (`ltree` tree); basis for permissions and filters | Yes: `kind` as free text ("Branch", "Fleet") |
| **Location** (`locations`) | Where the alert comes from: `vehicle`, `fixed_site` or `remote` | Display name of each type |
| **Point** (`points`) | One camera + its device, with its own `node` account (ADR-005) | Only its `name` |
| **Alert** (`alerts`) | One trigger from a point | No |
| **Membership** (`memberships`) | A person's role in an organization or unit, inherited below it | No |

- **Point fields:** `id`, `org_id`, `location_id`, `auth_user_id` (unique), `name`, `node_type` (`web` or `pi_python`), `status` (`active` or `disabled`), `rules_override`, `app_version`, `hardware_model`, `last_seen_at`, `created_at`.
- **`organization_settings`:** one row per organization with one typed column per preference, each with a default and a range `CHECK`. Initial columns: `display_labels`, `timezone`, `retention_days`, `retry_window_hours` (24), `extra_snapshots_max`, `late_alert_minutes` (5), `updated_at`, `updated_by`. ADR-029 adds the time limits of the monitoring center.
- **`organizations`** keeps only identity: `id`, `name`, `is_demo`, `created_at`.
- `units` and `locations` are archived (`archived_at`), not deleted; names are unique among active rows.
- Personal mode is out of the MVP.

## Consequences

- **`org_id` on every data table:** RLS isolates organizations even if another rule fails. Storage paths start with `{org_id}/`.
- RLS checks whether a location is below one of the user's units (`ltree` query).
- Only the `admin` changes `organization_settings`; points keep the latest copy for offline use. `is_demo` and the alerts-per-minute limit stay out of it, controlled by Havn.
- Demo cleanup checks `org_id` **and** `is_demo = true`, removes Storage files too and is never triggered by the judges' account.
- **Privacy:** do not store a point's IP, MAC, serial, Wi-Fi, SSH user or location history. A `remote` location is probably a home: no address.
- Region: city and state on the location; a `regions` table only if needed.
- 1 device = 1 point in the MVP.
- Later: `unit_kinds` if free text produces duplicates, and an `audit_log` right after the MVP.
- Diagram: [database](../diagrams/banco/banco.html).
