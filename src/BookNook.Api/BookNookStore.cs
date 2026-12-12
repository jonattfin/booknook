using System.Text.Json;
using BookNook.Domain;
using BookNook.Infrastructure;
using HotChocolate;
using Microsoft.EntityFrameworkCore;

public sealed class BookNookStore
{
    private readonly BookNookDbContext _context;
    private readonly IUnitOfWork _unitOfWork;
    private readonly object _sync = new();

    public string CurrentMemberId => "member-1";
    public BookNookDbContext Context => _context;

    public BookNookStore()
        : this(BookNookDbContext.CreateInMemory(Guid.NewGuid().ToString()))
    {
    }

    public BookNookStore(BookNookDbContext context)
    {
        _context = context;
        _unitOfWork = new EfUnitOfWork(context);
        if (!context.Members.Any())
            BookNookSeed.Seed(context);
    }

    public Member GetMe(CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        return MapMember(_unitOfWork.Members.Query().Single(x => x.Id == CurrentMemberId));
    }
    public IReadOnlyList<Member> GetMembers(CancellationToken cancellationToken = default) =>
        ThrowAndExecute(cancellationToken, () => _unitOfWork.Members.Query().Select(MapMember).ToList());
    public IReadOnlyList<Locker> GetLockers(CancellationToken cancellationToken = default) =>
        ThrowAndExecute(cancellationToken, () => _unitOfWork.Lockers.Query().Select(MapLocker).ToList());
    public IReadOnlyList<Issue> GetIssues(CancellationToken cancellationToken = default) =>
        ThrowAndExecute(cancellationToken, () => _unitOfWork.Issues.Query().Select(MapIssue).ToList());
    public IReadOnlyList<Notification> GetNotifications(CancellationToken cancellationToken = default) =>
        ThrowAndExecute(cancellationToken, () => _unitOfWork.Notifications.Query().Select(MapNotification).ToList());
    public IReadOnlyList<PilotMetric> GetAdminMetrics(CancellationToken cancellationToken = default) =>
        ThrowAndExecute(cancellationToken, () => _unitOfWork.Metrics.Query().Select(MapMetric).ToList());
    public IReadOnlyList<City> GetCities(CancellationToken cancellationToken = default) =>
        ThrowAndExecute(cancellationToken, () =>
            _unitOfWork.Cities.Query().Select(x => new City(x.Id, x.Name, x.Region, x.Country)).ToList());
    public IReadOnlyList<Library> GetLibraries(string? cityId, CancellationToken cancellationToken = default) =>
        ThrowAndExecute(cancellationToken, () =>
        {
            var result = _unitOfWork.Libraries.Query().AsEnumerable();
            if (!string.IsNullOrWhiteSpace(cityId))
                result = result.Where(x => x.CityId == cityId);
            return result.Select(x => new Library(x.Id, x.CityId, x.Name, x.Address, x.Status)).ToList();
        });
    public IReadOnlyList<Reservation> GetMyRequests(string memberId, CancellationToken cancellationToken = default) =>
        _unitOfWork.Reservations.Query().Where(x => x.MemberId == memberId).Select(MapReservation).ToList();
    public IReadOnlyList<Loan> GetMyLoans(string memberId, CancellationToken cancellationToken = default) =>
        _unitOfWork.Loans.Query().Where(x => x.BorrowerId == memberId).Select(MapLoan).ToList();
    public IReadOnlyList<BookCopy> GetMyCopies(string memberId, CancellationToken cancellationToken = default) =>
        _unitOfWork.Copies.Query().Where(x => x.OwnerId == memberId).Select(MapCopy).ToList();
    public IReadOnlyList<BookCopy> GetOperatorWorkQueue(CancellationToken cancellationToken = default) =>
        ThrowAndExecute(cancellationToken, () =>
        _unitOfWork.Copies.Query()
            .Where(x => x.State == "AwaitingOwnerDeposit" || x.State == "AtHub" ||
                x.State == "AssignedToRoute" || x.State == "ReadyForPickup" ||
                x.State == "PickupExpired" || x.State == "LoanOverdue" || x.State == "Disputed")
            .Select(MapCopy)
            .ToList());
    public IReadOnlyList<CustodyEvent> GetCustodyEvents(string copyId, CancellationToken cancellationToken = default) =>
        ThrowAndExecute(cancellationToken, () =>
        _unitOfWork.CustodyEvents.Query().Where(x => x.CopyId == copyId)
            .OrderByDescending(x => x.Timestamp).Select(MapCustody).ToList());
    public BookTitle? GetBookTitle(string id, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var title = _unitOfWork.Titles.Query().FirstOrDefault(x => x.Id == id);
        return title is null ? null : MapTitle(title);
    }

    public BookSearchPage SearchBooks(SearchBooksInput? input, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        input ??= new SearchBooksInput();
        var query = input.Query?.Trim();
        var language = input.Language;
        var result = _unitOfWork.Titles.Query().AsEnumerable();

        if (!string.IsNullOrWhiteSpace(query))
            result = result.Where(x =>
                x.Title.Contains(query, StringComparison.OrdinalIgnoreCase) ||
                x.Isbn.Contains(query, StringComparison.OrdinalIgnoreCase) ||
                JsonSerializer.Deserialize<string[]>(x.AuthorsJson)?.Any(a =>
                    a.Contains(query, StringComparison.OrdinalIgnoreCase)) == true);
        if (!string.IsNullOrWhiteSpace(language) && language != "All")
            result = result.Where(x => x.Language.Equals(language, StringComparison.OrdinalIgnoreCase));

        if (!string.IsNullOrWhiteSpace(input.CityId))
        {
            var libraryIds = _unitOfWork.Libraries.Query()
                .Where(x => x.CityId == input.CityId)
                .Select(x => x.Id)
                .ToHashSet();
            var titleIds = _unitOfWork.Copies.Query()
                .Where(x => x.LibraryId != null && libraryIds.Contains(x.LibraryId))
                .Select(x => x.TitleId)
                .ToHashSet();
            result = result.Where(x => titleIds.Contains(x.Id));
        }
        if (!string.IsNullOrWhiteSpace(input.LibraryId))
        {
            var titleIds = _unitOfWork.Copies.Query()
                .Where(x => x.LibraryId == input.LibraryId)
                .Select(x => x.TitleId)
                .ToHashSet();
            result = result.Where(x => titleIds.Contains(x.Id));
        }

        result = input.Sort?.ToLowerInvariant() switch
        {
            "newest" => result.OrderByDescending(x => x.PublicationYear).ThenBy(x => x.Title),
            "title" => result.OrderBy(x => x.Title),
            _ => result.OrderByDescending(x => x.AvailableCopies).ThenBy(x => x.Title)
        };

        var ordered = result.ToList();
        var limit = Math.Clamp(input.Limit, 1, 100);
        var offset = Math.Max(0, input.Offset);
        var items = ordered.Skip(offset).Take(limit).Select(MapTitle).ToList();
        var page = offset / limit + 1;
        return new BookSearchPage(
            items,
            ordered.Count,
            page,
            limit,
            offset + items.Count < ordered.Count);
    }

    public BookCopy AddBookCopy(AddBookCopyInput input, CancellationToken cancellationToken = default)
    {
        lock (_sync)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var isbn = input.Isbn.Trim();
            if (string.IsNullOrWhiteSpace(isbn))
                throw new GraphQLException("ISBN is required.");
            if (string.IsNullOrWhiteSpace(input.CityId))
                throw new GraphQLException("City is required.");
            var library = _unitOfWork.Libraries.Query()
                .FirstOrDefault(x => x.Id == input.LibraryId);
            if (library is null)
                throw new GraphQLException("Library not found.");
            if (library.CityId != input.CityId)
                throw new GraphQLException("Library must belong to the selected city.");

            var title = _unitOfWork.Titles.Query().FirstOrDefault(x => x.Isbn == isbn);
            if (title is null)
            {
                if (string.IsNullOrWhiteSpace(input.Title))
                    throw new GraphQLException("Title is required for an unknown ISBN.");
                title = new BookTitleEntity
                {
                    Id = $"title-{NextId(_unitOfWork.Titles.Query().Select(x => x.Id))}",
                    Isbn = isbn,
                    Title = input.Title!,
                    AuthorsJson = JsonSerializer.Serialize(input.Authors?.ToList() ?? new List<string>()),
                    Publisher = input.Publisher ?? "Unknown",
                    Language = input.Language ?? "English",
                    PublicationYear = input.PublicationYear ?? DateTime.UtcNow.Year,
                    CoverColor = "#31566f"
                };
                _unitOfWork.Titles.AddAsync(title).GetAwaiter().GetResult();
            }

            var copy = new BookCopyEntity
            {
                Id = $"copy-{NextId(_unitOfWork.Copies.Query().Select(x => x.Id))}",
                Code = $"BN-WOOD-{Random.Shared.Next(1000, 9999)}",
                TitleId = title.Id,
                OwnerId = CurrentMemberId,
                Condition = input.Condition,
                State = "Draft",
                Location = "Owner",
                LendingAvailable = input.LendingAvailable,
                Notes = input.Notes,
                LibraryId = input.LibraryId
            };
            _unitOfWork.Copies.AddAsync(copy).GetAwaiter().GetResult();
            AddCustodyEvent(copy, "Copy added", "Owner", "Owner", "Cataloged copy");
            _unitOfWork.CommitAsync(cancellationToken).GetAwaiter().GetResult();
            return MapCopy(copy);
        }
    }

    public BookCopy SetCopyAvailability(SetCopyAvailabilityInput input, CancellationToken cancellationToken = default)
    {
        lock (_sync)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var copy = GetCopyOwnedByCurrentMember(input.CopyId);
            if (_unitOfWork.Loans.Query().Any(x => x.CopyId == copy.Id && x.Status == "Active"))
                throw new GraphQLException("Copy availability cannot change while it is on loan.");
            copy.LendingAvailable = input.LendingAvailable;
            _unitOfWork.Copies.Update(copy);
            AddCustodyEvent(copy, "Lending availability changed", "Owner", copy.Location,
                input.LendingAvailable ? "Lending resumed" : "Lending paused");
            _unitOfWork.CommitAsync(cancellationToken).GetAwaiter().GetResult();
            return MapCopy(copy);
        }
    }

    public RequestBookPayload RequestBook(RequestBookInput input, CancellationToken cancellationToken = default)
    {
        lock (_sync)
        {
            cancellationToken.ThrowIfCancellationRequested();
            if (_unitOfWork.Loans.Query().Any(x => x.BorrowerId == CurrentMemberId &&
                x.Status == "Active" && DateOnly.Parse(x.DueDate) < DateOnly.FromDateTime(DateTime.UtcNow)))
                throw new GraphQLException("Resolve your overdue loan before borrowing.");
            if (_unitOfWork.Reservations.Query().Any(x => x.MemberId == CurrentMemberId &&
                x.TitleId == input.TitleId && (x.Status == "Active" || x.Status == "Ready for pickup")))
                throw new GraphQLException("You are already in this queue.");
            if (!_unitOfWork.Titles.Query().Any(x => x.Id == input.TitleId))
                throw new GraphQLException("Book title not found.");

            var copy = _unitOfWork.Copies.Query().FirstOrDefault(x =>
                x.TitleId == input.TitleId && x.LendingAvailable && x.State == "Available" &&
                !_unitOfWork.Reservations.Query().Any(r => r.CopyId == x.Id &&
                    (r.Status == "Active" || r.Status == "Ready for pickup")));

            if (copy is not null)
            {
                var reservation = new ReservationEntity
                {
                    Id = $"reservation-{NextId(_unitOfWork.Reservations.Query().Select(x => x.Id))}",
                    MemberId = CurrentMemberId,
                    TitleId = input.TitleId,
                    CopyId = copy.Id,
                    Status = "Ready for pickup",
                    Deadline = DateTime.UtcNow.AddHours(48).ToString("O")
                };
                _unitOfWork.Reservations.AddAsync(reservation).GetAwaiter().GetResult();
                copy.State = "AwaitingOwnerDeposit";
                _unitOfWork.Copies.Update(copy);
                AddCustodyEvent(copy, "Reservation assigned", "System", copy.Location, "Owner deposit requested");
                _unitOfWork.CommitAsync(cancellationToken).GetAwaiter().GetResult();
                return new RequestBookPayload(MapReservation(reservation), MapCopy(copy));
            }

            var position = _unitOfWork.Reservations.Query().Count(x => x.TitleId == input.TitleId && x.Status == "Active") + 1;
            var queued = new ReservationEntity
            {
                Id = $"reservation-{NextId(_unitOfWork.Reservations.Query().Select(x => x.Id))}",
                MemberId = CurrentMemberId,
                TitleId = input.TitleId,
                Status = "Active",
                QueuePosition = position
            };
            _unitOfWork.Reservations.AddAsync(queued).GetAwaiter().GetResult();
            _unitOfWork.CommitAsync(cancellationToken).GetAwaiter().GetResult();
            return new RequestBookPayload(MapReservation(queued), null);
        }
    }

    public Reservation CancelReservation(CancelReservationInput input, CancellationToken cancellationToken = default)
    {
        lock (_sync)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var reservation = _unitOfWork.Reservations.Query().FirstOrDefault(x => x.Id == input.ReservationId)
                ?? throw new GraphQLException("Reservation not found.");
            if (reservation.MemberId != CurrentMemberId)
                throw new GraphQLException("Only the reserving member can cancel this reservation.");
            if (reservation.Status is "Completed" or "Canceled")
                throw new GraphQLException("Reservation cannot be canceled.");
            reservation.Status = "Canceled";
            reservation.CopyId = null;
            reservation.QueuePosition = null;
            _unitOfWork.Reservations.Update(reservation);
            _unitOfWork.CommitAsync(cancellationToken).GetAwaiter().GetResult();
            return MapReservation(reservation);
        }
    }

    public BookCopy ConfirmDeposit(ConfirmDepositInput input, CancellationToken cancellationToken = default)
    {
        lock (_sync)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var copy = GetCopyOwnedByCurrentMember(input.CopyId);
            if (copy.State != "AwaitingOwnerDeposit")
                throw new GraphQLException("Copy is not awaiting owner deposit.");
            copy.State = "AtHub";
            copy.Location = "Oakwood Exchange Hub";
            _unitOfWork.Copies.Update(copy);
            AddCustodyEvent(copy, "Owner deposit confirmed", "Owner", copy.Location, input.Notes);
            _unitOfWork.CommitAsync(cancellationToken).GetAwaiter().GetResult();
            return MapCopy(copy);
        }
    }

    public BookCopy CheckInAtHub(CheckInAtHubInput input, CancellationToken cancellationToken = default)
    {
        lock (_sync)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var copy = _unitOfWork.Copies.Query().FirstOrDefault(x => x.Code.Equals(input.CopyCode, StringComparison.OrdinalIgnoreCase))
                ?? throw new GraphQLException("Copy code not found.");
            var destination = input.DestinationLockerId is not null &&
                _unitOfWork.Lockers.Query().Any(x => x.Id == input.DestinationLockerId)
                    ? _unitOfWork.Lockers.Query().Single(x => x.Id == input.DestinationLockerId).Name
                    : "Oakwood Exchange Hub";
            copy.State = input.DestinationLockerId is null ? "AtHub" : "AssignedToRoute";
            copy.Location = destination;
            copy.Condition = input.Condition;
            _unitOfWork.Copies.Update(copy);
            AddCustodyEvent(copy, "Checked in at hub", "Hub operator", destination, input.Notes);
            _unitOfWork.CommitAsync(cancellationToken).GetAwaiter().GetResult();
            return MapCopy(copy);
        }
    }

    public Loan ConfirmPickup(ConfirmPickupInput input, CancellationToken cancellationToken = default)
    {
        lock (_sync)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var reservation = _unitOfWork.Reservations.Query().FirstOrDefault(x => x.Id == input.ReservationId)
                ?? throw new GraphQLException("Reservation not found.");
            if (reservation.MemberId != CurrentMemberId)
                throw new GraphQLException("Only the reserving member can confirm pickup.");
            if (reservation.Status != "Ready for pickup" || reservation.CopyId is null)
                throw new GraphQLException("Reservation is not ready for pickup.");
            var copy = _unitOfWork.Copies.Query().Single(x => x.Id == reservation.CopyId);
            var start = DateOnly.FromDateTime(DateTime.UtcNow);
            var loan = new LoanEntity
            {
                Id = $"loan-{NextId(_unitOfWork.Loans.Query().Select(x => x.Id))}",
                CopyId = copy.Id,
                BorrowerId = CurrentMemberId,
                StartDate = start.ToString("yyyy-MM-dd"),
                DueDate = start.AddDays(21).ToString("yyyy-MM-dd"),
                RenewalCount = 0,
                Status = "Active"
            };
            _unitOfWork.Loans.AddAsync(loan).GetAwaiter().GetResult();
            reservation.Status = "Completed";
            _unitOfWork.Reservations.Update(reservation);
            copy.State = "WithBorrower";
            copy.Location = "With member";
            _unitOfWork.Copies.Update(copy);
            AddCustodyEvent(copy, "Pickup confirmed", "Borrower", "With member", "Pickup code accepted");
            _unitOfWork.CommitAsync(cancellationToken).GetAwaiter().GetResult();
            return MapLoan(loan);
        }
    }

    public BookCopy ConfirmReturn(ConfirmReturnInput input, CancellationToken cancellationToken = default)
    {
        lock (_sync)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var loan = _unitOfWork.Loans.Query().FirstOrDefault(x => x.Id == input.LoanId)
                ?? throw new GraphQLException("Loan not found.");
            if (loan.BorrowerId != CurrentMemberId)
                throw new GraphQLException("Only the borrower can confirm return.");
            var copy = _unitOfWork.Copies.Query().Single(x => x.Id == loan.CopyId);
            copy.State = "ReturnedToHub";
            copy.Location = "Oakwood Exchange Hub";
            copy.Condition = input.Condition;
            loan.Status = "Returned";
            _unitOfWork.Copies.Update(copy);
            _unitOfWork.Loans.Update(loan);
            AddCustodyEvent(copy, "Return confirmed", "Borrower", "Oakwood Exchange Hub", input.Notes);
            _unitOfWork.CommitAsync(cancellationToken).GetAwaiter().GetResult();
            return MapCopy(copy);
        }
    }

    public Loan RequestRenewal(RequestRenewalInput input, CancellationToken cancellationToken = default)
    {
        lock (_sync)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var loan = _unitOfWork.Loans.Query().FirstOrDefault(x => x.Id == input.LoanId)
                ?? throw new GraphQLException("Loan not found.");
            if (loan.BorrowerId != CurrentMemberId)
                throw new GraphQLException("Only the borrower can renew this loan.");
            if (loan.Status != "Active")
                throw new GraphQLException("Only active loans can be renewed.");
            if (loan.RenewalCount >= 1)
                throw new GraphQLException("This loan has reached the renewal limit.");
            var titleId = _unitOfWork.Copies.Query().Single(x => x.Id == loan.CopyId).TitleId;
            if (_unitOfWork.Reservations.Query().Any(x => x.TitleId == titleId &&
                (x.Status == "Active" || x.Status == "Ready for pickup")))
                throw new GraphQLException("The title has active reservations and cannot be renewed.");
            loan.DueDate = DateOnly.Parse(loan.DueDate).AddDays(14).ToString("yyyy-MM-dd");
            loan.RenewalCount++;
            _unitOfWork.Loans.Update(loan);
            _unitOfWork.CommitAsync(cancellationToken).GetAwaiter().GetResult();
            return MapLoan(loan);
        }
    }

    public Issue ReportIssue(ReportIssueInput input, CancellationToken cancellationToken = default)
    {
        lock (_sync)
        {
            cancellationToken.ThrowIfCancellationRequested();
            if (!_unitOfWork.Copies.Query().Any(x => x.Id == input.CopyId))
                throw new GraphQLException("Copy not found.");
            var issue = new IssueEntity
            {
                Id = $"issue-{NextId(_unitOfWork.Issues.Query().Select(x => x.Id))}",
                CopyId = input.CopyId,
                Category = input.Category,
                Status = "Open",
                Severity = input.Severity,
                Description = input.Description,
                CreatedAt = DateTime.UtcNow.ToString("yyyy-MM-dd")
            };
            _unitOfWork.Issues.AddAsync(issue).GetAwaiter().GetResult();
            _unitOfWork.CommitAsync(cancellationToken).GetAwaiter().GetResult();
            return MapIssue(issue);
        }
    }

    public Member UpdateProfile(UpdateProfileInput input, CancellationToken cancellationToken = default)
    {
        lock (_sync)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var member = _unitOfWork.Members.Query().Single(x => x.Id == CurrentMemberId);
            member.DisplayName = input.DisplayName;
            member.Email = input.Email;
            member.PreferredLockerId = input.PreferredLockerId;
            _unitOfWork.Members.Update(member);
            _unitOfWork.CommitAsync(cancellationToken).GetAwaiter().GetResult();
            return MapMember(member);
        }
    }

    public Member UpdateMemberStatus(UpdateMemberStatusInput input, CancellationToken cancellationToken = default)
    {
        lock (_sync)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var member = _unitOfWork.Members.Query().FirstOrDefault(x => x.Id == input.MemberId)
                ?? throw new GraphQLException("Member not found.");
            member.Status = input.Status;
            _unitOfWork.Members.Update(member);
            _unitOfWork.CommitAsync(cancellationToken).GetAwaiter().GetResult();
            return MapMember(member);
        }
    }

    public Locker AddOrUpdateLocker(AddOrUpdateLockerInput input, CancellationToken cancellationToken = default)
    {
        lock (_sync)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var id = input.Id ?? $"locker-{NextId(_unitOfWork.Lockers.Query().Select(x => x.Id))}";
            var locker = _unitOfWork.Lockers.Query().FirstOrDefault(x => x.Id == id);
            if (locker is null)
            {
                locker = new LockerEntity { Id = id };
                _unitOfWork.Lockers.AddAsync(locker).GetAwaiter().GetResult();
            }
            locker.Name = input.Name;
            locker.Address = input.Address;
            locker.Capacity = input.Capacity;
            locker.Status = input.Status;
            _unitOfWork.Lockers.Update(locker);
            _unitOfWork.CommitAsync(cancellationToken).GetAwaiter().GetResult();
            return MapLocker(locker);
        }
    }

    public Locker SetLockerStatus(SetLockerStatusInput input, CancellationToken cancellationToken = default)
    {
        lock (_sync)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var locker = _unitOfWork.Lockers.Query().FirstOrDefault(x => x.Id == input.LockerId)
                ?? throw new GraphQLException("Locker not found.");
            locker.Status = input.Status;
            _unitOfWork.Lockers.Update(locker);
            _unitOfWork.CommitAsync(cancellationToken).GetAwaiter().GetResult();
            return MapLocker(locker);
        }
    }

    public Issue UpdateIssue(UpdateIssueInput input, CancellationToken cancellationToken = default)
    {
        lock (_sync)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var issue = _unitOfWork.Issues.Query().FirstOrDefault(x => x.Id == input.IssueId)
                ?? throw new GraphQLException("Issue not found.");
            issue.Status = input.Status;
            _unitOfWork.Issues.Update(issue);
            _unitOfWork.CommitAsync(cancellationToken).GetAwaiter().GetResult();
            return MapIssue(issue);
        }
    }

    public BookCopy ApplyCustodyTransition(ApplyCustodyTransitionInput input, CancellationToken cancellationToken = default)
    {
        lock (_sync)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var copy = _unitOfWork.Copies.Query().FirstOrDefault(x => x.Id == input.CopyId)
                ?? throw new GraphQLException("Copy not found.");
            copy.State = input.State.ToString();
            _unitOfWork.Copies.Update(copy);
            AddCustodyEvent(copy, input.State.ToString(), "Hub operator", copy.Location, input.Notes);
            _unitOfWork.CommitAsync(cancellationToken).GetAwaiter().GetResult();
            return MapCopy(copy);
        }
    }

    private BookCopyEntity GetCopyOwnedByCurrentMember(string copyId)
    {
        var copy = _unitOfWork.Copies.Query().FirstOrDefault(x => x.Id == copyId)
            ?? throw new GraphQLException("Copy not found.");
        if (copy.OwnerId != CurrentMemberId)
            throw new GraphQLException("Only the owner can change this copy.");
        return copy;
    }

    private void AddCustodyEvent(BookCopyEntity copy, string type, string actor, string location, string? notes)
    {
        var entity = new CustodyEventEntity
        {
            Id = $"event-{NextId(_unitOfWork.CustodyEvents.Query().Select(x => x.Id))}",
            CopyId = copy.Id,
            Type = type,
            Actor = actor,
            Location = location,
            Timestamp = DateTime.UtcNow.ToString("O"),
            Notes = notes
        };
        _unitOfWork.CustodyEvents.AddAsync(entity).GetAwaiter().GetResult();
    }

    private static int NextId(IEnumerable<string> keys) =>
        keys.Select(x => x.Contains('-') ? x[(x.LastIndexOf('-') + 1)..] : x)
            .Select(x => int.TryParse(x, out var value) ? value : 0)
            .DefaultIfEmpty(0).Max() + 1;

    private static TResult ThrowAndExecute<TResult>(CancellationToken cancellationToken, Func<TResult> operation)
    {
        cancellationToken.ThrowIfCancellationRequested();
        return operation();
    }

    private static Member MapMember(MemberEntity x) => new(x.Id, x.DisplayName, x.Email, x.Role, x.Status,
        x.PreferredLockerId, x.CreditBalance, x.ActiveLoanCount, x.CopyCount);
    private static BookTitle MapTitle(BookTitleEntity x) => new(x.Id, x.Isbn, x.Title,
        JsonSerializer.Deserialize<string[]>(x.AuthorsJson) ?? Array.Empty<string>(),
        x.Publisher, x.Language, x.PublicationYear, x.CoverColor, x.AvailableCopies, x.QueueLength);
    private static BookCopy MapCopy(BookCopyEntity x) => new(x.Id, x.Code, x.TitleId, x.OwnerId,
        x.Condition, Enum.Parse<CopyState>(x.State), x.Location, x.LendingAvailable, x.Notes, x.LibraryId);
    private static Reservation MapReservation(ReservationEntity x) => new(x.Id, x.MemberId, x.TitleId,
        x.CopyId, x.Status, x.QueuePosition, x.Deadline);
    private static Loan MapLoan(LoanEntity x) => new(x.Id, x.CopyId, x.BorrowerId, x.StartDate,
        x.DueDate, x.RenewalCount, x.Status);
    private static Locker MapLocker(LockerEntity x) => new(x.Id, x.Name, x.Address, x.Capacity, x.Occupancy, x.Status);
    private static CustodyEvent MapCustody(CustodyEventEntity x) => new(x.Id, x.CopyId, x.Type,
        x.Actor, x.Location, x.Timestamp, x.Notes);
    private static Issue MapIssue(IssueEntity x) => new(x.Id, x.CopyId, x.Category, x.Status,
        x.Severity, x.Description, x.CreatedAt);
    private static Notification MapNotification(NotificationEntity x) => new(x.Id, x.Title, x.Message,
        x.Read, x.Href);
    private static PilotMetric MapMetric(PilotMetricEntity x) => new(x.Period, x.ActiveMembers,
        x.CatalogedCopies, x.SuccessfulPickups, x.OnTimeReturns, x.DisputedPercent,
        x.OperatorMinutes, x.RepeatBorrowers);
}
