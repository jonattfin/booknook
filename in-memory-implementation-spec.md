# BookNook In-Memory Implementation Specification

## Goal

Implement the complete prototype contract through GraphQL while EF Core uses the
in-memory provider. Application, domain, repository, and GraphQL code must not
depend on a specific database provider so PostgreSQL can be introduced later.

## Data ownership

The API owns marketplace data for this phase. The frontend must not use mock
repositories, browser-derived catalog data, or localStorage as the source of
truth.

EF Core entities may be replaced or extended. The `BookNookDbContext` is the
unit of work and query context. GraphQL resolvers send MediatR queries and
commands; handlers own the application behavior and must not expose `DbContext`
to GraphQL.
Mutations that change persisted state implement `ITransactionalCommand`.
`TransactionBehavior` establishes a transaction for relational providers.
It performs the one final `SaveChangesAsync` for transactional commands.
Protected requests implement `IAuthorizableRequest`. Authorization checks
seller/buyer ownership and admin role before handler execution.
Application handlers and pipeline behaviors must not depend on GraphQL types;
the API owns GraphQL error mapping.

## Required in-memory entities

The implementation includes:

- Members
- Book titles
- Listings
- Orders
- Disputes
- Notifications
- Marketplace metrics
- Carts and cart items
- Favorites
- Follows
- Shipping addresses

Member data includes name, email, role, status, storefront, avatar, location,
biography, sales, purchases, and rating.

## GraphQL contract

The frontend consumes GraphQL for:

- Current member and paginated community members
- Individual member and member listings
- Book title and listing detail
- Listing search and pagination
- Seller inventory and buyer/seller orders
- Favorites
- Follow/unfollow
- Cart add/remove/clear
- Checkout
- Shipment, delivery, return, and refund operations
- Profile and member status updates
- Admin metrics

Mutation inputs are object types. The current member is resolved by the API
identity abstraction. The prototype may initially map to `member-1`, but that
mapping must remain isolated in `ICurrentMemberContext`.

## Cart rules

- A cart belongs to one member.
- A cart contains at most one copy of a listing.
- Adding a sold or reserved listing fails.
- Listing quantity is always one.
- Subtotal is calculated by the server.
- Remove and clear operations are idempotent.
- Checkout revalidates listings and creates an order snapshot.

## Favorite and follow rules

- A member may not follow itself.
- Favorite and follow pairs are unique.
- Follow and favorite mutations are idempotent.

## Listing rules

- Listing ownership is derived from the current member.
- Listing edits and removal require ownership.
- Sold listings cannot be edited.
- Draft listings require publication before search visibility.
- Search exposes only active listings.
- Prices use integer RON minor units.
- Shipping totals are server-calculated.

## Checkout rules

- The checkout operation revalidates listing availability.
- Item totals and shipping totals are recalculated on the server.
- Checkout results create a snapshot order.
- Payment provider state is represented by an idempotency key and payment
  reference until a real provider is introduced.

## Frontend contract

The frontend uses a GraphQL repository and Apollo/Fetch GraphQL client. It must
not import or call `mock-repository.ts` in production flows.

Cart state is server-backed. Browser localStorage is not a source of truth.
While loading, pages render a neutral empty/loading state rather than mock
fixtures.

## Testing

Required coverage includes:

- Seed scale and entity counts
- Active listing search and pagination
- Member pagination and member bookshelves
- Listing ownership
- Draft/create/publish/remove behavior
- Sold listing protection
- Cart duplicate prevention
- Cart subtotal and sold/reserved rejection
- Idempotent favorites
- Idempotent follow/unfollow
- Checkout totals and listing reservation/sale
- Buyer/seller authorization

## Provider migration

The in-memory provider is a deployment configuration, not an application
architecture requirement.

Later migration:

1. Replace `UseInMemoryDatabase` with `UseNpgsql`.
2. Change the scoped/singleton lifetime for `DbContext`, the MediatR handlers,
   and the current-member context.
3. Add navigation properties and production EF configuration.
4. Generate and review an Initial EF migration.
5. Replace seed startup behavior with an environment-controlled seed/migration
   strategy.
6. Keep GraphQL models and frontend queries unchanged where possible.
