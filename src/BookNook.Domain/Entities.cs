namespace BookNook.Domain;

public sealed class MemberEntity
{
    public string Id { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = "member";
    public string Status { get; set; } = "Active";
    public string PreferredLockerId { get; set; } = string.Empty;
    public int CreditBalance { get; set; }
    public int ActiveLoanCount { get; set; }
    public int CopyCount { get; set; }
}

public sealed class BookTitleEntity
{
    public string Id { get; set; } = string.Empty;
    public string Isbn { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string AuthorsJson { get; set; } = "[]";
    public string Publisher { get; set; } = string.Empty;
    public string Language { get; set; } = "English";
    public int PublicationYear { get; set; }
    public string CoverColor { get; set; } = "#31566f";
    public int AvailableCopies { get; set; }
    public int QueueLength { get; set; }
}

public sealed class BookCopyEntity
{
    public string Id { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string TitleId { get; set; } = string.Empty;
    public string OwnerId { get; set; } = string.Empty;
    public string Condition { get; set; } = "Good";
    public string State { get; set; } = "Draft";
    public string Location { get; set; } = "Owner";
    public bool LendingAvailable { get; set; }
    public string? Notes { get; set; }
    public string? LibraryId { get; set; }
}

public sealed class ReservationEntity
{
    public string Id { get; set; } = string.Empty;
    public string MemberId { get; set; } = string.Empty;
    public string TitleId { get; set; } = string.Empty;
    public string? CopyId { get; set; }
    public string Status { get; set; } = "Active";
    public int? QueuePosition { get; set; }
    public string? Deadline { get; set; }
}

public sealed class LoanEntity
{
    public string Id { get; set; } = string.Empty;
    public string CopyId { get; set; } = string.Empty;
    public string BorrowerId { get; set; } = string.Empty;
    public string StartDate { get; set; } = string.Empty;
    public string DueDate { get; set; } = string.Empty;
    public int RenewalCount { get; set; }
    public string Status { get; set; } = "Active";
}

public sealed class LockerEntity
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public int Capacity { get; set; }
    public int Occupancy { get; set; }
    public string Status { get; set; } = "Active";
}

public sealed class CustodyEventEntity
{
    public string Id { get; set; } = string.Empty;
    public string CopyId { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Actor { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string Timestamp { get; set; } = string.Empty;
    public string? Notes { get; set; }
}

public sealed class IssueEntity
{
    public string Id { get; set; } = string.Empty;
    public string CopyId { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string Status { get; set; } = "Open";
    public string Severity { get; set; } = "Low";
    public string Description { get; set; } = string.Empty;
    public string CreatedAt { get; set; } = string.Empty;
}

public sealed class NotificationEntity
{
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public bool Read { get; set; }
    public string Href { get; set; } = string.Empty;
}

public sealed class CityEntity
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Region { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
}

public sealed class LibraryEntity
{
    public string Id { get; set; } = string.Empty;
    public string CityId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string Status { get; set; } = "Active";
}

public sealed class PilotMetricEntity
{
    public string Period { get; set; } = string.Empty;
    public int ActiveMembers { get; set; }
    public int CatalogedCopies { get; set; }
    public int SuccessfulPickups { get; set; }
    public int OnTimeReturns { get; set; }
    public decimal DisputedPercent { get; set; }
    public decimal OperatorMinutes { get; set; }
    public int RepeatBorrowers { get; set; }
}
