# Editorial and tourism content: current state

## Database-managed homepage content (implemented)

Homepage hero stories and seasonal recommendations are now stored in PostgreSQL through the `SiteContents` table and managed from **Admin → Content**.

- `HeroStory`: title, description, accent, image URL, optional region, display order and publish state.
- `SeasonalRecommendation`: title/name, description, tag, season (`summer` or `winter`), optional image/region, display order and publish state.

The first migration seeds the previous homepage copy once through `SiteContentSeeder`; the seeder does not overwrite admin edits.

Public read endpoints:

- `GET /api/content/hero-stories`
- `GET /api/content/seasonal-recommendations?season=summer`
- `GET /api/content/seasonal-recommendations?season=winter`

Admin CRUD endpoints:

- `GET /api/admin/content`
- `POST /api/admin/content`
- `PUT /api/admin/content/{id}`
- `DELETE /api/admin/content/{id}`

## Remaining editorial work

- `data/localImages.ts` still contains fallback image mappings used by some existing pages. These are presentation fallbacks, not the source of homepage editorial copy.
- City detail copy and some timeline/craft/heritage content remain static. They can be migrated in a later CMS iteration without blocking the current homepage content management.
- Tourism articles and heritage items are not part of this migration.
