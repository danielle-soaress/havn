# ADR-027: Pages grouped by section

- **Status:** Accepted
- **Date:** 2026-12-26
- **Decided by:** Dani

## Context

ADR-021 put each HTML page in its own folder in `pages/`. With the website and its access pages, `pages/` grew to nine folders side by side, with nothing showing which ones belong together. Components used only by the website or only by the access pages sat in `shared/components/`, mixed with the monitoring center's.

The prototype already groups its screens by section: the landing pages, then sign in and sign-up.

## Options considered

The name of the website's section:

- **A) `landing/`:** the word the prototype uses.
- **B) `site/`:** matches the `Site*` components, but the monitoring center is part of the site too.
- **C) `home/`:** familiar, but it would hold a `home/` page inside it.

## Decision

Group pages by section, and name the website's section **`landing/` (A)**:

```
pages/
├── landing/
│   ├── components/             used by more than one landing page
│   ├── home/
│   ├── about/
│   ├── contribute/
│   └── use/
├── access/
│   ├── components/             used by more than one access page
│   ├── sign-in/
│   ├── organization-sign-up/
│   └── demo-sign-up/
├── monitoring-center/
└── node/
```

- A section holds its pages and a `components/` folder for what they share.
- A page imports from itself, from its own section's `components/`, from `domain/` and from `shared/`. It never imports from another page or another section.
- `shared/components/` is for components that no single section owns.
- A section with a single page has no extra level: `monitoring-center/` and `node/` stay as they are.

## Consequences

- Page addresses do not change: they come from the `.html` files, not from these folders.
- Replaces ADR-021's rule that each folder in `pages/` is one HTML page; the rest of ADR-021 stands.
- A component that a second section needs moves to `shared/components/`.
