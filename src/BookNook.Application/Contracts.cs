public sealed record SearchListingsInput(
    string? Query = null,
    string? Condition = null,
    string? Format = null,
    int? MinPriceMinor = null,
    int? MaxPriceMinor = null,
    bool? FreeShipping = null,
    string? Sort = null,
    int Limit = 20,
    int Offset = 0);

public sealed record CreateListingInput(string Isbn, string? Title, IReadOnlyList<string>? Authors,
    string? Publisher, string? Language, int? PublicationYear, string Format, string Condition,
    string Description, IReadOnlyList<string>? Defects, int PriceMinor, string Currency,
    decimal ShippingMinor, int ImageCount, IReadOnlyList<string>? ImageUrls);
public sealed record UpdateListingInput(string ListingId, string? Format, string? Condition,
    string? Description, IReadOnlyList<string>? Defects, int? PriceMinor, decimal? ShippingMinor,
    IReadOnlyList<string>? ImageUrls);
public sealed record ListingIdInput(string ListingId);
public sealed record CreateCheckoutInput(string ListingId, string ShippingAddressId,
    string ShippingOptionId, string IdempotencyKey);
public sealed record MarkOrderShippedInput(string OrderId, string Carrier, string TrackingNumber);
public sealed record OrderIdInput(string OrderId);
public sealed record RequestReturnInput(string OrderId, string Reason, string Description);
public sealed record RefundOrderInput(string OrderId, int? AmountMinor, string Reason, string IdempotencyKey);
public sealed record UpdateProfileInput(string DisplayName, string Email, string StorefrontName);
public sealed record UpdateMemberStatusInput(string MemberId, string Status);
public sealed record MembersInput(int Limit = 20, int Offset = 0);
public sealed record MemberListingsInput(string MemberId, int Limit = 12, int Offset = 0);
public sealed record AddFavoriteInput(string ListingId);
public sealed record RemoveFavoriteInput(string ListingId);
public sealed record FollowMemberInput(string MemberId);
public sealed record AddToCartInput(string ListingId);
public sealed record RemoveFromCartInput(string ListingId);
public sealed record RegisterInput(string Username, string Password, string DisplayName, string? Email = null);
public sealed record LoginInput(string Username, string Password);

public sealed record Member(string Id, string Name, string Email, string Role, string Status,
    string StorefrontName, int SalesCount, int PurchaseCount, decimal Rating, string AvatarUrl,
    string Location, string Bio)
{
    public Member() : this(string.Empty, string.Empty, string.Empty, string.Empty, string.Empty,
        string.Empty, 0, 0, 0m, string.Empty, string.Empty, string.Empty) { }
}
public sealed record BookTitle(string Id, string Isbn, string Title, IReadOnlyList<string> Authors,
    string Publisher, string Language, int PublicationYear, string CoverColor, string CoverImage,
    string Summary, int ActiveListingCount);
public sealed record Listing(string Id, string TitleId, string SellerId, string Format,
    string Condition, string Status, string Description, IReadOnlyList<string> Defects,
    int PriceMinor, string Currency, decimal ShippingMinor, int ImageCount,
    IReadOnlyList<string> ImageUrls, string CreatedAt)
{
    public Listing() : this(string.Empty, string.Empty, string.Empty, string.Empty, string.Empty,
        string.Empty, string.Empty, Array.Empty<string>(), 0, string.Empty, 0m, 0,
        Array.Empty<string>(), string.Empty) { }
}
public sealed record Order(string Id, string BuyerId, string SellerId, string ListingId,
    string ListingTitleSnapshot, int ItemSubtotalMinor, int ShippingMinor, int TotalMinor,
    string Currency, string Status, string PaymentReference, string TrackingNumber,
    string Carrier, string CreatedAt);
public sealed record Dispute(string Id, string OrderId, string ReporterId, string Category,
    string Status, string Description, string ResolutionNote, int RefundMinor, string CreatedAt);
public sealed record Notification(string Id, string Title, string Message, bool Read, string Href);
public sealed record MarketplaceMetric(string Period, int ActiveMembers, int ActiveListings,
    int CompletedSales, decimal CheckoutConversion, decimal PaymentFailurePercent,
    decimal DisputePercent);
public sealed record ListingSearchPage(IReadOnlyList<Listing> Items, int TotalCount, int Limit,
    int Offset, bool HasNextPage);
public sealed record MemberPage(IReadOnlyList<Member> Items, int TotalCount, int Limit,
    int Offset, bool HasNextPage);
public sealed record Cart(string Id, IReadOnlyList<Listing> Items, int ItemCount,
    int SubtotalMinor, string Currency);
public sealed record AuthPayload(string Token, Member Member, Library Library);
public sealed record Library(string Id, string MemberId, string Name, string Description,
    string CreatedAt, IReadOnlyList<Listing> Listings);
