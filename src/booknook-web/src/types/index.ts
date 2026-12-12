export type CopyState =
  | "Draft"
  | "Available"
  | "Awaiting owner deposit"
  | "At hub"
  | "Assigned to route"
  | "Ready for pickup"
  | "With borrower"
  | "Awaiting return"
  | "Returned to hub"
  | "Returning to owner"
  | "Unavailable"
  | "Deposit overdue"
  | "Pickup expired"
  | "Loan overdue"
  | "Lost"
  | "Damaged"
  | "Disputed";

export type MemberRole = "member" | "operator" | "administrator";

export interface Member {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  status: "Active" | "Pending" | "Suspended";
  preferredLockerId: string;
  creditBalance: number;
  activeLoanCount: number;
  copyCount: number;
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
  availableCopies: number;
  queueLength: number;
}

export interface BookCopy {
  id: string;
  code: string;
  titleId: string;
  ownerId: string;
  condition: "New" | "Good" | "Fair" | "Damaged";
  state: CopyState;
  location: string;
  lendingAvailable: boolean;
  notes?: string;
  libraryId?: string;
}

export interface Reservation {
  id: string;
  memberId: string;
  titleId: string;
  copyId?: string;
  status: "Active" | "Ready for pickup" | "Completed" | "Canceled";
  queuePosition?: number;
  deadline?: string;
}

export interface Loan {
  id: string;
  copyId: string;
  borrowerId: string;
  startDate: string;
  dueDate: string;
  renewalCount: number;
  status: "Active" | "Returned";
}

export interface Locker {
  id: string;
  name: string;
  address: string;
  capacity: number;
  occupancy: number;
  status: "Active" | "Disabled";
}

export interface CustodyEvent {
  id: string;
  copyId: string;
  type: string;
  actor: string;
  location: string;
  timestamp: string;
  notes?: string;
}

export interface Issue {
  id: string;
  copyId: string;
  category: "Damage" | "Loss" | "Dispute" | "Overdue" | "Other";
  status: "Open" | "In review" | "Resolved";
  severity: "Low" | "Medium" | "High";
  description: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  href: string;
}

export interface PilotMetric {
  period: string;
  activeMembers: number;
  catalogedCopies: number;
  successfulPickups: number;
  onTimeReturns: number;
  disputedPercent: number;
  operatorMinutes: number;
  repeatBorrowers: number;
}

export interface City {
  id: string;
  name: string;
  region: string;
  country: string;
}

export interface Library {
  id: string;
  cityId: string;
  name: string;
  address: string;
  status: "Active" | "Disabled";
}

export interface BookSearchPage {
  items: BookTitle[];
  totalCount: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
}
