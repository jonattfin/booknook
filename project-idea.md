# BookNook — Project Idea

## Vision

BookNook turns personal bookshelves into a shared neighborhood library. Members lend books they own and borrow books owned by other members, without a monetary price attached to individual exchanges.

The service combines:

- peer-to-peer ownership;
- library-style discovery and reservations;
- a central exchange hub;
- neighborhood locker pickup and return; and
- contribution credits that encourage fair participation.

## Product Positioning

> Your bookshelf becomes part of the neighborhood library.

BookNook is not a marketplace or a book-sales platform. The product coordinates access to physical books while members retain ownership.

## The Problem

People own books they rarely reread while readers want access to more books without purchasing every title. Direct lending between people is inconvenient because of:

- coordinating time and location;
- discovering books in other people's collections;
- lack of reservations and queues;
- uncertainty about book condition and ownership;
- forgotten returns; and
- privacy and trust concerns.

## The Core Idea

Members add physical books from their collections to BookNook. Another member may request a listed title. Requested books move through a daily or scheduled exchange cycle:

1. A member requests a book.
2. BookNook selects an available copy.
3. The owner receives a deposit instruction.
4. The owner places the book in a locker or delivers it to the hub.
5. The hub scans and checks the book.
6. Books are grouped by their destination locker.
7. The borrower collects the book from a locker.
8. After reading, the borrower returns it through a locker.
9. The book is routed to the next borrower or returned to its owner.

## MVP Audience

The initial audience is a small, trusted, geographically concentrated reading community:

- 20–50 pilot members;
- 100–300 books;
- one neighborhood;
- one exchange hub;
- two to five pickup/return lockers; and
- one to three exchange cycles per week.

A narrow pilot is important because the highest risk is physical operations rather than application development.

## User Roles

### Member

A member can:

- create a profile;
- list books they own;
- manage lending availability;
- browse and search books;
- reserve a copy or join a queue;
- collect, renew, and return books;
- track owned books and active loans; and
- report damage, loss, or other issues.

### Hub Operator

A hub operator can:

- view expected deposits, returns, and pickups;
- scan books into and out of the hub;
- record or verify condition;
- assign books to lockers and routes;
- identify inventory exceptions; and
- mark disputed, damaged, or missing items.

### Administrator

An administrator can:

- approve or suspend members;
- manage lockers and operational rules;
- resolve issues and disputes;
- correct invalid inventory records; and
- monitor the pilot's health.

## MVP User Journey

### 1. Add a Book

The owner searches for a book by ISBN or enters its details manually. The owner records:

- the copy's condition;
- optional lending notes;
- lending availability; and
- the copy's unique BookNook identifier.

### 2. Discover and Request

A member browses or searches by:

- title;
- author;
- ISBN;
- language; and
- current availability.

Requests target a title. BookNook reserves one eligible copy, or places the member in the title's queue when no copy is immediately available.

### 3. Owner Deposit

The system notifies the selected owner and provides:

- a deposit deadline;
- the assigned hub or locker; and
- deposit instructions.

The owner confirms when the book has been deposited.

### 4. Hub Processing

An operator scans the unique copy identifier and:

- verifies the book;
- checks its condition;
- assigns it to the borrower's destination locker; and
- records the next exchange batch.

### 5. Pickup

The borrower receives:

- a ready-for-pickup notification;
- locker details;
- a pickup expiration time; and
- a pickup code when locker hardware supports it.

Collecting the book starts the loan period.

### 6. Reading and Renewal

The borrower can:

- view the due date;
- receive reminders; and
- request one renewal when nobody is waiting for the title.

### 7. Return

The borrower receives a return instruction and deposits the book in an approved locker. After hub processing, the copy is:

- assigned to the next borrower; or
- routed back to its owner.

## Core Rules

- A physical copy has one unique identifier.
- ISBN data identifies a title, not an individual copy.
- One copy cannot have multiple active reservations or loans.
- Every custody transition is recorded.
- Owners keep ownership of their books.
- A borrower must return or resolve an overdue book before borrowing again.
- Requests expire when the member does not collect the book by the deadline.
- The system records condition at selected custody checkpoints.
- Owners may pause lending or request recall of a book.
- Recalled books finish their current loan before returning to the owner unless an administrator resolves an exception.

## Copy Lifecycle

```text
Draft
  → Available
  → Awaiting owner deposit
  → At hub
  → Assigned to route
  → Ready for pickup
  → With borrower
  → Awaiting return
  → Returned to hub
  → Returning to owner
  → Available
```

Exception states include:

- deposit overdue;
- pickup expired;
- loan overdue;
- lost;
- damaged;
- disputed; and
- unavailable.

## Contribution Credits

The MVP can test a lightweight contribution system:

- a member earns one credit after a requested book is deposited;
- a member spends one credit when starting a loan;
- an additional credit may be earned after a completed, successful loan; and
- administrators can configure a small negative-balance allowance for new members.

Credits are not currency. They cannot be sold, withdrawn, or exchanged for money.

## Trust and Safety

The MVP should include:

- verified email;
- clear community rules;
- member suspension;
- maximum active loans;
- borrowing restrictions for overdue members;
- condition photos at key handoffs;
- an event audit trail;
- privacy-preserving member information;
- abuse/reporting controls; and
- an operator-only process for disputed transitions.

## MVP Scope

### Included

- Registration and member profiles
- Preferred locker selection
- ISBN lookup and manual book entry
- Personal book catalog
- Search and discovery
- Requests and queues
- Copy lifecycle and custody events
- Hub operator workflow
- Locker assignments
- Notifications by email
- Loan reminders and renewals
- Contribution credits
- Issue reporting
- Basic administration and metrics

### Excluded

- Native mobile applications
- Money, deposits, subscriptions, or payouts
- Home delivery
- Commercial book listings
- Book purchasing
- Chat or social feeds
- Reviews and public discussions
- Recommendation engine
- Multi-city routing
- Automatic locker hardware integration
- Dynamic pricing
- Automated identity verification

## Pilot Success Criteria

After six to eight weeks, the pilot should evaluate:

- at least 20 active members;
- at least 100 cataloged copies;
- at least 80% successful pickup rate;
- at least 90% on-time return rate;
- fewer than 5% damaged or disputed exchanges;
- no unresolved custody discrepancies;
- average operator time per exchange;
- repeat use by at least 50% of borrowers; and
- qualitative member satisfaction.

## Main Risks

### Operational Cost

Physical collection, sorting, routing, and exception handling may cost more than software operations. The pilot must measure handling time per book.

### Book Loss and Damage

Condition evidence, clear ownership rules, and a predictable dispute process are required from the start.

### Unbalanced Supply

Contributed books may not match local demand. The catalog should measure requested-but-unavailable titles.

### Low Participation

Members must see enough relevant books to make depositing their own books worthwhile.

### Locker Constraints

Locker capacity, availability, compartment size, and pickup expiration can become bottlenecks.

### Owner Trust

Owners need visibility into a copy's location and a reliable path to recall it.

## Open Product Questions

- What is the standard loan period: 14, 21, or 30 days?
- Does a new member need to contribute a book before borrowing?
- How many active loans are allowed?
- Should owners approve every reservation or enable automatic lending?
- How long does a pickup remain in a locker?
- Can a book travel directly from one borrower to the next?
- Who pays for normal wear versus significant damage?
- How many overdue warnings are allowed before suspension?
- Which credit model produces fair participation without feeling restrictive?
- Should the first pilot use existing parcel lockers or a manually managed storage point?

## Working Name

**BookNook** is the working product name. Final use should be checked for:

- domain and social-handle availability;
- trademark conflicts;
- app-store name conflicts; and
- confusion with Barnes & Noble's Nook brand.

Potential alternatives include BookRelay, ShelfLoop, and NeighborShelf.

