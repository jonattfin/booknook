# BookNook

BookNook is a peer-to-peer marketplace for buying and selling used books.
Sellers create copy-level listings with condition, price, photos, and shipping
details. Buyers search, purchase, track, receive, and optionally return books.

## Architecture

- `src/BookNook.AppHost` - Aspire local orchestration
- `src/BookNook.ServiceDefaults` - shared health, telemetry, and resilience configuration
- `src/BookNook.Api` - ASP.NET Core and Hot Chocolate GraphQL API
- `src/BookNook.Application` - use cases and application orchestration
- `src/BookNook.Domain` - framework-independent domain model
- `src/BookNook.Infrastructure` - EF Core, PostgreSQL, and external adapters
- `src/BookNook.Contracts` - shared transport contracts
- `src/booknook-web` - Next.js, Chakra UI, and Apollo Client frontend

See [architecture.md](./architecture.md) and [project-idea.md](./project-idea.md)
for the product scope and implementation design.

See [frontend-spec.md](./frontend-spec.md) for the frontend-only MVP route,
component, mock-data, and implementation specification.

See [backend-spec.md](./backend-spec.md) for the marketplace GraphQL contract.

## Local development

Prerequisites:

- .NET SDK 11
- Node.js 22 or newer
- Docker for PostgreSQL

Start the Aspire application from the repository root:

```powershell
dotnet run --project src/BookNook.AppHost
```

Useful checks:

```powershell
dotnet build BookNook.slnx
dotnet test BookNook.slnx

Set-Location src/booknook-web
npm run dev
npm run build
npm run lint
npm test
npm run test:e2e
```
