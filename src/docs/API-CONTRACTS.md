# Explore Syria – API Contracts

This document records the API surface currently implemented by the ASP.NET Core controllers. The controllers and their request/response DTOs remain the source of truth; this file is a human-readable contract, not a replacement for OpenAPI.

Base path: `/api`

## Public read endpoints

| Method | Route | Purpose |
|---|---|---|
| GET | `/regions` | List regions with their related data as returned by `RegionDto` |
| GET | `/regions/{id}` | Get one region |
| GET | `/cities` | List cities |
| GET | `/cities/{id}` | Get one city; city response includes places |
| GET | `/cities/region/{regionId}` | List cities in a region |
| GET | `/places` | Filter and paginate places using `GetPlacesQuery` (`searchTerm`, `cityId`, `regionId`, `category`, sorting and pagination) |
| GET | `/places/{id}` | Get one place with city and region names |
| GET | `/places/region/{regionId}` | List places in a region |
| GET | `/cities/{cityId}/hotels` | List hotels for a city |
| GET | `/cities/{cityId}/car-rentals` | List car-rental providers for a city |
| GET | `/posts` | List posts |

## Authentication

| Method | Route | Access |
|---|---|---|
| POST | `/auth/register` | Anonymous |
| POST | `/auth/login` | Anonymous; returns a JWT in the current implementation |
| GET | `/auth/me` | Authenticated |

## Authenticated profile endpoint

| Method | Route | Access |
|---|---|---|
| GET / PATCH | `/users/{id}` or `/users/me` | Authenticated; users can update their own profile, Admin can update others |

## Admin / authenticated write endpoints

| Method | Route | Access |
|---|---|---|
| POST / PUT / DELETE | `/regions` and `/regions/{id}` | Admin |
| POST / PUT / DELETE | `/cities` and `/cities/{id}` | Admin |
| POST / PUT / DELETE | `/places` and `/places/{id}` | Admin |
| POST / PUT / DELETE | `/hotels` and `/hotels/{id}` | Admin |
| POST / PUT / DELETE | `/car-rentals` and `/car-rentals/{id}` | Admin |
| POST / PUT / DELETE | `/posts` and `/posts/{id}` | Admin or Influencer (controller policy) |
| POST | `/posts/{id}/comments` | Authenticated |
| POST | `/posts/{id}/like` | Authenticated |
| DELETE | `/posts/{id}/comments/{commentId}` | Authenticated; ownership rules enforced by handler/domain path |
| PATCH | `/users/{id}` | Authenticated |
| GET / PATCH / DELETE | `/admin/users` and `/admin/users/{id}` | Admin |
| PATCH | `/admin/users/{id}/role` | Admin |

## Place response fields used by the frontend

`PlaceDto` currently contains: `id`, `cityId`, optional region/city names and IDs, `name`, `nameArabic`, `description`, `category`, optional `imageUrl`, optional `latitude`, and optional `longitude`.

The new `/places/:id` frontend route consumes the existing `GET /api/places/{id}` endpoint. The places map uses coordinates only when both latitude and longitude are present; it does not fabricate coordinates.

## Frontend contract maintenance

- Keep TypeScript DTOs in `frontend/client/src/types/dtos.ts` aligned with backend DTOs in `Explorer.Application/Mappings/MappingExtensions.cs`.
- Keep query parameter names aligned with `GetPlacesQuery` and `GetPlacesQueryHandler`.
- When changing an endpoint, update this document and add/update a frontend or backend test.
- OpenAPI is exposed in Development at `/openapi` and Scalar at `/scalar`.

## Test commands

- Frontend: run `npm ci`, then `npm test` and `npm run check` from `frontend/`.
- Backend domain tests: run `dotnet test Interactive-Map-Explorer-main.sln` from the repository root.

The added backend test project currently covers Place entity construction, identifier/category normalization and geographic coordinate validation. API authorization and repository integration tests remain a required next step.
