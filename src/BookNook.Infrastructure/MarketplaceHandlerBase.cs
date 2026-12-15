using System.Text.Json;
using BookNook.Domain;

namespace BookNook.Infrastructure;

public abstract class MarketplaceHandlerBase
{
    protected readonly BookNookDbContext Context;

    protected MarketplaceHandlerBase(BookNookDbContext context)
    {
        Context = context;
        if (!Context.Members.Any()) BookNookSeed.Seed(Context);
    }

    protected static Member MapMember(MemberEntity x) =>
        new(x.Id, x.DisplayName, x.Email, x.Role, x.Status, x.StorefrontName, x.SalesCount,
            x.PurchaseCount, x.Rating, x.AvatarUrl, x.Location, x.Biography);

    protected static BookTitle MapTitle(BookTitleEntity x) =>
        new(x.Id, x.Isbn, x.Title, DeserializeList(x.AuthorsJson), x.Publisher, x.Language,
            x.PublicationYear, x.CoverColor, x.CoverImage, x.Summary, x.ActiveListingCount);

    protected Listing MapListing(ListingEntity x) =>
        new(x.Id, x.TitleId, x.SellerId, x.Format, x.Condition, x.Status, x.Description,
            DeserializeList(x.DefectsJson), x.PriceMinor, x.Currency, x.ShippingMinor,
            x.ImageCount, DeserializeList(x.ImageUrlsJson), x.CreatedAt);

    protected static Order MapOrder(OrderEntity x) =>
        new(x.Id, x.BuyerId, x.SellerId, x.ListingId, x.ListingTitleSnapshot,
            x.ItemSubtotalMinor, x.ShippingMinor, x.TotalMinor, x.Currency, x.Status,
            x.PaymentReference, x.TrackingNumber, x.Carrier, x.CreatedAt);

    protected static Dispute MapDispute(DisputeEntity x) =>
        new(x.Id, x.OrderId, x.ReporterId, x.Category, x.Status, x.Description,
            x.ResolutionNote, x.RefundMinor, x.CreatedAt);

    protected static Notification MapNotification(NotificationEntity x) =>
        new(x.Id, x.Title, x.Message, x.Read, x.Href);

    protected static MarketplaceMetric MapMetric(MarketplaceMetricEntity x) =>
        new(x.Period, x.ActiveMembers, x.ActiveListings, x.CompletedSales,
            x.CheckoutConversion, x.PaymentFailurePercent, x.DisputePercent);

    protected Library MapLibrary(LibraryEntity x)
    {
        var listings = Context.Listings
            .Where(listing => listing.SellerId == x.MemberId)
            .OrderByDescending(listing => listing.CreatedAt)
            .Select(MapListing)
            .ToList();
        return new Library(x.Id, x.MemberId, x.Name, x.Description, x.CreatedAt, listings);
    }

    protected static IReadOnlyList<string> DeserializeList(string json)
    {
        if (string.IsNullOrWhiteSpace(json)) return Array.Empty<string>();
        try { return JsonSerializer.Deserialize<string[]>(json) ?? Array.Empty<string>(); }
        catch (JsonException) { return Array.Empty<string>(); }
    }

    protected static string NextId(IEnumerable<string> ids)
    {
        var numbers = ids.Select(id => id.Split('-').Last())
            .Select(id => int.TryParse(id, out var value) ? value : 0);
        return (numbers.DefaultIfEmpty(0).Max() + 1).ToString();
    }
}
