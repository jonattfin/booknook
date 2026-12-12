using HotChocolate.Types;

[ExtendObjectType(OperationTypeNames.Query)]
public sealed class MemberQueries
{
    [GraphQLName("me")]
    public Member Me(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetMe(cancellationToken);

    [GraphQLName("myLibrary")]
    public Library MyLibrary(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetMyLibrary(cancellationToken);

    [GraphQLName("memberLibrary")]
    public Library MemberLibrary(string id, BookNookStore store, CancellationToken cancellationToken) =>
        store.GetMemberLibrary(id, cancellationToken);

    [GraphQLName("member")]
    public Member? Member(string id, BookNookStore store, CancellationToken cancellationToken) =>
        store.GetMember(id, cancellationToken);

    [GraphQLName("members")]
    public MemberPage Members(MembersInput? input, BookNookStore store, CancellationToken cancellationToken) =>
        store.GetMembers(input, cancellationToken);
}

[ExtendObjectType(OperationTypeNames.Query)]
public sealed class MarketplaceQueries
{
    [GraphQLName("listing")]
    public Listing? Listing(string id, BookNookStore store, CancellationToken cancellationToken) =>
        store.GetListing(id, cancellationToken);

    [GraphQLName("title")]
    public BookTitle? Title(string id, BookNookStore store, CancellationToken cancellationToken) =>
        store.GetTitle(id, cancellationToken);

    [GraphQLName("searchListings")]
    public ListingSearchPage SearchListings(SearchListingsInput? input, BookNookStore store, CancellationToken cancellationToken) =>
        store.SearchListings(input, cancellationToken);

    [GraphQLName("myListings")]
    public IReadOnlyList<Listing> MyListings(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetMyListings(cancellationToken);

    [GraphQLName("memberListings")]
    public ListingSearchPage MemberListings(MemberListingsInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.GetMemberListings(input, cancellationToken);

    [GraphQLName("myFavorites")]
    public IReadOnlyList<Listing> MyFavorites(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetMyFavorites(cancellationToken);

    [GraphQLName("cart")]
    public Cart Cart(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetCart(cancellationToken);

    [GraphQLName("myOrders")]
    public IReadOnlyList<Order> MyOrders(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetMyOrders(cancellationToken);

    [GraphQLName("sellerOrders")]
    public IReadOnlyList<Order> SellerOrders(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetSellerOrders(cancellationToken);

    [GraphQLName("dispute")]
    public Dispute? Dispute(string id, BookNookStore store, CancellationToken cancellationToken) =>
        store.GetDispute(id, cancellationToken);

    [GraphQLName("adminMetrics")]
    public IReadOnlyList<MarketplaceMetric> AdminMetrics(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetAdminMetrics(cancellationToken);

    [GraphQLName("notifications")]
    public IReadOnlyList<Notification> Notifications(BookNookStore store, CancellationToken cancellationToken) =>
        store.GetNotifications(cancellationToken);
}

public sealed class Mutation
{
    [GraphQLName("register")]
    public AuthPayload Register(RegisterInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.Register(input, cancellationToken);

    [GraphQLName("login")]
    public AuthPayload Login(LoginInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.Login(input, cancellationToken);

    [GraphQLName("logout")]
    public bool Logout(BookNookStore store, CancellationToken cancellationToken) =>
        store.Logout(cancellationToken);

    [GraphQLName("followMember")]
    public Member FollowMember(FollowMemberInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.FollowMember(input, cancellationToken);

    [GraphQLName("unfollowMember")]
    public Member UnfollowMember(FollowMemberInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.UnfollowMember(input, cancellationToken);

    [GraphQLName("addFavorite")]
    public Listing AddFavorite(AddFavoriteInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.AddFavorite(input, cancellationToken);

    [GraphQLName("removeFavorite")]
    public Listing RemoveFavorite(RemoveFavoriteInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.RemoveFavorite(input, cancellationToken);

    [GraphQLName("addToCart")]
    public Cart AddToCart(AddToCartInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.AddToCart(input, cancellationToken);

    [GraphQLName("removeFromCart")]
    public Cart RemoveFromCart(RemoveFromCartInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.RemoveFromCart(input, cancellationToken);

    [GraphQLName("clearCart")]
    public Cart ClearCart(BookNookStore store, CancellationToken cancellationToken) =>
        store.ClearCart(cancellationToken);
    [GraphQLName("createListing")]
    public Listing CreateListing(CreateListingInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.CreateListing(input, cancellationToken);

    [GraphQLName("updateListing")]
    public Listing UpdateListing(UpdateListingInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.UpdateListing(input, cancellationToken);

    [GraphQLName("publishListing")]
    public Listing PublishListing(ListingIdInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.PublishListing(input, cancellationToken);

    [GraphQLName("removeListing")]
    public Listing RemoveListing(ListingIdInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.RemoveListing(input, cancellationToken);

    [GraphQLName("createCheckout")]
    public Order CreateCheckout(CreateCheckoutInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.CreateCheckout(input, cancellationToken);

    [GraphQLName("markOrderShipped")]
    public Order MarkOrderShipped(MarkOrderShippedInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.MarkOrderShipped(input, cancellationToken);

    [GraphQLName("confirmDelivery")]
    public Order ConfirmDelivery(OrderIdInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.ConfirmDelivery(input, cancellationToken);

    [GraphQLName("requestReturn")]
    public Dispute RequestReturn(RequestReturnInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.RequestReturn(input, cancellationToken);

    [GraphQLName("refundOrder")]
    public Order RefundOrder(RefundOrderInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.RefundOrder(input, cancellationToken);

    [GraphQLName("updateProfile")]
    public Member UpdateProfile(UpdateProfileInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.UpdateProfile(input, cancellationToken);

    [GraphQLName("updateMemberStatus")]
    public Member UpdateMemberStatus(UpdateMemberStatusInput input, BookNookStore store, CancellationToken cancellationToken) =>
        store.UpdateMemberStatus(input, cancellationToken);
}
