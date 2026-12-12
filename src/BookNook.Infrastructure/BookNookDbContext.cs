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
    public DbSet<CartEntity> Carts => Set<CartEntity>();
    public DbSet<CartItemEntity> CartItems => Set<CartItemEntity>();
    public DbSet<FavoriteEntity> Favorites => Set<FavoriteEntity>();
    public DbSet<FollowEntity> Follows => Set<FollowEntity>();
    public DbSet<AddressEntity> Addresses => Set<AddressEntity>();
    public DbSet<LibraryEntity> Libraries => Set<LibraryEntity>();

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
        modelBuilder.Entity<CartEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<CartEntity>().HasIndex(x => x.MemberId).IsUnique();
        modelBuilder.Entity<CartItemEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<CartItemEntity>().HasIndex(x => new { x.CartId, x.ListingId }).IsUnique();
        modelBuilder.Entity<FavoriteEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<FavoriteEntity>().HasIndex(x => new { x.MemberId, x.ListingId }).IsUnique();
        modelBuilder.Entity<FollowEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<FollowEntity>().HasIndex(x => new { x.FollowerId, x.FollowedId }).IsUnique();
        modelBuilder.Entity<AddressEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<AddressEntity>().HasIndex(x => x.MemberId);
        modelBuilder.Entity<MemberEntity>().HasIndex(x => x.Username).IsUnique();
        modelBuilder.Entity<LibraryEntity>().HasKey(x => x.Id);
        modelBuilder.Entity<LibraryEntity>().HasIndex(x => x.MemberId).IsUnique();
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

        var memberNames = new[]
        {
            ("Ana Popescu","Raftul Anei","buyerSeller"), ("Andrei Ionescu","Raftul lui Andrei","seller"),
            ("Mara Dumitrescu","Raftul Marei","buyer"), ("Matei Stan","Raftul lui Matei","buyerSeller"),
            ("Elena Radu","Raftul Elenei","seller"), ("Ioana Marinescu","Raftul Ioanei","buyerSeller"),
            ("Alexandru Dobre","Raftul lui Alexandru","seller"), ("Mihai Enache","Raftul lui Mihai","buyerSeller"),
            ("Ruxandra Petre","Raftul Ruxandrei","seller"), ("Stefan Vlad","Raftul lui Stefan","buyerSeller"),
            ("Irina Neagu","Raftul Irinei","buyerSeller"), ("Cezar Barbu","Raftul lui Cezar","seller"),
            ("Larisa Pavel","Raftul Larisei","buyerSeller"), ("Victor Tudor","Raftul lui Victor","seller"),
            ("Cristina Ilie","Raftul Cristinei","buyerSeller"), ("Bogdan Stoica","Raftul lui Bogdan","seller"),
            ("Diana Popa","Raftul Dianei","buyerSeller"), ("Florin Matei","Raftul lui Florin","seller"),
            ("Teodora Nistor","Raftul Teodorei","buyerSeller"), ("Cosmin Radulescu","Raftul lui Cosmin","seller")
        };
        for (var i = 0; i < memberNames.Length; i++)
        {
            var username = memberNames[i].Item1.ToLowerInvariant().Replace(' ', '.');
            var locations = new[] { "Bucuresti","Cluj-Napoca","Timisoara","Brasov","Iasi","Sibiu","Constanta","Oradea","Craiova","Bucuresti","Arad","Galati","Suceava","Ploiesti","Pitesti","Targu Mures","Brasov","Cluj-Napoca","Iasi","Timisoara" };
            var bios = new[] { "Fictiune literara, stiinta si carti de buzunar.","Fictiune SF si literatura universala.","Roman grafice, memorii si cluburi de lectura.","Istorie, carti vechi si colectii de familie.","Poezie, eseuri si nonfictiune.","Literatura de mistere si povestiri de calatorie.","Biografii, muzica si fictiune din sud.","Fantastica si recomandari de comunitate.","Tehnologie, design si viitor.","Carte de arta si povestiri scurte.","Poezie contemporana si literatura africana.","Fictiune latino-americana si aventuri maritime.","Literatura tradusa si arte vizuale.","Stiinta, biografii si istorie.","Mistere de familie si fictiune nordica.","Carti sportive si istorie romana.","Manga, eseuri si literatura japoneza.","Politica, memorii si stiinte sociale.","Roman grafice si clasici francezi.","Gastronomie, calatorii si literatura contemporana." };
            context.Members.Add(new MemberEntity
            {
                Id = $"member-{i + 1}", Username = username, PasswordSalt = username,
                PasswordHash = Convert.ToHexString(System.Security.Cryptography.SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(username + "password"))),
                DisplayName = memberNames[i].Item1, Email = $"{username}@example.com",
                Role = memberNames[i].Item3, Status = "Active", StorefrontName = memberNames[i].Item2,
                SalesCount = 8 + ((i * 7) % 28), PurchaseCount = 4 + ((i * 5) % 19), Rating = 4.6m + (i % 4) * 0.1m,
                AvatarUrl = $"https://i.pravatar.cc/160?img={i + 12}",
                Location = locations[i],
                Biography = bios[i]
            });
            context.Libraries.Add(new LibraryEntity
            {
                Id = $"library-{i + 1}",
                MemberId = $"member-{i + 1}",
                Name = $"{memberNames[i].Item1}'s library",
                Description = "My personal book collection",
                CreatedAt = "2026-12-12T21:59:10Z"
            });
        }

        var seedTitles = new[]
        {
            ("The Martian","Andy Weir","A stranded astronaut uses ingenuity to survive alone on Mars."),
            ("The Alchemist","Paulo Coelho","A shepherd follows a recurring dream toward a life-changing journey."),
            ("The Midnight Library","Matt Haig","A library offers glimpses into the lives that might have been."),
            ("Lessons in Chemistry","Bonnie Garmus","A determined chemist becomes an unlikely television cooking star."),
            ("Atomic Habits","James Clear","A practical guide to building good habits and removing bad ones."),
            ("Tomorrow, and Tomorrow, and Tomorrow","Gabrielle Zevin","Two friends build a creative partnership through the world of games."),
            ("Project Hail Mary","Andy Weir","A lone astronaut awakens to an impossible interstellar mission."),
            ("Circe","Madeline Miller","An exiled goddess discovers her power, voice, and place in the world."),
            ("The Housemaid","Freida McFadden","A polished home hides a dangerous secret."),
            ("Dune","Frank Herbert","An heir is swept into a struggle for a desert planet."),
            ("Pachinko","Min Jin Lee","Four generations of a Korean family pursue belonging."),
            ("Kindred","Octavia E. Butler","A modern woman is pulled into antebellum Maryland."),
            ("The Silent Patient","Alex Michaelides","A therapist pursues the reason an artist stopped speaking."),
            ("Remarkably Bright Creatures","Shelby Van Pelt","A widow and an observant octopus form an unlikely friendship."),
            ("The Name of the Rose","Umberto Eco","A medieval monastery becomes the scene of a labyrinthine mystery.")
        };
        var palette = new[] { "#b95b3d","#d3a64a","#31566f","#648f86","#f0a23a","#7c8bb5","#9b4d4d","#4f7a67","#9b5f78","#6b6fa3" };
        for (var i = 0; i < 1000; i++)
        {
            var seed = seedTitles[i % seedTitles.Length];
            var edition = i / seedTitles.Length + 1;
            context.Titles.Add(new BookTitleEntity
            {
                Id = $"title-{i + 1}", Isbn = $"978{1000000000 + i:D10}",
                Title = edition == 1 ? seed.Item1 : $"{seed.Item1}: Edition {edition}",
                AuthorsJson = JsonSerializer.Serialize(new[] { seed.Item2 }),
                Publisher = new[] { "Crown","HarperOne","Viking","Doubleday","Avery" }[i % 5],
                Language = "English", PublicationYear = 2014 + (i % 12), CoverColor = palette[i % palette.Length],
                CoverImage = $"https://picsum.photos/seed/booknook-{i + 1}/600/900", Summary = seed.Item3, ActiveListingCount = 1
            });
        }

        var conditions = new[] { "LikeNew","VeryGood","Good","Acceptable","Poor" };
        var formats = new[] { "Paperback","Hardcover","Other" };
        for (var i = 0; i < 1000; i++)
        {
            var condition = conditions[(i * 3) % conditions.Length];
            context.Listings.Add(new ListingEntity
            {
                Id = $"listing-{i + 1}", TitleId = $"title-{i + 1}", SellerId = $"member-{(i % 20) + 1}",
                Format = formats[i % formats.Length], Condition = condition,
                Status = i % 11 == 0 ? "Sold" : i % 7 == 0 ? "Reserved" : "Active",
                Description = "A clearly described copy from a passionate BookNook reader.",
                DefectsJson = JsonSerializer.Serialize(condition == "LikeNew" ? Array.Empty<string>() : condition == "Acceptable" ? new[] { "Shelf wear", "Previous owner's name" } : new[] { "Minor cover wear" }),
                PriceMinor = 899 + ((i * 137) % 2400), Currency = "RON", ShippingMinor = i % 4 == 0 ? 0 : 299 + (i % 3) * 100,
                ImageCount = 1 + (i % 4),
                ImageUrlsJson = JsonSerializer.Serialize(Enumerable.Range(1, 1 + (i % 4))
                    .Select(imageNumber => $"https://picsum.photos/seed/booknook-{i + 1}-{imageNumber}/900/1200")
                    .ToArray()),
                CreatedAt = new DateTime(2026, 12, 12 - (i % 12), 10, 0, 0, DateTimeKind.Utc).ToString("O")
            });
        }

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
