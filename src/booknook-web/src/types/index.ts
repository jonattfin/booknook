export type MemberRole = "buyer" | "seller" | "buyerSeller" | "administrator";
export type ListingStatus = "Draft" | "Active" | "Reserved" | "Sold" | "Removed" | "Suspended";
export type ListingCondition = "LikeNew" | "VeryGood" | "Good" | "Acceptable" | "Poor";
export type OrderStatus = "Paid" | "Shipped" | "Delivered" | "Completed" | "Disputed" | "Refunded";

export interface Member {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  status: "Active" | "Pending" | "Suspended";
  storefrontName: string;
  salesCount: number;
  purchaseCount: number;
  rating: number;
  avatarUrl: string;
  location: string;
  bio: string;
}

export interface BookTitle {
  id: string;
  isbn: string;
  title: string;
  authors: string[];
  publisher: string;
  language: string;
  publicationYear: number;
  coverColor: string;
  coverImage: string;
  summary: string;
  activeListingCount: number;
}

export interface Listing {
  id: string;
  titleId: string;
  sellerId: string;
  format: "Hardcover" | "Paperback" | "Other";
  condition: ListingCondition;
  status: ListingStatus;
  description: string;
  defects: string[];
  priceMinor: number;
  currency: string;
  shippingMinor: number;
  imageCount: number;
  imageUrls: string[];
  createdAt: string;
}

export interface Order {
  id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  listingTitleSnapshot: string;
  itemSubtotalMinor: number;
  shippingMinor: number;
  totalMinor: number;
  currency: string;
  status: OrderStatus;
  paymentReference: string;
  trackingNumber: string;
  carrier: string;
  createdAt: string;
}

export interface Dispute {
  id: string;
  orderId: string;
  reporterId: string;
  category: "NotAsDescribed" | "WrongItem" | "Damaged" | "Other";
  status: "Open" | "InReview" | "Resolved" | "Rejected";
  description: string;
  resolutionNote: string;
  refundMinor: number;
  createdAt: string;
}

export interface MarketplaceMetric {
  period: string;
  activeMembers: number;
  activeListings: number;
  completedSales: number;
  checkoutConversion: number;
  paymentFailurePercent: number;
  disputePercent: number;
}

export interface ListingSearchPage {
  items: Listing[];
  totalCount: number;
  limit: number;
  offset: number;
  hasNextPage: boolean;
  endCursor?: string;
}

export interface Library {
  id: string;
  memberId: string;
  name: string;
  description: string;
  createdAt: string;
  listings: Listing[];
}

export interface AuthPayload {
  token: string;
  member: Member;
  library: Library;
}
