# Explore Syria – Improvement Pass 1

This patch keeps the existing React + ASP.NET Core architecture and extends it rather than replacing it.

## Implemented

### Existing technical issues
- City, hotel and car-rental queries now preserve API errors instead of silently converting failures into `null` or empty arrays.
- City, hotel and car-rental sections show retry actions when their API request fails.
- Added browser security headers and a production CSP.
- Added safe image URL resolution to reject executable URL schemes.
- Updated Region and City TypeScript DTOs to include the `geoLocation` object returned by the API.
- Added a typed API contract reference and a content migration plan for frontend-only editorial data.
- Added a backend domain test project with Place validation tests.
- Extracted the Admin toolbar and Admin data error state into separate components; the remaining tab panels are still in `pages/admin.tsx` and should be extracted in a later refactor.

### First feature group
- Added a place details route at `/places/:id`, backed by the existing `GET /api/places/{id}` endpoint.
- Place cards in the Places page and City page now open the place details route.
- Added a map/list toggle to the Places page. The map shows only places with saved coordinates; no coordinates are guessed.
- Added governorate filtering to the Places page. This is supported end-to-end by the new optional `regionId` query parameter in `GetPlacesQuery` and `IPlaceRepository`.
- Added Arabic labels for the current place categories, including religious and museum categories already offered by the Admin form.
- Hotel and car-rental cards now expose direct phone links and map directions when contact/location data is present.
- Posts now show API errors and retry actions, link a post's governorate badge to its region page, and use safe image fallback behavior. The existing governorate filter variable was renamed to match what it actually filters.

## Not fully completed in this pass
- JWTs are still stored in `localStorage`. The security review documents why and describes the complete HttpOnly-cookie + CSRF migration needed; it was not partially implemented because the current frontend auth state is synchronously derived from the bearer token.
- Editorial content in `heroStories.ts`, `seasonalRecommendations.ts` and city copy is still local. The database entities, migrations, endpoints and Admin screens need a coordinated CMS change; a migration plan is included.
- `pages/admin.tsx` is smaller and has extracted shared pieces, but each entity tab still needs its own component.
- Post image upload, user following, saved posts, and content reporting need storage/schema/API work and are not represented as complete features here.

## Validation status
- Syntax transpilation passed for the changed TypeScript/TSX files.
- Package JSON and .NET project XML parse checks passed.
- Full `npm run check`, `npm test`, `npm run build`, and `dotnet test` could not be run in the editing environment: dependency installation timed out and the .NET SDK is not installed there. Run the commands in `docs/API-CONTRACTS.md` on a development machine before merging.
