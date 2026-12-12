# BookNook — MVP Architecture

## 1. Architecture Goals

BookNook is a web-first marketplace for used books. It should support reliable
listing creation, checkout, order fulfillment, payment, shipping, returns,
refunds, and administration.

The architecture should prioritize:

- explicit listing and order state;
- maintainable commerce domain rules;
- end-to-end type safety where practical;
- simple local development;
- reliable PostgreSQL transactions;
- payment-provider idempotency;
- a responsive web interface;
- GraphQL as the application API; and
- observability and auditability for transactions.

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
| Authentication | OpenID Connect provider |
| Payments | PCI-compliant external payment provider |
| Carrier data | Abstracted carrier or shipping-label provider |
| Testing | xUnit, Testcontainers, Playwright, and Vitest |
| Deployment | Aspire-compatible container hosting |

## 3. Proposed Repository Layout

```text
booknook/
├── BookNook.slnx
├── project-idea.md
├── architecture.md
├── backend-spec.md
├── frontend-spec.md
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

## 4. Project Responsibilities

### `BookNook.AppHost`

.NET Aspire orchestration for PostgreSQL, the GraphQL API, the Next.js
application, migrations, and optional local supporting services.

### `BookNook.ServiceDefaults`

Shared health checks, OpenTelemetry, service discovery, logging, resilience,
and environment configuration.

### `BookNook.Api`

The ASP.NET Core host containing the Hot Chocolate schema, GraphQL operations,
authentication, authorization policies, and application use-case integration.

### `BookNook.Application`

Use-case-oriented commands and queries, validation, input/output models,
transaction boundaries, and domain-operation orchestration.

### `BookNook.Domain`

Framework-independent marketplace logic:

- listing and order aggregates;
- condition and shipping value objects;
- listing/order state transitions;
- cart and checkout rules;
- payment and refund events;
- dispute rules; and
- repository abstractions.

### `BookNook.Infrastructure`

Technical integrations:

- EF Core mappings and migrations;
- payment-provider adapter;
- shipping/carrier adapter;
- ISBN metadata adapter;
- image and file storage adapter;
- email provider; and
- background job infrastructure.

BookNook must not couple the domain model to a payment or carrier SDK.

### `BookNook.Contracts`

Shared transport contracts where needed. It should not duplicate GraphQL or
domain models.

### `booknook-web`

The Next.js and TypeScript application using App Router, Chakra UI, Apollo
Client, GraphQL-generated types, and responsive buyer/seller/admin experiences.

## 5. Application Style

Use a modular monolith for the MVP:

- Identity and profiles
- Catalog and editions
- Listings
- Search and favorites
- Cart and checkout
- Orders
- Payments
- Shipping
- Returns and disputes
- Seller payouts
- Ratings and reports
- Administration

Modules share one API deployment and one PostgreSQL database during the MVP,
but ownership and dependencies remain explicit. This provides transactional
consistency without distributed-service overhead.

## 6. Frontend Architecture

### Rendering

- Server components for static shells, metadata, and initial public data.
- Client components for interactive GraphQL operations and mutation-heavy screens.
- Route layouts for public, buyer, seller, and administrator areas.

Apollo Client should normalize in-memory state, use generated operation types,
update affected entities after mutations, and handle authentication expiration.
Avoid duplicating server state in custom global stores.

### Frontend Routes

```text
/
├── /login
├── /onboarding
├── /search
├── /books/[titleId]
├── /listings/[listingId]
└── /app
    ├── /cart
    ├── /checkout
    ├── /orders
    ├── /orders/[orderId]
    ├── /favorites
    ├── /seller
    │   ├── /listings
    │   ├── /listings/new
    │   ├── /listings/[listingId]
    │   ├── /orders
    │   └── /payouts
    ├── /profile
    └── /admin
        ├── /metrics
        ├── /members
        ├── /listings
        ├── /orders
        └── /disputes
```

## 7. GraphQL API Architecture

### Illustrative Schema Areas

```graphql
type Query {
  me: Member
  listing(id: ID!): Listing
  searchListings(input: SearchListingsInput!): ListingSearchResult!
  myListings: [Listing!]!
  myOrders: [Order!]!
  sellerOrders: [Order!]!
  cart: Cart!
  adminMetrics: [MarketplaceMetric!]!
}

type Mutation {
  createListing(input: CreateListingInput!): ListingPayload!
  updateListing(input: UpdateListingInput!): ListingPayload!
  publishListing(input: PublishListingInput!): Listing!
  addToCart(input: AddToCartInput!): Cart!
  removeFromCart(input: RemoveFromCartInput!): Cart!
  createCheckout(input: CreateCheckoutInput!): CheckoutPayload!
  confirmPayment(input: ConfirmPaymentInput!): Order!
  markOrderShipped(input: MarkOrderShippedInput!): Shipment!
  confirmDelivery(input: ConfirmDeliveryInput!): Order!
  requestReturn(input: RequestReturnInput!): ReturnRequest!
  reportListing(input: ReportListingInput!): Report!
  refundOrder(input: RefundOrderInput!): Refund!
}
```

Use input objects for mutations, domain-focused payloads, union errors for
expected failures, cursor pagination for listings and order history, and data
loaders for N+1 prevention.

## 8. Domain Model

### BookTitle

Shared bibliographic record:

- title ID;
- ISBN candidates;
- title;
- authors;
- publisher;
- language;
- publication data; and
- cover reference.

### Listing

Seller-owned copy:

- listing ID;
- seller member ID;
- title or edition ID;
- condition;
- defects and description;
- image references;
- price;
- shipping configuration;
- status; and
- optimistic concurrency token.

### Cart

A member-owned collection of listing references and immutable display-time
totals. Checkout revalidates listings and recalculates totals.

### Order

The accepted purchase:

- order ID;
- buyer ID;
- seller ID;
- line-item snapshots;
- shipping address snapshot;
- item subtotal;
- shipping and tax amounts;
- captured payment reference;
- status;
- timestamps; and
- return/dispute state.

### Shipment

- shipment ID;
- order ID;
- carrier;
- service;
- tracking number;
- ship date;
- delivery date; and
- label reference.

### Payment

Provider-neutral payment status, provider reference, capture amount, refund
amount, and append-only provider-event references. Raw payment credentials must
not be stored in BookNook.

### Member

Identity subject, display name, status, public/seller profile, payout status,
and preference data.

### Dispute

Case ID, order ID, party, category, evidence, status, resolution, refund amount,
and audit timestamps.

## 9. Persistence Design

PostgreSQL is the system of record. EF Core should configure:

- explicit entity mappings;
- UTC timestamps;
- optimistic concurrency tokens;
- transaction boundaries;
- migrations;
- append-only event tables; and
- indexes based on real search and order queries.

Suggested tables:

- `members`
- `book_titles`
- `book_editions`
- `listings`
- `listing_images`
- `favorites`
- `carts`
- `cart_items`
- `orders`
- `order_items`
- `payments`
- `payment_events`
- `shipments`
- `return_requests`
- `disputes`
- `refunds`
- `payouts`
- `ratings`
- `reports`
- `notifications`
- `outbox_messages`

Important constraints:

- a listing can belong to only one active order;
- a sold listing cannot be repurchased;
- an order contains immutable listing snapshots;
- payment and order state changes commit atomically;
- events and outbox records are append-only;
- refunds cannot exceed captured less previously refunded amounts.

## 10. Concurrency and Transactions

Checkout must use database and provider idempotency safeguards:

1. Revalidate each listing and address.
2. Calculate final totals.
3. Create the payment intent or equivalent provider state.
4. Reserve listings and create the order in a PostgreSQL transaction.
5. Store an idempotency key for retries.
6. Process provider webhooks without trusting their success shape alone.
7. Map duplicate or stale submissions to typed GraphQL results.

Use row-level or optimistic locking for listing reservation and order
transitions. Never retry a potentially completed payment operation without an
idempotency key.

## 11. Authentication and Authorization

Use an OpenID Connect identity provider. Rules must be checked server-side:

- only sellers can manage their listings;
- only buyers and sellers on an order can view private order details;
- only sellers can fulfill their orders;
- only administrators can refund or suspend accounts;
- shipping addresses are exposed only to authorized order participants; and
- every administrative correction writes an audit event.

## 12. Notifications and Background Work

Use an outbox pattern for reliable notification delivery:

1. Record the domain event and outbox message in the primary transaction.
2. Process pending messages through a background worker.
3. Track delivery and retries.
4. Inspect failed deliveries in administration tooling.

Scheduled jobs should handle:

- payment and checkout expiration;
- seller shipment deadlines;
- tracking updates;
- delivery confirmation;
- payout eligibility;
- return-window expiration; and
- notification retries.

## 13. External Integrations

### ISBN Metadata

An ISBN adapter should enrich listing drafts. Metadata lookup failure must not
block manual title entry.

### Payments

Use hosted checkout or provider tokens. Send no raw card data through BookNook
services. Configure idempotency keys and signed webhooks.

### Shipping

Use an adapter for address validation, shipping rates, label purchase, and
tracking. The first pilot may support fixed seller-selected shipping profiles
before live-rate calculation.

### Image Storage

Store images in an object store or CDN. Persist only provider-neutral image IDs
and public URLs.

## 14. Observability

Use Aspire service defaults and OpenTelemetry for:

- listing creation and search;
- checkout conversion;
- payment failures;
- order shipment and delivery;
- refund and dispute volume;
- payout processing;
- notification failures; and
- GraphQL and database latency.

Logs must not contain card data, bank data, authentication tokens, or private
shipping addresses.

## 15. Testing Strategy

### Domain Tests

Cover listing transitions, checkout totals, listing reservation, order
transitions, refund limits, dispute states, and payout eligibility.

### API Tests

Cover GraphQL contracts, authentication and authorization, domain errors,
pagination, and provider webhook processing.

### Integration Tests

Use PostgreSQL test containers to cover EF mappings, migrations, atomic
checkout, optimistic concurrency, payment idempotency, and refunds.

### Web Tests

Use Playwright for:

- listing creation;
- search and purchase;
- checkout;
- seller fulfillment;
- tracking;
- returns and disputes; and
- administration.

Vitest can cover isolated UI and utility behavior.

## 16. Initial Implementation Sequence

### Phase 1 — Foundation

1. Create the Aspire solution and shared defaults.
2. Add the GraphQL API.
3. Add PostgreSQL and EF Core.
4. Add identity and roles.
5. Add the Next.js shell and code generation.

### Phase 2 — Catalog and Listings

1. Implement title and edition entities.
2. Add ISBN lookup and manual entry.
3. Implement listing creation and condition fields.
4. Add image storage.
5. Build search and listing details.

### Phase 3 — Purchase

1. Implement cart and totals.
2. Integrate payment checkout.
3. Reserve listings and create orders.
4. Process signed payment webhooks.
5. Implement order history.

### Phase 4 — Fulfillment

1. Add shipment and tracking.
2. Add seller deadlines and notifications.
3. Add receipt confirmation.
4. Implement returns and refunds.
5. Add payout summaries.

### Phase 5 — Trust and Pilot Hardening

1. Add ratings and reports.
2. Add dispute workflows.
3. Add marketplace metrics.
4. Run accessibility and responsive reviews.
5. Add backups, monitoring, and recovery practice.

## 17. Key Architecture Decisions

- Which OpenID Connect provider is used?
- Which payment and payout provider is used?
- Which country and tax regime launches first?
- Is shipping fixed-price or live-rate in the MVP?
- Who absorbs payment or platform fees?
- How long is the seller fulfillment deadline?
- How long is the buyer return window?
- What hosting platform will be used?

## 18. Architecture Principles

- Keep commerce state explicit and auditable.
- Prefer a modular monolith until scale proves otherwise.
- Make invalid listing and order transitions impossible in the domain.
- Never trust the client for price, seller, buyer, or shipping data.
- Recalculate totals and reserve inventory server-side.
- Use provider idempotency and signed webhooks.
- Store provider-neutral references, not payment credentials.
- Keep GraphQL as a transport, not the domain.
