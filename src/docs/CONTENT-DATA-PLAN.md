# Editorial and tourism content: current state

## Database-managed seasonal recommendations

Summer and winter destination recommendations are stored in PostgreSQL through the `SiteContents` table and managed from **Admin → Content**.

Each record contains:
- Destination title and description.
- Optional tag and image URL.
- Season (`summer` or `winter`).
- Optional region ID.
- Display order and publish state.

Public read endpoints:

- `GET /api/content/seasonal-recommendations?season=summer`
- `GET /api/content/seasonal-recommendations?season=winter`

Admin CRUD endpoints:

- `GET /api/admin/content`
- `POST /api/admin/content`
- `PUT /api/admin/content/{id}`
- `DELETE /api/admin/content/{id}`

The Admin content endpoint now manages seasonal recommendations only. It no longer accepts a generic content type.

## Retired homepage Hero Stories

Homepage Hero Stories were deliberately discontinued. They are not rendered on the homepage and are not managed in the Admin panel.

The cleanup removes:
- `src/frontend/client/src/data/heroStories.ts`.
- The `GET /api/content/hero-stories` route.
- The HeroStory option and fields from Admin → Content.
- The `HeroStoryDto` frontend type.
- HeroStory seed records from the startup seeder.

On the first application startup after deploying this cleanup, the seeder removes existing `HeroStory` rows from `SiteContents` while preserving existing seasonal recommendations. If the table is otherwise empty, it seeds the seasonal recommendations.

## Remaining editorial work

- `data/localImages.ts` still contains fallback image mappings used by some existing pages. These are presentation fallbacks, not the source of seasonal homepage copy.
- City detail copy and some timeline/craft/heritage content remain static. They can be migrated in a later CMS iteration.
- Tourism articles and heritage items are not part of this content feature.
