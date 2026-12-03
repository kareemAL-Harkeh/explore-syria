# 🗺️ Explore Syria

**Our goal is to become the leading tourist guide to Syria and its civilizations — and the first reference for every visitor.**

Explore Syria is an interactive tourism platform that introduces visitors to Syria's governorates, cities and landmarks, from ancient heritage sites to living traditions. Every city comes with an interactive map, hotels and car rentals, while a community of local creators shares their own stories and tips.

> The interface supports Arabic (RTL) and English (LTR), with a persistent language switch in the main navigation. The API is documented with OpenAPI and can be explored from the browser during development.

---

## 🌍 Vision

Syria is home to some of the oldest continuously inhabited cities on Earth and to civilizations that shaped human history. Explore Syria aims to give every visitor, whether a traveler planning a trip or someone curious about the country's heritage, one trustworthy place to discover where to go, what to see, and how to get there.

---

## ✨ Features

**For visitors**
- Home page with visual storytelling (scrollytelling) and seasonal recommendations.
- Browse governorates and cities, with an interactive map for each city.
- **Places** page: search and filter by city and category, switch between list and map view, and open a details page for each place.
- Hotels and car-rental providers for every city, with contact actions.
- Pages dedicated to traditional crafts.

**For registered users**
- Sign up and sign in (JWT authentication).
- Posts, likes and comments, plus profile pages for content creators.

**For administrators** (`/admin`)
- Manage regions, cities, places, hotels, car rentals and users.
- Assign user roles (`User` / `Influencer` / `Admin`).

---

## 🧱 Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18 · TypeScript · Vite 7 · Tailwind CSS 3 · wouter · TanStack Query · Framer Motion · GSAP · Leaflet |
| Backend | ASP.NET Core (.NET 10) · Clean Architecture · MediatR (CQRS) · FluentValidation · EF Core 10 · ASP.NET Identity · JWT |
| Database | PostgreSQL 17 (Docker) |
| Testing | Vitest (frontend) · xUnit (backend) |

---

## 📁 Project Structure

```
Interactive-Map-Explorer-main/
├─ backend/
│  ├─ Explorer.Api/             Controllers, Program.cs, middleware
│  ├─ Explorer.Application/     Commands / queries / validators (MediatR)
│  ├─ Explorer.Domain/          Entities, business rules, repository interfaces
│  ├─ Explorer.Infrastructure/  EF Core, migrations, Identity, JWT
│  └─ Explorer.Tests/           xUnit tests
├─ frontend/
│  └─ client/src/               pages · components · hooks · lib · data
├─ docs/                        API contracts, security review, content plan
├─ docker-compose.yml           Local PostgreSQL
└─ .env.example                 Template for secrets and configuration
```

---

## 🚀 Getting Started

**Requirements:** .NET SDK 10 · Node.js 20+ · Docker (or a local PostgreSQL installation).

### 1) Configure secrets
```bash
cd Interactive-Map-Explorer-main
cp .env.example .env        # Windows: copy .env.example .env
```
Open `.env` and set the values, most importantly:

| Variable | Description |
|---|---|
| `POSTGRES_PASSWORD` | Database password |
| `ConnectionStrings__Default` | Connection string (same password as above) |
| `Jwt__Key` | Random signing key, at least 32 characters |
| `AdminSeed__Email` / `AdminSeed__Password` | The first admin account |

Generate a JWT key in PowerShell:
```powershell
[Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
```
> ⚠️ `.env` is git-ignored. Never commit or share it. Avoid the characters `$` and `#` inside values.

### 2) Start the database
```bash
docker compose up -d
```

### 3) Run the backend
```bash
cd backend
dotnet run --project Explorer.Api
```
- API: `http://localhost:5269`
- API reference (development only): `http://localhost:5269/scalar`
- In Development, migrations are applied automatically and the first admin account is created.

### 4) Run the frontend
```bash
cd frontend
npm ci
npm run dev
```
- Site: `http://localhost:5173` (requests to `/api` are proxied to port `5269`).

---

## 🧪 Testing

```bash
# Frontend
cd frontend
npm test            # Vitest
npm run check       # TypeScript

# Backend
cd backend
dotnet test
```

---

## 🌐 Deployment

All settings are provided through environment variables (`Section__Key` format):

| Variable | Notes |
|---|---|
| `ConnectionStrings__Default` | **Required** |
| `Jwt__Key` | **Required**, at least 32 characters |
| `AdminSeed__Email`, `AdminSeed__Password` | **Required** to create the first admin (no admin is created without them) |
| `Database__AutoMigrate=true` | Apply migrations at startup (off by default in production) |
| `Cors__AllowedOrigins__0` | Only if the frontend is served from a different origin |
| `ForwardedHeaders__Enabled=true` | When running behind a reverse proxy, so rate limiting sees real client IPs |
| `VITE_API_BASE_URL` | Frontend build-time setting, if the API is on another domain |

Build and serve the frontend and API from a single server:
```bash
cd frontend
npm run build:client     # output: frontend/dist/public
npm start                # API + frontend on http://localhost:5269
```

---

## 🔐 Security Overview

- Public registration always creates a regular `User`; only an admin can change roles.
- Login is rate-limited, and accounts lock for 15 minutes after 5 failed attempts.
- Tokens expire after 24 hours and are rejected immediately if the user is deleted, locked out, or their role changes.
- No secrets in the codebase: use `.env`, user-secrets, or environment variables.
- Browser security headers and a Content Security Policy in production.
- Details and remaining work: [`src/docs/SECURITY-REVIEW.md`](src/docs/SECURITY-REVIEW.md).

---

## 📚 Documentation

| File | Contents |
|---|---|
| [`src/docs/API-CONTRACTS.md`](src/docs/API-CONTRACTS.md) | All API endpoints |
| [`src/docs/SECURITY-REVIEW.md`](src/docs/SECURITY-REVIEW.md) | Security notes |
| [`src/docs/CONTENT-DATA-PLAN.md`](src/docs/CONTENT-DATA-PLAN.md) | Plan for moving editorial content from the frontend into the database |
| [`src/docs/LANGUAGE-SUPPORT.md`](src/docs/LANGUAGE-SUPPORT.md) | Arabic / English language switching and localization coverage |
| [`src/docs/IMPROVEMENT-PASS-1.md`](src/docs/IMPROVEMENT-PASS-1.md) | Improvement log |

---

## 👥 Developers

- **Fadi-Habil17** — [@Fadi-Habil17](https://github.com/Fadi-Habil17)
- **Kareem Al-Herkeh** — [@kareemAL-Harkeh](https://github.com/kareemAL-Harkeh)
