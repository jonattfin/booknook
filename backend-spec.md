# BookNook Backend Specification

## 1. Purpose

This specification defines the MVP backend contract for the BookNook
used-book marketplace. It replaces frontend mock data through a
repository-compatible GraphQL API.

The initial implementation may use deterministic in-memory state. The contract
must remain suitable for an EF Core/PostgreSQL implementation without changing
operation shapes.

## 2. API

The API is served by ASP.NET Core and Hot Chocolate at `/graphql`.

Conventions:

- mutation inputs are object types;
- mutations return entities or typed payloads;
- expected failures use typed GraphQL errors;
- timestamps are ISO 8601 UTC strings;
- GraphQL IDs are stable application IDs;
- clients must not supply buyer, seller, or actor identity;
- the current member is derived from the validated development or OIDC identity;
- prices use integer minor units plus ISO 4217 currency code.

## 3. Queries

```graphql
type Query {
  health: String!
  me: Member!
  title(id: ID!): BookTitle
  listing(id: ID!): Listing
  searchListings(input: SearchListingsInput): ListingSearchPage!
  myFavorites: [Listing!]!
  cart: Cart!
  myOrders: [Order!]!
  myListings: [Listing!]!
  sellerOrders(input: SellerOrdersInput): OrderSearchPage!
  sellerPayoutSummary: PayoutSummary!
  dispute(id: ID!): Dispute
  adminMetrics: [MarketplaceMetric!]!
  members(input: MembersInput): MemberPage!
  reports(input: ReportsInput): ReportPage!
  disputes(input: DisputesInput): DisputePage!
}
```

### `searchListings`

Supports:

- `query`: title, author, or ISBN text;
- `condition`: single or multiple condition values;
- `format`: hardcover, paperback, or ebook excluded;
- `minPrice`, `maxPrice`;
- `currency`;
- `freeShipping`;
- `sort`: `relevance`, `priceAsc`, `priceDesc`, or `newest`;
- `limit` and `offset`.

The result contains `items`, `totalCount`, `limit`, `offset`, and `hasNextPage`.
Search results are deterministic and the maximum page size is 100.

## 4. Mutations

```graphql
type Mutation {
  updateProfile(input: UpdateProfileInput!): Member!
  createListing(input: CreateListingInput!): ListingPayload!
  updateListing(input: UpdateListingInput!): ListingPayload!
  publishListing(input: PublishListingInput!): Listing!
  removeListing(input: RemoveListingInput!): Listing!
  addFavorite(input: AddFavoriteInput!): Listing!
  removeFavorite(input: RemoveFavoriteInput!): Listing!
  addToCart(input: AddToCartInput!): Cart!
  removeFromCart(input: RemoveFromCartInput!): Cart!
  createCheckout(input: CreateCheckoutInput!): CheckoutPayload!
  confirmCheckout(input: ConfirmCheckoutInput!): Order!
  markOrderShipped(input: MarkOrderShippedInput!): Shipment!
  confirmDelivery(input: ConfirmDeliveryInput!): Order!
  requestReturn(input: RequestReturnInput!): ReturnRequest!
  submitDisputeEvidence(input: SubmitDisputeEvidenceInput!): Dispute!
  reportListing(input: ReportListingInput!): Report!
  rateCompletedOrder(input: RateCompletedOrderInput!): Rating!
  updateMemberStatus(input: UpdateMemberStatusInput!): Member!
  updateListingStatus(input: UpdateListingStatusInput!): Listing!
  updateDispute(input: UpdateDisputeInput!): Dispute!
  refundOrder(input: RefundOrderInput!): RefundPayload!
}
```

## 5. Input contracts

### `CreateListingInput`

- `isbn`: required title ISBN or edition identifier;
- `title`: required when manual entry is used;
- `authors`: string list;
- `publisher`: optional;
- `language`: optional;
- `publicationYear`: optional;
- `edition`: optional;
- `format`: `Hardcover`, `Paperback`, or `Other`;
- `condition`: `LikeNew`, `VeryGood`, `Good`, `Acceptable`, or `Poor`;
- `description`: optional;
- `defects`: optional string list;
- `imageIds`: optional;
- `priceMinor`: integer;
- `currency`: ISO 4217;
- `shippingOptions`: configured shipping method list.

Known ISBNs resolve against local metadata. Unknown ISBNs require manual title
fields.

### `UpdateListingInput`

- `listingId`;
- editable listing fields;
- no buyer or seller identity input.

Only the seller may update an active or draft listing. Updates are forbidden
after a listing is sold or reserved.

### `PublishListingInput`

- `listingId`.

The listing must have price, condition, at least one photo or approved no-photo
exception, one shipping option, and a complete title.

### `RemoveListingInput`

- `listingId`;
- `reason`: optional.

Only an owner may remove an active listing. Reserved or sold listings require
an order-specific cancellation or refund workflow.

### `AddToCartInput`

- `listingId`;
- `quantity`: fixed to 1 in the MVP.

### `CreateCheckoutInput`

- `idempotencyKey`;
- `cartId`: optional;
- `shippingAddressId`;
- `shippingOptionId`.

The server revalidates all listings, recalculates totals, creates a
payment-provider checkout, and reserves eligible listings.

### `ConfirmCheckoutInput`

- `checkoutId`;
- `paymentProviderReference`;
- `idempotencyKey`.

In production, provider confirmation is completed through signed webhooks.
The GraphQL mutation must not accept arbitrary captured payment status.

### `MarkOrderShippedInput`

- `orderId`;
- `carrier`;
- `trackingNumber`;
- `shippingService`: optional;
- `labelId`: optional.

Only the seller may ship a paid order within the configured deadline.

### `ConfirmDeliveryInput`

- `orderId`.

Only the buyer may confirm delivery. The order enters completion or payout
eligibility according to provider and marketplace rules.

### `RequestReturnInput`

- `orderId`;
- `reason`: `NotAsDescribed`, `WrongItem`, `Damaged`, or `Other`;
- `description`;
- `imageIds`: optional.

The order must be delivered or in the marketplace return window.

### `UpdateDisputeInput`

- `disputeId`;
- `status`: `Open`, `InReview`, `Resolved`, or `Rejected`;
- `resolutionNote`;
- `refundMinor`: optional.

Administrators may resolve disputes and issue controlled refunds.

### `RefundOrderInput`

- `orderId`;
- `amountMinor`: optional for partial refund;
- `reason`;
- `idempotencyKey`.

The refund amount cannot exceed the remaining refundable amount.

## 6. Domain rules

- a listing represents one physical copy;
- a title is shared bibliographic data;
- an active listing can be reserved once and sold once;
- checkout uses server-calculated totals;
- listing status and order status transitions are deterministic;
- an order snapshot cannot change after payment;
- shipment requires a paid order and an authorized seller;
- a refund cannot exceed the refundable payment balance;
- payout eligibility requires delivery acceptance or policy window;
- order, refund, dispute, and payout events are append-only;
- state changes and related events commit atomically;
- concurrent mutations use optimistic concurrency;
- expected business failures are typed domain errors.

## 7. Ownership and authorization

Development roles are `buyer`, `seller`, and `administrator`. A member may hold
buyer and seller capabilities.

Rules:

- sellers may alter only listings they own;
- buyers may purchase and manage their own orders;
- sellers may fulfill only their own orders;
- private addresses are not returned outside order participants;
- only administrators may suspend accounts or issue policy refunds;
- every administrative correction adds an audit event.

## 8. Persistence

The in-memory implementation must remain behind a store or repository boundary.
The PostgreSQL implementation replaces that boundary through EF Core.

Required persisted aggregates:

- members;
- book titles and editions;
- listings;
- listing images;
- carts and favorites;
- checkout sessions;
- orders;
- payments and provider events;
- shipments;
- return requests;
- disputes;
- refunds;
- payouts;
- ratings;
- reports;
- notifications;
- marketplace metrics.

## 9. Pagination and search

Listing search uses offset pagination in the MVP. The maximum page size is 100.
Search order must be stable and deterministic. Admin and seller order lists
must use cursor pagination for production-scale use.

## 10. Integration requirements

### Payment provider

- signed webhooks;
- idempotency keys;
- hosted checkout or provider tokens;
- no raw card details;
- provider-neutral persisted references;
- explicit mapping of provider event to order state.

### Shipping provider

- address validation;
- shipping-rate or label operations behind an interface;
- tracking status normalization;
- no provider-specific fields in the domain model.

### ISBN provider

- manual-entry fallback;
- normalized bibliographic data;
- cached title metadata;
- no failed lookup as a listing-failure dependency.

## 11. Testing

Domain tests cover:

- listing lifecycle;
- checkout totals;
- listing reservation;
- order lifecycle;
- refund limits;
- dispute transitions;
- payout eligibility; and
- shipping deadlines.

Integration tests cover:

- EF mappings and migrations;
- atomic checkout;
- optimistic concurrency;
- signed webhook handling;
- payment idempotency;
- refund constraints; and
- PostgreSQL search behavior.
