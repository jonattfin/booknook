public enum CopyState
{
    Draft,
    Available,
    AwaitingOwnerDeposit,
    AtHub,
    AssignedToRoute,
    ReadyForPickup,
    WithBorrower,
    AwaitingReturn,
    ReturnedToHub,
    ReturningToOwner,
    Unavailable,
    DepositOverdue,
    PickupExpired,
    LoanOverdue,
    Lost,
    Damaged,
    Disputed
}

public sealed record Member(
    string Id,
    string DisplayName,
    string Email,
    string Role,
    string Status,
    string PreferredLockerId,
    int CreditBalance,
    int ActiveLoanCount,
    int CopyCount);

public sealed record BookTitle(
    string Id,
    string Isbn,
    string Title,
    IReadOnlyList<string> Authors,
    string Publisher,
    string Language,
    int PublicationYear,
    string CoverColor,
    int AvailableCopies,
    int QueueLength);

public sealed record BookCopy(
    string Id,
    string Code,
    string TitleId,
    string OwnerId,
    string Condition,
    CopyState State,
    string Location,
    bool LendingAvailable,
    string? Notes,
    string? LibraryId);

public sealed record Reservation(
    string Id,
    string MemberId,
    string TitleId,
    string? CopyId,
    string Status,
    int? QueuePosition,
    string? Deadline);

public sealed record Loan(
    string Id,
    string CopyId,
    string BorrowerId,
    string StartDate,
    string DueDate,
    int RenewalCount,
    string Status);

public sealed record Locker(
    string Id,
    string Name,
    string Address,
    int Capacity,
    int Occupancy,
    string Status);

public sealed record CustodyEvent(
    string Id,
    string CopyId,
    string Type,
    string Actor,
    string Location,
    string Timestamp,
    string? Notes);

public sealed record Issue(
    string Id,
    string CopyId,
    string Category,
    string Status,
    string Severity,
    string Description,
    string CreatedAt);

public sealed record Notification(
    string Id,
    string Title,
    string Message,
    bool Read,
    string Href);

public sealed record PilotMetric(
    string Period,
    int ActiveMembers,
    int CatalogedCopies,
    int SuccessfulPickups,
    int OnTimeReturns,
    decimal DisputedPercent,
    decimal OperatorMinutes,
    int RepeatBorrowers);

public sealed record RequestBookPayload(Reservation Reservation, BookCopy? AssignedCopy);
public sealed record City(string Id, string Name, string Region, string Country);
public sealed record Library(string Id, string CityId, string Name, string Address, string Status);
public sealed record BookSearchPage(
    IReadOnlyList<BookTitle> Items,
    int TotalCount,
    int Page,
    int PageSize,
    bool HasNextPage);
