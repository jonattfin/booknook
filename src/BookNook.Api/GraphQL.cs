using HotChocolate.Types;

[ExtendObjectType(OperationTypeNames.Query)]
public sealed class MemberQueries
{
    [GraphQLName("me")]
    public Member Me(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetMe(cancellationToken);
}

[ExtendObjectType(OperationTypeNames.Query)]
public sealed class CatalogQueries
{
    [GraphQLName("book")]
    public BookTitle? GetBook(string id, BookNookStore store, CancellationToken cancellationToken) =>
        store.GetBookTitle(id, cancellationToken);

    [GraphQLName("searchBooks")]
    public BookSearchPage SearchBooks(SearchBooksInput? input, BookNookStore store, CancellationToken cancellationToken) =>
        store.SearchBooks(input, cancellationToken);

    [GraphQLName("myCopies")]
    public IReadOnlyList<BookCopy> MyCopies(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetMyCopies(store.CurrentMemberId, cancellationToken);

    [GraphQLName("myRequests")]
    public IReadOnlyList<Reservation> MyRequests(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetMyRequests(store.CurrentMemberId, cancellationToken);

    [GraphQLName("myLoans")]
    public IReadOnlyList<Loan> MyLoans(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetMyLoans(store.CurrentMemberId, cancellationToken);
}

[ExtendObjectType(OperationTypeNames.Query)]
public sealed class OperationsQueries
{
    [GraphQLName("cities")]
    public IReadOnlyList<City> Cities(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetCities(cancellationToken);

    [GraphQLName("libraries")]
    public IReadOnlyList<Library> Libraries(string? cityId, BookNookStore store, CancellationToken cancellationToken) =>
        store.GetLibraries(cityId, cancellationToken);
    [GraphQLName("operatorWorkQueue")]
    public IReadOnlyList<BookCopy> OperatorWorkQueue(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetOperatorWorkQueue(cancellationToken);

    [GraphQLName("adminMetrics")]
    public IReadOnlyList<PilotMetric> AdminMetrics(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetAdminMetrics(cancellationToken);

    [GraphQLName("members")]
    public IReadOnlyList<Member> Members(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetMembers(cancellationToken);

    [GraphQLName("lockers")]
    public IReadOnlyList<Locker> Lockers(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetLockers(cancellationToken);

    [GraphQLName("issues")]
    public IReadOnlyList<Issue> Issues(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetIssues(cancellationToken);

    [GraphQLName("notifications")]
    public IReadOnlyList<Notification> Notifications(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetNotifications(cancellationToken);

    [GraphQLName("custodyEvents")]
    public IReadOnlyList<CustodyEvent> CustodyEvents(string copyId, BookNookStore store, CancellationToken cancellationToken) =>
        store.GetCustodyEvents(copyId, cancellationToken);
}

public sealed class Mutation
{
    [GraphQLName("addBookCopy")]
    public BookCopy AddBookCopy(AddBookCopyInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.AddBookCopy(input, cancellationToken);

    [GraphQLName("setCopyAvailability")]
    public BookCopy SetCopyAvailability(SetCopyAvailabilityInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.SetCopyAvailability(input, cancellationToken);

    [GraphQLName("requestBook")]
    public RequestBookPayload RequestBook(RequestBookInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.RequestBook(input, cancellationToken);

    [GraphQLName("cancelReservation")]
    public Reservation CancelReservation(CancelReservationInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.CancelReservation(input, cancellationToken);

    [GraphQLName("confirmDeposit")]
    public BookCopy ConfirmDeposit(ConfirmDepositInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.ConfirmDeposit(input, cancellationToken);

    [GraphQLName("checkInAtHub")]
    public BookCopy CheckInAtHub(CheckInAtHubInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.CheckInAtHub(input, cancellationToken);

    [GraphQLName("confirmPickup")]
    public Loan ConfirmPickup(ConfirmPickupInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.ConfirmPickup(input, cancellationToken);

    [GraphQLName("confirmReturn")]
    public BookCopy ConfirmReturn(ConfirmReturnInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.ConfirmReturn(input, cancellationToken);

    [GraphQLName("requestRenewal")]
    public Loan RequestRenewal(RequestRenewalInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.RequestRenewal(input, cancellationToken);

    [GraphQLName("reportIssue")]
    public Issue ReportIssue(ReportIssueInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.ReportIssue(input, cancellationToken);

    [GraphQLName("updateProfile")]
    public Member UpdateProfile(UpdateProfileInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.UpdateProfile(input, cancellationToken);

    [GraphQLName("updateMemberStatus")]
    public Member UpdateMemberStatus(UpdateMemberStatusInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.UpdateMemberStatus(input, cancellationToken);

    [GraphQLName("addOrUpdateLocker")]
    public Locker AddOrUpdateLocker(AddOrUpdateLockerInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.AddOrUpdateLocker(input, cancellationToken);

    [GraphQLName("setLockerStatus")]
    public Locker SetLockerStatus(SetLockerStatusInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.SetLockerStatus(input, cancellationToken);

    [GraphQLName("updateIssue")]
    public Issue UpdateIssue(UpdateIssueInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.UpdateIssue(input, cancellationToken);

    [GraphQLName("applyCustodyTransition")]
    public BookCopy ApplyCustodyTransition(ApplyCustodyTransitionInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.ApplyCustodyTransition(input, cancellationToken);
}
