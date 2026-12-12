using System.Text.Json;
using BookNook.Domain;
using Microsoft.EntityFrameworkCore;

namespace BookNook.Infrastructure;

public sealed class BookNookDbContext : DbContext
{
    public BookNookDbContext(DbContextOptions<BookNookDbContext> options) : base(options) { }

    public DbSet<MemberEntity> Members => Set<MemberEntity>();
    public DbSet<BookTitleEntity> Titles => Set<BookTitleEntity>();
    public DbSet<ListingEntity> Listings => Set<ListingEntity>();
    public DbSet<OrderEntity> Orders => Set<OrderEntity>();
    public DbSet<DisputeEntity> Disputes => Set<DisputeEntity>();
    public DbSet<NotificationEntity> Notifications => Set<NotificationEntity>();
    public DbSet<MarketplaceMetricEntity> Metrics => Set<MarketplaceMetricEntity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<MemberEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<BookTitleEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<BookTitleEntity>().HasIndex(x => x.Isbn).IsUnique();
        modelBuilder.Entity<ListingEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<ListingEntity>().HasIndex(x => new { x.SellerId, x.Status });
        modelBuilder.Entity<OrderEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<OrderEntity>().HasIndex(x => new { x.BuyerId, x.Status });
        modelBuilder.Entity<OrderEntity>().HasIndex(x => new { x.SellerId, x.Status });
        modelBuilder.Entity<DisputeEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<NotificationEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<MarketplaceMetricEntity>().HasKey(x => x.Period);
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
        if (context.Members.Any()) return;

        context.Members.AddRange(
            new MemberEntity { Id = "member-1", DisplayName = "Jamie Rivera", Email = "jamie@example.com", Role = "buyerSeller", Status = "Active", StorefrontName = "Jamie's Book Shelf", SalesCount = 12, PurchaseCount = 8, Rating = 4.9m },
            new MemberEntity { Id = "member-2", DisplayName = "Morgan Chen", Email = "morgan@example.com", Role = "seller", Status = "Active", StorefrontName = "Second Chapter", SalesCount = 31, PurchaseCount = 4, Rating = 4.8m },
            new MemberEntity { Id = "member-3", DisplayName = "Sam Patel", Email = "sam@example.com", Role = "buyer", Status = "Active", StorefrontName = "", SalesCount = 0, PurchaseCount = 5, Rating = 5m },
            new MemberEntity { Id = "member-4", DisplayName = "Taylor Brooks", Email = "taylor@example.com", Role = "administrator", Status = "Active", StorefrontName = "BookNook Admin", SalesCount = 0, PurchaseCount = 0, Rating = 5m });

        var seedTitles = new[]
        {
            ("title-1","9780307887436","The Martian","Andy Weir","Crown","English",2014,"#b95b3d"),
            ("title-2","9780062316110","The Alchemist","Paulo Coelho","HarperOne","English",2014,"#d3a64a"),
            ("title-3","9780593135204","The Midnight Library","Matt Haig","Viking","English",2020,"#31566f"),
            ("title-4","9780385547345","Lessons in Chemistry","Bonnie Garmus","Doubleday","English",2022,"#648f86"),
            ("title-5","9780735211292","Atomic Habits","James Clear","Avery","English",2018,"#f0a23a"),
            ("title-6","9780525555377","Tomorrow, and Tomorrow, and Tomorrow","Gabrielle Zevin","Knopf","English",2022,"#7c8bb5"),
        };
        foreach (var item in seedTitles)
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
                ActiveListingCount = item.Item1 == "title-1" ? 2 : 1
            });

        context.Listings.AddRange(
            new ListingEntity { Id = "listing-1", TitleId = "title-1", SellerId = "member-2", Format = "Paperback", Condition = "VeryGood", Status = "Active", Description = "Clean copy with a tight spine.", DefectsJson = "[\"Minor cover wear\"]", PriceMinor = 1299, ShippingMinor = 499, ImageCount = 3, CreatedAt = "2026-12-10T10:00:00Z" },
            new ListingEntity { Id = "listing-2", TitleId = "title-1", SellerId = "member-1", Format = "Hardcover", Condition = "Good", Status = "Active", Description = "Lightly read, no writing inside.", DefectsJson = "[\"Softened corners\"]", PriceMinor = 1599, ShippingMinor = 399, ImageCount = 2, CreatedAt = "2026-12-09T10:00:00Z" },
            new ListingEntity { Id = "listing-3", TitleId = "title-2", SellerId = "member-2", Format = "Paperback", Condition = "LikeNew", Status = "Active", Description = "Unread copy in excellent condition.", DefectsJson = "[]", PriceMinor = 1199, ShippingMinor = 399, ImageCount = 4, CreatedAt = "2026-12-08T10:00:00Z" },
            new ListingEntity { Id = "listing-4", TitleId = "title-3", SellerId = "member-1", Format = "Hardcover", Condition = "Acceptable", Status = "Sold", Description = "Library copy with stamps.", DefectsJson = "[\"Library stamps\",\"Creased dust jacket\"]", PriceMinor = 999, ShippingMinor = 499, ImageCount = 2, CreatedAt = "2026-12-07T10:00:00Z" },
            new ListingEntity { Id = "listing-5", TitleId = "title-4", SellerId = "member-2", Format = "Paperback", Condition = "Good", Status = "Active", Description = "One highlighted passage.", DefectsJson = "[\"One highlighted passage\"]", PriceMinor = 1099, ShippingMinor = 299, ImageCount = 3, CreatedAt = "2026-12-06T10:00:00Z" });

        context.Orders.AddRange(
            new OrderEntity { Id = "order-1", BuyerId = "member-3", SellerId = "member-1", ListingId = "listing-4", ListingTitleSnapshot = "The Midnight Library", ItemSubtotalMinor = 999, ShippingMinor = 499, TotalMinor = 1498, Status = "Shipped", PaymentReference = "pi_demo_1", TrackingNumber = "940011820", Carrier = "USPS", CreatedAt = "2026-12-08T12:00:00Z" },
            new OrderEntity { Id = "order-2", BuyerId = "member-1", SellerId = "member-2", ListingId = "listing-3", ListingTitleSnapshot = "The Alchemist", ItemSubtotalMinor = 1199, ShippingMinor = 399, TotalMinor = 1598, Status = "Delivered", PaymentReference = "pi_demo_2", TrackingNumber = "783002112", Carrier = "UPS", CreatedAt = "2026-12-05T12:00:00Z" });

        context.Disputes.Add(
            new DisputeEntity { Id = "dispute-1", OrderId = "order-1", ReporterId = "member-3", Category = "NotAsDescribed", Status = "Open", Description = "The listing said Good but the received copy has a torn spine.", CreatedAt = "2026-12-11T12:00:00Z" });

        context.Notifications.AddRange(
            new NotificationEntity { Id = "notification-1", Title = "Order shipped", Message = "USPS tracking is available for your Midnight Library order.", Read = false, Href = "/app/orders/order-1" },
            new NotificationEntity { Id = "notification-2", Title = "Listing sold", Message = "Your copy of The Midnight Library has sold.", Read = false, Href = "/app/seller/orders" });

        context.Metrics.AddRange(
            new MarketplaceMetricEntity { Period = "Week 1", ActiveMembers = 42, ActiveListings = 120, CompletedSales = 18, CheckoutConversion = 62m, PaymentFailurePercent = 1.2m, DisputePercent = 2.1m },
            new MarketplaceMetricEntity { Period = "Week 2", ActiveMembers = 58, ActiveListings = 176, CompletedSales = 31, CheckoutConversion = 68m, PaymentFailurePercent = 0.8m, DisputePercent = 1.7m });
        context.SaveChanges();
    }
}
