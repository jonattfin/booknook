import {
  books,
  copies,
  currentMember,
  custodyEvents,
  issues,
  loans,
  lockers,
  members,
  notifications,
  pilotMetrics,
  reservations,
} from "../mocks/data";
import type { MemberRole } from "../types";

export interface FrontendRepository {
  getMe(): typeof currentMember;
  searchBooks(input?: { query?: string; language?: string }): typeof books;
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
}

export class MockFrontendRepository implements FrontendRepository {
  getMe() { return currentMember; }
  searchBooks(input: { query?: string; language?: string } = {}) {
    const query = input.query?.trim().toLowerCase();
    return books.filter((book) => {
      const matchesQuery = !query || `${book.title} ${book.authors.join(" ")} ${book.isbn}`.toLowerCase().includes(query);
      const matchesLanguage = !input.language || input.language === "All" || book.language === input.language;
      return matchesQuery && matchesLanguage;
    });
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
}

export const mockRepository = new MockFrontendRepository();

export function roleHome(role: MemberRole) {
  if (role === "operator") return "/app/operator/check-in";
  if (role === "administrator") return "/app/admin/metrics";
  return "/app/discover";
}
