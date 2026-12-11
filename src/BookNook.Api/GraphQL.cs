using HotChocolate.Types;

[ExtendObjectType(OperationTypeNames.Query)]
public sealed class MemberQueries
{
    [GraphQLName("me")]
    public Member Me(BookNookStore store) => store.GetMe();
}

[ExtendObjectType(OperationTypeNames.Query)]
public sealed class CatalogQueries
{
    [GraphQLName("book")]
    public BookTitle? GetBook(string id, BookNookStore store) => store.GetBookTitle(id);

    [GraphQLName("searchBooks")]
    public IReadOnlyList<BookTitle> SearchBooks(SearchBooksInput? input, BookNookStore store) =>
        store.SearchBooks(input);

    [GraphQLName("myCopies")]
    public IReadOnlyList<BookCopy> MyCopies(BookNookStore store) =>
        store.GetMyCopies(store.CurrentMemberId);

    [GraphQLName("myRequests")]
    public IReadOnlyList<Reservation> MyRequests(BookNookStore store) =>
        store.GetMyRequests(store.CurrentMemberId);

    [GraphQLName("myLoans")]
    public IReadOnlyList<Loan> MyLoans(BookNookStore store) =>
        store.GetMyLoans(store.CurrentMemberId);
}

[ExtendObjectType(OperationTypeNames.Query)]
public sealed class OperationsQueries
{
    [GraphQLName("operatorWorkQueue")]
    public IReadOnlyList<BookCopy> OperatorWorkQueue(BookNookStore store) =>
        store.GetOperatorWorkQueue();

    [GraphQLName("adminMetrics")]
    public IReadOnlyList<PilotMetric> AdminMetrics(BookNookStore store) =>
        store.GetAdminMetrics();

    [GraphQLName("members")]
    public IReadOnlyList<Member> Members(BookNookStore store) =>
        store.GetMembers();

    [GraphQLName("lockers")]
    public IReadOnlyList<Locker> Lockers(BookNookStore store) =>
        store.GetLockers();

    [GraphQLName("issues")]
    public IReadOnlyList<Issue> Issues(BookNookStore store) =>
        store.GetIssues();

    [GraphQLName("notifications")]
    public IReadOnlyList<Notification> Notifications(BookNookStore store) =>
        store.GetNotifications();

    [GraphQLName("custodyEvents")]
    public IReadOnlyList<CustodyEvent> CustodyEvents(string copyId, BookNookStore store) =>
        store.GetCustodyEvents(copyId);
}

public sealed class Mutation
{
    [GraphQLName("addBookCopy")]
    public BookCopy AddBookCopy(AddBookCopyInput input, BookNookStore store) =>
        store.AddBookCopy(input);

    [GraphQLName("setCopyAvailability")]
    public BookCopy SetCopyAvailability(SetCopyAvailabilityInput input, BookNookStore store) =>
        store.SetCopyAvailability(input);

    [GraphQLName("requestBook")]
    public RequestBookPayload RequestBook(RequestBookInput input, BookNookStore store) =>
        store.RequestBook(input);

    [GraphQLName("cancelReservation")]
    public Reservation CancelReservation(CancelReservationInput input, BookNookStore store) =>
        store.CancelReservation(input);

    [GraphQLName("confirmDeposit")]
    public BookCopy ConfirmDeposit(ConfirmDepositInput input, BookNookStore store) =>
        store.ConfirmDeposit(input);

    [GraphQLName("checkInAtHub")]
    public BookCopy CheckInAtHub(CheckInAtHubInput input, BookNookStore store) =>
        store.CheckInAtHub(input);

    [GraphQLName("confirmPickup")]
    public Loan ConfirmPickup(ConfirmPickupInput input, BookNookStore store) =>
        store.ConfirmPickup(input);

    [GraphQLName("confirmReturn")]
    public BookCopy ConfirmReturn(ConfirmReturnInput input, BookNookStore store) =>
        store.ConfirmReturn(input);

    [GraphQLName("requestRenewal")]
    public Loan RequestRenewal(RequestRenewalInput input, BookNookStore store) =>
        store.RequestRenewal(input);

    [GraphQLName("reportIssue")]
    public Issue ReportIssue(ReportIssueInput input, BookNookStore store) =>
        store.ReportIssue(input);

    [GraphQLName("updateProfile")]
    public Member UpdateProfile(UpdateProfileInput input, BookNookStore store) =>
        store.UpdateProfile(input);

    [GraphQLName("updateMemberStatus")]
    public Member UpdateMemberStatus(UpdateMemberStatusInput input, BookNookStore store) =>
        store.UpdateMemberStatus(input);

    [GraphQLName("addOrUpdateLocker")]
    public Locker AddOrUpdateLocker(AddOrUpdateLockerInput input, BookNookStore store) =>
        store.AddOrUpdateLocker(input);

    [GraphQLName("setLockerStatus")]
    public Locker SetLockerStatus(SetLockerStatusInput input, BookNookStore store) =>
        store.SetLockerStatus(input);

    [GraphQLName("updateIssue")]
    public Issue UpdateIssue(UpdateIssueInput input, BookNookStore store) =>
        store.UpdateIssue(input);

    [GraphQLName("applyCustodyTransition")]
    public BookCopy ApplyCustodyTransition(ApplyCustodyTransitionInput input, BookNookStore store) =>
        store.ApplyCustodyTransition(input);
}
