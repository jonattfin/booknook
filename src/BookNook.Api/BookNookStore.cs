using System.Collections.Concurrent;
using HotChocolate;

public sealed class BookNookStore
{
    private readonly object _sync = new();
    private readonly ConcurrentDictionary<string, Member> _members = new();
    private readonly ConcurrentDictionary<string, BookTitle> _titles = new();
    private readonly ConcurrentDictionary<string, BookCopy> _copies = new();
    private readonly ConcurrentDictionary<string, Reservation> _reservations = new();
    private readonly ConcurrentDictionary<string, Loan> _loans = new();
    private readonly ConcurrentDictionary<string, Locker> _lockers = new();
    private readonly ConcurrentDictionary<string, CustodyEvent> _custodyEvents = new();
    private readonly ConcurrentDictionary<string, Issue> _issues = new();
    private readonly ConcurrentDictionary<string, Notification> _notifications = new();
    private readonly List<PilotMetric> _metrics = new();

    public string CurrentMemberId => "member-1";

    public BookNookStore()
    {
        Seed();
    }

    public Member GetMe() => _members[CurrentMemberId];
    public IReadOnlyList<Member> GetMembers() => _members.Values.ToList();
    public IReadOnlyList<Locker> GetLockers() => _lockers.Values.ToList();
    public IReadOnlyList<Issue> GetIssues() => _issues.Values.ToList();
    public IReadOnlyList<Notification> GetNotifications() => _notifications.Values.ToList();
    public IReadOnlyList<PilotMetric> GetAdminMetrics() => _metrics;
    public IReadOnlyList<Reservation> GetMyRequests(string memberId) =>
        _reservations.Values.Where(x => x.MemberId == memberId).ToList();
    public IReadOnlyList<Loan> GetMyLoans(string memberId) =>
        _loans.Values.Where(x => x.BorrowerId == memberId).ToList();
    public IReadOnlyList<BookCopy> GetMyCopies(string memberId) =>
        _copies.Values.Where(x => x.OwnerId == memberId).ToList();
    public IReadOnlyList<BookCopy> GetOperatorWorkQueue() =>
        _copies.Values.Where(x => x.State is CopyState.AwaitingOwnerDeposit or CopyState.AtHub
            or CopyState.AssignedToRoute or CopyState.ReadyForPickup or CopyState.PickupExpired
            or CopyState.LoanOverdue or CopyState.Disputed).ToList();
    public IReadOnlyList<CustodyEvent> GetCustodyEvents(string copyId) =>
        _custodyEvents.Values.Where(x => x.CopyId == copyId)
            .OrderByDescending(x => x.Timestamp).ToList();

    public BookTitle? GetBookTitle(string id) =>
        _titles.TryGetValue(id, out var title) ? title : null;

    public IReadOnlyList<BookTitle> SearchBooks(SearchBooksInput? input)
    {
        input ??= new SearchBooksInput();
        var query = input.Query?.Trim();
        var language = input.Language;
        var result = _titles.Values.AsEnumerable();

        if (!string.IsNullOrWhiteSpace(query))
            result = result.Where(x =>
                x.Title.Contains(query, StringComparison.OrdinalIgnoreCase) ||
                x.Isbn.Contains(query, StringComparison.OrdinalIgnoreCase) ||
                x.Authors.Any(a => a.Contains(query, StringComparison.OrdinalIgnoreCase)));
        if (!string.IsNullOrWhiteSpace(language) && language != "All")
            result = result.Where(x => x.Language.Equals(language, StringComparison.OrdinalIgnoreCase));

        result = input.Sort?.ToLowerInvariant() switch
        {
            "newest" => result.OrderByDescending(x => x.PublicationYear).ThenBy(x => x.Title),
            "title" => result.OrderBy(x => x.Title),
            _ => result.OrderByDescending(x => x.AvailableCopies).ThenBy(x => x.Title)
        };

        return result.Skip(Math.Max(0, input.Offset)).Take(Math.Clamp(input.Limit, 1, 100)).ToList();
    }

    public BookCopy AddBookCopy(AddBookCopyInput input)
    {
        lock (_sync)
        {
            var isbn = input.Isbn.Trim();
            if (string.IsNullOrWhiteSpace(isbn))
                throw new GraphQLException("ISBN is required.");

            var known = _titles.Values.FirstOrDefault(x => x.Isbn == isbn);
            BookTitle title;
            if (known is not null)
            {
                title = known;
            }
            else
            {
                if (string.IsNullOrWhiteSpace(input.Title))
                    throw new GraphQLException("Title is required for an unknown ISBN.");
                title = new BookTitle(
                    $"title-{NextId(_titles.Keys)}",
                    isbn,
                    input.Title!,
                    input.Authors?.ToList() ?? new List<string>(),
                    input.Publisher ?? "Unknown",
                    input.Language ?? "English",
                    input.PublicationYear ?? DateTime.UtcNow.Year,
                    "#31566f",
                    0,
                    0);
                _titles[title.Id] = title;
            }

            var copy = new BookCopy(
                $"copy-{NextId(_copies.Keys)}",
                $"BN-WOOD-{Random.Shared.Next(1000, 9999)}",
                title.Id,
                CurrentMemberId,
                input.Condition,
                CopyState.Draft,
                "Owner",
                input.LendingAvailable,
                input.Notes);
            _copies[copy.Id] = copy;
            AddCustodyEvent(copy, "Copy added", "Owner", "Owner", "Cataloged copy");
            return copy;
        }
    }

    public BookCopy SetCopyAvailability(SetCopyAvailabilityInput input)
    {
        lock (_sync)
        {
            var copy = GetCopyOwnedByCurrentMember(input.CopyId);
            if (_loans.Values.Any(x => x.CopyId == copy.Id && x.Status == "Active"))
                throw new GraphQLException("Copy availability cannot change while it is on loan.");
            var updated = copy with { LendingAvailable = input.LendingAvailable };
            _copies[copy.Id] = updated;
            AddCustodyEvent(updated, "Lending availability changed", "Owner", updated.Location,
                input.LendingAvailable ? "Lending resumed" : "Lending paused");
            return updated;
        }
    }

    public RequestBookPayload RequestBook(RequestBookInput input)
    {
        lock (_sync)
        {
            if (_loans.Values.Any(x => x.BorrowerId == CurrentMemberId &&
                x.Status == "Active" && DateOnly.Parse(x.DueDate) < DateOnly.FromDateTime(DateTime.UtcNow)))
                throw new GraphQLException("Resolve your overdue loan before borrowing.");
            if (_reservations.Values.Any(x => x.MemberId == CurrentMemberId &&
                x.TitleId == input.TitleId && x.Status is "Active" or "Ready for pickup"))
                throw new GraphQLException("You are already in this queue.");
            if (!_titles.ContainsKey(input.TitleId))
                throw new GraphQLException("Book title not found.");

            var copy = _copies.Values.FirstOrDefault(x =>
                x.TitleId == input.TitleId &&
                x.LendingAvailable &&
                x.State == CopyState.Available &&
                !_reservations.Values.Any(r => r.CopyId == x.Id && r.Status is "Active" or "Ready for pickup"));

            if (copy is not null)
            {
                var reservation = new Reservation(
                    $"reservation-{NextId(_reservations.Keys)}",
                    CurrentMemberId,
                    input.TitleId,
                    copy.Id,
                    "Ready for pickup",
                    null,
                    DateTime.UtcNow.AddHours(48).ToString("O"));
                _reservations[reservation.Id] = reservation;
                _copies[copy.Id] = copy with { State = CopyState.AwaitingOwnerDeposit };
                AddCustodyEvent(_copies[copy.Id], "Reservation assigned", "System", copy.Location,
                    "Owner deposit requested");
                return new RequestBookPayload(reservation, _copies[copy.Id]);
            }

            var position = _reservations.Values.Count(x => x.TitleId == input.TitleId &&
                x.Status == "Active") + 1;
            var queued = new Reservation(
                $"reservation-{NextId(_reservations.Keys)}",
                CurrentMemberId,
                input.TitleId,
                null,
                "Active",
                position,
                null);
            _reservations[queued.Id] = queued;
            return new RequestBookPayload(queued, null);
        }
    }

    public Reservation CancelReservation(CancelReservationInput input)
    {
        lock (_sync)
        {
            if (!_reservations.TryGetValue(input.ReservationId, out var reservation))
                throw new GraphQLException("Reservation not found.");
            if (reservation.MemberId != CurrentMemberId)
                throw new GraphQLException("Only the reserving member can cancel this reservation.");
            if (reservation.Status is "Completed" or "Canceled")
                throw new GraphQLException("Reservation cannot be canceled.");
            var updated = reservation with { Status = "Canceled", CopyId = null, QueuePosition = null };
            _reservations[reservation.Id] = updated;
            return updated;
        }
    }

    public BookCopy ConfirmDeposit(ConfirmDepositInput input)
    {
        lock (_sync)
        {
            var copy = GetCopyOwnedByCurrentMember(input.CopyId);
            if (copy.State != CopyState.AwaitingOwnerDeposit)
                throw new GraphQLException("Copy is not awaiting owner deposit.");
            var updated = copy with { State = CopyState.AtHub, Location = "Oakwood Exchange Hub" };
            _copies[copy.Id] = updated;
            AddCustodyEvent(updated, "Owner deposit confirmed", "Owner", updated.Location, input.Notes);
            return updated;
        }
    }

    public BookCopy CheckInAtHub(CheckInAtHubInput input)
    {
        lock (_sync)
        {
            var copy = _copies.Values.FirstOrDefault(x =>
                x.Code.Equals(input.CopyCode, StringComparison.OrdinalIgnoreCase));
            if (copy is null)
                throw new GraphQLException("Copy code not found.");
            var destination = input.DestinationLockerId is not null &&
                _lockers.TryGetValue(input.DestinationLockerId, out var locker)
                    ? locker.Name
                    : "Oakwood Exchange Hub";
            var state = input.DestinationLockerId is null ? CopyState.AtHub : CopyState.AssignedToRoute;
            var updated = copy with { State = state, Location = destination, Condition = input.Condition };
            _copies[copy.Id] = updated;
            AddCustodyEvent(updated, "Checked in at hub", "Hub operator", destination, input.Notes);
            return updated;
        }
    }

    public Loan ConfirmPickup(ConfirmPickupInput input)
    {
        lock (_sync)
        {
            if (!_reservations.TryGetValue(input.ReservationId, out var reservation))
                throw new GraphQLException("Reservation not found.");
            if (reservation.MemberId != CurrentMemberId)
                throw new GraphQLException("Only the reserving member can confirm pickup.");
            if (reservation.Status != "Ready for pickup" || reservation.CopyId is null)
                throw new GraphQLException("Reservation is not ready for pickup.");
            var copy = _copies[reservation.CopyId];
            var start = DateOnly.FromDateTime(DateTime.UtcNow);
            var loan = new Loan(
                $"loan-{NextId(_loans.Keys)}",
                copy.Id,
                CurrentMemberId,
                start.ToString("yyyy-MM-dd"),
                start.AddDays(21).ToString("yyyy-MM-dd"),
                0,
                "Active");
            _loans[loan.Id] = loan;
            _reservations[reservation.Id] = reservation with { Status = "Completed" };
            var updated = copy with { State = CopyState.WithBorrower, Location = "With member" };
            _copies[copy.Id] = updated;
            AddCustodyEvent(updated, "Pickup confirmed", "Borrower", "With member", "Pickup code accepted");
            return loan;
        }
    }

    public BookCopy ConfirmReturn(ConfirmReturnInput input)
    {
        lock (_sync)
        {
            if (!_loans.TryGetValue(input.LoanId, out var loan))
                throw new GraphQLException("Loan not found.");
            if (loan.BorrowerId != CurrentMemberId)
                throw new GraphQLException("Only the borrower can confirm return.");
            var copy = _copies[loan.CopyId];
            var updated = copy with
            {
                State = CopyState.ReturnedToHub,
                Location = "Oakwood Exchange Hub",
                Condition = input.Condition
            };
            _copies[copy.Id] = updated;
            _loans[loan.Id] = loan with { Status = "Returned" };
            AddCustodyEvent(updated, "Return confirmed", "Borrower", "Oakwood Exchange Hub", input.Notes);
            return updated;
        }
    }

    public Loan RequestRenewal(RequestRenewalInput input)
    {
        lock (_sync)
        {
            if (!_loans.TryGetValue(input.LoanId, out var loan))
                throw new GraphQLException("Loan not found.");
            if (loan.BorrowerId != CurrentMemberId)
                throw new GraphQLException("Only the borrower can renew this loan.");
            if (loan.Status != "Active")
                throw new GraphQLException("Only active loans can be renewed.");
            if (loan.RenewalCount >= 1)
                throw new GraphQLException("This loan has reached the renewal limit.");
            var titleId = _copies[loan.CopyId].TitleId;
            if (_reservations.Values.Any(x => x.TitleId == titleId && x.Status is "Active" or "Ready for pickup"))
                throw new GraphQLException("The title has active reservations and cannot be renewed.");
            var renewed = loan with
            {
                DueDate = DateOnly.Parse(loan.DueDate).AddDays(14).ToString("yyyy-MM-dd"),
                RenewalCount = loan.RenewalCount + 1
            };
            _loans[loan.Id] = renewed;
            return renewed;
        }
    }

    public Issue ReportIssue(ReportIssueInput input)
    {
        lock (_sync)
        {
            if (!_copies.ContainsKey(input.CopyId))
                throw new GraphQLException("Copy not found.");
            var issue = new Issue(
                $"issue-{NextId(_issues.Keys)}",
                input.CopyId,
                input.Category,
                "Open",
                input.Severity,
                input.Description,
                DateTime.UtcNow.ToString("yyyy-MM-dd"));
            _issues[issue.Id] = issue;
            return issue;
        }
    }

    public Member UpdateProfile(UpdateProfileInput input)
    {
        lock (_sync)
        {
            var member = _members[CurrentMemberId];
            var updated = member with
            {
                DisplayName = input.DisplayName,
                Email = input.Email,
                PreferredLockerId = input.PreferredLockerId
            };
            _members[member.Id] = updated;
            return updated;
        }
    }

    public Member UpdateMemberStatus(UpdateMemberStatusInput input)
    {
        lock (_sync)
        {
            if (!_members.TryGetValue(input.MemberId, out var member))
                throw new GraphQLException("Member not found.");
            var updated = member with { Status = input.Status };
            _members[member.Id] = updated;
            return updated;
        }
    }

    public Locker AddOrUpdateLocker(AddOrUpdateLockerInput input)
    {
        lock (_sync)
        {
            var id = input.Id ?? $"locker-{NextId(_lockers.Keys)}";
            var existing = _lockers.TryGetValue(id, out var locker) ? locker : null;
            var updated = new Locker(id, input.Name, input.Address, input.Capacity,
                existing?.Occupancy ?? 0, input.Status);
            _lockers[id] = updated;
            return updated;
        }
    }

    public Locker SetLockerStatus(SetLockerStatusInput input)
    {
        lock (_sync)
        {
            if (!_lockers.TryGetValue(input.LockerId, out var locker))
                throw new GraphQLException("Locker not found.");
            var updated = locker with { Status = input.Status };
            _lockers[locker.Id] = updated;
            return updated;
        }
    }

    public Issue UpdateIssue(UpdateIssueInput input)
    {
        lock (_sync)
        {
            if (!_issues.TryGetValue(input.IssueId, out var issue))
                throw new GraphQLException("Issue not found.");
            var updated = issue with { Status = input.Status };
            _issues[issue.Id] = updated;
            return updated;
        }
    }

    public BookCopy ApplyCustodyTransition(ApplyCustodyTransitionInput input)
    {
        lock (_sync)
        {
            if (!_copies.TryGetValue(input.CopyId, out var copy))
                throw new GraphQLException("Copy not found.");
            var updated = copy with { State = input.State };
            _copies[copy.Id] = updated;
            AddCustodyEvent(updated, input.State.ToString(), "Hub operator", updated.Location, input.Notes);
            return updated;
        }
    }

    private BookCopy GetCopyOwnedByCurrentMember(string copyId)
    {
        if (!_copies.TryGetValue(copyId, out var copy))
            throw new GraphQLException("Copy not found.");
        if (copy.OwnerId != CurrentMemberId)
            throw new GraphQLException("Only the owner can change this copy.");
        return copy;
    }

    private void AddCustodyEvent(BookCopy copy, string type, string actor, string location, string? notes)
    {
        var eventId = $"event-{NextId(_custodyEvents.Keys)}";
        _custodyEvents[eventId] = new CustodyEvent(
            eventId,
            copy.Id,
            type,
            actor,
            location,
            DateTime.UtcNow.ToString("O"),
            notes);
    }

    private static int NextId(IEnumerable<string> keys) =>
        keys.Select(x => x.Contains('-') ? x[(x.LastIndexOf('-') + 1)..] : x)
            .Select(x => int.TryParse(x, out var value) ? value : 0)
            .DefaultIfEmpty(0).Max() + 1;

    private void Seed()
    {
        _members["member-1"] = new Member("member-1", "Jamie Rivera", "jamie@example.com", "member",
            "Active", "locker-1", 3, 2, 5);
        _members["member-2"] = new Member("member-2", "Morgan Chen", "morgan@example.com", "operator",
            "Active", "locker-2", 5, 1, 8);
        _members["member-3"] = new Member("member-3", "Sam Patel", "sam@example.com", "member",
            "Active", "locker-3", 1, 3, 2);
        _members["member-4"] = new Member("member-4", "Taylor Brooks", "taylor@example.com", "administrator",
            "Active", "locker-1", 4, 0, 6);
        _members["member-5"] = new Member("member-5", "Alex Morgan", "alex@example.com", "member",
            "Pending", "locker-2", 0, 0, 0);

        var seedTitles = new[]
        {
            ("title-1","9780307887436","The Martian","Andy Weir","Crown","English",2014,"#b95b3d"),
            ("title-2","9780062316110","The Alchemist","Paulo Coelho","HarperOne","English",2014,"#d3a64a"),
            ("title-3","9780593135204","The Midnight Library","Matt Haig","Viking","English",2020,"#31566f"),
            ("title-4","9780385547345","Lessons in Chemistry","Bonnie Garmus","Doubleday","English",2022,"#648f86"),
            ("title-5","9780735211292","Atomic Habits","James Clear","Avery","English",2018,"#f0a23a"),
            ("title-6","9780525555377","Tomorrow, and Tomorrow, and Tomorrow","Gabrielle Zevin","Knopf","English",2022,"#7c8bb5"),
            ("title-7","9780061120084","To Kill a Mockingbird","Harper Lee","Harper Perennial","English",2006,"#8f9d78"),
            ("title-8","9781451673319","Fahrenheit 451","Ray Bradbury","Simon & Schuster","English",2011,"#b64a3a"),
            ("title-9","9780143127550","The Goldfinch","Donna Tartt","Back Bay","English",2014,"#be9f3e"),
            ("title-10","9780385490818","Handmaid's Tale","Margaret Atwood","Anchor","English",1998,"#8e3d46"),
            ("title-11","9788420412146","Cien anos de soledad","Gabriel Garcia Marquez","Debolsillo","Spanish",2007,"#596f91"),
            ("title-12","9782253088468","Le Petit Prince","Antoine de Saint-Exupery","Gallimard","French",1999,"#79a2b8")
        };
        foreach (var item in seedTitles)
            _titles[item.Item1] = new BookTitle(item.Item1, item.Item2, item.Item3,
                new[] { item.Item4 }, item.Item5, item.Item6, item.Item7, item.Item8,
                item.Item1 switch { "title-1" or "title-4" or "title-5" or "title-11" or "title-12" => 1, _ => 0 },
                item.Item1 switch { "title-2" => 3, "title-6" => 4, "title-3" or "title-8" or "title-9" => 1, _ => 0 });

        var seedCopies = new[]
        {
            ("copy-1","BN-WOOD-0042","title-1","member-2","Good",CopyState.Available,"Oak Street Locker",true),
            ("copy-2","BN-WOOD-0043","title-1","member-1","Good",CopyState.WithBorrower,"With Morgan Chen",true),
            ("copy-3","BN-WOOD-0051","title-2","member-1","Fair",CopyState.AwaitingOwnerDeposit,"Owner",true),
            ("copy-4","BN-WOOD-0060","title-3","member-3","Good",CopyState.AtHub,"Oakwood Exchange Hub",true),
            ("copy-5","BN-WOOD-0061","title-3","member-2","Good",CopyState.AssignedToRoute,"Oakwood Exchange Hub",true),
            ("copy-6","BN-WOOD-0074","title-4","member-1","New",CopyState.ReadyForPickup,"Library Locker",true),
            ("copy-7","BN-WOOD-0088","title-5","member-1","Good",CopyState.LoanOverdue,"Oakwood Exchange Hub",true),
            ("copy-8","BN-WOOD-0091","title-6","member-1","Damaged",CopyState.Disputed,"Oakwood Exchange Hub",false),
            ("copy-9","BN-WOOD-0100","title-7","member-2","Good",CopyState.ReturnedToHub,"Oakwood Exchange Hub",true),
            ("copy-10","BN-WOOD-0103","title-8","member-3","Good",CopyState.ReturningToOwner,"Oakwood Exchange Hub",true),
            ("copy-11","BN-WOOD-0112","title-9","member-4","Fair",CopyState.Unavailable,"Owner",false),
            ("copy-12","BN-WOOD-0120","title-10","member-2","Good",CopyState.PickupExpired,"Oakwood Exchange Hub",true)
        };
        foreach (var item in seedCopies)
            _copies[item.Item1] = new BookCopy(item.Item1, item.Item2, item.Item3, item.Item4,
                item.Item5, item.Item6, item.Item7, item.Item8, null);

        _lockers["locker-1"] = new Locker("locker-1", "Oak Street Locker", "18 Oak Street", 24, 16, "Active");
        _lockers["locker-2"] = new Locker("locker-2", "Library Locker", "Oakwood Library entrance", 30, 21, "Active");
        _lockers["locker-3"] = new Locker("locker-3", "Market Locker", "Market Hall west entrance", 18, 7, "Active");

        _reservations["reservation-1"] = new Reservation("reservation-1", "member-1", "title-1", "copy-1",
            "Ready for pickup", null, "2026-12-13T18:00:00Z");
        _reservations["reservation-2"] = new Reservation("reservation-2", "member-1", "title-2", null,
            "Active", 2, null);
        _reservations["reservation-3"] = new Reservation("reservation-3", "member-1", "title-6", null,
            "Active", 4, null);
        _reservations["reservation-4"] = new Reservation("reservation-4", "member-1", "title-7", "copy-9",
            "Completed", null, null);

        _loans["loan-1"] = new Loan("loan-1", "copy-2", "member-1", "2026-11-21", "2026-12-12", 0, "Active");
        _loans["loan-2"] = new Loan("loan-2", "copy-7", "member-1", "2026-10-30", "2026-12-09", 1, "Active");

        _issues["issue-1"] = new Issue("issue-1", "copy-8", "Damage", "In review", "High",
            "Water damage reported on the back cover.", "2026-12-09");
        _issues["issue-2"] = new Issue("issue-2", "copy-7", "Overdue", "Open", "Medium",
            "Loan is overdue and the borrower has not confirmed return.", "2026-12-10");

        _notifications["notification-1"] = new Notification("notification-1", "Book ready",
            "The Martian is ready at Oak Street Locker.", false, "/app/my-requests");
        _notifications["notification-2"] = new Notification("notification-2", "Loan due soon",
            "The Midnight Library is due December 12.", false, "/app/my-loans");

        _custodyEvents["event-1"] = new CustodyEvent("event-1", "copy-1", "Returned to hub",
            "Morgan Chen", "Oakwood Exchange Hub", "2026-12-10T09:20:00Z", "Good condition");
        _custodyEvents["event-2"] = new CustodyEvent("event-2", "copy-1", "Assigned to route",
            "Morgan Chen", "Oakwood Exchange Hub", "2026-12-10T10:05:00Z", null);
        _custodyEvents["event-3"] = new CustodyEvent("event-3", "copy-1", "Ready for pickup",
            "Morgan Chen", "Oak Street Locker", "2026-12-10T11:15:00Z", null);

        _metrics.Add(new PilotMetric("Week 1", 12, 84, 18, 94, 2m, 7m, 35));
        _metrics.Add(new PilotMetric("Week 2", 16, 96, 26, 92, 3m, 6m, 42));
        _metrics.Add(new PilotMetric("Week 3", 21, 118, 31, 91, 2.8m, 6.5m, 48));
        _metrics.Add(new PilotMetric("Week 4", 24, 132, 38, 93, 2.2m, 5.8m, 51));
    }
}
