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

public sealed record CreateListingInput(
    string Isbn,
    string? Title,
    IReadOnlyList<string>? Authors,
    string? Publisher,
    string? Language,
    int? PublicationYear,
    string Format,
    string Condition,
    string Description,
    IReadOnlyList<string>? Defects,
    int PriceMinor,
    string Currency,
    decimal ShippingMinor,
    int ImageCount,
    IReadOnlyList<string>? ImageUrls);

public sealed record UpdateListingInput(
    string ListingId,
    string? Format,
    string? Condition,
    string? Description,
    IReadOnlyList<string>? Defects,
    int? PriceMinor,
    decimal? ShippingMinor,
    IReadOnlyList<string>? ImageUrls);

public sealed record ListingStatusInput(string ListingId, string Status);
public sealed record ListingIdInput(string ListingId);
public sealed record CreateCheckoutInput(string ListingId, string ShippingAddressId, string ShippingOptionId, string IdempotencyKey);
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
