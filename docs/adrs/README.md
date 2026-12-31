# Architecture Decision Records (ADRs)

Each Havn architecture decision lives in its own `XXX-short-description.md` file, following [`000-template.md`](000-template.md): Status, Context, Options considered, Decision and Consequences.

- **Accepted:** decided, refined and accepted by me (Dani).
- **Proposed:** drafts with a technical direction that has not been fully settled yet.
- An accepted ADR is never rewritten. If the decision changes, create a new ADR and mark the old one as "Superseded by ADR-XXX".

| ADR | Decision | Status |
|---|---|---|
| [001](001-frontend-organization.md) | Front-end organization: multi-page with Vite | Accepted (complemented by 021) |
| [002](002-ui-framework.md) | UI framework: React + TypeScript | Accepted |
| [003](003-alert-submission.md) | How a point submits an alert: `submit_alert` function | Accepted |
| [004](004-snapshot-and-alert-upload-order.md) | Upload order: upload first, id generated on the point | Accepted |
| [005](005-point-authentication.md) | Point authentication: its own account with the `node` role | Accepted (complemented by 024 and 025) |
| [006](006-realtime-in-the-monitoring-center.md) | Realtime in the monitoring center: `postgres_changes` + fetch on reconnect | Accepted (complemented by 029) |
| [007](007-point-online-status.md) | Point online status: Presence + `last_seen_at` | Accepted |
| [008](008-gesture-rules.md) | Gesture rules: a preset per organization, a repeated signal joins the open alert | Accepted (partly superseded by 031) |
| [009](009-offline-point-operation.md) | Offline point operation | Proposed |
| [010](010-evidence-integrity.md) | Evidence integrity: SHA-256 on the point, verification in the monitoring center | Accepted |
| [011](011-data-retention-and-keep-alive.md) | Data retention: images deleted after 30 days (per organization), weekly keep-alive | Accepted |
| [012](012-repository-structure.md) | Repository structure: `apps/` + `packages/` monorepo | Accepted (complemented by 025 and 034) |
| [013](013-detector-as-a-library.md) | Detector as a library for other apps | Proposed |
| [014](014-organization-location-and-point-hierarchy.md) | Organization, location and point hierarchy | Accepted (partly superseded by 018 and 025) |
| [015](015-accounts-sign-up-and-environments.md) | Accounts, sign-up and environments | Accepted (partly superseded by 018 and 019) |
| [016](016-alert-flow-in-the-monitoring-center.md) | Alert flow in the monitoring center | Accepted (complemented by 008, 024 and 029) |
| [017](017-tooling-repository-and-deploy.md) | Tooling, repository and deploy: GitHub, pnpm, Vitest, pytest, GitHub Action | Accepted (partly superseded by 019) |
| [018](018-roles-organization-approval-and-demo-accounts.md) | Roles (`admin` and `operator`), organization approval and demo accounts | Accepted |
| [019](019-hosted-dev-and-prod-environments.md) | Hosted dev and prod environments, with manual promotion to prod | Accepted (partly superseded by 023) |
| [020](020-branching-strategy.md) | Branching strategy: trunk-based now, GitFlow as the project grows | Accepted |
| [021](021-web-code-organization.md) | Web code organization: `pages/` for screens, `domain/` for logic, `shared/` for generic code | Accepted (partly superseded by 022 and 027, complemented by 026 and 033) |
| [022](022-web-test-location.md) | Web test location: `apps/web/tests/` mirroring `src/` | Accepted |
| [023](023-local-dev-and-manual-prod-deploy.md) | Local dev for now, and a manual deploy to prod | Accepted |
| [024](024-camera-registration-and-credential.md) | Camera registration: the web authorizes, the device connects with a single-use credential | Accepted (complemented by 025) |
| [025](025-any-computer-as-the-device.md) | Any computer as the device: no Raspberry Pi required, and one device can run several points | Accepted |
| [026](026-files-in-a-domain-subject.md) | Files in a domain subject: types, service, repository and mock; screens always call the service | Accepted |
| [027](027-pages-grouped-by-section.md) | Pages grouped by section: `landing/` and `access/`, each with its own components | Accepted |
| [028](028-interface-texts-with-i18next.md) | Interface texts with i18next: one JSON file per language, Portuguese first | Accepted |
| [029](029-who-receives-an-alert.md) | Who receives an alert: every operator of the unit, until someone takes it | Accepted |
| [030](030-cc0-photos-only.md) | Photos on the website: CC0 only, without recognizable faces or company logos | Accepted |
| [031](031-shorter-fist-hold.md) | Shorter fist hold: 1.5 s in the Standard preset | Accepted |
| [032](032-hands-far-from-the-camera.md) | Hands far from the camera: see the signal from farther away, with a distance for each type of location | Proposed |
| [033](033-one-place-for-each-rule-number.md) | One place for each rule number: `domain/rules.ts`, or the database when it defines the number | Accepted |
| [034](034-database-schema-by-domain.md) | Database schema files by domain: `schemas/` with the tables, the functions the API exposes and the helpers | Accepted |
