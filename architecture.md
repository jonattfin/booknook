# BookNook — Architecture

## 1. Architecture Goals

BookNook is a web-first community marketplace for used books. The MVP combines
public discovery, personal bookshelves, listing search, cart and checkout,
seller tools, order fulfillment, localization, and impact reporting.

The architecture prioritizes:

- explicit listing and order state;
- deterministic seed data for prototype experiences;
- Romania-specific RON currency and cities;
- end-to-end type safety;
- responsive Next.js rendering;
- Chakra UI design primitives;
- GraphQL application transport;
- modular domain boundaries;
- PostgreSQL persistence;
- provider-neutral cart and checkout models.

## 2. Technology Stack

| Area | Technology |
|---|---|
| Local orchestration | .NET Aspire |
| Frontend | Next.js, React, TypeScript |
| UI | Chakra UI |
| GraphQL client | Apollo Client |
| API | ASP.NET Core, Hot Chocolate |
| Business language | C# |
| Persistence | EF Core, PostgreSQL |
| Prototype state | Deterministic in-memory and frontend mock repository |
| Testing | xUnit, Testcontainers, Playwright, Vitest |
| Deployment | Aspire-compatible containers |

## 3. Frontend Architecture

Public, member, seller, and administrator routes use Next.js App Router layouts.
The prototype currently uses a mock repository behind a repository interface,
allowing GraphQL integration later without changing page components.

Shared client state includes:

- locale and theme preferences;
- cart listing IDs and count;
- follow state;
- selected listing gallery image;
- pagination state.

Cart state is persisted locally in the prototype. Server-side cart and follow
aggregates should replace browser state in production.

## 4. Frontend Routes

```text
/
/about
/login
/onboarding
/search
/community
/community/[memberId]
/listings/[listingId]
/app/cart
/app/checkout
/app/favorites
/app/orders
/app/orders/[orderId]
/app/profile
/app/seller/listings
/app/seller/listings/new
/app/seller/orders
/app/seller/payouts
/app/admin/metrics
/app/admin/members
/app/admin/listings
/app/admin/orders
/app/admin/disputes
```

## 5. Frontend Layout

Public and member layouts share:

- 82px header;
- wordmark left;
- text navigation right;
- compact theme toggle;
- persistent cart button and count;
- sign-in control on public pages;
- same cream, white, black, forest, mustard, and coral palette;
- shared footer with language control.

Desktop discovery grids use 4 columns; tablet uses 2; mobile uses 1.

## 6. Community Data Model

### Member

- stable member ID;
- display name;
- email;
- role;
- status;
- storefront name;
- Romanian city;
- avatar;
- biography;
- sales and purchases;
- rating;
- follower state.

### BookTitle

- stable title ID;
- ISBN;
- title;
- authors;
- publisher;
- language;
- year;
- cover image;
- cover color;
- summary;
- active listing count.

### Listing

- listing ID;
- title ID;
- seller/member ID;
- format;
- condition;
- defects;
- description;
- price in RON minor units;
- currency RON;
- shipping minor units;
- image count;
- status;
- created timestamp.

## 7. Prototype Data Scale

The frontend and in-memory API seed use:

- 20 members;
- 1,000 titles;
- 1,000 listings;
- 50 listings per member;
- 8 listings per search page;
- 20 members per community page;
- 12 listings per member bookshelf page.

The data is deterministic and follows the 20 Romanian city fixture set.

## 8. GraphQL API

Production GraphQL should expose:

- member profiles and follow state;
- community member pagination;
- member bookshelf pagination;
- title and listing lookup;
- listing search and pagination;
- cart and checkout;
- order and shipment state;
- listing creation and management;
- favorites;
- reports and disputes;
- marketplace metrics.

Mutation inputs should remain object types. IDs should be stable, and buyers,
sellers, or actors should not be accepted from clients for protected operations.

## 9. Persistence

PostgreSQL remains the production system of record. Required aggregates:

- members;
- follows;
- book titles;
- listings;
- listing images;
- carts and cart items;
- favorites;
- orders;
- payments;
- shipments;
- disputes;
- refunds;
- ratings;
- reports;
- notifications;
- environmental impact metrics.

## 10. Cart and Checkout

The prototype stores unique listing IDs in localStorage. Production cart rules:

- quantity fixed at one per listing;
- reserve only after server-side revalidation;
- show subtotal before shipping;
- calculate shipping and final totals at checkout;
- use idempotency keys;
- prevent sold/reserved listings from checkout;
- commit listing reservation and order atomically.

## 11. Search

Listing search supports:

- title, author, and ISBN text;
- condition;
- format;
- minimum and maximum RON price;
- free shipping;
- relevance, price, and newest sorting;
- offset pagination;
- stable deterministic ordering.

Community member search and bookshelf search use independent offset pagination.

## 12. Security

Protected operations derive identity server-side. Seller, buyer, and administrator
policies must enforce:

- listing ownership;
- private order address access;
- seller fulfillment rights;
- follow mutations by the current member;
- checkout actor identity;
- administrative refund and status rights.

## 13. Environmental Impact

The app communicates:

- circular reuse;
- support for 1% for the Planet;
- one planted tree for every ten sold books;
- live Romanian purchase activity.

These values require verified partner and reporting data before production
claims are presented as finalized operational metrics.

## 14. Testing

Frontend tests cover repository filtering, roles, draft listing creation,
pagination, cart state, localization, and follow behavior.

Backend/domain tests cover listing transitions, cart totals, checkout
reservation, order lifecycle, refunds, and disputes.
