# BookNook Frontend Specification

## Purpose

This document specifies the first frontend implementation for the BookNook MVP.
The frontend phase should use mock/dummy data only. It should demonstrate the
complete member, operator, and administrator experiences without requiring a
working backend.

The implementation should follow the routes, roles, lifecycle, and scope in
`project-idea.md` and `architecture.md`.

## Scope

### Included

- Responsive public landing page
- Mock sign-in and member onboarding
- Member discovery and book detail views
- Personal catalog and add-book flows
- Reservations, queues, loans, renewals, and returns
- Deposit and pickup instructions
- Operator check-in, routing, locker-loading, and exception views
- Administrator members, lockers, issues, and pilot metrics views
- Shared status components, empty states, dialogs, notifications, and timelines
- Deterministic mock data and stateful interactions
- Loading, empty, success, validation, and error states

### Excluded

- Real authentication
- GraphQL requests
- PostgreSQL or persistent frontend state
- Email delivery
- Locker hardware integration
- Payments
- Native mobile applications
- Social features or public discussions
- Recommendation engines

## Prototype Assumptions

Use the following values for the frontend prototype unless the UI is explicitly
designed to expose an administrator setting:

| Setting | Prototype value |
|---|---|
| Loan period | 21 days |
| Pickup window | 48 hours |
| Maximum active loans | 3 |
| Renewals | 1 renewal per loan |
| Starting credit balance | 1 |
| Loan credit cost | 1 |
| Deposit credit reward | 1 |
| Successful-loan credit reward | 1 |
| Pilot neighborhood | Oakwood |
| Pilot hub | Oakwood Exchange Hub |
| Pilot lockers | Oak Street, Library, and Market |

These values are mock data and must not be treated as implementation of backend
policy.

## Information Architecture

```text
/
/login
/onboarding

/app
  /discover
  /discover/[titleId]
  /my-requests
  /my-loans
  /my-books
  /my-books/add
  /my-books/[copyId]
  /profile
  /issues/new
  /issues/[issueId]

  /operator
    /check-in
    /routes
    /locker-loading
    /exceptions
    /custody/[copyId]

  /admin
    /members
    /lockers
    /issues
    /metrics
```

The proposed routes correspond to the architecture's frontend route groups.
Dynamic routes should have clear not-found and invalid-state views.

## Navigation and Layout

### Public Layout

Use the public layout for `/`, `/login`, and `/onboarding`.

- Header: BookNook wordmark, "Discover", "Sign in"
- Landing page: community value proposition, three-step exchange explanation,
  representative catalog preview, and primary sign-in/discover calls-to-action
- Footer: community rules, privacy, and support placeholders

### Member Layout

Use the authenticated member layout for `/app/**` except operator and
administrator routes.

- Desktop: fixed left navigation and top utility bar
- Mobile: compact header and bottom or drawer navigation
- Navigation: Discover, My Requests, My Loans, My Books, Profile
- Utility: notification indicator, credit balance, and account menu
- Role switching: mock mode may provide a menu to open member, operator, and
  administrator views

### Operator Layout

Use a compact operational layout for `/app/operator/**`.

- Navigation: Check In, Routes, Locker Loading, Exceptions
- Prominent search or scan control
- Large touch-friendly actions
- Always-visible "Oakwood Exchange Hub" context

### Administrator Layout

Use an administration layout for `/app/admin/**`.

- Navigation: Overview/Metrics, Members, Lockers, Issues
- Desktop-first tables
- Mobile fallbacks for dense data

## Reusable Components

Create components under `src/components` with these responsibilities:

| Component | Responsibility |
|---|---|
| `AppShell` | Public/member/operator/admin layout selection |
| `MemberSidebar` | Member navigation and credit summary |
| `OperatorHeader` | Hub context and operator navigation |
| `AdminSidebar` | Administration navigation |
| `BookCover` | Cover image with title/author fallback |
| `BookCard` | Search result or catalog card |
| `BookDetails` | Bibliographic details and availability summary |
| `AvailabilityBadge` | Available, queued, on loan, deposit required, and unavailable |
| `ConditionBadge` | New, good, fair, damaged, or unknown condition |
| `CopyStatusBadge` | Copy lifecycle state |
| `CopyIdentifier` | Readable copy code such as `BN-WOOD-0042` |
| `DueDateWarning` | Due soon, due today, overdue, and no overdue |
| `QueuePosition` | Queue position and estimated state |
| `StatusTimeline` | Vertical custody or loan event timeline |
| `ScanInput` | Keyboard, camera-placeholder, and manual copy-code entry |
| `SearchBar` | Title, author, ISBN, and language search |
| `FilterPanel` | Availability and language filters |
| `EmptyState` | Icon, explanation, and primary action |
| `ConfirmDialog` | Confirmation for destructive or state-changing actions |
| `IssueForm` | Issue type, description, and optional photo placeholder |
| `CreditSummary` | Balance and explanation |
| `NotificationItem` | Notification read state and destination |
| `DataTable` | Sorting and responsive labels for administrator data |
| `MetricCard` | Numeric pilot-health metric |
| `LoadingSkeleton` | Route and card loading presentation |
| `PageHeader` | Title, description, context, and actions |
| `ErrorState` | Retry and support actions |

Keep components presentational except where a small local interaction needs
React state. Do not create a frontend duplicate of backend domain state.

## Page Specifications

### `/` - Landing Page

Purpose: explain the concept and lead members into discovery or sign-in.

Required content:

- Hero with "Your bookshelf becomes part of the neighborhood library."
- "Browse books" and "Sign in" actions
- Three-step overview: contribute, request, exchange
- Featured titles with availability
- Small explanation of contribution credits
- Pilot community context

Actions:

- Browse books navigates to discovery
- Sign in navigates to `/login`
- Featured book opens `/app/discover/[titleId]`

### `/login`

Purpose: prototype mock authentication.

Required content:

- Email form
- "Continue" action
- Role preview choices: Member, Hub Operator, Administrator
- Development-only explanatory copy

Behavior:

- Login succeeds deterministically and opens `/app/discover` for members
- Operator choice opens `/app/operator/check-in`
- Administrator choice opens `/app/admin/metrics`

No real credentials or password handling are required in the prototype.

### `/onboarding`

Purpose: establish member profile and preferred locker.

Required fields:

- Display name
- Preferred locker
- Community rules acknowledgment
- Optional first-book prompt

Actions:

- Finish setup opens `/app/discover`
- Add a book opens `/app/my-books/add`

### `/app/discover`

Purpose: browse and search the mock neighborhood catalog.

Required content:

- Search field
- Availability, language, and owner-neighborhood filters
- Grid/list mode
- Sort by relevance, newest, and title
- Book cards with cover, title, authors, available copies, and loan status
- Pagination or load-more control

Actions:

- Selecting a title opens `/app/discover/[titleId]`
- Requesting a copy opens a confirmation dialog
- Successful request shows a reserved or queued state

### `/app/discover/[titleId]`

Purpose: show title details and request a copy.

Required content:

- Bibliographic details
- Cover and availability summary
- Copy count and queue position
- Request/queue action
- Queue explanation
- Related titles
- Non-sensitive owner or copy location information

Rules displayed by the mock UI:

- Available: "Request book"
- No available copy: "Join queue"
- Member has overdue loan: "Resolve overdue loan before borrowing"
- Member already requests title: "You are already in this queue"

Do not expose exact home addresses or owner personal details.

### `/app/my-requests`

Purpose: manage reservations and waitlist entries.

Required content:

- Tabs: Active, Ready for Pickup, Completed, Canceled
- Reservation status
- Queue position
- Assigned copy details
- Pickup deadline
- Owner deposit deadline
- Cancellation action

Actions:

- Cancel reservation with confirmation
- Open pickup instructions
- Open title details

### `/app/my-loans`

Purpose: manage active loans and returns.

Required content:

- Tabs: Active and History
- Due date warning
- Renewal count
- Pickup and due dates
- Return instructions
- Renewal action

Actions:

- Request renewal only when the mock state allows it
- Open return instructions
- Report an issue

### `/app/my-books`

Purpose: manage owned physical copies.

Required content:

- Summary totals: copies, available, in exchange, loans
- Filter by lifecycle state
- Copy table/card layout
- Copy ID and current state
- Lending availability
- Deposit and recall instructions
- Custody timeline

Actions:

- Add copy
- Pause lending
- Resume lending
- Request recall
- Open copy detail

### `/app/my-books/add`

Purpose: add a copy by ISBN or manual entry.

Required fields:

- ISBN lookup field
- Lookup action
- Title, authors, publisher, language, publication year
- Condition
- Lending availability
- Optional notes
- Photo placeholder

Behavior:

- Mock ISBN lookup resolves a known title or shows manual-entry mode
- Creating the copy creates a deterministic mock copy ID
- Success opens the copy detail page

### `/app/my-books/[copyId]`

Purpose: show owner view of one copy.

Required content:

- Title and copy ID
- Owner actions
- Lifecycle badge
- Current location
- Lending settings
- Custody timeline
- Request/loan history
- Issue history

### `/app/profile`

Purpose: manage member preferences and trust settings.

Required fields:

- Display name
- Email
- Preferred locker
- Notification preferences
- Community rules acknowledgement

Required summaries:

- Credit balance
- Active loans
- Owned copies
- Account status

### `/app/issues/new`

Purpose: report damage, loss, dispute, or another issue.

Required fields:

- Related copy or loan
- Issue category
- Description
- Condition photo placeholders
- Locker or hub context

Success behavior:

- Creates a mock issue
- Opens the issue detail or confirmation state

### `/app/issues/[issueId]`

Purpose: show issue status and communication timeline.

Required content:

- Issue status
- Category
- Related copy
- Reporter and reviewer context
- Timeline
- Mock operator/administrator notes

### `/app/operator/check-in`

Purpose: receive books at the hub.

Required content:

- Copy-code scan input
- Manual fallback
- Search for a copy
- Match summary
- Previous and next lifecycle state
- Condition controls
- Notes and photo placeholders
- Confirm check-in action

Behavior:

- Valid mock code shows copy, title, owner, source, and destination
- Invalid code shows an error and manual lookup
- Successful check-in advances to a routed state and adds a timeline event

### `/app/operator/routes`

Purpose: group checked-in inventory by destination locker.

Required content:

- Exchange batch selector
- Count summary by locker
- Copy list
- Route state
- Assignment controls

Actions:

- Assign locker
- Mark route ready
- Open copy custody detail

### `/app/operator/locker-loading`

Purpose: prepare and confirm locker-loading operations.

Required content:

- Locker selector
- Compartment assignment
- Copy list
- Loading state
- Generated mock pickup code
- Completion action

Actions:

- Mark copy as ready for pickup
- Confirm locker loading
- Print or copy mock instructions

### `/app/operator/exceptions`

Purpose: resolve operational exceptions.

Required content:

- Exception table/cards
- Deposit overdue
- Pickup expired
- Loan overdue
- Lost
- Damaged
- Disputed
- Missing

Actions:

- Open copy detail
- Mark as found, disputed, damaged, or returned
- Add operator note
- Escalate to administrator

### `/app/operator/custody/[copyId]`

Purpose: inspect and update custody for one copy.

Required content:

- Copy summary
- Current lifecycle state
- Source and destination
- Condition checkpoint
- Complete custody event timeline
- Allowed mock transitions

Actions:

- Apply a valid transition
- Add event note
- Report exception

Only mock transition buttons may be shown. The UI must not imply that invalid
domain transitions succeeded.

### `/app/admin/metrics`

Purpose: monitor pilot health.

Required metrics:

- Active members
- Cataloged copies
- Successful pickups
- On-time returns
- Damaged/disputed percentage
- Unresolved custody discrepancies
- Average operator handling time
- Repeat borrower percentage

Required content:

- Time period selector
- Metric cards
- Exchange volume chart
- Operational exception summary

### `/app/admin/members`

Purpose: review and manage pilot membership.

Required content:

- Search and status filters
- Member table/cards
- Active-loan count
- Copy count
- Credit balance
- Account status

Actions:

- Approve, suspend, or reactivate member
- Open member detail
- Add mock audit note

### `/app/admin/lockers`

Purpose: manage lockers and their operational status.

Required content:

- Locker list/cards
- Address
- Capacity
- Current occupancy
- Status
- Operating model

Actions:

- Add/edit mock locker
- Enable/disable locker
- View assignments

### `/app/admin/issues`

Purpose: oversee member and operator issues.

Required content:

- Search and status filters
- Issue queue
- Copy and member context
- Severity
- Operator and administrator notes

Actions:

- Assign issue
- Resolve or escalate
- Add administrator correction with audit note

## Copy Lifecycle UI

Every copy UI should map to these states:

```text
Draft
Available
Awaiting owner deposit
At hub
Assigned to route
Ready for pickup
With borrower
Awaiting return
Returned to hub
Returning to owner
Unavailable

Exception states:
Deposit overdue
Pickup expired
Loan overdue
Lost
Damaged
Disputed
```

State presentation should use consistent status colors and labels:

| State group | Badge color |
|---|---|
| Available/ready/successful | Green |
| Waiting/deposit/return | Yellow |
| In custody/in route | Blue |
| Overdue/damaged/lost/disputed | Red |
| Draft/unavailable | Gray |

Copy detail views must show the current state, current location, and recent
custody events. Do not describe a copy as available if it has an active
reservation or loan.

## Mock Data

Create deterministic frontend fixtures under `src/mocks`:

```text
src/mocks/
  members.ts
  books.ts
  copies.ts
  reservations.ts
  loans.ts
  lockers.ts
  custody-events.ts
  issues.ts
  notifications.ts
  metrics.ts
```

Each fixture module should export typed arrays or factory functions. Suggested
types should live under `src/types` and be UI-domain types, not generated
GraphQL types.

The mock module should include at least:

- 3 members
- 1 member with operator permissions
- 1 administrator
- 12 titles
- 18 physical copies
- 3 lockers
- 1 hub
- Active and available reservations
- Queued reservations
- Loans due soon, due later, and overdue
- Every major copy lifecycle state
- Deposit, pickup, overdue, and disputed exceptions
- Recent notification examples
- 8-week pilot metrics

Local interactions may update in-memory React state or a small mock provider.
No mock implementation should require a network call.

## Interaction and State Requirements

Every implemented page should cover:

- Initial loading state
- Populated state
- Empty state
- Validation state
- Success state
- Recoverable error state
- Mobile and desktop layout

Mutation-like actions in mock mode should use:

- A confirmation dialog when they change custody or member status
- A visible success toast
- A small delay or loading state to demonstrate async behavior
- A deterministic success result
- Optional validation for fields or invalid scan codes

Do not add fake network requests in component logic. Place mock behavior behind
a frontend data provider or repository interface so it can be replaced with
Apollo operations later.

## Responsive and Accessibility Requirements

- Support 320 px to wide desktop layouts
- Stack dense forms and actions on narrow screens
- Keep table controls keyboard accessible
- Use visible focus states
- Associate every form label and field error
- Provide text alternatives for book covers
- Use semantic headings and landmark regions
- Do not communicate status by color alone
- Use `aria-live` for async success and error feedback
- Open and close dialogs with keyboard support
- Ensure all primary actions are at least 44 px tall on mobile
- Use existing Next.js App Router metadata for public route titles

## Design System

The frontend should create a small Chakra-based theme using:

- Brand: deep neighborhood green
- Accent: warm book-cover gold
- Neutral: warm gray
- Success: green
- Warning: amber
- Error: red
- Information: blue

Use the existing Chakra UI provider and create reusable tokens or recipes rather
than repeating colors and spacing across pages.

Preferred typography:

- Headings: Geist
- Body: Geist
- Copy codes and route identifiers: Geist Mono

Use:

- 8 px spacing rhythm
- Rounded cards
- Subtle borders
- Minimal shadow
- Clear status iconography
- Friendly, operational language

## Folder Structure

```text
src/
  app/
    (public)/
    app/
      ...
  components/
    app-shell/
    books/
    operations/
    reservations/
    loans/
    issues/
    admin/
    shared/
  hooks/
  mocks/
  providers/
  types/
  utils/
```

Route groups should enforce layout separation. Shared components should not
import mock data directly. Pages and feature containers may compose fixtures
and provider state.

## Data Boundary

Create a frontend repository abstraction now, before building GraphQL:

```text
interface FrontendRepository {
  getMe()
  searchBooks(input)
  getBookTitle(id)
  getMyCopies()
  getMyRequests()
  getMyLoans()
  getOperatorWorkQueue()
  getAdminMetrics()
}
```

Start with `MockFrontendRepository`. The future GraphQL implementation should
replace this adapter, not spread GraphQL calls across components.

Frontend components must consume typed repository models and must not depend on
GraphQL generated types during the mock phase.

## Implementation Sequence

Implement in this order:

1. App shell, theme, navigation, mock repository, and typed fixtures
2. Public landing, login, and onboarding
3. Discovery and title detail
4. My requests and active loans
5. My books, add-book, and copy detail
6. Profile and issue reporting
7. Operator check-in and custody detail
8. Routes and locker loading
9. Operator exceptions
10. Administrator metrics
11. Administrator member, locker, and issue views
12. Responsive review and Playwright core flows

## Acceptance Criteria

The frontend phase is complete when:

- All specified routes render meaningful mock data
- Member, operator, and administrator layouts are reachable in prototype mode
- Core member actions provide success and validation feedback
- Copy lifecycle and custody transitions are represented consistently
- No real GraphQL or backend calls are required
- The application is usable from mobile and desktop layouts
- Loading, empty, error, and confirmation states are visible in the UI
- Vitest covers reusable UI behavior and mock repository transformations
- Playwright covers sign-in, discovery, request, add copy, renewal, and operator
  check-in flows
- `npm run lint`, `npm test`, and `npm run build` pass

## Open Product Decisions

Keep these decisions visible rather than silently baked into policy:

- Initial loan period
- Whether first-time members must contribute a copy
- Maximum active loans
- Whether owners approve reservations
- Pickup expiration duration
- Direct borrower-to-borrower routing
- Responsibility for significant damage
- Overdue warning and suspension thresholds
- Final credit policy
- Queue priority rules
