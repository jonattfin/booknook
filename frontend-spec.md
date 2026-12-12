# BookNook Frontend Specification

## Purpose

This document specifies the first frontend implementation for the used-book
marketplace MVP. The frontend prototype uses deterministic mock data and
stateful interactions before GraphQL/backend integration.

The implementation follows `project-idea.md`, `architecture.md`, and
`backend-spec.md`.

## Scope

### Included

- Responsive public landing page
- Search and listing detail views
- Buyer favorites and cart
- Checkout and order history
- Seller listing creation and management
- Seller order fulfillment
- Payout summary
- Tracking and delivery confirmation
- Return and dispute flows
- Ratings and reports
- Administrator members, listings, orders, and disputes
- Loading, empty, success, validation, and error states

### Excluded

- Real authentication or payments
- Live carrier integrations
- Native mobile applications
- Auctions or bidding
- Real-time chat
- International shipping
- Digital or audiobook products
- Lending, borrowing, lockers, hubs, or custody workflows

## Prototype Assumptions

| Setting | Prototype value |
|---|---|
| Currency | USD |
| Seller ship deadline | 3 business days |
| Buyer acceptance window | 14 days |
| Default condition | Good |
| Maximum listing photos | 8 |
| Cart quantity per listing | 1 |
| MVP shipping | Flat or seller-defined domestic shipping |
| Role preview | Buyer, Seller, Administrator |

## Information Architecture

```text
/
/login
/onboarding
/search
/books/[titleId]
/listings/[listingId]

/app
  /cart
  /checkout
  /orders
  /orders/[orderId]
  /favorites
  /seller
    /listings
    /listings/new
    /listings/[listingId]
    /orders
    /payouts
  /profile
  /admin
    /metrics
    /members
    /listings
    /orders
    /disputes
```

## Public and Member Layout

### Public Layout

- Header: BookNook wordmark, Search, Sell a Book, Favorites, Cart, Sign in
- Landing page: used-book value proposition, search, featured listings, seller
  call-to-action, and trust explanation
- Footer: terms, privacy, seller policy, and support placeholders

### Buyer/Seller Layout

- Desktop: fixed left navigation and top utility bar
- Mobile: compact header and bottom or drawer navigation
- Buyer navigation: Search, Favorites, Cart, Orders, Profile
- Seller navigation: Listings, Seller Orders, Payouts
- Utility: notification indicator, role switch, cart count, account menu

## Reusable Components

Create components under `src/components`:

| Component | Responsibility |
|---|---|
| `AppShell` | Public/buyer/seller/admin layout selection |
| `BookCover` | Cover image with title/author fallback |
| `ListingCard` | Listing price, condition, seller, shipping, and photo |
| `ListingDetails` | Bibliographic and listing details |
| `ConditionBadge` | Like New, Very Good, Good, Acceptable, or Poor |
| `ListingStatusBadge` | Draft, active, reserved, sold, removed, or suspended |
| `OrderStatusBadge` | Payment, shipment, delivery, completion, or exception |
| `PriceSummary` | Subtotal, shipping, tax, fees, and total |
| `ShippingSelector` | Shipping method and estimated delivery |
| `PhotoGallery` | Listing photo carousel and upload preview |
| `SearchBar` | Title, author, and ISBN search |
| `FilterPanel` | Condition, format, price, and shipping filters |
| `SellerSummary` | Rating, completed sales, and response context |
| `OrderTimeline` | Append-only order event timeline |
| `TrackingCard` | Carrier, tracking number, status, and delivery estimate |
| `RatingForm` | Buyer/seller rating and optional comment |
| `IssueForm` | Report or return category, description, and photos |
| `ConfirmDialog` | Purchase, remove, refund, or state-changing confirmation |
| `DataTable` | Responsive administration and seller tables |
| `MetricCard` | Marketplace-health metrics |
| `EmptyState` | Icon, explanation, and primary action |
| `LoadingSkeleton` | Route and card loading presentation |

Keep components presentational except for small local interactions. Do not
duplicate backend domain state in frontend stores.

## Page Specifications

### `/` - Landing Page

Required content:

- Hero: "Find your next read for less."
- Search and "Sell a Book" actions
- Three-step overview: list, buy, ship
- Featured and recently added listings
- Seller trust and buyer-protection explanation

### `/login`

Prototype sign-in:

- Email form
- Continue action
- Role preview choices: Buyer, Seller, Administrator
- Development-only explanatory copy

### `/onboarding`

Required fields:

- Display name
- Country and postal code
- Buyer/seller preferences
- Marketplace policies acknowledgment
- Optional storefront name

### `/search`

Purpose: discover used-book listings.

Required content:

- Search field
- Condition, format, price, and shipping filters
- Sort: relevance, newest, price ascending, or price descending
- Grid/list mode
- Listing cards
- Pagination or load-more

Actions:

- Open listing details
- Add active listing to favorites
- Add active listing to cart

### `/books/[titleId]`

Purpose: show all listings for a title.

Required content:

- Bibliographic details
- Cover and edition summary
- Available listing count
- Lowest price
- Listing cards
- Related titles

### `/listings/[listingId]`

Purpose: show a listing and seller terms.

Required content:

- Photo gallery
- Title, edition, format, and ISBN
- Condition and defects
- Seller description
- Price and shipping options
- Seller rating
- Estimated delivery
- Buy now and Add to Cart actions
- Report listing action

Rules:

- Sold, reserved, and removed listings cannot enter cart;
- Shipping and tax totals are calculated only at checkout;
- Exact private seller address is never displayed.

### `/app/cart`

Required content:

- Listing rows
- Quantity fixed at one
- Remove action
- Shipping estimate
- Price summary
- Continue to checkout action

The UI must revalidate each listing before payment.

### `/app/checkout`

Required fields:

- Shipping address
- Shipping method
- Order summary
- Marketplace policy acknowledgment
- Mock payment form or provider redirect state

Actions:

- Change address or shipping
- Place order
- Show payment pending, success, and failure states

Successful checkout opens `/app/orders/[orderId]`.

### `/app/orders`

Required content:

- Tabs: Active, Delivered, Completed, Canceled
- Order ID
- Listing summary
- Status
- Tracking
- Expected and actual delivery dates
- Open order action

### `/app/orders/[orderId]`

Required content:

- Order status timeline
- Listing snapshot
- Shipping address status
- Item subtotal and shipping
- Payment status
- Tracking
- Confirm receipt action
- Request return or dispute action
- Rating action after completion

### `/app/favorites`

Required content:

- Saved listings
- Availability status
- Price change indicators
- Remove and move-to-cart actions

### `/app/seller/listings`

Required content:

- Draft, active, reserved, sold, removed, and suspended tabs
- Listing photo and title
- Price and condition
- View count or favorite count
- Edit, publish, remove, and duplicate actions

### `/app/seller/listings/new`

Required fields:

- ISBN lookup
- Manual title/edition details
- Format
- Condition
- Description and defects
- Photos
- Price and currency
- Shipping options
- Listing preview
- Publish action

Behavior:

- Known ISBN prepopulates metadata;
- Unknown ISBN reveals manual-entry fields;
- Missing required fields block publish;
- Success opens the listing detail or seller listing list.

### `/app/seller/listings/[listingId]`

Required content:

- Listing summary
- Edit fields
- Status controls
- Favorites and view activity
- Order link when sold or reserved
- Remove confirmation

### `/app/seller/orders`

Required content:

- Paid, awaiting shipment, shipped, delivered, and disputed tabs
- Buyer display name
- Listing summary
- Ship deadline
- Tracking status
- Mark shipped action
- Open dispute action

### `/app/seller/payouts`

Required content:

- Available balance
- Pending balance
- Payout history
- Order and fee breakdown
- Next payout date

### `/app/profile`

Required fields:

- Display name
- Email
- Shipping addresses
- Seller storefront name
- Payout setup status
- Marketplace rules acknowledgment

Required summaries:

- Purchases
- Sales
- Ratings
- Account status

### `/app/admin/metrics`

Required content:

- Active listings
- Completed sales
- Checkout conversion
- Payment failure rate
- Dispute rate
- Ship-late percentage
- Refund volume

### `/app/admin/members`

Required content:

- Member search
- Status
- Buyer/seller history
- Rating summary
- Suspend or restore actions
- Audit timeline

### `/app/admin/listings`

Required content:

- Listing search
- Report count
- Listing status
- Seller details
- Suspend/remove/restore actions
- Audit timeline

### `/app/admin/orders`

Required content:

- Order search
- Payment and fulfillment state
- Seller and buyer context
- Shipment and refund history
- Administrative refund action

### `/app/admin/disputes`

Required content:

- Open and in-review disputes
- Category
- Order snapshot
- Evidence
- Buyer/seller notes
- Resolve, reject, or partial-refund actions
