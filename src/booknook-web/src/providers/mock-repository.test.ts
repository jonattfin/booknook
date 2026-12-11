import { describe, expect, it } from "vitest";
import { MockFrontendRepository, roleHome } from "./mock-repository";

describe("MockFrontendRepository", () => {
  const repository = new MockFrontendRepository();

  it("finds books by title or author", () => {
    expect(repository.searchBooks({ query: "Martian" }).map((book) => book.id)).toContain("title-1");
    expect(repository.searchBooks({ query: "Andy Weir" }).map((book) => book.id)).toContain("title-1");
  });

  it("filters discovery results by language", () => {
    expect(repository.searchBooks({ language: "French" }).every((book) => book.language === "French")).toBe(true);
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
});
