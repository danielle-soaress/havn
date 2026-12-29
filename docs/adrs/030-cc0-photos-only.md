# ADR-030: CC0 photos only

- **Status:** Accepted
- **Date:** 2026-12-29
- **Decided by:** Dani

## Context

The website uses photos behind its titles and on the access pages. The repository is public and open source, so each photo is also handed to anyone who copies the project, and its license has to allow that.

CC0 is a public domain dedication: the author gives up the copyright, and the photo can be used, edited and shared without conditions.

This is about the website's photos, not about the snapshots of an alert.

## Options considered

- **A) Photos under the Pexels license:** free and with a wide choice, but with its own rules, such as not selling unaltered copies and not republishing on other photo sites. Whoever copies the repository would have to follow them.
- **B) CC0 photos only:** no conditions for us or for whoever copies the project, but there are fewer photos to choose from.

## Decision

**B: every photo on the website is CC0.** The rules for adding one:

- **No recognizable faces.** Nobody in a photo agreed to appear next to the subject of violence against women.
- **No readable company logos.** They are painted over or cropped out, so that no company looks like a customer. CC0 covers the photographer's rights, not the brands in the photo.
- **Author and source go in [`CREDITS.md`](../../apps/web/src/pages/CREDITS.md).** CC0 does not ask for credit, but the list is how we show where each photo came from.
- **The date counts when a site changed its license.** Unsplash, for example, was CC0 only until June 5, 2017. A photo from before the change is accepted, with a link to an archived page as proof.

The Havn name, logo and butterfly are not CC0: they stay outside the project's license, as the [`NOTICE`](../../NOTICE) says.

## Consequences

- Anyone can reuse the project's photos without checking another license.
- Finding a photo takes longer. Most free photo sites today use their own license, so many good photos are left out.
- Adding a photo includes checking its date and license, not only downloading it.
- A photo taken for Havn also needs its author to release it as CC0.
