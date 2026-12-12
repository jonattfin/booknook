namespace BookNook.Domain;

public sealed class MemberEntity
{
    public string Id { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string PasswordSalt { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = "buyer";
    public string Status { get; set; } = "Active";
    public string StorefrontName { get; set; } = string.Empty;
    public int SalesCount { get; set; }
    public int PurchaseCount { get; set; }
    public decimal Rating { get; set; }
    public string AvatarUrl { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string Biography { get; set; } = string.Empty;
}

public sealed class BookTitleEntity
{
    public string Id { get; set; } = string.Empty;
    public string Isbn { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string AuthorsJson { get; set; } = "[]";
    public string Publisher { get; set; } = string.Empty;
    public string Language { get; set; } = "English";
    public int PublicationYear { get; set; }
    public string CoverColor { get; set; } = "#31566f";
    public string CoverImage { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
    public int ActiveListingCount { get; set; }
}

public sealed class ListingEntity
{
    public string Id { get; set; } = string.Empty;
    public string TitleId { get; set; } = string.Empty;
    public string SellerId { get; set; } = string.Empty;
    public string Format { get; set; } = "Paperback";
    public string Condition { get; set; } = "Good";
    public string Status { get; set; } = "Draft";
    public string Description { get; set; } = string.Empty;
    public string DefectsJson { get; set; } = "[]";
    public int PriceMinor { get; set; }
    public string Currency { get; set; } = "RON";
    public decimal ShippingMinor { get; set; }
    public int ImageCount { get; set; }
    public string ImageUrlsJson { get; set; } = "[]";
    public string CreatedAt { get; set; } = string.Empty;
}

public sealed class OrderEntity
{
    public string Id { get; set; } = string.Empty;
    public string BuyerId { get; set; } = string.Empty;
    public string SellerId { get; set; } = string.Empty;
    public string ListingId { get; set; } = string.Empty;
    public string ListingTitleSnapshot { get; set; } = string.Empty;
    public int ItemSubtotalMinor { get; set; }
    public int ShippingMinor { get; set; }
    public int TotalMinor { get; set; }
    public string Currency { get; set; } = "RON";
    public string Status { get; set; } = "Paid";
    public string PaymentReference { get; set; } = string.Empty;
    public string TrackingNumber { get; set; } = string.Empty;
    public string Carrier { get; set; } = string.Empty;
    public string CreatedAt { get; set; } = string.Empty;
}

public sealed class DisputeEntity
{
    public string Id { get; set; } = string.Empty;
    public string OrderId { get; set; } = string.Empty;
    public string ReporterId { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string Status { get; set; } = "Open";
    public string Description { get; set; } = string.Empty;
    public string ResolutionNote { get; set; } = string.Empty;
    public int RefundMinor { get; set; }
    public string CreatedAt { get; set; } = string.Empty;
}

public sealed class NotificationEntity
{
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public bool Read { get; set; }
    public string Href { get; set; } = string.Empty;
}

public sealed class MarketplaceMetricEntity
{
    public string Period { get; set; } = string.Empty;
    public int ActiveMembers { get; set; }
    public int ActiveListings { get; set; }
    public int CompletedSales { get; set; }
    public decimal CheckoutConversion { get; set; }
    public decimal PaymentFailurePercent { get; set; }
    public decimal DisputePercent { get; set; }
}

public sealed class CartEntity
{
    public string Id { get; set; } = string.Empty;
    public string MemberId { get; set; } = string.Empty;
}

public sealed class CartItemEntity
{
    public string Id { get; set; } = string.Empty;
    public string CartId { get; set; } = string.Empty;
    public string ListingId { get; set; } = string.Empty;
    public string AddedAt { get; set; } = string.Empty;
}

public sealed class FavoriteEntity
{
    public string Id { get; set; } = string.Empty;
    public string MemberId { get; set; } = string.Empty;
    public string ListingId { get; set; } = string.Empty;
    public string CreatedAt { get; set; } = string.Empty;
}

public sealed class FollowEntity
{
    public string Id { get; set; } = string.Empty;
    public string FollowerId { get; set; } = string.Empty;
    public string FollowedId { get; set; } = string.Empty;
    public string CreatedAt { get; set; } = string.Empty;
}

public sealed class AddressEntity
{
    public string Id { get; set; } = string.Empty;
    public string MemberId { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public string RecipientName { get; set; } = string.Empty;
    public string Line1 { get; set; } = string.Empty;
    public string Line2 { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string County { get; set; } = string.Empty;
    public string PostalCode { get; set; } = string.Empty;
    public string Country { get; set; } = "Romania";
    public bool IsDefault { get; set; }
}

public sealed class LibraryEntity
{
    public string Id { get; set; } = string.Empty;
    public string MemberId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string CreatedAt { get; set; } = string.Empty;
}

