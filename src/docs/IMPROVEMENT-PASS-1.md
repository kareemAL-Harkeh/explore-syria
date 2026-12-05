# Improvement Pass 1

This document is a historical record of the first improvement pass. Some items described here were completed or later changed.

## Historical implementation notes

- Browser authentication was subsequently migrated from localStorage JWT storage to an HttpOnly cookie with CSRF protection. See `SECURITY-REVIEW.md` and `REMAINING-IMPLEMENTATION.md`.
- Homepage seasonal recommendations are database-managed and editable from Admin → Content.
- Homepage Hero Stories were later discontinued. Do not treat the old `heroStories.ts` data or the former HeroStory database content as an active feature.
- The admin page was further decomposed into independent tab components.
- Community capabilities (follows, post image uploads and post reports) were subsequently implemented.

For the current implementation state, use `REMAINING-IMPLEMENTATION.md` and `API-CONTRACTS.md`, not this historical log.
