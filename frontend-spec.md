# BookNook Frontend Specification

## Purpose

This specification describes the current Romania-first BookNook prototype.
The frontend uses deterministic mock data behind a repository boundary and
prepares the UI for GraphQL integration.

## Brand and Appearance

The visual direction is warm, editorial, accessible, and modern:

- primary light background: white;
- primary dark background: real black;
- forest green as a community/environmental accent;
- mustard gold as the primary action and highlight;
- coral as a small complementary accent;
- cream for limited warm surfaces;
- 82px public and member headers;
- rounded 4px/6px cards and compact controls;
- transparent outline controls;
- icon plus text for actions;
- 48px text fields;
- 36px standard action buttons;
- 32px follow and compact controls.

## Information Architecture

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
/app/orders
/app/orders/[orderId]
/app/favorites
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

## Header

Every public/member header should show:

- BookNook logo;
- right-aligned text navigation;
- theme toggle;
- cart button with live count;
- sign-in control on public pages.

Member navigation:

- Search;
- Community;
- About;
- Orders;
- Favorites;
- Profile;
- cart.

Seller and administrator routes use role-specific navigation in the same
header shell.

Footer:

- logo and description;
- Explore, Sell a book, Profile, Community, and About links;
- language NativeSelect;
- environmental and circular-economy rights copy.

## Localization

Supported locales:

- English;
- Spanish;
- French;
- Romanian.

Locale selection is persisted in local storage and updates:

- document language;
- public and member navigation;
- landing, search, and community copy;
- footer copy;
- list and pagination labels.

## Landing Page

The homepage includes:

- split editorial hero;
- large headline;
- Explore books and Meet the community actions;
- historical hand-drawn Romania activity map;
- 20 Romanian city points;
- five-city purchase activity cycle, rotating every 3.5 seconds;
- live purchase card beneath the map;
- community impact metrics;
- 8 recently listed books;
- 4-column desktop grid;
- 2-column tablet and 1-column mobile grid.

The map must use a flat illustrated style. It must not use Leaflet or remote
map tiles.

## Community Page

The community page shows 20 members, paginated, with:

- avatar;
- name;
- Romanian city;
- biography;
- 50-book indicator;
- follow/following control;
- three favorite-book covers.

Follow state is interactive and local to the prototype. Member names link to
the member bookshelf.

## Member Bookshelf

`/community/[memberId]` shows:

- storefront name;
- member name;
- location;
- rating;
- biography;
- follow/following control;
- 12 books per page;
- 4-column desktop grid;
- unavailable/sold/reserved states.

## Search Page

Search shows:

- one Chakra text input;
- outline search icon button;
- 8 books per page;
- 4-column desktop grid;
- 2-column tablet grid;
- 1-column mobile grid;
- page previous/next outline icon buttons;
- cover, title, summary, condition, format, and RON price.

Shipping is not shown in search results.

## Listing Detail

`/listings/[listingId]` shows:

- 4-photo carousel;
- thumbnail selection;
- previous/next outline icon controls;
- 1/4 photo indicator;
- title, ISBN, summary, condition, format;
- RON price;
- seller description and defects;
- seller identity and "View bookshelf";
- Add to cart only; no Buy now action;
- 8 related books in a 4-column desktop grid.

Sold and reserved listings do not enter cart.

## Cart

`/app/cart` shows:

- persistent selected listings;
- cover, title, condition, format, and price;
- remove and clear controls;
- subtotal;
- checkout link;
- shipping calculated at checkout;
- empty-cart state.

Cart count is persistent in localStorage and shown in every header.

## Checkout

Checkout includes:

- shipping address;
- shipping method;
- order summary;
- shipping and final total;
- place-order outline icon control.

## Favorites and Orders

Favorites show cover-backed listing cards.

Orders show cover-backed purchase cards and status.

Order details show the listing cover, status, total, carrier, and tracking.

## Seller and Profile

Seller listings show cover-backed inventory rows and outline actions.

Profile and listing creation use Chakra Input and NativeSelect controls.

## About Page

About includes:

- "Every book deserves another chapter.";
- circular-economy, 1% for the Planet, and tree-planting explanation;
- Meet our founders;
- two founder cards with portraits, role icon, name, and biography;
- cubist, stylized, Transylvanian-inspired book-tree image.
