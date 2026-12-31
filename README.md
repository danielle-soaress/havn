<p align="center">
  <img src="docs/assets/banner.svg" alt="Havn: a system that detects the Signal for Help in public spaces to fight violence against women" width="100%">
</p>

<p align="center">
  <a href="https://github.com/danielle-soaress/havn/commits/main"><img alt="Last commit" src="https://img.shields.io/github/last-commit/danielle-soaress/havn?style=flat-square&color=BB98FF&labelColor=16121F"></a>
  <a href="https://github.com/danielle-soaress/havn/graphs/commit-activity"><img alt="Commit activity" src="https://img.shields.io/github/commit-activity/m/danielle-soaress/havn?style=flat-square&color=BB98FF&labelColor=16121F"></a>
  <a href="https://github.com/danielle-soaress/havn"><img alt="Repository size" src="https://img.shields.io/github/repo-size/danielle-soaress/havn?style=flat-square&color=BB98FF&labelColor=16121F"></a>
  <a href="https://github.com/danielle-soaress/havn/issues"><img alt="Open issues" src="https://img.shields.io/github/issues/danielle-soaress/havn?style=flat-square&color=BB98FF&labelColor=16121F"></a>
  <a href="https://github.com/danielle-soaress/havn/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/danielle-soaress/havn?style=flat-square&color=BB98FF&labelColor=16121F"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/license-Apache%202.0-BB98FF?style=flat-square&labelColor=16121F"></a>
  <a href="https://www.conventionalcommits.org/en/v1.0.0/"><img alt="Conventional Commits" src="https://img.shields.io/badge/Conventional%20Commits-1.0.0-BB98FF?style=flat-square&labelColor=16121F"></a>
  <a href="docs/adrs/README.md"><img alt="ADRs" src="https://img.shields.io/badge/ADRs-34-BB98FF?style=flat-square&labelColor=16121F"></a>
</p>

<p align="center">
  <a href="https://daniellesoaresdasilv1797457485000.1060105.meusitehostgator.com.br/"><b>Live demo</b></a>
  &nbsp;·&nbsp;
  <a href="https://youtu.be/HbQnC0NeSJ4"><b>Pitch video</b></a>
  &nbsp;·&nbsp;
  <a href="#try-it"><b>Try it</b></a>
  &nbsp;·&nbsp;
  <a href="docs/adrs/README.md"><b>Architecture decisions</b></a>
  &nbsp;·&nbsp;
  <a href="docs/diagrams/"><b>Diagrams</b></a>
  &nbsp;·&nbsp;
  <a href="docs/glossary.md"><b>Glossary</b></a>
  &nbsp;·&nbsp;
  <a href="CONTRIBUTING.md"><b>Contributing</b></a>
</p>

> [!NOTE]
> **Working today:** detecting the signal in the browser, sending the alert with its photos, handling it in the monitoring center, adding and connecting cameras, adding operators, the settings of each organization, and demo accounts.
>
> **Not built yet:** the Python node, seeing hands farther than about 1 m from the camera ([ADR-032](docs/adrs/032-hands-far-from-the-camera.md)), warning other units when nobody answers, deleting photos and demo accounts on schedule, and creating units on the website. In this page, *planned* marks what is not built yet.

## Contents

- [Purpose](#purpose)
- [The idea](#the-idea)
- [Try it](#try-it)
- [Architecture](#architecture)
- [Technologies](#technologies)
- [Requirements](#requirements)
- [Installation](#installation)
- [Documentation](#documentation)
- [License](#license)

## Purpose

The **Signal for Help** is a one-handed gesture that someone can make in silence to ask for help: the open hand with the thumb folded over the palm, then the fingers closing over the thumb. It works only if someone sees it.

Havn makes sure someone does. It turns the cameras of buses, subways and stores into points that recognize the signal and warn a monitoring center in real time, so a person in danger can ask for help without a phone, without speaking and without drawing attention.

## The idea

A woman on a bus feels unsafe. She can't make a call or say a word, but she can raise her hand and make the Signal for Help.

1. **The camera notices.** The camera on the bus recognizes the gesture on its own. To avoid false alarms, the signal only counts when it is held or repeated.
2. **Someone is warned.** Within seconds, an alert reaches a monitoring center, with a few photos of the moment.
3. **Someone acts.** The operator sees what is happening and calls the police, an ambulance or the fire department, with the location in hand.

Privacy comes first for everyone on board: the video never leaves the camera. Only the photos of an alert are sent, and every view of them is recorded.

## Try it

The [live demo](https://daniellesoaresdasilv1797457485000.1060105.meusitehostgator.com.br/) is in Brazilian Portuguese. You need a computer with a camera, and Chrome or Edge.

1. Create a [demo account](https://daniellesoaresdasilv1797457485000.1060105.meusitehostgator.com.br/demo-sign-up.html), confirm your e-mail and create your PIN.
2. In **Pontos**, choose **Adicionar câmera**, name the place and the camera, confirm with your PIN and copy the credential.
3. Open the [camera page](https://daniellesoaresdasilv1797457485000.1060105.meusitehostgator.com.br/node.html) in a second window, paste the credential, choose the camera and select **Está boa**. Keep both windows side by side: a hidden page pauses the detection.
4. Stay within about 1 m of the camera. Show your open palm with the thumb folded over it, then close your fingers over the thumb and hold for about two seconds.
5. The alert arrives in the monitoring center, in **Central**, with the photos of the moment.

The photos of your alerts are stored in the demo, and on the website only your account sees them. The video stays on your computer.

## Architecture

| Part | What it does | Where it runs |
|---|---|---|
| **Web node** | Reads the camera, detects the signal and sends the alert | Browser, on any computer with a camera |
| **Python node** *(planned)* | Same role as the web node, as a Python service | Any computer that runs Python and MediaPipe |
| **Monitoring center** | Real-time alert queue, images, point status and actions | Operator's browser, on the same computer or another |
| **Backend** | Auth, Postgres with RLS, Storage, Realtime | Supabase |
| **Website** | Landing page and pitch | Static hosting (HostGator) |

**No specific hardware is required** ([ADR-025](docs/adrs/025-any-computer-as-the-device.md)). The device can be a laptop, a desktop, a mini PC or a single-board computer such as a Raspberry Pi. In a small place, one computer can watch the cameras and show the monitoring center. As an organization grows, one device per location is the recommended setup. The proof of concept uses one laptop with two cameras, simulating a location with two points.

The repository is a monorepo where an app depends on packages, never on another app ([ADR-012](docs/adrs/012-repository-structure.md)):

```
havn/
├── apps/
│   ├── web/            React + TypeScript, Vite multi-page (landing, monitoring center, node)
│   ├── supabase/       migrations, RLS, SQL functions, Edge Function, e-mail template, tests
│   └── pi/             Python node, for any computer that runs Python (planned)
├── packages/
│   ├── sfh-detector/   Signal for Help detector: spec + TypeScript implementation (Python planned)
│   └── contracts/      alert contract shared by the nodes (planned)
└── docs/
    ├── adrs/           architecture decision records
    ├── glossary.md     the words the project uses, one for each concept
    └── diagrams/       use cases, alert flow, database, packages, deployment, detector states
```

## Technologies

<p>
  <img alt="React" src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white">
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-1C1C1C?style=flat-square&logo=supabase&logoColor=3FCF8E">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white">
  <img alt="MediaPipe" src="https://img.shields.io/badge/MediaPipe-0097A7?style=flat-square&logo=google&logoColor=white">
  <img alt="Python" src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white">
  <img alt="pnpm" src="https://img.shields.io/badge/pnpm-F69220?style=flat-square&logo=pnpm&logoColor=white">
  <img alt="Vitest" src="https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white">
  <img alt="pytest" src="https://img.shields.io/badge/pytest-0A9EDC?style=flat-square&logo=pytest&logoColor=white">
  <img alt="GitHub Actions" src="https://img.shields.io/badge/GitHub%20Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white">
</p>

| Area | Choice | Why |
|---|---|---|
| Front end | React + TypeScript, Vite multi-page | Each page loads only its own code; one build, one deploy. [ADR-001](docs/adrs/001-frontend-organization.md) · [ADR-002](docs/adrs/002-ui-framework.md) |
| Detection | MediaPipe HandLandmarker + geometry rules | Runs on the device, with no large dataset; the spec is shared with the Python node. [ADR-012](docs/adrs/012-repository-structure.md) |
| Backend | Supabase: Postgres + RLS, Auth, Storage, Realtime | Validation lives in the database; realtime alerts over WebSocket. [ADR-003](docs/adrs/003-alert-submission.md) · [ADR-006](docs/adrs/006-realtime-in-the-monitoring-center.md) |
| Python node *(planned)* | Python, MediaPipe, OpenCV, supabase-py | Same alert contract as the web node. [ADR-012](docs/adrs/012-repository-structure.md) |
| Tooling | pnpm workspaces, Vitest, pytest | [ADR-017](docs/adrs/017-tooling-repository-and-deploy.md) |
| Deploy | GitHub Actions → HostGator (rsync over SSH), started by hand | [ADR-023](docs/adrs/023-local-dev-and-manual-prod-deploy.md) |

## Requirements

**To run the website and the backend locally**

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) (current LTS)
- [pnpm](https://pnpm.io/installation)
- [Docker](https://docs.docker.com/get-docker/), for the local Supabase
- A browser with camera access (Chrome, Edge or Firefox). The camera only works on `localhost` or over HTTPS.

**To run the Python node** *(planned)*

- A computer that runs MediaPipe: a laptop, desktop, mini PC or single-board computer. Microcontrollers (ESP32, Raspberry Pi Pico) do not have enough memory.
- At least one camera, built-in or USB
- Python 3.11 or later

## Installation

**1. Clone the repository and install the dependencies**

```bash
git clone https://github.com/danielle-soaress/havn.git
cd havn
pnpm install
```

**2. Start the local Supabase** (Docker must be running)

```bash
pnpm db:start
```

`db:start` applies the migrations in `apps/supabase/`, loads the sample data in `seed.sql` and prints the local API URL and the publishable (`anon`) key. After pulling a new migration, `pnpm db:migrate` applies it and keeps your local data. `pnpm db:reset` rebuilds the local database from scratch, and `pnpm db:stop` shuts it down. After changing a migration, `pnpm db:types` updates the database types the website uses.

**3. Configure the environment**

Copy `apps/web/.env.example` to `apps/web/.env`, and replace the example `VITE_SUPABASE_ANON_KEY` with the publishable key from the previous step. The URL already points to the local Supabase. The Python node has its own `apps/pi/.env.example`. Never put the `service_role` key in a `.env` file: see [Contributing](CONTRIBUTING.md#environments-and-secrets).

**4. Run the website**

```bash
pnpm dev
```

Open the address Vite prints: the landing page, the monitoring center and the web node are served from there.

**5. Connect a camera**

A camera only reaches the monitoring center after its device is connected with a credential. Sign in as the sample admin, open **Pontos** and choose **Adicionar** for a new camera, or **Conectar** under one that is offline. Confirm with the PIN (the sample admin's e-mail, password and PIN are in `apps/supabase/seed.sql`) and copy the credential.

Open `/node.html`, paste the credential and choose the camera. Keep the page visible: a hidden page pauses the detection. A second camera on the same computer uses a second window, with its own credential.

**6. Run the tests**

```bash
pnpm test      # TypeScript (Vitest)
pnpm db:test   # Database and access rules (pgTAP), with the local Supabase running
pytest         # Python, from packages/sfh-detector/python
```

## Documentation

- [Architecture decision records](docs/adrs/README.md): every decision, the options considered and the consequences.
- [Diagrams](docs/diagrams/): use cases, alert flow (trigger, handling and failures), database, packages, deployment and the detector's states.
- [Contributing](CONTRIBUTING.md): Conventional Commits, scopes and how ADRs are added.

## License

Havn is open source under the [Apache License 2.0](LICENSE). You can use, change and share the code, keeping the license and the [notice](NOTICE). The name "Havn" and its logo are not covered by the license.

<p align="center">
  <img src="docs/assets/havn-app-icon.svg" alt="Havn" width="56">
</p>
