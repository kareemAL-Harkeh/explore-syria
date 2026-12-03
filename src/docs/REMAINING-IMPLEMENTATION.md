# Explore Syria – Remaining Implementation

This release completes the four previously deferred work areas on top of the accepted first update.

## 1. Authentication: HttpOnly JWT cookie

- `POST /api/auth/login` now writes the signed JWT into the `explore_syria_auth` cookie (`HttpOnly`, `SameSite=Lax`, `Secure` outside Development).
- The login response no longer returns the JWT.
- `GET /api/auth/me` remains the source of truth for the current user.
- `POST /api/auth/logout` clears the auth cookie.
- The browser no longer reads or stores JWTs in localStorage. The old `interactive_map_jwt` key is removed on the first auth refresh; existing users will need to sign in again after deploying this change.
- The JWT bearer handler reads the HttpOnly cookie. Authorization headers remain supported for trusted non-browser clients.
- Unsafe cookie-session browser requests require the double-submit CSRF pair: readable `XSRF-TOKEN` cookie + `X-XSRF-TOKEN` header. Login/register requests also require it to prevent login CSRF. The Axios client obtains the token from `GET /api/auth/csrf` before the first unsafe request. Trusted non-browser clients using only `Authorization: Bearer` remain supported without the browser CSRF pair.

**Deployment note:** The supported deployment is same-origin (the API serves the React SPA, or the Vite dev server proxies `/api`). A separately hosted frontend—even on a sibling subdomain—needs an additional shared-domain CSRF-cookie/token design and explicit CORS configuration; do not deploy cross-origin without that follow-up.

## 2. Admin page decomposition

The main `pages/admin.tsx` now delegates each data tab to its own component:

- `components/admin/RegionsTab.tsx`
- `components/admin/CitiesTab.tsx`
- `components/admin/PlacesTab.tsx`
- `components/admin/HotelsTab.tsx`
- `components/admin/CarRentalsTab.tsx`
- `components/admin/UsersTab.tsx`

Shared props/types live in `AdminTabTypes.ts`. Homepage editorial content and post reports have their own panels as well.

## 3. Database-managed homepage content

The old static `heroStories.ts` and `seasonalRecommendations.ts` files have been removed from the runtime path. Homepage stories and seasonal recommendations are fetched from:

- `GET /api/content/hero-stories`
- `GET /api/content/seasonal-recommendations?season=summer`
- `GET /api/content/seasonal-recommendations?season=winter`

Administrators manage the records from **Admin → Content** through:

- `GET /api/admin/content`
- `POST /api/admin/content`
- `PUT /api/admin/content/{id}`
- `DELETE /api/admin/content/{id}`

`SiteContentSeeder` inserts the previous homepage copy into the database once, only when the table is empty. Later edits are database-backed and do not get overwritten by the seeder.

## 4. Community features

### Follows

- `GET /api/users/{id}/follow`
- `POST /api/users/{id}/follow`
- `DELETE /api/users/{id}/follow`

The profile page now shows follower/following counts and a Follow/Unfollow action. Self-follow is rejected and the database composite key prevents duplicate relationships.

### Image uploads

- `POST /api/uploads/post-image` accepts JPEG, PNG, and WebP images up to 5 MB.
- The API checks the file signature, ignores the supplied filename, generates a random filename, and stores it under `wwwroot/uploads/posts`.
- The response returns a relative URL such as `/uploads/posts/<random-name>.jpg`.
- The post forms on the feed and influencer profile use this uploader.

**Hosting note:** Local `wwwroot` storage is suitable for local/dev and servers with persistent disks. For ephemeral/container/serverless hosting, mount a persistent volume or replace the local file writer with object storage before launch; uploaded files must not be expected to survive container replacement otherwise.

### Post reports

- `POST /api/posts/{postId}/reports` accepts one report per user per post.
- The API validates allowed reason codes, blocks self-reporting, and stores reports as `Pending`.
- Admin review endpoints: `GET /api/admin/reports?status=Pending|Reviewed|Dismissed|All` and `PATCH /api/admin/reports/{id}` with `{ "status": "Reviewed" | "Dismissed" }`.
- Admin → Reports provides the review UI.

## Database migration

A new EF Core migration is included:

`20261201000000_AddCommunityAndSiteContent`

It creates `UserFollows`, `PostReports`, and `SiteContents`, with indexes and foreign keys. In Development, the existing startup auto-migration behavior applies it automatically. In Production, either run the migration before deployment or explicitly enable `Database__AutoMigrate=true` for a controlled deployment window.

If applying manually from the repository root:

```bash
dotnet ef database update \
  --project backend/Explorer.Infrastructure \
  --startup-project backend/Explorer.Api
```

Ensure the .NET 10 SDK and EF Core CLI tool are installed, and that `ConnectionStrings__Default` and `Jwt__Key` are configured.

## Verification checklist

- [ ] Run `npm ci` in `frontend`.
- [ ] Run `npm run check` and `npm test` in `frontend`.
- [ ] Run `dotnet test` for `backend/Explorer.Tests`.
- [ ] Apply the new database migration.
- [ ] Test login, page refresh, logout, and expiry using browser DevTools; verify the auth JWT is HttpOnly and absent from localStorage.
- [ ] Test follow/unfollow with two accounts.
- [ ] Upload JPEG, PNG, WebP, invalid file, and >5 MB file.
- [ ] Submit a report, then review/dismiss it from the Admin panel.
- [ ] Edit a hero story and seasonal recommendation in Admin → Content and verify the homepage updates.
