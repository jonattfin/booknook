public sealed record Member(
    string Id,
    string Name,
    string Email,
    string Role,
    string Status,
    string StorefrontName,
    int SalesCount,
    int PurchaseCount,
    decimal Rating,
    string AvatarUrl,
    string Location,
    string Bio);

public sealed record BookTitle(
    string Id,
    string Isbn,
    string Title,
    IReadOnlyList<string> Authors,
    string Publisher,
    string Language,
    int PublicationYear,
    string CoverColor,
    string CoverImage,
    string Summary,
    int ActiveListingCount);

public sealed record Listing(
    string Id,
    string TitleId,
    string SellerId,
    string Format,
    string Condition,
    string Status,
    string Description,
    IReadOnlyList<string> Defects,
    int PriceMinor,
    string Currency,
    decimal ShippingMinor,
    int ImageCount,
    IReadOnlyList<string> ImageUrls,
    string CreatedAt);

public sealed record Order(
    string Id,
    string BuyerId,
    string SellerId,
    string ListingId,
    string ListingTitleSnapshot,
    int ItemSubtotalMinor,
    int ShippingMinor,
    int TotalMinor,
    string Currency,
    string Status,
    string PaymentReference,
    string TrackingNumber,
    string Carrier,
    string CreatedAt);

public sealed record Dispute(
    string Id,
    string OrderId,
    string ReporterId,
    string Category,
    string Status,
    string Description,
    string ResolutionNote,
    int RefundMinor,
    string CreatedAt);

public sealed record Notification(
    string Id,
    string Title,
    string Message,
    bool Read,
    string Href);

public sealed record MarketplaceMetric(
    string Period,
    int ActiveMembers,
    int ActiveListings,
    int CompletedSales,
    decimal CheckoutConversion,
    decimal PaymentFailurePercent,
    decimal DisputePercent);

public sealed record ListingSearchPage(
    IReadOnlyList<Listing> Items,
    int TotalCount,
    int Limit,
    int Offset,
    bool HasNextPage);

public sealed record MemberPage(
    IReadOnlyList<Member> Items,
    int TotalCount,
    int Limit,
    int Offset,
    bool HasNextPage);

public sealed record Cart(
    string Id,
    IReadOnlyList<Listing> Items,
    int ItemCount,
    int SubtotalMinor,
    string Currency);

public sealed record Address(
    string Id,
    string Label,
    string RecipientName,
    string Line1,
    string Line2,
    string City,
    string County,
    string PostalCode,
    string Country,
    bool IsDefault);

public sealed record AuthPayload(
    string Token,
    Member Member,
    Library Library);

public sealed record Library(
    string Id,
    string MemberId,
    string Name,
    string Description,
    string CreatedAt,
    IReadOnlyList<Listing> Listings);
