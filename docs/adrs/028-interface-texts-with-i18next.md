# ADR-028: Interface texts with i18next

- **Status:** Accepted
- **Date:** 2026-12-26
- **Decided by:** Dani

## Context

The website's texts were written inside the components: about 250 texts in 51 files. Changing one meant finding the component that shows it, the same text was repeated in several places, and adding a second language would mean editing every screen.

## Options considered

How texts are looked up:

- **A) Our own library:** JSON files with a key and a value, and our own code to read them. No dependency, but plurals, formatted text and missing keys become code to maintain.
- **B) i18next, with react-i18next:** the same JSON files, read by a well-known library that already covers those cases. Adds a dependency to every page.

How the files are split:

- **C) One file per section and language:** each page can load only its own texts, but there are many small files.
- **D) One file per language:** everything in one place and easy to compare between languages. Every page loads all the texts.

## Decision

**B and D.**

```
src/shared/i18n/
├── i18n.ts          sets up i18next
├── i18next.d.ts     lets TypeScript check the keys
└── pt-BR.json       every text, grouped by section
```

- The top-level keys are `common` and the sections of `pages/`: `landing`, `access`, `monitoringCenter` and `node`. Keys are in English, as all code.
- **Portuguese only for now.** English comes later as `en.json`, with the same keys.
- Components never hold text. `domain/` never returns text for the screen; it returns data, and the page picks the text.
- Dates and numbers follow the language set in i18next.
- Names typed by customers, such as units and points, are data and are not translated.

## Consequences

- The build fails when a screen uses a key that does not exist, and a test checks that every language has the same keys.
- Adding a language means adding its file, a way to choose it, and a check that the texts fit each screen.
- Page titles and descriptions are in the `.html` files, outside i18next. They need their own solution when a second language arrives.
- If the file grows too large, it can be split by section without renaming the keys.
