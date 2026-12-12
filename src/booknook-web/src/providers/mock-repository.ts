import { books, currentMember, disputes, listings, marketplaceMetrics, members, orders } from "../mocks/data";
import type { Listing, ListingSearchPage, MemberRole, Order } from "../types";

export interface FrontendRepository {
  getMe(): typeof currentMember;
  searchListings(input?: { query?: string; condition?: string; format?: string; limit?: number; offset?: number }): ListingSearchPage;
  getListing(id: string): Listing | undefined;
  getBookTitle(id: string): (typeof books)[number] | undefined;
  getMyListings(): Listing[];
  getMyOrders(): Order[];
  getSellerOrders(): Order[];
  getMembers(): typeof members;
  getMember(id: string): (typeof members)[number] | undefined;
  getMemberListings(memberId: string, input?: { limit?: number; offset?: number }): ListingSearchPage;
  getCommunityMembers(input?: { limit?: number; offset?: number }): { items: typeof members; totalCount: number; limit: number; offset: number; hasNextPage: boolean };
  getAdminMetrics(): typeof marketplaceMetrics;
  getDisputes(): typeof disputes;
  createListing(input: { isbn: string; title?: string; format: Listing["format"]; condition: Listing["condition"]; description: string; priceMinor: number; shippingMinor: number }): Listing;
}

export class MockFrontendRepository implements FrontendRepository {
  getMe() { return currentMember; }
  searchListings(input: { query?: string; condition?: string; format?: string; limit?: number; offset?: number } = {}): ListingSearchPage {
    const query = input.query?.trim().toLowerCase();
    let filtered = listings.filter((listing) => listing.status === "Active");
    if (query) {
      filtered = filtered.filter((listing) => {
        const title = books.find((book) => book.id === listing.titleId);
        return `${title?.title ?? ""} ${title?.authors.join(" ") ?? ""} ${title?.isbn ?? ""}`.toLowerCase().includes(query);
      });
    }
    if (input.condition) filtered = filtered.filter((listing) => listing.condition === input.condition);
    if (input.format) filtered = filtered.filter((listing) => listing.format === input.format);
    const limit = Math.min(100, Math.max(1, input.limit ?? 20));
    const offset = Math.max(0, input.offset ?? 0);
    return { items: filtered.slice(offset, offset + limit), totalCount: filtered.length, limit, offset, hasNextPage: offset + limit < filtered.length };
  }
  getListing(id: string) { return listings.find((listing) => listing.id === id); }
  getBookTitle(id: string) { return books.find((book) => book.id === id); }
  getMyListings() { return listings.filter((listing) => listing.sellerId === currentMember.id); }
  getMyOrders() { return orders.filter((order) => order.buyerId === currentMember.id); }
  getSellerOrders() { return orders.filter((order) => order.sellerId === currentMember.id); }
  getMembers() { return members; }
  getMember(id: string) { return members.find((member) => member.id === id); }
  getMemberListings(memberId: string, input: { limit?: number; offset?: number } = {}): ListingSearchPage {
    const filtered = listings.filter((listing) => listing.sellerId === memberId);
    const limit = Math.min(100, Math.max(1, input.limit ?? 12));
    const offset = Math.max(0, input.offset ?? 0);
    return { items: filtered.slice(offset, offset + limit), totalCount: filtered.length, limit, offset, hasNextPage: offset + limit < filtered.length };
  }
  getCommunityMembers(input: { limit?: number; offset?: number } = {}) {
    const limit = Math.min(100, Math.max(1, input.limit ?? 10));
    const offset = Math.max(0, input.offset ?? 0);
    return { items: members.slice(offset, offset + limit), totalCount: members.length, limit, offset, hasNextPage: offset + limit < members.length };
  }
  getAdminMetrics() { return marketplaceMetrics; }
  getDisputes() { return disputes; }
  createListing(input: { isbn: string; title?: string; format: Listing["format"]; condition: Listing["condition"]; description: string; priceMinor: number; shippingMinor: number }) {
    const existingTitle = books.find((book) => book.isbn === input.isbn);
    const listing: Listing = {
      id: `listing-${listings.length + 1}`,
      titleId: existingTitle?.id ?? `title-${books.length + 1}`,
      sellerId: currentMember.id,
      format: input.format,
      condition: input.condition,
      status: "Draft",
      description: input.description,
      defects: [],
      priceMinor: input.priceMinor,
      currency: "RON",
      shippingMinor: input.shippingMinor,
      imageCount: 1,
      createdAt: new Date().toISOString(),
    };
    listings.push(listing);
    return listing;
  }
}

export const mockRepository = new MockFrontendRepository();

export function roleHome(role: MemberRole) {
  if (role === "administrator") return "/app/admin/metrics";
  if (role === "seller") return "/app/seller/listings";
  return "/search";
}
