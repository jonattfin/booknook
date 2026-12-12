import { describe, expect, it } from "vitest";
import { MockFrontendRepository, roleHome } from "./mock-repository";

describe("MockFrontendRepository", () => {
  const repository = new MockFrontendRepository();

  it("finds active listings by title or ISBN", () => {
    expect(repository.searchListings({ query: "Martian" }).items.map((listing) => listing.id)).toContain("listing-1");
  });

  it("returns buyer, seller, and admin fixtures", () => {
    expect(repository.getMe().role).toBe("buyerSeller");
    expect(repository.getMyListings().length).toBeGreaterThan(0);
    expect(repository.getMyOrders().length).toBeGreaterThan(0);
    expect(repository.getSellerOrders().length).toBeGreaterThan(0);
    expect(repository.getAdminMetrics().length).toBeGreaterThan(0);
  });

  it("maps prototype roles to marketplace routes", () => {
    expect(roleHome("buyer")).toBe("/search");
    expect(roleHome("seller")).toBe("/app/seller/listings");
    expect(roleHome("administrator")).toBe("/app/admin/metrics");
  });

  it("creates a draft listing", () => {
    const listing = repository.createListing({
      isbn: "9780307887436",
      format: "Paperback",
      condition: "Good",
      description: "Clean used copy",
      priceMinor: 1499,
      shippingMinor: 499,
    });
    expect(listing.status).toBe("Draft");
    expect(listing.sellerId).toBe("member-1");
  });
});
