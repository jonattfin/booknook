# BookNook — MVP Architecture

## 1. Architecture Goals

BookNook is a web-first application designed to support a small operational pilot while leaving room for future multi-neighborhood deployment.

The architecture should prioritize:

- explicit inventory and custody state;
- maintainable domain rules;
- end-to-end type safety where practical;
- simple local development;
- reliable PostgreSQL transactions;
- a responsive web interface;
- GraphQL as the application API; and
- observability and auditability for physical exchanges.

## 2. Technology Stack

| Area | Technology |
|---|---|
| Local orchestration | .NET Aspire |
| Web application | Next.js with TypeScript |
| UI components and theming | Chakra UI |
| GraphQL client | Apollo Client |
| API | ASP.NET Core and Hot Chocolate GraphQL |
| Business language | C# |
| Persistence | PostgreSQL |
| Data access | Entity Framework Core |
| Authentication | OpenID Connect provider, chosen during setup |
| Testing | xUnit, test containers, Playwright, and Vitest |
| Deployment | Aspire-compatible container hosting |

## 3. Proposed Repository Layout

```text
booknook/
├── BookNook.sln
├── project-idea.md
├── architecture.md
├── src/
│   ├── BookNook.AppHost/
│   ├── BookNook.ServiceDefaults/
│   ├── BookNook.Api/
│   ├── BookNook.Application/
│   ├── BookNook.Domain/
│   ├── BookNook.Infrastructure/
│   ├── BookNook.Contracts/
│   └── booknook-web/
└── tests/
    ├── BookNook.Domain.Tests/
    ├── BookNook.Api.Tests/
    ├── BookNook.Integration.Tests/
    └── booknook-web-e2e/
```

### Project Responsibilities

#### `BookNook.AppHost`

.NET Aspire orchestration for:

- PostgreSQL;
- the GraphQL API;
- the Next.js application;
- migrations during local development; and
- optional supporting services.

#### `BookNook.ServiceDefaults`

Shared service configuration for:

- health checks;
- OpenTelemetry;
- service discovery;
- logging;
- resilience; and
- common environment configuration.

#### `BookNook.Api`

The ASP.NET Core host containing:

- Hot Chocolate schema;
- GraphQL queries, mutations, and subscriptions;
- authentication middleware;
- authorization policies;
- API configuration; and
- integration with application use cases.

#### `BookNook.Application`

Use-case-oriented code:

- commands and queries;
- input/output models;
- application services;
- validation;
- transaction boundaries; and
- orchestration of domain operations.

#### `BookNook.Domain`

Framework-independent domain logic:

- aggregate roots and entities;
- value objects;
- state-transition rules;
- domain events;
- repository abstractions; and
- business errors.

#### `BookNook.Infrastructure`

Technical integrations:

- EF Core `DbContext`;
- PostgreSQL mappings and migrations;
- repository implementations;
- ISBN metadata adapter;
- email provider;
- locker abstraction; and
- background job infrastructure if required.

#### `BookNook.Contracts`

Shared transport contracts where needed. It should not become a duplicate of GraphQL or domain models.

#### `booknook-web`

The Next.js and TypeScript application using:

- Next.js App Router;
- Chakra UI;
- Apollo Client;
- GraphQL-generated TypeScript types;
- frontend validation; and
- responsive member and operator experiences.

## 4. Application Style

The MVP should use a modular monolith rather than separate deployable microservices.

Suggested domain modules:

- Identity and membership
- Catalog
- Reservations
- Loans
- Inventory and custody
- Hubs and lockers
- Contributions
- Notifications
- Administration

Modules share one API deployment and one PostgreSQL database during the MVP, but ownership and dependencies should remain explicit. This provides transactional consistency without the operational overhead of distributed services.

## 5. Frontend Architecture

### Rendering

Use Next.js App Router with server and client components intentionally:

- Server components for static shells, metadata, and initial data where authentication permits.
- Client components for interactive GraphQL operations and mutation-heavy screens.
- Route layouts for member, operator, and administrator areas.

The MVP can run Apollo Client primarily in the browser. Server-side GraphQL access may be introduced for authenticated initial rendering if the team adopts a clear session and cookie strategy.

### Chakra UI

Create a small design system using Chakra UI tokens:

- brand colors;
- typography;
- spacing;
- radii;
- status colors; and
- component variants.

The system should include reusable components for:

- book cards;
- availability badges;
- copy condition;
- empty states;
- scan inputs;
- status timelines;
- due-date warnings; and
- confirmation dialogs.

### Apollo Client

Apollo Client should:

- use a normalized in-memory cache;
- use generated operation types;
- define stable GraphQL IDs;
- invalidate or update affected entities after mutations;
- surface GraphQL errors consistently; and
- handle expired authentication sessions explicitly.

Avoid duplicating server state in custom global stores.

### Frontend Route Groups

```text
/
├── /login
├── /onboarding
└── /app
    ├── /discover
    ├── /my-requests
    ├── /my-loans
    ├── /my-books
    ├── /profile
    └── /operator
        ├── /check-in
        ├── /routes
        ├── /locker-loading
        └── /exceptions
```

## 6. GraphQL API Architecture

Hot Chocolate is the primary application interface for the web application.

### GraphQL Schema Areas

```graphql
type Query {
  me: Member
  book(id: ID!): BookTitle
  searchBooks(input: SearchBooksInput!): BookSearchResult!
  myCopies: [BookCopy!]!
  myRequests: [Reservation!]!
  myLoans: [Loan!]!
  operatorWorkQueue: OperatorWorkQueue!
}

type Mutation {
  addBookCopy(input: AddBookCopyInput!): AddBookCopyPayload!
  setCopyAvailability(input: SetCopyAvailabilityInput!): BookCopy!
  requestBook(input: RequestBookInput!): RequestBookPayload!
  cancelReservation(input: CancelReservationInput!): Reservation!
  confirmDeposit(input: ConfirmDepositInput!): BookCopy!
  checkInAtHub(input: CheckInAtHubInput!): BookCopy!
  confirmPickup(input: ConfirmPickupInput!): Loan!
  confirmReturn(input: ConfirmReturnInput!): BookCopy!
  requestRenewal(input: RequestRenewalInput!): Loan!
  reportIssue(input: ReportIssueInput!): Issue!
}
```

The schema above is illustrative and should evolve from actual use cases.

### GraphQL Conventions

- Use input objects for every mutation.
- Return domain-focused payloads plus the affected entities.
- Use union errors for expected domain failures.
- Use GraphQL subscriptions only if real-time operator state becomes necessary.
- Put authorization on fields and resolvers where appropriate.
- Apply complexity and depth limits.
- Disable excessive introspection details in production if required.
- Use cursor pagination for book and activity lists.
- Use data loaders for N+1 prevention.

### Expected Domain Errors

Examples:

- `CopyUnavailableError`
- `MemberBorrowingLimitReachedError`
- `ReservationExpiredError`
- `LoanOverdueError`
- `InvalidCopyTransitionError`
- `LockerCapacityExceededError`
- `RenewalNotAllowedError`

Expected business failures should not be returned as unstructured internal exceptions.

## 7. Domain Model

### Aggregates

#### BookTitle

Represents shared bibliographic information:

- title ID;
- ISBN;
- title;
- authors;
- publisher;
- language;
- publication data; and
- cover reference.

#### BookCopy

Represents a member-owned physical copy:

- copy ID;
- public copy code;
- title ID;
- owner member ID;
- condition;
- lending settings;
- current state; and
- current location.

Custody state changes should be made through methods that enforce valid transitions.

#### Reservation

Represents a member's place for a title:

- reservation ID;
- title ID;
- assigned copy ID when matched;
- member ID;
- status;
- queue position; and
- expiration.

#### Loan

Represents a physical book checkout:

- loan ID;
- copy ID;
- borrower member ID;
- start time;
- due date;
- renewal count; and
- return time.

#### Member

Represents application membership:

- member ID;
- identity subject;
- display name;
- status;
- preferred locker; and
- credit balance or separate contribution account.

#### Locker

Represents an operational destination:

- locker ID;
- name;
- address;
- status;
- compartment capacity; and
- supported operating model.

#### CustodyEvent

An append-only record containing:

- copy ID;
- event type;
- actor;
- source and destination location;
- timestamp;
- previous and new state;
- notes; and
- optional evidence references.

## 8. Persistence Design

PostgreSQL is the system of record.

EF Core should be configured with:

- explicit entity mappings;
- PostgreSQL enum or check-constraint decisions documented before migration;
- UTC timestamps;
- optimistic concurrency tokens;
- transaction boundaries in application commands;
- migrations committed to the repository; and
- indexes based on real query patterns.

### Suggested Tables

- `members`
- `book_titles`
- `book_copies`
- `reservations`
- `loans`
- `custody_events`
- `lockers`
- `exchange_batches`
- `locker_assignments`
- `contribution_accounts`
- `credit_entries`
- `issues`
- `notifications`
- `operator_assignments`

### Important Constraints

- A copy has one owner.
- A copy has at most one active reservation or loan.
- A title may have many copies.
- A member may have configurable maximum active loans.
- A custody event is immutable after insertion.
- Credit entries are append-only.
- State changes and corresponding events commit in the same transaction.

For complex lifecycle constraints, combine application-level domain validation with database indexes or constraints. Never rely only on the frontend.

## 9. Inventory State and Concurrency

State transitions are the core of BookNook. They must be deterministic and protected from concurrent requests.

Mutation processing should:

1. Load the target aggregate and its concurrency token.
2. Validate the current state and actor permission.
3. Apply a domain operation.
4. Create the related audit or custody event.
5. Save changes in one PostgreSQL transaction.
6. Map optimistic-concurrency failures to a retryable GraphQL error.

Use row-level or application-level locking only when the matching workflow requires it. Avoid silently retrying a business operation that may already have succeeded.

## 10. Authentication and Authorization

Use an OpenID Connect identity provider rather than storing passwords in BookNook.

Claims should map to stable internal member records. The API trusts a validated token, not arbitrary client-supplied user IDs.

### Roles

- `member`
- `operator`
- `administrator`

Rules must be checked server-side:

- only owners can alter their copies;
- only borrowers can manage their reservations and loans;
- only operators can process custody operations at authorized hubs;
- only administrators can perform privileged corrections; and
- every administrative correction writes an audit event.

## 11. Notifications and Background Work

For the MVP, notifications should be delivered by email.

An outbox pattern is recommended:

1. The primary transaction records a domain event and outbox message.
2. A background worker processes pending messages.
3. Delivery state and retry count are stored.
4. Operators can inspect failed deliveries.

This avoids reporting a copy as transitioned while losing the associated notification.

Scheduled jobs should handle:

- due-date reminders;
- reservation expiration;
- pickup expiration;
- overdue state updates; and
- retryable notification delivery.

## 12. External Integrations

### ISBN Metadata

Create an adapter behind an interface. The API should support manual entry and should not fail the complete add-book workflow because an ISBN provider is unavailable.

Book metadata received from an external service must be normalized and stored locally.

### Locker Integration

Locker integration is optional and abstracted behind an interface for the MVP. The first operational process may be:

- manually assigned compartments;
- operator-generated codes or access instructions; and
- application-level pickup/return confirmation.

Do not couple the domain model to a specific locker vendor.

## 13. Observability

Use Aspire service defaults and OpenTelemetry for:

- structured logs;
- distributed traces;
- API latency;
- database latency;
- GraphQL operation metrics;
- health checks; and
- notification processing failures.

Logs must avoid personal data, locker access codes, and authentication tokens.

Important operational metrics:

- requests created;
- requests fulfilled;
- pickup completion and expiration;
- deposit completion;
- on-time return rate;
- lost or damaged copies;
- handling time;
- inventory discrepancies;
- email delivery failures; and
- mutation conflict count.

## 14. Local Development

.NET Aspire should be the main local entry point.

Expected orchestration:

1. Start PostgreSQL with a persistent local volume.
2. Start the ASP.NET Core GraphQL API.
3. Apply development migrations or seed data through an explicit command.
4. Start the Next.js application.
5. Expose Aspire and service dashboards.

Required local configuration should be documented in `.env.example` files without committing secrets.

The application should start with:

- a deterministic development login strategy;
- seed members for each role;
- representative books and copies;
- one hub;
- test lockers; and
- example reservations and loans.

## 15. Testing Strategy

### Domain Tests

Cover:

- lifecycle transitions;
- queue assignment;
- loan periods;
- renewal rules;
- contribution accounting; and
- expiration behavior.

### API Tests

Cover:

- GraphQL contract;
- authentication and authorization;
- expected domain errors;
- serialization; and
- data-loader correctness.

### Integration Tests

Use test containers with PostgreSQL to cover:

- EF Core mappings and migrations;
- transactional event creation;
- optimistic concurrency;
- reservation allocation; and
- persistence of complete exchange workflows.

### Web Tests

Use Playwright for high-value flows:

- member onboarding;
- adding a book;
- requesting and canceling;
- owner deposit;
- operator check-in;
- borrower pickup; and
- return.

Vitest can cover isolated UI and utility behavior without replacing end-to-end scenarios.

## 16. Deployment

The initial deployment can use:

- one container for the ASP.NET Core GraphQL API;
- one deployment for the Next.js frontend;
- managed or containerized PostgreSQL;
- an email provider;
- managed identity; and
- Aspire-generated deployment artifacts where supported.

Before production:

- configure TLS;
- protect secrets;
- run automated migrations through a controlled release job;
- configure database backups and restore tests;
- add rate limits;
- configure content security policies;
- restrict operator access;
- establish logs and alerting; and
- document incident and data recovery procedures.

## 17. Initial Implementation Sequence

### Phase 1 — Foundation

1. Create the Aspire solution and shared service defaults.
2. Add the ASP.NET Core and Hot Chocolate API.
3. Add PostgreSQL and EF Core migrations.
4. Add identity, membership, and role authorization.
5. Add the Next.js, Chakra UI, and Apollo Client shell.
6. Add GraphQL code generation and an authenticated `me` query.

### Phase 2 — Catalog

1. Implement title and copy entities.
2. Add ISBN and manual book entry.
3. Build the owner catalog.
4. Build search and discovery.
5. Add availability and unique copy labels.

### Phase 3 — Exchange Workflow

1. Implement reservations and queues.
2. Implement owner deposit.
3. Implement operator check-in.
4. Implement locker assignment and route grouping.
5. Implement pickup and loan creation.
6. Implement return and book routing.

### Phase 4 — Trust and Operations

1. Add renewals and expiration jobs.
2. Add contribution credits.
3. Add condition evidence and issue reporting.
4. Add the custody audit view.
5. Add operator exception handling.
6. Add pilot metrics.

### Phase 5 — Pilot Hardening

1. Run end-to-end workflow tests.
2. Add accessibility and mobile-layout review.
3. Add backups, recovery practice, and monitoring.
4. Measure performance and manual operation times.
5. Run a small closed pilot and correct workflow gaps.

## 18. Key Architecture Decisions to Confirm

- Which OpenID Connect provider will be used?
- Will Next.js authentication use secure HTTP-only cookies or a token session pattern?
- Are locker codes generated by BookNook or by locker hardware?
- Is ISBN metadata fetched at request time or pre-loaded into PostgreSQL?
- Which background-job mechanism is preferred for the first deployment?
- Will notification delivery use an outbox worker inside the API or a separate worker?
- What is the final contribution-credit policy?
- How should queue matching prioritize members?
- Should owners approve requests, or is lending automatic by default?
- Which hosting platform will be used for the MVP?

## 19. Architecture Principles

- Keep physical state explicit and auditable.
- Prefer a modular monolith until scale proves otherwise.
- Make invalid lifecycle transitions impossible in the domain layer.
- Keep frontend and database concerns out of the domain.
- Avoid coupling business rules to GraphQL.
- Do not trust the client for ownership, role, or custody data.
- Persist an exchange event with each physical state change.
- Measure operational work, not only software usage.
- Introduce direct locker integration only after the manual workflow is proven.
