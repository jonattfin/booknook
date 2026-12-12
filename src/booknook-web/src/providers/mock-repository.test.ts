import { describe, expect, it } from "vitest";
import { MockFrontendRepository, roleHome } from "./mock-repository";

describe("MockFrontendRepository", () => {
  const repository = new MockFrontendRepository();

  it("finds books by title or author", () => {
    expect(repository.searchBooks({ query: "Martian" }).items.map((book) => book.id)).toContain("title-1");
    expect(repository.searchBooks({ query: "Andy Weir" }).items.map((book) => book.id)).toContain("title-1");
  });

  it("filters discovery results by language", () => {
    expect(repository.searchBooks({ language: "French" }).items.every((book) => book.language === "French")).toBe(true);
  });

  it("returns member, request, loan, operator, and admin fixtures", () => {
    expect(repository.getMe().role).toBe("member");
    expect(repository.getMyRequests().length).toBeGreaterThan(0);
    expect(repository.getMyLoans().length).toBeGreaterThan(0);
    expect(repository.getOperatorWorkQueue().length).toBeGreaterThan(0);
    expect(repository.getAdminMetrics().length).toBeGreaterThan(0);
  });

  it("maps prototype roles to their home routes", () => {
    expect(roleHome("member")).toBe("/app/discover");
    expect(roleHome("operator")).toBe("/app/operator/check-in");
    expect(roleHome("administrator")).toBe("/app/admin/metrics");
  });

  it("returns paginated results and city libraries", () => {
    const firstPage = repository.searchBooks({ limit: 4, offset: 0 });
    expect(firstPage.items).toHaveLength(4);
    expect(firstPage.totalCount).toBeGreaterThan(firstPage.items.length);
    expect(firstPage.hasNextPage).toBe(true);
    expect(repository.getCities().some((city) => city.name === "Oakwood")).toBe(true);
    expect(repository.getLibraries("city-2")).toHaveLength(1);
    expect(repository.searchBooks({ cityId: "city-2" }).items.every((book) =>
      ["title-6", "title-7", "title-9"].includes(book.id))).toBe(true);
  });

  it("adds a copy with a city and library", () => {
    const copy = repository.addBookCopy({
      isbn: "9780307887436",
      condition: "Good",
      lendingAvailable: true,
      cityId: "city-2",
      libraryId: "library-3",
    });

    expect(copy.libraryId).toBe("library-3");
    expect(copy.ownerId).toBe("member-1");
  });
});
