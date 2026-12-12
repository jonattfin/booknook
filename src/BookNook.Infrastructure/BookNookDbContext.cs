using System.Text.Json;
using BookNook.Domain;
using Microsoft.EntityFrameworkCore;

namespace BookNook.Infrastructure;

public sealed class BookNookDbContext : DbContext
{
    public BookNookDbContext(DbContextOptions<BookNookDbContext> options) : base(options) { }

    public DbSet<MemberEntity> Members => Set<MemberEntity>();
    public DbSet<BookTitleEntity> Titles => Set<BookTitleEntity>();
    public DbSet<BookCopyEntity> Copies => Set<BookCopyEntity>();
    public DbSet<ReservationEntity> Reservations => Set<ReservationEntity>();
    public DbSet<LoanEntity> Loans => Set<LoanEntity>();
    public DbSet<LockerEntity> Lockers => Set<LockerEntity>();
    public DbSet<CustodyEventEntity> CustodyEvents => Set<CustodyEventEntity>();
    public DbSet<IssueEntity> Issues => Set<IssueEntity>();
    public DbSet<NotificationEntity> Notifications => Set<NotificationEntity>();
    public DbSet<PilotMetricEntity> Metrics => Set<PilotMetricEntity>();
    public DbSet<CityEntity> Cities => Set<CityEntity>();
    public DbSet<LibraryEntity> Libraries => Set<LibraryEntity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<MemberEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<BookTitleEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<BookTitleEntity>().HasIndex(x => x.Isbn).IsUnique();
        modelBuilder.Entity<BookCopyEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<BookCopyEntity>().HasIndex(x => x.Code).IsUnique();
        modelBuilder.Entity<ReservationEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<ReservationEntity>().HasIndex(x => new { x.MemberId, x.TitleId, x.Status });
        modelBuilder.Entity<LoanEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<LoanEntity>().HasIndex(x => new { x.BorrowerId, x.Status });
        modelBuilder.Entity<LockerEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<CustodyEventEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<CustodyEventEntity>().HasIndex(x => x.CopyId);
        modelBuilder.Entity<IssueEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<NotificationEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<PilotMetricEntity>().HasKey(x => x.Period);
        modelBuilder.Entity<CityEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<CityEntity>().HasIndex(x => new { x.Name, x.Country }).IsUnique();
        modelBuilder.Entity<LibraryEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<LibraryEntity>().HasIndex(x => x.CityId);

        base.OnModelCreating(modelBuilder);
    }

    public static BookNookDbContext CreateInMemory(string databaseName = "BookNook")
    {
        var options = new DbContextOptionsBuilder<BookNookDbContext>()
            .UseInMemoryDatabase(databaseName)
            .Options;
        var context = new BookNookDbContext(options);
        BookNookSeed.Seed(context);
        return context;
    }
}

public static class BookNookSeed
{
    public static void Seed(BookNookDbContext context)
    {
        if (context.Members.Any())
            return;

        context.Cities.AddRange(
            new CityEntity { Id = "city-1", Name = "Oakwood", Region = "California", Country = "United States" },
            new CityEntity { Id = "city-2", Name = "Riverside", Region = "California", Country = "United States" });
        context.Libraries.AddRange(
            new LibraryEntity { Id = "library-1", CityId = "city-1", Name = "Oakwood Central Library", Address = "100 Main Street", Status = "Active" },
            new LibraryEntity { Id = "library-2", CityId = "city-1", Name = "Oakwood East Hub", Address = "18 Oak Street", Status = "Active" },
            new LibraryEntity { Id = "library-3", CityId = "city-2", Name = "Riverside Community Library", Address = "25 River Road", Status = "Active" });

        context.Members.AddRange(
            new MemberEntity { Id = "member-1", DisplayName = "Jamie Rivera", Email = "jamie@example.com", Role = "member", Status = "Active", PreferredLockerId = "locker-1", CreditBalance = 3, ActiveLoanCount = 2, CopyCount = 5 },
            new MemberEntity { Id = "member-2", DisplayName = "Morgan Chen", Email = "morgan@example.com", Role = "operator", Status = "Active", PreferredLockerId = "locker-2", CreditBalance = 5, ActiveLoanCount = 1, CopyCount = 8 },
            new MemberEntity { Id = "member-3", DisplayName = "Sam Patel", Email = "sam@example.com", Role = "member", Status = "Active", PreferredLockerId = "locker-3", CreditBalance = 1, ActiveLoanCount = 3, CopyCount = 2 },
            new MemberEntity { Id = "member-4", DisplayName = "Taylor Brooks", Email = "taylor@example.com", Role = "administrator", Status = "Active", PreferredLockerId = "locker-1", CreditBalance = 4, ActiveLoanCount = 0, CopyCount = 6 },
            new MemberEntity { Id = "member-5", DisplayName = "Alex Morgan", Email = "alex@example.com", Role = "member", Status = "Pending", PreferredLockerId = "locker-2", CreditBalance = 0, ActiveLoanCount = 0, CopyCount = 0 });

        var seedTitles = new[]
        {
            ("title-1","9780307887436","The Martian","Andy Weir","Crown","English",2014,"#b95b3d",1),
            ("title-2","9780062316110","The Alchemist","Paulo Coelho","HarperOne","English",2014,"#d3a64a",0),
            ("title-3","9780593135204","The Midnight Library","Matt Haig","Viking","English",2020,"#31566f",0),
            ("title-4","9780385547345","Lessons in Chemistry","Bonnie Garmus","Doubleday","English",2022,"#648f86",1),
            ("title-5","9780735211292","Atomic Habits","James Clear","Avery","English",2018,"#f0a23a",1),
            ("title-6","9780525555377","Tomorrow, and Tomorrow, and Tomorrow","Gabrielle Zevin","Knopf","English",2022,"#7c8bb5",0),
            ("title-7","9780061120084","To Kill a Mockingbird","Harper Lee","Harper Perennial","English",2006,"#8f9d78",0),
            ("title-8","9781451673319","Fahrenheit 451","Ray Bradbury","Simon & Schuster","English",2011,"#b64a3a",0),
            ("title-9","9780143127550","The Goldfinch","Donna Tartt","Back Bay","English",2014,"#be9f3e",0),
            ("title-10","9780385490818","Handmaid's Tale","Margaret Atwood","Anchor","English",1998,"#8e3d46",0),
            ("title-11","9788420412146","Cien anos de soledad","Gabriel Garcia Marquez","Debolsillo","Spanish",2007,"#596f91",1),
            ("title-12","9782253088468","Le Petit Prince","Antoine de Saint-Exupery","Gallimard","French",1999,"#79a2b8",1)
        };
        foreach (var item in seedTitles)
        {
            var queue = item.Item1 switch { "title-2" => 3, "title-6" => 4, "title-3" or "title-8" or "title-9" => 1, _ => 0 };
            context.Titles.Add(new BookTitleEntity
            {
                Id = item.Item1,
                Isbn = item.Item2,
                Title = item.Item3,
                AuthorsJson = JsonSerializer.Serialize(new[] { item.Item4 }),
                Publisher = item.Item5,
                Language = item.Item6,
                PublicationYear = item.Item7,
                CoverColor = item.Item8,
                AvailableCopies = item.Item9,
                QueueLength = queue
            });
        }

        context.Copies.AddRange(
            NewCopy("copy-1", "BN-WOOD-0042", "title-1", "member-2", "Good", "Available", "Oak Street Locker", true, "library-2"),
            NewCopy("copy-2", "BN-WOOD-0043", "title-1", "member-1", "Good", "WithBorrower", "With Morgan Chen", true, "library-1"),
            NewCopy("copy-3", "BN-WOOD-0051", "title-2", "member-1", "Fair", "AwaitingOwnerDeposit", "Owner", true, "library-1"),
            NewCopy("copy-4", "BN-WOOD-0060", "title-3", "member-3", "Good", "AtHub", "Oakwood Exchange Hub", true, "library-1"),
            NewCopy("copy-5", "BN-WOOD-0061", "title-3", "member-2", "Good", "AssignedToRoute", "Oakwood Exchange Hub", true, "library-2"),
            NewCopy("copy-6", "BN-WOOD-0074", "title-4", "member-1", "New", "ReadyForPickup", "Library Locker", true, "library-1"),
            NewCopy("copy-7", "BN-WOOD-0088", "title-5", "member-1", "Good", "LoanOverdue", "Oakwood Exchange Hub", true, "library-1"),
            NewCopy("copy-8", "BN-WOOD-0091", "title-6", "member-1", "Damaged", "Disputed", "Oakwood Exchange Hub", false, "library-3"),
            NewCopy("copy-9", "BN-WOOD-0100", "title-7", "member-2", "Good", "ReturnedToHub", "Oakwood Exchange Hub", true, "library-3"),
            NewCopy("copy-10", "BN-WOOD-0103", "title-8", "member-3", "Good", "ReturningToOwner", "Oakwood Exchange Hub", true, "library-2"),
            NewCopy("copy-11", "BN-WOOD-0112", "title-9", "member-4", "Fair", "Unavailable", "Owner", false, "library-3"),
            NewCopy("copy-12", "BN-WOOD-0120", "title-10", "member-2", "Good", "PickupExpired", "Oakwood Exchange Hub", true, "library-1"));

        context.Lockers.AddRange(
            new LockerEntity { Id = "locker-1", Name = "Oak Street Locker", Address = "18 Oak Street", Capacity = 24, Occupancy = 16, Status = "Active" },
            new LockerEntity { Id = "locker-2", Name = "Library Locker", Address = "Oakwood Library entrance", Capacity = 30, Occupancy = 21, Status = "Active" },
            new LockerEntity { Id = "locker-3", Name = "Market Locker", Address = "Market Hall west entrance", Capacity = 18, Occupancy = 7, Status = "Active" });

        context.Reservations.AddRange(
            new ReservationEntity { Id = "reservation-1", MemberId = "member-1", TitleId = "title-1", CopyId = "copy-1", Status = "Ready for pickup", Deadline = "2026-12-13T18:00:00Z" },
            new ReservationEntity { Id = "reservation-2", MemberId = "member-1", TitleId = "title-2", CopyId = null, Status = "Active", QueuePosition = 2 },
            new ReservationEntity { Id = "reservation-3", MemberId = "member-1", TitleId = "title-6", CopyId = null, Status = "Active", QueuePosition = 4 },
            new ReservationEntity { Id = "reservation-4", MemberId = "member-1", TitleId = "title-7", CopyId = "copy-9", Status = "Completed" });

        context.Loans.AddRange(
            new LoanEntity { Id = "loan-1", CopyId = "copy-2", BorrowerId = "member-1", StartDate = "2026-11-21", DueDate = "2026-12-12", RenewalCount = 0, Status = "Active" },
            new LoanEntity { Id = "loan-2", CopyId = "copy-7", BorrowerId = "member-1", StartDate = "2026-10-30", DueDate = "2026-12-09", RenewalCount = 1, Status = "Active" });

        context.Issues.AddRange(
            new IssueEntity { Id = "issue-1", CopyId = "copy-8", Category = "Damage", Status = "In review", Severity = "High", Description = "Water damage reported on the back cover.", CreatedAt = "2026-12-09" },
            new IssueEntity { Id = "issue-2", CopyId = "copy-7", Category = "Overdue", Status = "Open", Severity = "Medium", Description = "Loan is overdue and the borrower has not confirmed return.", CreatedAt = "2026-12-10" });

        context.Notifications.AddRange(
            new NotificationEntity { Id = "notification-1", Title = "Book ready", Message = "The Martian is ready at Oak Street Locker.", Read = false, Href = "/app/my-requests" },
            new NotificationEntity { Id = "notification-2", Title = "Loan due soon", Message = "The Midnight Library is due December 12.", Read = false, Href = "/app/my-loans" });

        context.CustodyEvents.AddRange(
            new CustodyEventEntity { Id = "event-1", CopyId = "copy-1", Type = "Returned to hub", Actor = "Morgan Chen", Location = "Oakwood Exchange Hub", Timestamp = "2026-12-10T09:20:00Z", Notes = "Good condition" },
            new CustodyEventEntity { Id = "event-2", CopyId = "copy-1", Type = "Assigned to route", Actor = "Morgan Chen", Location = "Oakwood Exchange Hub", Timestamp = "2026-12-10T10:05:00Z" },
            new CustodyEventEntity { Id = "event-3", CopyId = "copy-1", Type = "Ready for pickup", Actor = "Morgan Chen", Location = "Oak Street Locker", Timestamp = "2026-12-10T11:15:00Z" });

        context.Metrics.AddRange(
            new PilotMetricEntity { Period = "Week 1", ActiveMembers = 12, CatalogedCopies = 84, SuccessfulPickups = 18, OnTimeReturns = 94, DisputedPercent = 2m, OperatorMinutes = 7m, RepeatBorrowers = 35 },
            new PilotMetricEntity { Period = "Week 2", ActiveMembers = 16, CatalogedCopies = 96, SuccessfulPickups = 26, OnTimeReturns = 92, DisputedPercent = 3m, OperatorMinutes = 6m, RepeatBorrowers = 42 },
            new PilotMetricEntity { Period = "Week 3", ActiveMembers = 21, CatalogedCopies = 118, SuccessfulPickups = 31, OnTimeReturns = 91, DisputedPercent = 2.8m, OperatorMinutes = 6.5m, RepeatBorrowers = 48 },
            new PilotMetricEntity { Period = "Week 4", ActiveMembers = 24, CatalogedCopies = 132, SuccessfulPickups = 38, OnTimeReturns = 93, DisputedPercent = 2.2m, OperatorMinutes = 5.8m, RepeatBorrowers = 51 });

        context.SaveChanges();
    }

    private static BookCopyEntity NewCopy(string id, string code, string titleId, string ownerId,
        string condition, string state, string location, bool lendingAvailable, string? libraryId = null) =>
        new()
        {
            Id = id,
            Code = code,
            TitleId = titleId,
            OwnerId = ownerId,
            Condition = condition,
            State = state,
            Location = location,
            LendingAvailable = lendingAvailable,
            LibraryId = libraryId
        };
}
