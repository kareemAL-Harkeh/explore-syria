# Editorial and tourism content: migration plan

## Current state

Some content is already managed through PostgreSQL entities and the Admin UI (regions, cities, places, hotels and car rentals). Other content is hard-coded in the frontend, including:

- `frontend/client/src/data/heroStories.ts`
- `frontend/client/src/data/seasonalRecommendations.ts`
- `frontend/client/src/data/localImages.ts`
- City-specific editorial text and fallback image lists in `pages/city-detail.tsx`

These local files are useful fallbacks while the CMS is incomplete, but they should not become a second competing source of truth for content that administrators need to update.

## Recommended target model

Introduce the following backend-managed content records in a later migration:

### EditorialStory

- `Id`, `Title`, `Description`, `ImageUrl`, `RegionId` (optional), `CityId` (optional)
- `DisplayOrder`, `IsPublished`, `CreatedAt`, `UpdatedAt`

### SeasonalRecommendation

- `Id`, `Name`, `Description`, `Tag`, `Season` (Summer/Winter/Spring/Autumn)
- `RegionId` or `CityId` (optional), `ImageUrl` (optional), `IsPublished`, `DisplayOrder`

### TourismArticle / HeritageItem

- `Id`, `Title`, `Slug`, `Summary`, `Body`, `CoverImageUrl`
- `RegionId` / `CityId` (optional), `Category`, `IsPublished`, `PublishedAt`

## Migration order

1. Add entities, EF configurations, migration and read endpoints.
2. Add Admin CRUD screens and server-side validation.
3. Add React Query hooks and typed DTOs.
4. Migrate the existing local arrays into database seed data without changing their wording silently.
5. Keep local fallback data only for loading/error states, and label fallback content in code.
6. Remove duplicate hard-coded content after the API has been verified in production.

Do not delete the current local content before the migration and seed data are verified. This project patch intentionally documents this work rather than inventing a schema migration without running the .NET toolchain.
