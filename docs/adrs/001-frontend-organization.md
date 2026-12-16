# ADR-001: Front-end organization

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

The Havn website has three parts: the landing page, the operator's monitoring center and the web node (detection through the browser camera). Hosting is HostGator Plan P, which only serves static files. The web node already loads about 8 MB of model.

## Options considered

- **A) A single SPA** with routes (`/node`, `/central`, `/pitch`) and a fallback in `.htaccess`.
- **B) Multi-page with Vite** (`index.html`, `node.html`, `central.html`), each page with its own JS and shared modules.
- **C) Two separate projects**, with two builds and two deploys.

## Decision

**B, multi-page with Vite.**

- The node does not download the monitoring center's code, and the monitoring center does not download the node's.
- No router and no fallback rule on the server.
- A single build and a single deploy.

## Consequences

- Each page is a Vite entry point; common code lives in shared modules.
- A future link such as `/track/:token` can become `track.html?t=...`, still without a fallback.
