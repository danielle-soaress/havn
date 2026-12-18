# ADR-001: Front-end organization

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decided by:** Dani

## Context

The website has three parts: the landing page, the monitoring center and the web node (camera detection). HostGator Plan P only serves static files, and the web node loads about 8 MB of model.

## Options considered

- **A) Single-page application (SPA):** one page that switches screens by route. Every page downloads all the code unless it is split, and HostGator needs an `.htaccess` fallback.
- **B) Multi-page with Vite:** `index.html`, `monitoring-center.html` and `node.html`, each with its own code and shared modules.

## Decision

**B, multi-page with Vite.** Each page only downloads its own code, with no router and no server fallback, in a single build and deploy.

## Consequences

- Each page is a Vite entry point; common code lives in shared modules.
- A future link such as `/track/:token` can become `track.html?t=...`, still without a fallback.
