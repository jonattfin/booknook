public sealed record SearchBooksInput(
    string? Query = null,
    string? Language = null,
    string? Sort = null,
    string? CityId = null,
    string? LibraryId = null,
    int Limit = 20,
    int Offset = 0);

public sealed record AddBookCopyInput(
    string Isbn,
    string? Title,
    IReadOnlyList<string>? Authors,
    string? Publisher,
    string? Language,
    int? PublicationYear,
    string Condition,
    bool LendingAvailable,
    string? Notes,
    string CityId = "city-1",
    string LibraryId = "library-1");

public sealed record SetCopyAvailabilityInput(string CopyId, bool LendingAvailable);
public sealed record RequestBookInput(string TitleId);
public sealed record CancelReservationInput(string ReservationId);
public sealed record ConfirmDepositInput(string CopyId, string? Notes);
public sealed record CheckInAtHubInput(string CopyCode, string Condition, string? DestinationLockerId, string? Notes);
public sealed record ConfirmPickupInput(string ReservationId, string? LockerCode);
public sealed record ConfirmReturnInput(string LoanId, string Condition, string? Notes);
public sealed record RequestRenewalInput(string LoanId);
public sealed record ReportIssueInput(string CopyId, string Category, string Severity, string Description);
public sealed record UpdateProfileInput(
    string DisplayName,
    string Email,
    string PreferredLockerId,
    IReadOnlyList<string>? NotificationPreferences,
    bool CommunityRulesAcknowledged);
public sealed record UpdateMemberStatusInput(string MemberId, string Status, string? AuditNote);
public sealed record AddOrUpdateLockerInput(string? Id, string Name, string Address, int Capacity, string Status);
public sealed record SetLockerStatusInput(string LockerId, string Status);
public sealed record UpdateIssueInput(string IssueId, string Status, string? AuditNote, string? Assignee);
public sealed record ApplyCustodyTransitionInput(string CopyId, CopyState State, string? Notes);
