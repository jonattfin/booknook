# BookNook Backend Specification

## 1. Purpose

This specification defines the MVP backend contract for the BookNook frontend.
It provides the GraphQL queries and mutations needed by the current routes and
replaces frontend mock data through a repository-compatible API boundary.

The initial implementation uses deterministic in-memory state so the complete
member, operator, and administrator workflows can be exercised locally. The
contract is designed for a later PostgreSQL/EF Core implementation without
changing GraphQL operation shapes.

## 2. API

The API is served by ASP.NET Core and Hot Chocolate at `/graphql`.

Conventions:

- mutation inputs are object types;
- mutations return domain entities or typed payloads;
- expected failures are represented by GraphQL errors;
- timestamps are ISO 8601 UTC strings;
- GraphQL IDs are stable application IDs;
- clients must not supply member, owner, borrower, or actor identity;
- the development implementation derives the current member from the selected
  deterministic development identity.

## 3. Queries

```graphql
type Query {
  health: String!
  me: Member!
  book(id: ID!): BookTitle
  searchBooks(input: SearchBooksInput): BookSearchPage!
  cities: [City!]!
  libraries(cityId: ID): [Library!]!
  myCopies: [BookCopy!]!
  myRequests: [Reservation!]!
  myLoans: [Loan!]!
  operatorWorkQueue: [BookCopy!]!
  adminMetrics: [PilotMetric!]!
  members: [Member!]!
  lockers: [Locker!]!
  issues: [Issue!]!
  notifications: [Notification!]!
  custodyEvents(copyId: ID!): [CustodyEvent!]!
}
```

### `searchBooks`

Supports:

- `query`: title, author, or ISBN text;
- `language`: exact language or `All`;
- `sort`: `relevance`, `newest`, or `title`;
- `limit` and `offset` for load-more behavior.

The result is a deterministic title list.

## 4. Mutations

```graphql
type Mutation {
  addBookCopy(input: AddBookCopyInput!): BookCopy!
  setCopyAvailability(input: SetCopyAvailabilityInput!): BookCopy!
  requestBook(input: RequestBookInput!): RequestBookPayload!
  cancelReservation(input: CancelReservationInput!): Reservation!
  confirmDeposit(input: ConfirmDepositInput!): BookCopy!
  checkInAtHub(input: CheckInAtHubInput!): BookCopy!
  confirmPickup(input: ConfirmPickupInput!): Loan!
  confirmReturn(input: ConfirmReturnInput!): BookCopy!
  requestRenewal(input: RequestRenewalInput!): Loan!
  reportIssue(input: ReportIssueInput!): Issue!
  updateProfile(input: UpdateProfileInput!): Member!
  updateMemberStatus(input: UpdateMemberStatusInput!): Member!
  addOrUpdateLocker(input: AddOrUpdateLockerInput!): Locker!
  setLockerStatus(input: SetLockerStatusInput!): Locker!
  updateIssue(input: UpdateIssueInput!): Issue!
  applyCustodyTransition(input: ApplyCustodyTransitionInput!): BookCopy!
}
```

## 5. Input contracts

### `AddBookCopyInput`

- `isbn`: required title ISBN;
- `title`: required when manual entry is used;
- `authors`: string list;
- `publisher`: optional;
- `language`: optional;
- `publicationYear`: optional;
- `condition`: `New`, `Good`, `Fair`, or `Damaged`;
- `lendingAvailable`: boolean;
- `notes`: optional.
- `cityId`: required city ID;
- `libraryId`: required library ID belonging to `cityId`.

Known ISBNs resolve against local seed metadata. Unknown ISBNs require manual
title fields.

### `SetCopyAvailabilityInput`

- `copyId`
- `lendingAvailable`

An owner may pause or resume lending only for a copy they own. Active loans and
reservations must prevent availability changes that would conflict with them.

### `RequestBookInput`

- `titleId`

The backend allocates an eligible available copy or adds the member to the title
queue. A member who already has an active reservation for the title receives a
domain error. An overdue loan prevents a new request.

### `CancelReservationInput`

- `reservationId`

Only the reserving member may cancel an active or ready reservation.

### `ConfirmDepositInput`

- `copyId`
- `notes`: optional

Only the owner may confirm a deposit. The copy moves from
`Awaiting owner deposit` to `At hub`.

### `CheckInAtHubInput`

- `copyCode`
- `condition`
- `destinationLockerId`: optional
- `notes`: optional

Only operators may check in copies. The copy is moved to `Assigned to route`
when a destination is supplied, otherwise `At hub`.

### `ConfirmPickupInput`

- `reservationId`
- `lockerCode`: optional

Only the reserving member may confirm pickup. The mutation creates a loan and
transitions the copy to `With borrower`.

### `ConfirmReturnInput`

- `loanId`
- `condition`
- `notes`: optional

Only the borrower may confirm return. The copy moves to `Returned to hub`.

### `RequestRenewalInput`

- `loanId`

One renewal is allowed by the MVP rule, and the title must have no active
waitlist.

### `ReportIssueInput`

- `copyId`
- `category`: `Damage`, `Loss`, `Dispute`, `Overdue`, or `Other`;
- `severity`: `Low`, `Medium`, or `High`;
- `description`.

### `UpdateProfileInput`

- `displayName`
- `email`
- `preferredLockerId`
- `notificationPreferences`
- `communityRulesAcknowledged`

### `UpdateMemberStatusInput`

- `memberId`
- `status`: `Active`, `Pending`, or `Suspended`
- `auditNote`: optional

### `AddOrUpdateLockerInput`

- `id`: optional
- `name`
- `address`
- `capacity`
- `status`

### `SetLockerStatusInput`

- `lockerId`
- `status`: `Active` or `Disabled`

### `UpdateIssueInput`

- `issueId`
- `status`: `Open`, `In review`, or `Resolved`;
- `auditNote`: optional
- `assignee`: optional

## 6. Domain rules

- a title is catalog data shared by many copies;
- a physical copy has one owner and one unique code;
- a copy cannot have multiple active reservations or loans;
- a borrower cannot request or renew while an overdue loan is unresolved;
- one renewal is the MVP maximum;
- reservation cancellation is allowed only before pickup;
- custody mutations create append-only custody events;
- state changes and related data updates commit atomically in PostgreSQL;
- concurrent mutations use optimistic concurrency;
- expected business failures are not internal exceptions.

## 7. Ownership and authorization

Development roles are `member`, `operator`, and `administrator`.

Rules:

- owners may alter their own copies;
- borrowers may cancel their reservations and manage their loans;
- operators may process hub custody actions;
- administrators may correct members, lockers, and issues;
- every administrative or custody correction adds an audit event.

## 8. Persistence sequence

The in-memory implementation is deliberately behind a `BookNookStore` service.
The PostgreSQL implementation should replace that service with EF Core
repositories and maintain the same GraphQL types.

Required persisted aggregates:

- members;
- book titles;
- book copies;
- reservations;
- loans;
- custody events;
- lockers;
- issues;
- notifications;
- pilot metrics.
- cities;
- libraries.

## 9. City and library scoping

Cities and libraries are persisted separately and libraries belong to one city.
Physical copies may belong to a library. Catalog search can be filtered by
`cityId` or `libraryId`; filtering by both requires the library to belong to
the selected city.

## 10. Paginated search

`searchBooks` returns a paginated result containing `items`, `totalCount`,
`page`, `pageSize`, and `hasNextPage`. Pagination uses `limit` and `offset`;
the maximum page size is 100. Search results remain deterministic and preserve
the existing relevance, newest, and title sort options.

## 11. Entity Framework implementation

The local persistence implementation uses `Microsoft.EntityFrameworkCore.InMemory`
through `BookNookDbContext`. Startup creates a named in-memory database and
`BookNookSeed.Seed` populates all required aggregate sets deterministically.
The seed is idempotent and runs before GraphQL requests become available.

Persistence is exposed through `IRepository<TEntity>` and `IUnitOfWork`.
`EfRepository<TEntity>` adapts EF Core `DbSet<TEntity>` operations and
`EfUnitOfWork` owns one database transaction boundary. The application uses
MediatR request handlers for catalog and borrowing queries/commands; GraphQL
resolvers remain a transport adapter over the application boundary.

Infrastructure implementation classes live in `BookNook.Infrastructure`.
The PostgreSQL provider must replace the in-memory provider without changing
entity keys, repository contracts, MediatR request types, or GraphQL operation
shapes.
