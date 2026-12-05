# Explore Syria

Explore Syria is an interactive tourism platform for discovering Syria's governorates, cities, landmarks, accommodation and local creators. The interface supports Arabic (RTL) and English (LTR).

## Features

### Visitors
- Interactive Syria map and governorate/city discovery.
- Places directory with search, filters, map/list views and place detail pages.
- Hotels and car rentals by city.
- Database-managed summer and winter destination recommendations.
- Traditional crafts and traveler/community content.

### Registered users
- Registration and login using an HttpOnly authentication cookie.
- User profiles.
- Posts, likes and comments.
- Follow/unfollow creators.
- Post reporting.

### Admin
- Manage regions, cities, places, hotels and car rentals.
- Manage users and roles (`User`, `Influencer`, `Admin`).
- Manage seasonal recommendations.
- Review and dismiss post reports.

> Homepage Hero Stories have been retired. The old static data file, API endpoint, Admin content option and seeded HeroStory records are removed. Seasonal recommendations remain supported.

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite 7, Tailwind CSS, TanStack Query, wouter |
| Backend | ASP.NET Core / .NET 10, Clean Architecture, MediatR, FluentValidation, EF Core, ASP.NET Identity |
| Database | PostgreSQL 17 |
| Authentication | JWT in an HttpOnly cookie for browser sessions; CSRF protection for unsafe cookie-authenticated requests |
| Tests | Vitest (frontend), xUnit (backend) |

## Repository structure

```text
explore-syria/
├── README.md
└── src/
    ├── .env.example
    ├── docker-compose.yml
    ├── backend/
    │   ├── Explorer.Api/
    │   ├── Explorer.Application/
    │   ├── Explorer.Domain/
    │   ├── Explorer.Infrastructure/
    │   ├── Explorer.Tests/
    │   └── Interactive-Map-Explorer-main.sln
    ├── frontend/
    │   ├── package.json
    │   └── client/src/
    └── docs/
```

## Requirements

- .NET SDK 10
- Node.js 20 or newer
- Docker Desktop (or a local PostgreSQL 17 instance)

## Local development

Run the following commands from the repository root unless a different directory is shown.

### 1. Configure environment variables

```bash
cd src
cp .env.example .env
```

On Windows PowerShell:

```powershell
cd src
Copy-Item .env.example .env
```

Edit `src/.env` and set at least:

- `POSTGRES_PASSWORD`
- `ConnectionStrings__Default` (use the same database password)
- `Jwt__Key` (a unique random signing key of at least 32 characters)
- `AdminSeed__Email`
- `AdminSeed__Password`

Generate a signing key in PowerShell:

```powershell
[Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
```

Never commit `.env` or share real credentials.

### 2. Start PostgreSQL

From `src/`:

```bash
docker compose up -d
```

To stop it:

```bash
docker compose down
```

### 3. Start the backend

Open a terminal:

```bash
cd src/backend
dotnet run --project Explorer.Api --urls http://localhost:5269
```

The API is available at `http://localhost:5269`. In Development, OpenAPI and Scalar are available at `/openapi` and `/scalar`. Database migrations are applied automatically in Development.

### 4. Start the frontend

Open a second terminal:

```bash
cd src/frontend
npm ci
npm run dev
```

The Vite development server is normally available at `http://localhost:5173`. The frontend uses the `/api` path and the Vite development proxy to reach the backend on port `5269`.

### Alternative: start the backend through the frontend package scripts

From `src/frontend/`:

```bash
npm run backend:dev
```

This runs `dotnet watch` for the API. Keep the frontend Vite server running in a separate terminal with `npm run dev`.

## Tests and checks

Frontend, from `src/frontend/`:

```bash
npm ci
npm run check
npm test
```

Backend, from `src/backend/`:

```bash
dotnet test Explorer.Tests/Explorer.Tests.csproj
```

## Database migrations

From `src/backend/`:

```bash
dotnet ef database update --project Explorer.Infrastructure --startup-project Explorer.Api
```

Ensure the .NET 10 SDK, EF Core CLI tool and database connection string are configured.

## Production build

From `src/frontend/`:

```bash
npm ci
npm run build
npm start
```

`npm run build` builds the React client and publishes the API. `npm start` runs the API with SPA serving enabled. Configure production secrets through environment variables or a secret manager; do not rely on a committed `.env` file.

## Important deployment notes

- Browser authentication uses the `explore_syria_auth` HttpOnly cookie. The browser does not receive or store the JWT in localStorage.
- Unsafe cookie-authenticated requests require the CSRF cookie/header pair (`XSRF-TOKEN` and `X-XSRF-TOKEN`).
- The supported setup is same-origin (or the Vite development proxy). A separately hosted frontend requires a deliberate CORS and cross-origin CSRF-cookie design before deployment.
- Uploaded post images are currently stored under the API's `wwwroot/uploads/posts`. Production hosts with ephemeral storage need a persistent volume or object storage.
- In production, apply database migrations as a controlled deployment step. `Database__AutoMigrate=true` is an explicit opt-in.

## Documentation

- [API contracts](src/docs/API-CONTRACTS.md)
- [Security review](src/docs/SECURITY-REVIEW.md)
- [Content data plan](src/docs/CONTENT-DATA-PLAN.md)
- [Language support](src/docs/LANGUAGE-SUPPORT.md)
- [Remaining implementation notes](src/docs/REMAINING-IMPLEMENTATION.md)
