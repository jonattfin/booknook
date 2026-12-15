# BookNook Backend Specification

## 1. Purpose

This specification describes the GraphQL backend contract for the Romania-first
BookNook community marketplace. It replaces prototype mock data without
changing operation shapes.

The initial implementation may use deterministic in-memory state. Production
uses EF Core and PostgreSQL through the same repository boundary.

## 2. API

The API uses ASP.NET Core and Hot Chocolate at `/graphql`.

Conventions:

- mutation inputs are object types;
- current member identity comes from authentication;
- GraphQL IDs are stable application IDs;
- prices use integer minor units and RON currency;
- timestamps use ISO 8601 UTC;
- expected failures use typed GraphQL errors.

## 3. Seed Scale

The in-memory store and seed implementation provide:

- 20 members;
- 1,000 book titles;
- 1,000 listings;
- 50 listings per member;
- 20 Romania city names;
- 8 listings per search page;
- RON price and shipping values;
- active, reserved, and sold listings;
- cover images and summaries.

## 4. Queries

```graphql
type Query {
  health: String!
  me: Member!
  member(id: ID!): Member
  members(input: MembersInput): MemberPage!
  title(id: ID!): BookTitle
  listing(id: ID!): Listing
  searchListings(input: SearchListingsInput): ListingSearchPage!
  memberListings(input: MemberListingsInput): ListingSearchPage!
  myListings: [Listing!]!
  myFavorites: [Listing!]!
  cart: Cart!
  myOrders: [Order!]!
  sellerOrders(input: SellerOrdersInput): OrderSearchPage!
  dispute(id: ID!): Dispute
  adminMetrics: [MarketplaceMetric!]!
}
```

## 5. Community Queries

### `members`

Supports:

- `limit`;
- `offset`;
- locale-independent result shape.

Returns 20 members per prototype page and 50 listings per member in the
bookshelf fixture set.

### `memberListings`

Supports:

- `memberId`;
- `limit`;
- `offset`.

Returns sold, reserved, and active listings owned by the member.

## 6. Listing Search

`searchListings` supports:

- title, author, ISBN text;
- condition;
- format;
- minimum and maximum RON price;
- free shipping;
- relevance, price, and newest sorting;
- limit and offset.

The prototype default is 8 items, and the maximum page size is 100.
Search and member bookshelves use deterministic offset pagination.

## 7. Mutations

```graphql
type Mutation {
  updateProfile(input: UpdateProfileInput!): Member!
  followMember(input: FollowMemberInput!): Member!
  unfollowMember(input: FollowMemberInput!): Member!
  createListing(input: CreateListingInput!): ListingPayload!
  updateListing(input: UpdateListingInput!): ListingPayload!
  publishListing(input: PublishListingInput!): Listing!
  removeListing(input: RemoveListingInput!): Listing!
  addFavorite(input: AddFavoriteInput!): Listing!
  removeFavorite(input: RemoveFavoriteInput!): Listing!
  addToCart(input: AddToCartInput!): Cart!
  removeFromCart(input: RemoveFromCartInput!): Cart!
  clearCart: Cart!
  createCheckout(input: CreateCheckoutInput!): CheckoutPayload!
  markOrderShipped(input: MarkOrderShippedInput!): Shipment!
  confirmDelivery(input: ConfirmDeliveryInput!): Order!
  requestReturn(input: RequestReturnInput!): ReturnRequest!
  refundOrder(input: RefundOrderInput!): RefundPayload!
  updateMemberStatus(input: UpdateMemberStatusInput!): Member!
  updateListingStatus(input: UpdateListingStatusInput!): Listing!
}
```

## 8. Cart

The cart stores one physical copy per listing.

Rules:

- sold and reserved listings cannot enter cart;
- quantity is fixed at one;
- subtotal is server-calculated;
- shipping and tax are hidden until checkout;
- checkout revalidates every listing;
- duplicates are prevented;
- remove and clear mutations are idempotent.

## 9. Listings

Create and publish inputs include:

- ISBN or manual title;
- author list;
- format;
- condition;
- description;
- defects;
- image IDs;
- RON price;
- shipping option;
- seller ID derived from authentication.

A listing represents one physical copy and cannot enter multiple active carts.
It may become reserved once and sold once.

## 10. Members and Follow

Member records include Romanian city, avatar, biography, store name, ratings,
sales, purchases, and active status.

Following is a server-backed many-to-many relationship. The current member
cannot follow itself. Repeated follow mutations are idempotent.

## 11. Checkout

Checkout must:

- revalidate cart listings;
- recalculate RON item totals;
- calculate shipping;
- create or update cart totals;
- reserve eligible listings;
- create payment-provider checkout state;
- create an order snapshot.

Shipping and final totals are not trusted from the client.

## 12. Localization

Locale is a frontend preference for prototype text rendering. Backend API
payloads remain locale-neutral. Localized display strings should not be stored
in domain entities.

## 13. Environmental Impact

Impact metrics may include:

- reused books sold;
- active community members;
- Romanian cities represented;
- trees planted;
- 1% for the Planet contribution status.

Production values require verified partner reporting.

## 14. Domain Rules

- listing ownership derives from the authenticated member;
- active listings can be reserved and sold;
- sold listings cannot be repurchased;
- order snapshots cannot change after payment;
- refunds cannot exceed captured less previously refunded amounts;
- follow state is unique per follower/followed pair;
- events are append-only;
- state changes and events commit atomically.

## 15. In-Memory Implementation Phase

For the current implementation, EF Core uses `UseInMemoryDatabase`. The
`BookNookDbContext` is the unit of work and query context; GraphQL operations
send MediatR queries and commands to application handlers. Handlers use EF
Core `DbSet<TEntity>` properties for data access.
State-changing MediatR commands implement `ITransactionalCommand` and pass
through `TransactionBehavior`, which starts an EF Core transaction for
relational providers and lets the in-memory provider continue without a
database transaction. The behavior saves handler changes once before
committing the transaction.
Protected MediatR requests implement `IAuthorizableRequest`.
`AuthorizationBehavior` runs before transaction handling and checks the
current member's role or ownership of listings and orders.
Application and infrastructure code use transport-neutral
`BookNookException` types. The API maps those exceptions to GraphQL errors.

Frontend operations must use GraphQL rather than frontend fixtures. Browser
localStorage may only cache UI preference or transient state, never catalog,
cart, profile, or ownership data.
