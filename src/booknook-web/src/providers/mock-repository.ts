import {
  books,
  cities,
  copies,
  currentMember,
  custodyEvents,
  issues,
  loans,
  lockers,
  libraries,
  members,
  notifications,
  pilotMetrics,
  reservations,
} from "../mocks/data";
import type { BookSearchPage, MemberRole } from "../types";

export interface FrontendRepository {
  getMe(): typeof currentMember;
  searchBooks(input?: {
    query?: string;
    language?: string;
    cityId?: string;
    libraryId?: string;
    limit?: number;
    offset?: number;
  }): BookSearchPage;
  getCities(): typeof cities;
  getLibraries(cityId?: string): typeof libraries;
  getBookTitle(id: string): (typeof books)[number] | undefined;
  getMyCopies(): typeof copies;
  getMyRequests(): typeof reservations;
  getMyLoans(): typeof loans;
  getOperatorWorkQueue(): typeof copies;
  getAdminMetrics(): typeof pilotMetrics;
  getMembers(): typeof members;
  getLockers(): typeof lockers;
  getIssues(): typeof issues;
  getNotifications(): typeof notifications;
  getCustodyEvents(copyId: string): typeof custodyEvents;
  addBookCopy(input: {
    isbn: string;
    title?: string;
    condition: "New" | "Good" | "Fair" | "Damaged";
    lendingAvailable: boolean;
    cityId: string;
    libraryId: string;
  }): (typeof copies)[number];
}

export class MockFrontendRepository implements FrontendRepository {
  getMe() { return currentMember; }
  searchBooks(input: {
    query?: string;
    language?: string;
    cityId?: string;
    libraryId?: string;
    limit?: number;
    offset?: number;
  } = {}): BookSearchPage {
    const query = input.query?.trim().toLowerCase();
    let filtered = books.filter((book) => {
      const matchesQuery = !query || `${book.title} ${book.authors.join(" ")} ${book.isbn}`.toLowerCase().includes(query);
      const matchesLanguage = !input.language || input.language === "All" || book.language === input.language;
      return matchesQuery && matchesLanguage;
    });

    if (input.libraryId) {
      const titleIds = new Set(copies
        .filter((copy) => copy.libraryId === input.libraryId)
        .map((copy) => copy.titleId));
      filtered = filtered.filter((book) => titleIds.has(book.id));
    } else if (input.cityId) {
      const libraryIds = new Set(libraries
        .filter((library) => library.cityId === input.cityId)
        .map((library) => library.id));
      const titleIds = new Set(copies
        .filter((copy) => copy.libraryId && libraryIds.has(copy.libraryId))
        .map((copy) => copy.titleId));
      filtered = filtered.filter((book) => titleIds.has(book.id));
    }
    const limit = Math.min(100, Math.max(1, input.limit ?? 20));
    const offset = Math.max(0, input.offset ?? 0);
    const items = filtered.slice(offset, offset + limit);
    return {
      items,
      totalCount: filtered.length,
      page: Math.floor(offset / limit) + 1,
      pageSize: limit,
      hasNextPage: offset + items.length < filtered.length,
    };
  }
  getCities() { return cities; }
  getLibraries(cityId?: string) {
    return cityId ? libraries.filter((library) => library.cityId === cityId) : libraries;
  }
  getBookTitle(id: string) { return books.find((book) => book.id === id); }
  getMyCopies() { return copies.filter((copy) => copy.ownerId === currentMember.id); }
  getMyRequests() { return reservations.filter((reservation) => reservation.memberId === currentMember.id); }
  getMyLoans() { return loans.filter((loan) => loan.borrowerId === currentMember.id); }
  getOperatorWorkQueue() { return copies.filter((copy) => ["Awaiting owner deposit", "At hub", "Assigned to route", "Ready for pickup", "Pickup expired", "Loan overdue", "Disputed"].includes(copy.state)); }
  getAdminMetrics() { return pilotMetrics; }
  getMembers() { return members; }
  getLockers() { return lockers; }
  getIssues() { return issues; }
  getNotifications() { return notifications; }
  getCustodyEvents(copyId: string) { return custodyEvents.filter((event) => event.copyId === copyId); }
  addBookCopy(input: {
    isbn: string;
    title?: string;
    condition: "New" | "Good" | "Fair" | "Damaged";
    lendingAvailable: boolean;
    cityId: string;
    libraryId: string;
  }) {
    const existingTitle = books.find((book) => book.isbn === input.isbn);
    const copy = {
      id: `copy-${copies.length + 1}`,
      code: `BN-WOOD-${String(1000 + copies.length).padStart(4, "0")}`,
      titleId: existingTitle?.id ?? `title-${books.length + 1}`,
      ownerId: currentMember.id,
      condition: input.condition,
      state: "Draft" as const,
      location: "Owner",
      lendingAvailable: input.lendingAvailable,
      libraryId: input.libraryId,
    };
    copies.push(copy);
    return copy;
  }
}

export const mockRepository = new MockFrontendRepository();

export function roleHome(role: MemberRole) {
  if (role === "operator") return "/app/operator/check-in";
  if (role === "administrator") return "/app/admin/metrics";
  return "/app/discover";
}
