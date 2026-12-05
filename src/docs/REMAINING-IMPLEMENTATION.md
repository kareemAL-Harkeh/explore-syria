# Explore Syria – Remaining Implementation

This document records the current implementation state of the previously deferred work areas.

## 1. Authentication: HttpOnly JWT cookie

- `POST /api/auth/login` writes the signed JWT into the `explore_syria_auth` cookie (`HttpOnly`, `SameSite=Lax`, `Secure` outside Development).
- The login response no longer returns the JWT.
- `GET /api/auth/me` is the source of truth for the current user.
- `POST /api/auth/logout` clears the auth cookie.
- The browser no longer reads or stores JWTs in localStorage. The old `interactive_map_jwt` key is removed on the first auth refresh; existing users need to sign in again after deploying this change.
- The JWT bearer handler reads the HttpOnly cookie. Authorization headers remain supported for trusted non-browser clients.
- Unsafe cookie-session browser requests require the double-submit `XSRF-TOKEN` / `X-XSRF-TOKEN` pair. Login/register requests also require it to prevent login CSRF. The Axios client obtains the token from `GET /api/auth/csrf` before the first unsafe request.

**Deployment note:** The supported deployment is same-origin (the API serves the React SPA, or the Vite dev server proxies `/api`). A separately hosted frontend needs an additional shared-domain CSRF-cookie/token design and explicit CORS configuration.

## 2. Admin page decomposition

The main `pages/admin.tsx` delegates its data tabs to independent components:

- `components/admin/RegionsTab.tsx`
- `components/admin/CitiesTab.tsx`
- `components/admin/PlacesTab.tsx`
- `components/admin/HotelsTab.tsx`
- `components/admin/CarRentalsTab.tsx`
- `components/admin/UsersTab.tsx`

Shared props/types live in `AdminTabTypes.ts`. Seasonal recommendations and post reports have their own panels.

## 3. Database-managed seasonal recommendations

The homepage fetches seasonal recommendations from:

- `GET /api/content/seasonal-recommendations?season=summer`
- `GET /api/content/seasonal-recommendations?season=winter`

Administrators manage these records from **Admin → Content** through:

- `GET /api/admin/content`
- `POST /api/admin/content`
- `PUT /api/admin/content/{id}`
- `DELETE /api/admin/content/{id}`

Homepage Hero Stories have been retired and are intentionally absent from the homepage, API, Admin content form and current DTOs. The old static `heroStories.ts` file is deleted. On startup after this cleanup, `SiteContentSeeder` removes old `HeroStory` rows while preserving seasonal recommendations.

## 4. Community features

### Follows

- `GET /api/users/{id}/follow`
- `POST /api/users/{id}/follow`
- `DELETE /api/users/{id}/follow`

The profile page shows follower/following counts and a Follow/Unfollow action. Self-follow is rejected and the database composite key prevents duplicate relationships.

### Image uploads

- `POST /api/uploads/post-image` accepts JPEG, PNG and WebP images up to 5 MB.
- The API checks the file signature, ignores the supplied filename, generates a random filename and stores it under `wwwroot/uploads/posts`.
- The response returns a relative URL such as `/uploads/posts/<random-name>.jpg`.
- The post forms on the feed and influencer profile use this uploader.

**Hosting note:** Local `wwwroot` storage is suitable for local development and servers with persistent disks. For ephemeral/container/serverless hosting, mount a persistent volume or replace the local file writer with object storage.

### Post reports

- `POST /api/posts/{postId}/reports` accepts one report per user per post.
- The API validates allowed reason codes, blocks self-reporting and stores reports as `Pending`.
- Admin review endpoints: `GET /api/admin/reports?status=Pending|Reviewed|Dismissed|All` and `PATCH /api/admin/reports/{id}` with `{ "status": "Reviewed" | "Dismissed" }`.
- Admin → Reports provides the review UI.

## Database migration

The EF Core migration:

`20261201000000_AddCommunityAndSiteContent`

creates `UserFollows`, `PostReports` and `SiteContents`, with indexes and foreign keys. In Development, startup auto-migration applies pending migrations. In Production, apply migrations before deployment or explicitly enable `Database__AutoMigrate=true` for a controlled deployment window.

If applying manually from `src/backend/`:

```bash
dotnet ef database update --project Explorer.Infrastructure --startup-project Explorer.Api
```

Ensure the .NET 10 SDK, EF Core CLI tool, `ConnectionStrings__Default` and `Jwt__Key` are configured.

## Verification checklist

- [ ] Run `npm ci`, `npm run check` and `npm test` from `src/frontend/`.
- [ ] Run `dotnet test Explorer.Tests/Explorer.Tests.csproj` from `src/backend/`.
- [ ] Apply pending database migrations.
- [ ] Test login, page refresh, logout and expiry; verify the auth JWT is HttpOnly and absent from localStorage.
- [ ] Test follow/unfollow with two accounts.
- [ ] Upload JPEG, PNG, WebP, invalid file and >5 MB file.
- [ ] Submit a report, then review/dismiss it from Admin.
- [ ] Edit a summer/winter recommendation in Admin → Content and verify the homepage updates.
- [ ] Verify no Hero Stories section, API route or Admin content option remains.
