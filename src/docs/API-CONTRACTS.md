# Explore Syria – API Contracts

This document summarizes the API routes currently implemented by the ASP.NET Core controllers. Controller actions and request/response DTOs are the source of truth. In Development, use the generated OpenAPI document at `/openapi` and Scalar at `/scalar` for the full schemas.

**Base path:** `/api`

## Public discovery endpoints

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/regions` | Public | List regions |
| GET | `/regions/{id}` | Public | Get one region |
| GET | `/cities` | Public | List cities |
| GET | `/cities/{id}` | Public | Get one city |
| GET | `/cities/region/{regionId}` | Public | List cities in a region |
| GET | `/places` | Public | Search/filter/paginate places using `GetPlacesQuery` |
| GET | `/places/{id}` | Public | Get one place |
| GET | `/places/region/{regionId}` | Public | List places in a region |
| GET | `/cities/{cityId}/hotels` | Public | List hotels in a city |
| GET | `/cities/{cityId}/car-rentals` | Public | List car rentals in a city |
| GET | `/posts?page={page}&pageSize={pageSize}` | Public | List posts; authenticated requests can include the current user's like state |
| GET | `/content/seasonal-recommendations?season=summer` | Public | List published summer recommendations |
| GET | `/content/seasonal-recommendations?season=winter` | Public | List published winter recommendations |

`GET /places` uses the query properties defined by `GetPlacesQuery`, including search, city/region/category filters, sorting and pagination. Check that query type or the generated OpenAPI schema for exact property names.

## Authentication and CSRF

Browser authentication uses a signed JWT in the `explore_syria_auth` cookie. The cookie is `HttpOnly`; the login response returns user information, **not the JWT**.

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/auth/csrf` | Anonymous | Issues the readable `XSRF-TOKEN` cookie |
| POST | `/auth/register` | Anonymous + CSRF | Register a regular user |
| POST | `/auth/login` | Anonymous + CSRF | Authenticate and set the HttpOnly auth cookie |
| POST | `/auth/logout` | Anonymous | Clear the auth cookie |
| GET | `/auth/me` | Authenticated | Return the current authenticated user |

Typical successful login response:

```json
{
  "userId": "user-id",
  "fullName": "User Name",
  "role": "User"
}
```

The response intentionally contains no access token.

Unsafe browser requests protected by the cookie session require the double-submit CSRF pair: the `XSRF-TOKEN` cookie and matching `X-XSRF-TOKEN` request header. The Axios client obtains the token from `/auth/csrf` before its first unsafe request. Trusted non-browser clients may use the supported Bearer-token flow.

## User profiles and follows

All routes in this section require authentication.

| Method | Route | Purpose |
|---|---|---|
| GET | `/users/{id}` | Get a user profile; `me` resolves to the current user |
| PATCH | `/users/{id}` | Update own profile; Admin may update another user's profile |
| GET | `/users/{id}/follow` | Get follow status, follower count and following count |
| POST | `/users/{id}/follow` | Follow a user |
| DELETE | `/users/{id}/follow` | Unfollow a user |

A regular user may update only their own profile. The API hides another user's email from non-admin viewers. A user cannot follow themselves; duplicate follows are avoided.

## Posts, likes, comments and reports

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/posts` | Public | List posts |
| POST | `/posts` | Admin or Influencer | Create a post |
| PUT | `/posts/{id}` | Admin or Influencer | Update a post; ownership/role rules are enforced by the command handler |
| DELETE | `/posts/{id}` | Admin or Influencer | Delete a post; ownership/role rules are enforced by the command handler |
| POST | `/posts/{id}/comments` | Authenticated | Add a comment |
| POST | `/posts/{id}/like` | Authenticated | Toggle the current user's like |
| DELETE | `/posts/{id}/comments/{commentId}` | Authenticated | Delete a comment subject to ownership/admin rules |
| POST | `/posts/{postId}/reports` | Authenticated | Submit a report against another user's post |

A report accepts `reason` and optional `details`. Supported reason codes are `Spam`, `Harassment`, `FalseInformation`, `InappropriateContent`, `Copyright` and `Other`. The API rejects self-reports, duplicate reports by the same reporter for the same post, invalid reasons and details longer than 1,000 characters.

## Image uploads

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/uploads/post-image` | Admin or Influencer | Cover image of a story |
| POST | `/uploads/content-image?kind=places\|hotels\|cities\|regions\|content` | Admin | Photos of places, hotels, cities, regions and seasonal content |
| POST | `/uploads/review-image` | Authenticated (rate limited: 30 / minute / IP) | Photo attached to a review |

All three take multipart form data with the field name `file`. They accept JPEG, PNG or WebP images up to 5 MB. The server validates the file signature, generates its own filename and stores the file under `wwwroot/uploads/{posts|places|hotels|cities|regions|content|reviews}`. The response is `{ "imageUrl": "/uploads/...", "fileName": "..." }` (no user information is returned).

The current implementation uses local disk storage. Production deployments with ephemeral containers/serverless filesystems must mount a persistent volume for `wwwroot/uploads` or move to object storage.

## Favourites

All routes require authentication. `type` is `places` or `hotels`.

| Method | Route | Purpose |
|---|---|---|
| GET | `/favorites/ids` | `{ places: string[], hotels: string[] }` - ids only, used to paint the heart buttons |
| GET | `/favorites` | `{ places: PlaceDto[], hotels: HotelDto[] }`, newest first |
| PUT | `/favorites/{type}/{id}` | Save an item (idempotent). `404` when the item does not exist |
| DELETE | `/favorites/{type}/{id}` | Remove an item (idempotent) |

## Reviews

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/reviews?targetType=places\|hotels&targetId={id}&page=1&pageSize=10` | Public | `{ summary: { average, count, distribution[5] }, items, pageNumber, pageSize, totalCount, totalPages, myReview }` |
| POST | `/reviews` | Authenticated | Create the caller's review or replace it (one review per user per item) |
| DELETE | `/reviews/{id}` | Owner or Admin | Delete a review and its photos |

`POST /reviews` body: `{ targetType, targetId, rating (1-5), comment? (max 2000), imageUrls[] (max 4) }`. Photos must be URLs returned by `/uploads/review-image` (they start with `/uploads/reviews/`); external URLs are rejected.

## Trip planner

All routes require authentication and only ever return the caller's own trips (another user's trip answers `404`).

| Method | Route | Purpose |
|---|---|---|
| GET | `/trips` | The caller's trips with `stopCount` and `dayCount` |
| POST | `/trips` | Create a trip `{ title, description? }` (max 50 trips per user) |
| GET | `/trips/{id}` | Trip with its stops, each with the full `PlaceDto` |
| PUT | `/trips/{id}` | Update title and description |
| DELETE | `/trips/{id}` | Delete the trip |
| PUT | `/trips/{id}/stops` | Replace the whole itinerary `{ stops: [{ placeId, dayNumber, note? }] }`; list order is the order inside each day |
| POST | `/trips/{id}/stops` | Append one stop `{ placeId, dayNumber?, note? }` (`409` when the place is already on that day) |

Limits: 30 days, 100 stops per trip, notes up to 500 characters.

## Notifications

All routes require authentication. Notifications are created for likes, comments and new followers (never for a user's own actions; a like or follow notifies once per person).

| Method | Route | Purpose |
|---|---|---|
| GET | `/notifications?page=1&pageSize=20&unreadOnly=false` | Paged list plus `unreadCount` |
| GET | `/notifications/unread-count` | `{ count }` - polled by the navigation bell |
| POST | `/notifications/{id}/read` | Mark one as read |
| POST | `/notifications/read-all` | Mark all as read |
| DELETE | `/notifications/{id}` | Delete one |

## Search

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/search?q=&type=all\|places\|cities\|regions\|hotels\|posts&page=1&pageSize=12` | Public | Paged results of the site-wide search |

The term needs at least 2 characters (shorter terms return an empty result) and matching is case-insensitive over names (English and Arabic) and descriptions; exact and prefix matches rank first. The response contains `counts` per type (for the result tabs), `items` (`type`, `id`, `title`, `titleArabic`, `subtitle`, `subtitleArabic`, `snippet`, `imageUrl`, `url`) and the paging fields.

## SEO endpoints (served by the API, not under `/api`)

| Route | Purpose |
|---|---|
| `/robots.txt` | Crawler rules and the sitemap location |
| `/sitemap.xml` | Home, listing pages, every governorate, city and place |
| any page route | `index.html` rendered per request with the right `<title>`, description, canonical URL, Open Graph / Twitter tags and JSON-LD; unknown places/cities/regions answer with a real `404` |

Set `Seo__SiteUrl` (for example `https://explore-syria.example`) in production so canonical links and the sitemap use the public address.

## Admin endpoints

All routes in this section require the `Admin` role unless otherwise noted.

| Method | Route | Purpose |
|---|---|---|
| POST / PUT / DELETE | `/regions` and `/regions/{id}` | Manage regions |
| POST / PUT / DELETE | `/cities` and `/cities/{id}` | Manage cities |
| POST / PUT / DELETE | `/places` and `/places/{id}` | Manage places |
| POST / PUT / DELETE | `/hotels` and `/hotels/{id}` | Manage hotels |
| POST / PUT / DELETE | `/car-rentals` and `/car-rentals/{id}` | Manage car-rental providers |
| GET | `/admin/users` | List users |
| GET / PATCH / DELETE | `/admin/users/{id}` | Read, update or delete a user |
| PATCH | `/admin/users/{id}/role` | Change a user's role |
| GET | `/admin/content` | List seasonal recommendation records |
| POST | `/admin/content` | Create a seasonal recommendation |
| PUT | `/admin/content/{id}` | Update a seasonal recommendation |
| DELETE | `/admin/content/{id}` | Delete a seasonal recommendation |
| GET | `/admin/reports?status=Pending` | List reports; supports `Pending`, `Reviewed`, `Dismissed` or `All` |
| PATCH | `/admin/reports/{id}` | Set report status to `Reviewed` or `Dismissed` |

Hotel requests take flat `latitude` / `longitude` and an optional `imageUrl` (an uploaded `/uploads/...` path or an `http(s)` address). Place requests take optional `imageUrl`, `latitude` and `longitude`.

The content request supports `title`, `description`, optional `tag`, `imageUrl`, `season` (`summer` or `winter`), optional `regionId`, `sortOrder` and `isPublished`. `contentType` is no longer accepted: all records managed by this endpoint are seasonal recommendations.

## Homepage content scope

Homepage Hero Stories are intentionally retired and are not part of the current application contract. The following have been removed:
- The static `heroStories.ts` data file.
- The `GET /api/content/hero-stories` endpoint.
- Hero Story choices and fields in Admin → Content.
- Hero Story seed records and the corresponding TypeScript DTO.

Seasonal recommendations remain database-managed and are displayed on the homepage.

## Frontend/backend contract maintenance

- Keep frontend DTOs in `src/frontend/client/src/types/dtos.ts` aligned with backend response shapes.
- Keep this document aligned with controller routes and request records.
- When changing a route or DTO, update/add a test and check the Development OpenAPI document.
- Do not document the JWT as a JSON login response value; it is set as an HttpOnly cookie.

## Test commands

From `src/frontend/`:

```bash
npm ci
npm run check
npm test
```

From `src/backend/`:

```bash
dotnet test Explorer.Tests/Explorer.Tests.csproj
```
