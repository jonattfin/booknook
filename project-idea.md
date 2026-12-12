# BookNook — Community and Marketplace Project Idea

## Vision

BookNook is a Romania-first book community where readers can discover personal
bookshelves, follow people, exchange or buy used books, and keep stories in
circular use.

BookNook combines social discovery with a copy-level marketplace:

- 20 member profiles;
- 1,000 book records and physical listings;
- 50 listings per member;
- member bookshelves and favorite books;
- following between readers;
- used-book search and discovery;
- copy-level condition, price, images, and defects;
- cart, checkout, order, and seller flows;
- circular-economy and 1% for the Planet messaging;
- one planted tree for every ten books sold.

## Product Positioning

> Good books deserve another chapter.

BookNook is both a community and a marketplace. Discovery starts with people:
users browse members, inspect their shelves, follow readers, and open a
listing. Buying and selling remain available but are not the only purpose of
the product.

The first pilot is Romania-focused. Prototype values use RON, Romanian cities,
Romanian names, and the Romanian localization. Shipping cost is not shown in
search or listing discovery; it is calculated during checkout.

## Goals

- make every member's available and unavailable books visible;
- create a recognizable personal bookshelf for every reader;
- make following useful to discovery;
- reduce unused-book waste;
- support transparent listing condition and photos;
- calculate shipping and final totals only at checkout;
- communicate environmental impact clearly and credibly;
- make the interface fast, warm, accessible, and responsive.

## Audience

The prototype audience is:

- Romanian used-book readers and collectors;
- sellers offering a small personal inventory;
- buyers interested in condition and seller context;
- community participants who follow readers and exchange recommendations;
- environmentally conscious buyers.

## Core User Journey

1. A visitor sees the editorial landing page and live Romanian activity map.
2. The visitor opens Search or Community.
3. Search shows 8 books at a time, in 4 columns on desktop.
4. Community shows 20 members, paginated in groups of 20.
5. A member profile shows the person's bio, 50-copy bookshelf, and Follow control.
6. A listing shows a 4-photo carousel, bibliography, summary, condition, defects,
   price, and seller context.
7. The buyer adds the copy to a persistent cart.
8. Cart shows the selected covers, quantities, remove controls, subtotal, and
   a checkout action.
9. Checkout calculates shipping and final totals.
10. Seller and order flows remain available through the member dashboard.

## Product Features

### Community

- 20 member profiles;
- 50 listings per member;
- favorite-book cover previews;
- following and following-state controls;
- member locations and ratings;
- member profile/bookshelf route.

### Catalog and Listings

- 1,000 deterministic prototype books;
- cover image, summary, ISBN, author, publisher, and year;
- active, reserved, and sold statuses;
- hardback, paperback, and other formats;
- five condition levels;
- multiple listing photos;
- 4-image detail carousel.

### Discovery

- title, author, and ISBN search;
- 8-item search pages;
- 4-column desktop grid;
- responsive 2-column tablet and 1-column mobile grids;
- 8-card recently-listed section;
- 8-card related-book section on details.

### Cart and Orders

- persistent browser cart;
- cart count in every public and member header;
- one listing per cart entry;
- cover and subtotal in cart;
- remove and clear controls;
- shipping calculated at checkout;
- order history and order detail views.

### Localization and Appearance

- English, Spanish, French, and Romanian;
- locale persisted locally;
- shared public and member header style;
- 82px top header;
- plain text navigation links;
- mustard, forest, coral, cream, and white visual accents;
- real black dark theme;
- compact 36px Chakra outline controls with icon and text;
- 48px text inputs and Chakra NativeSelect controls.

### Environmental Mission

- circular-economy messaging;
- support for 1% for the Planet;
- one tree planted for every ten books sold;
- live Romania purchase activity map.

## Core Rules

- a listing represents one physical copy;
- a member can own no more than the prototype's 50-copy shelf;
- sold and reserved listings cannot enter cart;
- title metadata is separate from the physical listing;
- shipping is hidden until checkout;
- cart quantity is fixed at one per listing;
- follow state is member-specific;
- search and member-list pagination must be deterministic;
- the maximum prototype page size is 100.

## MVP Scope

Included:

- community profiles and following;
- listing search and detail pages;
- personal bookshelves;
- cart and checkout;
- favorites;
- seller listing management;
- order history;
- About and founder profiles;
- localization and theme controls;
- prototype seeded data.

Excluded:

- native mobile apps;
- auctions;
- real-time chat;
- digital or audiobook products;
- lending and borrowing;
- live carrier or payment integration;
- international shipping pilot.

## Pilot Success Criteria

- 20 active prototype members;
- 1,000 deterministic books/listings;
- 8-item paginated discovery pages;
- working add/remove cart interactions;
- working member follow interactions;
- 20 Romanian cities represented in activity;
- fast responsive rendering;
- stable English, Spanish, French, and Romanian navigation.
