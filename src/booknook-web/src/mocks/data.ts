import type { BookTitle, Dispute, Listing, MarketplaceMetric, Member, Order } from "../types";

export const currentMember: Member = {
  id: "member-1",
  name: "Jamie Rivera",
  email: "jamie@example.com",
  role: "buyerSeller",
  status: "Active",
  storefrontName: "Jamie's Book Shelf",
  salesCount: 12,
  purchaseCount: 8,
  rating: 4.9,
};

export const members: Member[] = [
  currentMember,
  { id: "member-2", name: "Morgan Chen", email: "morgan@example.com", role: "seller", status: "Active", storefrontName: "Second Chapter", salesCount: 31, purchaseCount: 4, rating: 4.8 },
  { id: "member-3", name: "Sam Patel", email: "sam@example.com", role: "buyer", status: "Active", storefrontName: "", salesCount: 0, purchaseCount: 5, rating: 5 },
  { id: "member-4", name: "Taylor Brooks", email: "taylor@example.com", role: "administrator", status: "Active", storefrontName: "BookNook Admin", salesCount: 0, purchaseCount: 0, rating: 5 },
];

export const books: BookTitle[] = [
  { id: "title-1", isbn: "9780307887436", title: "The Martian", authors: ["Andy Weir"], publisher: "Crown", language: "English", publicationYear: 2014, coverColor: "#b95b3d", activeListingCount: 2 },
  { id: "title-2", isbn: "9780062316110", title: "The Alchemist", authors: ["Paulo Coelho"], publisher: "HarperOne", language: "English", publicationYear: 2014, coverColor: "#d3a64a", activeListingCount: 1 },
  { id: "title-3", isbn: "9780593135204", title: "The Midnight Library", authors: ["Matt Haig"], publisher: "Viking", language: "English", publicationYear: 2020, coverColor: "#31566f", activeListingCount: 1 },
  { id: "title-4", isbn: "9780385547345", title: "Lessons in Chemistry", authors: ["Bonnie Garmus"], publisher: "Doubleday", language: "English", publicationYear: 2022, coverColor: "#648f86", activeListingCount: 1 },
];

export const listings: Listing[] = [
  { id: "listing-1", titleId: "title-1", sellerId: "member-2", format: "Paperback", condition: "VeryGood", status: "Active", description: "Clean copy with a tight spine.", defects: ["Minor cover wear"], priceMinor: 1299, currency: "USD", shippingMinor: 499, imageCount: 3, createdAt: "2026-12-10T10:00:00Z" },
  { id: "listing-2", titleId: "title-1", sellerId: "member-1", format: "Hardcover", condition: "Good", status: "Active", description: "Lightly read, no writing inside.", defects: ["Softened corners"], priceMinor: 1599, currency: "USD", shippingMinor: 399, imageCount: 2, createdAt: "2026-12-09T10:00:00Z" },
  { id: "listing-3", titleId: "title-2", sellerId: "member-2", format: "Paperback", condition: "LikeNew", status: "Active", description: "Unread copy in excellent condition.", defects: [], priceMinor: 1199, currency: "USD", shippingMinor: 399, imageCount: 4, createdAt: "2026-12-08T10:00:00Z" },
  { id: "listing-4", titleId: "title-3", sellerId: "member-1", format: "Hardcover", condition: "Acceptable", status: "Sold", description: "Library copy with stamps.", defects: ["Library stamps", "Creased dust jacket"], priceMinor: 999, currency: "USD", shippingMinor: 499, imageCount: 2, createdAt: "2026-12-07T10:00:00Z" },
  { id: "listing-5", titleId: "title-4", sellerId: "member-2", format: "Paperback", condition: "Good", status: "Active", description: "One highlighted passage.", defects: ["One highlighted passage"], priceMinor: 1099, currency: "USD", shippingMinor: 299, imageCount: 3, createdAt: "2026-12-06T10:00:00Z" },
];

export const orders: Order[] = [
  { id: "order-1", buyerId: "member-3", sellerId: "member-1", listingId: "listing-4", listingTitleSnapshot: "The Midnight Library", itemSubtotalMinor: 999, shippingMinor: 499, totalMinor: 1498, currency: "USD", status: "Shipped", paymentReference: "pi_demo_1", trackingNumber: "940011820", carrier: "USPS", createdAt: "2026-12-08T12:00:00Z" },
  { id: "order-2", buyerId: "member-1", sellerId: "member-2", listingId: "listing-3", listingTitleSnapshot: "The Alchemist", itemSubtotalMinor: 1199, shippingMinor: 399, totalMinor: 1598, currency: "USD", status: "Delivered", paymentReference: "pi_demo_2", trackingNumber: "783002112", carrier: "UPS", createdAt: "2026-12-05T12:00:00Z" },
];

export const disputes: Dispute[] = [
  { id: "dispute-1", orderId: "order-1", reporterId: "member-3", category: "NotAsDescribed", status: "Open", description: "The listing said Good but the received copy has a torn spine.", resolutionNote: "", refundMinor: 0, createdAt: "2026-12-11T12:00:00Z" },
];

export const marketplaceMetrics: MarketplaceMetric[] = [
  { period: "Week 1", activeMembers: 42, activeListings: 120, completedSales: 18, checkoutConversion: 62, paymentFailurePercent: 1.2, disputePercent: 2.1 },
  { period: "Week 2", activeMembers: 58, activeListings: 176, completedSales: 31, checkoutConversion: 68, paymentFailurePercent: 0.8, disputePercent: 1.7 },
];
