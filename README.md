# BookNook

BookNook is a Romania-first community for discovering, sharing, buying, and
selling used books. It combines personal bookshelves, community discovery,
copy-level listings, cart and checkout flows, and an environmental impact
story.

The prototype currently presents:

- 20 community members;
- 1,000 books and listings;
- 50 listings per member;
- Romania-specific cities and RON prices;
- paginated search and member bookshelves;
- 8-item desktop grids with 4 books per row;
- multiple listing photos and a book detail carousel;
- community following;
- persistent cart state;
- English, Spanish, French, and Romanian localization;
- light and true-black dark themes;
- a live Romania purchase activity map;
- 1% for the Planet messaging and one-tree-per-ten-books commitment.

## Architecture

- `src/BookNook.AppHost` - Aspire local orchestration
- `src/BookNook.ServiceDefaults` - shared health, telemetry, and resilience
- `src/BookNook.Api` - ASP.NET Core and Hot Chocolate GraphQL API
- `src/BookNook.Application` - application use cases
- `src/BookNook.Domain` - framework-independent domain model
- `src/BookNook.Infrastructure` - EF Core and persistence
- `src/BookNook.Contracts` - shared transport contracts
- `src/booknook-web` - Next.js, Chakra UI, Apollo Client frontend

Read:

- [project-idea.md](./project-idea.md) - product vision and scope
- [architecture.md](./architecture.md) - system design
- [frontend-spec.md](./frontend-spec.md) - routes and UI behavior
- [backend-spec.md](./backend-spec.md) - GraphQL contract

## Local development

Prerequisites:

- .NET SDK 11
- Node.js 22 or newer
- Docker for PostgreSQL

Start the solution:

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
