# BookNook — Marketplace Project Idea

## Vision

BookNook is a peer-to-peer marketplace for buying and selling used books.
Sellers turn unwanted books into inventory, while buyers discover affordable
copies with clear condition, price, shipping, and seller information.

The service combines:

- searchable used-book listings;
- ISBN-based title cataloging;
- copy-level condition and photos;
- buyer checkout and seller payouts;
- tracked marketplace shipments; and
- ratings and dispute resolution.

## Product Positioning

> Used books, clearly described and safely delivered.

BookNook is a commerce platform. Books remain owned by sellers until an order
is paid and fulfilled. The product manages discovery, checkout, shipping,
order status, and marketplace disputes.

It is not a lending or library service. It does not use loans, reservations,
hubs, lockers, custody events, borrowing credits, or neighborhood exchange
cycles.

## The Problem

Used books are plentiful, but selling individual copies is inconvenient.
Buyers also need confidence that a listing is accurately described and that
payment and shipment are protected.

For sellers:

- listing a book may require repeated data entry;
- it can be difficult to set a competitive price;
- shipping labels and tracking are fragmented; and
- buyer communication and payment are difficult to manage.

For buyers:

- edition, condition, and photo quality vary;
- shipping costs can be unclear;
- marketplace returns are inconsistent; and
- sellers may have little or unreliable reputation history.

## The Core Idea

1. A seller searches or enters an ISBN.
2. BookNook creates or connects a listing to the shared title record.
3. The seller sets price, condition, edition details, photos, and shipping options.
4. A buyer searches the marketplace and compares listings.
5. The buyer places an order and pays through the platform.
6. The seller receives the order and ships the book.
7. The buyer confirms delivery or the system records carrier delivery.
8. The buyer confirms receipt or requests a return.
9. BookNook releases seller proceeds after the return window and handles disputes.

## MVP Audience

The initial audience is individual used-book sellers and value-conscious
readers. The first release should serve:

- 100–1,000 pilot listings;
- a single country;
- standard and tracked domestic shipping;
- a small set of protected payment methods; and
- a bounded set of book conditions and edition fields.

## User Roles

### Buyer

A buyer can:

- create a profile and shipping address;
- browse and search listings;
- save favorites and lists;
- add listings to a cart;
- check out and pay;
- track shipments;
- confirm receipt or request a return;
- report a listing or seller; and
- leave a public or private rating after an accepted sale.

### Seller

A seller can:

- create and manage listings;
- select condition and add photos;
- set price and shipping options;
- review and fulfill orders;
- purchase or upload shipping labels;
- enter tracking information;
- mark items shipped;
- respond to buyer issues; and
- view pending, available, and paid-out balances.

### Administrator

An administrator can:

- review reports and escalated disputes;
- suspend listings or accounts;
- inspect order and payout state;
- refund or reverse protected transactions;
- manage categories and marketplace rules; and
- view marketplace health metrics.

## MVP User Journey

### 1. Create a Listing

The seller searches for a title by ISBN or enters details manually. The seller
records:

- title, authors, and edition;
- format;
- condition;
- defects and seller notes;
- photos;
- asking price;
- quantity of one for the MVP; and
- shipping profile or flat shipping cost.

### 2. Discover Listings

A buyer searches by title, author, ISBN, format, condition, or price. Search
results show:

- listing price;
- seller location at city/state or country level;
- condition;
- shipping cost or free-shipping status;
- estimated delivery; and
- seller rating.

### 3. Purchase

The buyer adds eligible listings to the cart or checks out directly. The buyer
selects a shipping address and shipping method. BookNook validates availability
and calculates the final total:

- item subtotal;
- shipping;
- tax when applicable; and
- marketplace fee or buyer protection fee if shown.

### 4. Seller Fulfillment

After payment capture, the listing becomes reserved or sold and is removed from
normal purchase availability. The seller:

- accepts or has an order automatically confirmed;
- packages the book;
- purchases or uploads a label;
- enters tracking; and
- marks the shipment dispatched.

### 5. Delivery and Acceptance

The buyer tracks the shipment and confirms receipt. If the item is materially
not as described, the buyer opens a return/dispute case within the configured
window.

### 6. Payout and Feedback

After receipt confirmation or a successful carrier-delivery period, BookNook
creates a seller payout according to the payout schedule. The buyer and seller
can leave ratings and platform-appropriate feedback.

## Core Rules

- A listing represents one physical copy.
- ISBN data identifies a title or edition candidate, not a physical copy.
- Only an active seller can create listings.
- A listing has one owner and cannot be purchased more than once.
- Price and shipping totals are immutable in an accepted order.
- A checkout must verify listing availability before creating an order.
- Payment capture and order creation must commit atomically.
- Every order state change is recorded in an append-only audit or event log.
- Seller and buyer identity is never exposed beyond the approved public profile.
- An item can be disputed only after an applicable order is present.
- Shipping methods and fees are snapshots in the order.
- A refund reverses or partially reverses the captured payment.

## Listing and Order Lifecycle

### Listing

```text
Draft → Active → Reserved → Sold
                  ↓
                Removed
```

Exception states include:

- out of stock;
- unavailable;
- suspended;
- under review; and
- deleted.

### Order

```text
Payment pending
  → Paid
  → Awaiting shipment
  → Shipped
  → In transit
  → Delivered
  → Receipt confirmed
  → Completed
```

Exception states include:

- payment failed;
- canceled;
- return requested;
- return approved;
- returned;
- refunded;
- partially refunded; and
- disputed.

## Condition Model

The MVP should use consistent condition labels:

- Like New;
- Very Good;
- Good;
- Acceptable; and
- Poor.

Listing details should allow:

- at least one exterior photo;
- edition and format;
- dust-jacket or binding information;
- notes for markings, writing, damage, or missing materials; and
- a clear statement when the item is ex-library or has a former owner.

## Trust and Safety

The MVP should include:

- verified email and optional two-factor authentication;
- transparent marketplace and payout policies;
- seller ratings and completed-sale count;
- listing and seller reports;
- photo evidence for disputes;
- maximum order or withdrawal limits where required;
- payment-provider fraud controls;
- no sensitive payment data in application storage;
- privacy-preserving shipping address access; and
- immutable audit records for refunds and administrative corrections.

## MVP Scope

### Included

- Registration and profile management
- ISBN lookup and manual listing entry
- Listing images
- Marketplace search and filters
- Favorites
- Cart and direct checkout
- Payment-provider integration
- Order and shipment status
- Carrier tracking
- Returns and disputes
- Seller dashboard and payout summary
- Ratings and reports
- Basic administration and metrics
- Email notifications

### Excluded

- Native mobile applications
- Auctions or bidding
- In-app real-time chat
- International shipping in the first pilot
- Subscription plans
- Wholesale inventory or bulk listings
- Digital or audiobook sales
- Direct peer-to-peer payouts
- Dynamic or negotiated pricing
- On-platform advertising
- Automatic identity verification
- Advanced recommendation engines

## Pilot Success Criteria

After six to eight weeks, the pilot should evaluate:

- at least 200 active listings;
- at least 100 completed sales;
- at least 85% of shipped orders with valid tracking;
- fewer than 5% dispute or return rates;
- fewer than 2% payment failures;
- median time from sale to shipment;
- median time from shipment to delivery;
- repeat purchase and repeat seller rates; and
- qualitative listing accuracy and trust feedback.

## Main Risks

### Listing Quality

Sparse descriptions or poor photos reduce buyer confidence. ISBN lookup,
required condition fields, and photo evidence should improve consistency.

### Seller Fulfillment

Slow or untracked shipping creates disputes. Shipping deadlines and reminders
are required in the MVP.

### Fraud and Not-As-Described Claims

Payments, payout holds, return evidence, ratings, and strong audit logs reduce
risk but do not eliminate it.

### Payment and Tax Complexity

Payment capture, fees, refunds, tax, and payout reconciliation should use
provider-supported primitives and be treated as externally integrated systems.

### Marketplace Supply

Supply may be concentrated in popular titles. Search demand and category
coverage should guide onboarding and promotions.

### Shipping Costs

Unexpected shipping cost is a major purchase deterrent. Buyers must see total
cost before payment, and sellers need clear carrier/packaging estimates.

## Open Product Questions

- Which payment and payout provider should be used?
- Should the MVP support a single shipping profile or multiple methods?
- Which country and tax rules launch first?
- How long is the seller ship deadline?
- How long is the buyer acceptance window?
- Which fee model is used: seller commission, buyer fee, or both?
- Should buyers be required to add a credit card or be redirected to checkout?
- How are marketplace fees and tax shown in the order?
- What evidence is required for a not-as-described dispute?
- What rating is visible only after the sale completes?

## Working Name

**BookNook** is the working product name. Final use should be checked for:

- domain and social-handle availability;
- trademark conflicts;
- app-store name conflicts;
- seller/buyer terminology; and
- confusion with existing library or lending products.
