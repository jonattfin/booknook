public sealed record Member(
    string Id,
    string DisplayName,
    string Email,
    string Role,
    string Status,
    string StorefrontName,
    int SalesCount,
    int PurchaseCount,
    decimal Rating);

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
