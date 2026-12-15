using BookNook.Application;
using HotChocolate.Types;
using HotChocolate.Data;
using MediatR;
using System.Text.Json;

[ExtendObjectType(OperationTypeNames.Query)]
public sealed class MemberQueries
{
    [GraphQLName("me")]
    public Task<Member> Me(ISender sender, CancellationToken ct) =>
        sender.Send(new GetMeQuery(), ct);
    [GraphQLName("myLibrary")]
    public Task<Library> MyLibrary(ISender sender, CancellationToken ct) =>
        sender.Send(new GetMyLibraryQuery(), ct);
    [GraphQLName("memberLibrary")]
    public Task<Library> MemberLibrary(string id, ISender sender, CancellationToken ct) =>
        sender.Send(new GetMemberLibraryQuery(id), ct);
    [GraphQLName("member")]
    public Task<Member?> Member(string id, ISender sender, CancellationToken ct) =>
        sender.Send(new GetMemberQuery(id), ct);
    [GraphQLName("members")]
    [UsePaging(MaxPageSize = 100, IncludeTotalCount = true)]
    [UseProjection]
    [UseFiltering]
    [UseSorting]
    public IQueryable<Member> Members(BookNook.Infrastructure.BookNookDbContext context) =>
        context.Members
            .OrderBy(x => x.Id)
            .Select(x => new Member(x.Id, x.DisplayName, x.Email, x.Role, x.Status,
                x.StorefrontName, x.SalesCount, x.PurchaseCount, x.Rating, x.AvatarUrl,
                x.Location, x.Biography));
}

[ExtendObjectType(OperationTypeNames.Query)]
public sealed class MarketplaceQueries
{
    private static IReadOnlyList<string> DeserializeList(string json)
    {
        if (string.IsNullOrWhiteSpace(json)) return Array.Empty<string>();
        try { return JsonSerializer.Deserialize<string[]>(json) ?? Array.Empty<string>(); }
        catch (JsonException) { return Array.Empty<string>(); }
    }

    [GraphQLName("listing")]
    public Task<Listing?> Listing(string id, ISender sender, CancellationToken ct) =>
        sender.Send(new GetListingQuery(id), ct);
    [GraphQLName("title")]
    public Task<BookTitle?> Title(string id, ISender sender, CancellationToken ct) =>
        sender.Send(new GetTitleQuery(id), ct);
    [GraphQLName("searchListings")]
    [UsePaging(MaxPageSize = 100, IncludeTotalCount = true)]
    [UseProjection]
    [UseFiltering]
    [UseSorting]
    public IQueryable<Listing> SearchListings(
        SearchListingsInput? input,
        BookNook.Infrastructure.BookNookDbContext context)
    {
        var search = input ?? new SearchListingsInput();
        var query = search.Query?.Trim();
        var listings = context.Listings
            .Where(x => x.Status == "Active")
            .AsEnumerable();

        if (!string.IsNullOrWhiteSpace(query))
            listings = listings.Where(x =>
            {
                var title = context.Titles.FirstOrDefault(t => t.Id == x.TitleId);
                return title != null && (title.Title.Contains(query, StringComparison.OrdinalIgnoreCase)
                    || title.Isbn.Contains(query, StringComparison.OrdinalIgnoreCase)
                    || (JsonSerializer.Deserialize<string[]>(title.AuthorsJson)?.Any(a =>
                        a.Contains(query, StringComparison.OrdinalIgnoreCase)) ?? false));
            });
        if (!string.IsNullOrWhiteSpace(search.Condition))
            listings = listings.Where(x => x.Condition.Equals(search.Condition, StringComparison.OrdinalIgnoreCase));
        if (!string.IsNullOrWhiteSpace(search.Format))
            listings = listings.Where(x => x.Format.Equals(search.Format, StringComparison.OrdinalIgnoreCase));
        if (search.MinPriceMinor.HasValue)
            listings = listings.Where(x => x.PriceMinor >= search.MinPriceMinor.Value);
        if (search.MaxPriceMinor.HasValue)
            listings = listings.Where(x => x.PriceMinor <= search.MaxPriceMinor.Value);
        if (search.FreeShipping == true)
            listings = listings.Where(x => x.ShippingMinor == 0);

        listings = search.Sort?.ToLowerInvariant() switch
        {
            "priceasc" => listings.OrderBy(x => x.PriceMinor),
            "pricedesc" => listings.OrderByDescending(x => x.PriceMinor),
            "newest" => listings.OrderByDescending(x => x.CreatedAt),
            _ => listings.OrderByDescending(x => x.ImageCount).ThenBy(x => x.PriceMinor)
        };
        return listings
            .Select(x => new Listing(x.Id, x.TitleId, x.SellerId, x.Format, x.Condition,
                x.Status, x.Description, DeserializeList(x.DefectsJson), x.PriceMinor,
                x.Currency, x.ShippingMinor, x.ImageCount, DeserializeList(x.ImageUrlsJson),
                x.CreatedAt))
            .AsQueryable();
    }
    [GraphQLName("myListings")]
    public Task<IReadOnlyList<Listing>> MyListings(ISender sender, CancellationToken ct) =>
        sender.Send(new GetMyListingsQuery(), ct);
    [GraphQLName("memberListings")]
    [UsePaging(MaxPageSize = 100, IncludeTotalCount = true)]
    [UseProjection]
    [UseFiltering]
    [UseSorting]
    public IQueryable<Listing> MemberListings(
        string memberId,
        BookNook.Infrastructure.BookNookDbContext context)
        => context.Listings
            .Where(x => x.SellerId == memberId)
            .OrderByDescending(x => x.CreatedAt)
            .Select(x => new Listing(x.Id, x.TitleId, x.SellerId, x.Format, x.Condition,
                x.Status, x.Description, DeserializeList(x.DefectsJson), x.PriceMinor,
                x.Currency, x.ShippingMinor, x.ImageCount, DeserializeList(x.ImageUrlsJson),
                x.CreatedAt));
    [GraphQLName("myFavorites")]
    public Task<IReadOnlyList<Listing>> MyFavorites(ISender sender, CancellationToken ct) =>
        sender.Send(new GetMyFavoritesQuery(), ct);
    [GraphQLName("cart")]
    public Task<Cart> Cart(ISender sender, CancellationToken ct) =>
        sender.Send(new GetCartQuery(), ct);
    [GraphQLName("myOrders")]
    public Task<IReadOnlyList<Order>> MyOrders(ISender sender, CancellationToken ct) =>
        sender.Send(new GetMyOrdersQuery(), ct);
    [GraphQLName("sellerOrders")]
    public Task<IReadOnlyList<Order>> SellerOrders(ISender sender, CancellationToken ct) =>
        sender.Send(new GetSellerOrdersQuery(), ct);
    [GraphQLName("dispute")]
    public Task<Dispute?> Dispute(string id, ISender sender, CancellationToken ct) =>
        sender.Send(new GetDisputeQuery(id), ct);
    [GraphQLName("adminMetrics")]
    public Task<IReadOnlyList<MarketplaceMetric>> AdminMetrics(ISender sender, CancellationToken ct) =>
        sender.Send(new GetAdminMetricsQuery(), ct);
    [GraphQLName("notifications")]
    public Task<IReadOnlyList<Notification>> Notifications(ISender sender, CancellationToken ct) =>
        sender.Send(new GetNotificationsQuery(), ct);
}

public sealed class Mutation
{
    [GraphQLName("register")]
    public Task<AuthPayload> Register(RegisterInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new RegisterCommand(input), ct);
    [GraphQLName("login")]
    public Task<AuthPayload> Login(LoginInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new LoginCommand(input), ct);
    [GraphQLName("logout")]
    public Task<bool> Logout(ISender sender, CancellationToken ct) =>
        sender.Send(new LogoutCommand(), ct);
    [GraphQLName("followMember")]
    public Task<Member> FollowMember(FollowMemberInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new FollowMemberCommand(input), ct);
    [GraphQLName("unfollowMember")]
    public Task<Member> UnfollowMember(FollowMemberInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new UnfollowMemberCommand(input), ct);
    [GraphQLName("addFavorite")]
    public Task<Listing> AddFavorite(AddFavoriteInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new AddFavoriteCommand(input), ct);
    [GraphQLName("removeFavorite")]
    public Task<Listing> RemoveFavorite(RemoveFavoriteInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new RemoveFavoriteCommand(input), ct);
    [GraphQLName("addToCart")]
    public Task<Cart> AddToCart(AddToCartInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new AddToCartCommand(input), ct);
    [GraphQLName("removeFromCart")]
    public Task<Cart> RemoveFromCart(RemoveFromCartInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new RemoveFromCartCommand(input), ct);
    [GraphQLName("clearCart")]
    public Task<Cart> ClearCart(ISender sender, CancellationToken ct) =>
        sender.Send(new ClearCartCommand(), ct);
    [GraphQLName("createListing")]
    public Task<Listing> CreateListing(CreateListingInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new CreateListingCommand(input), ct);
    [GraphQLName("updateListing")]
    public Task<Listing> UpdateListing(UpdateListingInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new UpdateListingCommand(input), ct);
    [GraphQLName("publishListing")]
    public Task<Listing> PublishListing(ListingIdInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new PublishListingCommand(input), ct);
    [GraphQLName("removeListing")]
    public Task<Listing> RemoveListing(ListingIdInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new RemoveListingCommand(input), ct);
    [GraphQLName("createCheckout")]
    public Task<Order> CreateCheckout(CreateCheckoutInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new CreateCheckoutCommand(input), ct);
    [GraphQLName("markOrderShipped")]
    public Task<Order> MarkOrderShipped(MarkOrderShippedInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new MarkOrderShippedCommand(input), ct);
    [GraphQLName("confirmDelivery")]
    public Task<Order> ConfirmDelivery(OrderIdInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new ConfirmDeliveryCommand(input), ct);
    [GraphQLName("requestReturn")]
    public Task<Dispute> RequestReturn(RequestReturnInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new RequestReturnCommand(input), ct);
    [GraphQLName("refundOrder")]
    public Task<Order> RefundOrder(RefundOrderInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new RefundOrderCommand(input), ct);
    [GraphQLName("updateProfile")]
    public Task<Member> UpdateProfile(UpdateProfileInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new UpdateProfileCommand(input), ct);
    [GraphQLName("updateMemberStatus")]
    public Task<Member> UpdateMemberStatus(UpdateMemberStatusInput input, ISender sender, CancellationToken ct) =>
        sender.Send(new UpdateMemberStatusCommand(input), ct);
}
