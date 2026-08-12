PostgreSQL + Dapper setup

1. Start a PostgreSQL instance (Docker example):

```powershell
docker run --name interactive-map-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=interactive_map -p 5432:5432 -d postgres:15
```

2. Apply schema:

```powershell
psql "host=localhost port=5432 user=postgres password=postgres dbname=interactive_map" -f Database/schema.sql
```

3. Configure connection string in `appsettings.Development.json` (already set to local defaults).

4. Run the backend in development (Dapper enabled by default in dev):

```powershell
dotnet watch run --project backend/backend.csproj --urls http://localhost:3100
```
