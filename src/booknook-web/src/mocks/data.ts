import type {
  BookCopy,
  BookTitle,
  City,
  CustodyEvent,
  Issue,
  Loan,
  Locker,
  Library,
  Member,
  Notification,
  PilotMetric,
  Reservation,
} from "../types";

export const currentMember: Member = {
  id: "member-1",
  name: "Jamie Rivera",
  email: "jamie@example.com",
  role: "member",
  status: "Active",
  preferredLockerId: "locker-1",
  creditBalance: 3,
  activeLoanCount: 2,
  copyCount: 5,
};

export const members: Member[] = [
  currentMember,
  { id: "member-2", name: "Morgan Chen", email: "morgan@example.com", role: "operator", status: "Active", preferredLockerId: "locker-2", creditBalance: 5, activeLoanCount: 1, copyCount: 8 },
  { id: "member-3", name: "Sam Patel", email: "sam@example.com", role: "member", status: "Active", preferredLockerId: "locker-3", creditBalance: 1, activeLoanCount: 3, copyCount: 2 },
  { id: "member-4", name: "Taylor Brooks", email: "taylor@example.com", role: "administrator", status: "Active", preferredLockerId: "locker-1", creditBalance: 4, activeLoanCount: 0, copyCount: 6 },
  { id: "member-5", name: "Alex Morgan", email: "alex@example.com", role: "member", status: "Pending", preferredLockerId: "locker-2", creditBalance: 0, activeLoanCount: 0, copyCount: 0 },
];

export const cities: City[] = [
  { id: "city-1", name: "Oakwood", region: "California", country: "United States" },
  { id: "city-2", name: "Riverside", region: "California", country: "United States" },
];

export const libraries: Library[] = [
  { id: "library-1", cityId: "city-1", name: "Oakwood Central Library", address: "100 Main Street", status: "Active" },
  { id: "library-2", cityId: "city-1", name: "Oakwood East Hub", address: "18 Oak Street", status: "Active" },
  { id: "library-3", cityId: "city-2", name: "Riverside Community Library", address: "25 River Road", status: "Active" },
];

export const books: BookTitle[] = [
  { id: "title-1", isbn: "9780307887436", title: "The Martian", authors: ["Andy Weir"], publisher: "Crown", language: "English", publicationYear: 2014, coverColor: "#b95b3d", availableCopies: 2, queueLength: 0 },
  { id: "title-2", isbn: "9780062316110", title: "The Alchemist", authors: ["Paulo Coelho"], publisher: "HarperOne", language: "English", publicationYear: 2014, coverColor: "#d3a64a", availableCopies: 0, queueLength: 3 },
  { id: "title-3", isbn: "9780593135204", title: "The Midnight Library", authors: ["Matt Haig"], publisher: "Viking", language: "English", publicationYear: 2020, coverColor: "#31566f", availableCopies: 1, queueLength: 1 },
  { id: "title-4", isbn: "9780385547345", title: "Lessons in Chemistry", authors: ["Bonnie Garmus"], publisher: "Doubleday", language: "English", publicationYear: 2022, coverColor: "#648f86", availableCopies: 2, queueLength: 0 },
  { id: "title-5", isbn: "9780735211292", title: "Atomic Habits", authors: ["James Clear"], publisher: "Avery", language: "English", publicationYear: 2018, coverColor: "#f0a23a", availableCopies: 1, queueLength: 2 },
  { id: "title-6", isbn: "9780525555377", title: "Tomorrow, and Tomorrow, and Tomorrow", authors: ["Gabrielle Zevin"], publisher: "Knopf", language: "English", publicationYear: 2022, coverColor: "#7c8bb5", availableCopies: 0, queueLength: 4 },
  { id: "title-7", isbn: "9780061120084", title: "To Kill a Mockingbird", authors: ["Harper Lee"], publisher: "Harper Perennial", language: "English", publicationYear: 2006, coverColor: "#8f9d78", availableCopies: 1, queueLength: 0 },
  { id: "title-8", isbn: "9781451673319", title: "Fahrenheit 451", authors: ["Ray Bradbury"], publisher: "Simon & Schuster", language: "English", publicationYear: 2011, coverColor: "#b64a3a", availableCopies: 1, queueLength: 1 },
  { id: "title-9", isbn: "9780143127550", title: "The Goldfinch", authors: ["Donna Tartt"], publisher: "Back Bay", language: "English", publicationYear: 2014, coverColor: "#be9f3e", availableCopies: 0, queueLength: 2 },
  { id: "title-10", isbn: "9780385490818", title: "Handmaid's Tale", authors: ["Margaret Atwood"], publisher: "Anchor", language: "English", publicationYear: 1998, coverColor: "#8e3d46", availableCopies: 1, queueLength: 0 },
  { id: "title-11", isbn: "9788420412146", title: "Cien anos de soledad", authors: ["Gabriel Garcia Marquez"], publisher: "Debolsillo", language: "Spanish", publicationYear: 2007, coverColor: "#596f91", availableCopies: 1, queueLength: 0 },
  { id: "title-12", isbn: "9782253088468", title: "Le Petit Prince", authors: ["Antoine de Saint-Exupery"], publisher: "Gallimard", language: "French", publicationYear: 1999, coverColor: "#79a2b8", availableCopies: 1, queueLength: 0 },
];

export const copies: BookCopy[] = [
  { id: "copy-1", code: "BN-WOOD-0042", titleId: "title-1", ownerId: "member-2", condition: "Good", state: "Available", location: "Oak Street Locker", lendingAvailable: true, libraryId: "library-2" },
  { id: "copy-2", code: "BN-WOOD-0043", titleId: "title-1", ownerId: "member-1", condition: "Good", state: "With borrower", location: "With Morgan Chen", lendingAvailable: true, libraryId: "library-1" },
  { id: "copy-3", code: "BN-WOOD-0051", titleId: "title-2", ownerId: "member-1", condition: "Fair", state: "Awaiting owner deposit", location: "Owner", lendingAvailable: true, libraryId: "library-1" },
  { id: "copy-4", code: "BN-WOOD-0060", titleId: "title-3", ownerId: "member-3", condition: "Good", state: "At hub", location: "Oakwood Exchange Hub", lendingAvailable: true, libraryId: "library-1" },
  { id: "copy-5", code: "BN-WOOD-0061", titleId: "title-3", ownerId: "member-2", condition: "Good", state: "Assigned to route", location: "Oakwood Exchange Hub", lendingAvailable: true, libraryId: "library-2" },
  { id: "copy-6", code: "BN-WOOD-0074", titleId: "title-4", ownerId: "member-1", condition: "New", state: "Ready for pickup", location: "Library Locker", lendingAvailable: true, libraryId: "library-1" },
  { id: "copy-7", code: "BN-WOOD-0088", titleId: "title-5", ownerId: "member-1", condition: "Good", state: "Loan overdue", location: "Oakwood Exchange Hub", lendingAvailable: true, libraryId: "library-1" },
  { id: "copy-8", code: "BN-WOOD-0091", titleId: "title-6", ownerId: "member-1", condition: "Damaged", state: "Disputed", location: "Oakwood Exchange Hub", lendingAvailable: false, libraryId: "library-3" },
  { id: "copy-9", code: "BN-WOOD-0100", titleId: "title-7", ownerId: "member-2", condition: "Good", state: "Returned to hub", location: "Oakwood Exchange Hub", lendingAvailable: true, libraryId: "library-3" },
  { id: "copy-10", code: "BN-WOOD-0103", titleId: "title-8", ownerId: "member-3", condition: "Good", state: "Returning to owner", location: "Oakwood Exchange Hub", lendingAvailable: true, libraryId: "library-2" },
  { id: "copy-11", code: "BN-WOOD-0112", titleId: "title-9", ownerId: "member-4", condition: "Fair", state: "Unavailable", location: "Owner", lendingAvailable: false, libraryId: "library-3" },
  { id: "copy-12", code: "BN-WOOD-0120", titleId: "title-10", ownerId: "member-2", condition: "Good", state: "Pickup expired", location: "Oakwood Exchange Hub", lendingAvailable: true, libraryId: "library-1" },
];

export const reservations: Reservation[] = [
  { id: "reservation-1", memberId: "member-1", titleId: "title-1", copyId: "copy-1", status: "Ready for pickup", deadline: "2026-12-13T18:00:00Z" },
  { id: "reservation-2", memberId: "member-1", titleId: "title-2", status: "Active", queuePosition: 2 },
  { id: "reservation-3", memberId: "member-1", titleId: "title-6", status: "Active", queuePosition: 4 },
  { id: "reservation-4", memberId: "member-1", titleId: "title-7", copyId: "copy-9", status: "Completed" },
];

export const loans: Loan[] = [
  { id: "loan-1", copyId: "copy-2", borrowerId: "member-1", startDate: "2026-11-21", dueDate: "2026-12-12", renewalCount: 0, status: "Active" },
  { id: "loan-2", copyId: "copy-7", borrowerId: "member-1", startDate: "2026-10-30", dueDate: "2026-12-09", renewalCount: 1, status: "Active" },
];

export const lockers: Locker[] = [
  { id: "locker-1", name: "Oak Street Locker", address: "18 Oak Street", capacity: 24, occupancy: 16, status: "Active" },
  { id: "locker-2", name: "Library Locker", address: "Oakwood Library entrance", capacity: 30, occupancy: 21, status: "Active" },
  { id: "locker-3", name: "Market Locker", address: "Market Hall west entrance", capacity: 18, occupancy: 7, status: "Active" },
];

export const custodyEvents: CustodyEvent[] = [
  { id: "event-1", copyId: "copy-1", type: "Returned to hub", actor: "Morgan Chen", location: "Oakwood Exchange Hub", timestamp: "2026-12-10T09:20:00Z", notes: "Good condition" },
  { id: "event-2", copyId: "copy-1", type: "Assigned to route", actor: "Morgan Chen", location: "Oakwood Exchange Hub", timestamp: "2026-12-10T10:05:00Z" },
  { id: "event-3", copyId: "copy-1", type: "Ready for pickup", actor: "Morgan Chen", location: "Oak Street Locker", timestamp: "2026-12-10T11:15:00Z" },
];

export const issues: Issue[] = [
  { id: "issue-1", copyId: "copy-8", category: "Damage", status: "In review", severity: "High", description: "Water damage reported on the back cover.", createdAt: "2026-12-09" },
  { id: "issue-2", copyId: "copy-7", category: "Overdue", status: "Open", severity: "Medium", description: "Loan is overdue and the borrower has not confirmed return.", createdAt: "2026-12-10" },
  { id: "issue-3", copyId: "copy-12", category: "Dispute", status: "Resolved", severity: "Low", description: "Pickup deadline expired and copy was restored to inventory.", createdAt: "2026-12-08" },
];

export const notifications: Notification[] = [
  { id: "notification-1", title: "Book ready", message: "The Martian is ready at Oak Street Locker.", read: false, href: "/app/my-requests" },
  { id: "notification-2", title: "Loan due soon", message: "The Midnight Library is due December 12.", read: false, href: "/app/my-loans" },
  { id: "notification-3", title: "Deposit requested", message: "Please deposit The Alchemist by December 14.", read: true, href: "/app/my-books/copy-3" },
];

export const pilotMetrics: PilotMetric[] = [
  { period: "Week 1", activeMembers: 12, catalogedCopies: 84, successfulPickups: 18, onTimeReturns: 94, disputedPercent: 2, operatorMinutes: 7, repeatBorrowers: 35 },
  { period: "Week 2", activeMembers: 16, catalogedCopies: 96, successfulPickups: 26, onTimeReturns: 92, disputedPercent: 3, operatorMinutes: 6, repeatBorrowers: 42 },
  { period: "Week 3", activeMembers: 21, catalogedCopies: 118, successfulPickups: 31, onTimeReturns: 91, disputedPercent: 2.8, operatorMinutes: 6.5, repeatBorrowers: 48 },
  { period: "Week 4", activeMembers: 24, catalogedCopies: 132, successfulPickups: 38, onTimeReturns: 93, disputedPercent: 2.2, operatorMinutes: 5.8, repeatBorrowers: 51 },
];
