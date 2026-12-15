using MediatR;

namespace BookNook.Application;

public interface ITransactionalCommand;
public interface IAuthorizableRequest;

public sealed record GetMeQuery : IRequest<Member>;
public sealed record GetMyLibraryQuery : IRequest<Library>;
public sealed record GetMemberLibraryQuery(string MemberId) : IRequest<Library>;
public sealed record GetMemberQuery(string Id) : IRequest<Member?>;
public sealed record GetMembersQuery(MembersInput? Input) : IRequest<MemberPage>;
public sealed record GetListingQuery(string Id) : IRequest<Listing?>;
public sealed record GetTitleQuery(string Id) : IRequest<BookTitle?>;
public sealed record SearchListingsQuery(SearchListingsInput? Input) : IRequest<ListingSearchPage>;
public sealed record GetMyListingsQuery : IRequest<IReadOnlyList<Listing>>;
public sealed record GetMemberListingsQuery(MemberListingsInput Input) : IRequest<ListingSearchPage>;
public sealed record GetMyFavoritesQuery : IRequest<IReadOnlyList<Listing>>;
public sealed record GetCartQuery : IRequest<Cart>;
public sealed record GetMyOrdersQuery : IRequest<IReadOnlyList<Order>>;
public sealed record GetSellerOrdersQuery : IRequest<IReadOnlyList<Order>>;
public sealed record GetDisputeQuery(string Id) : IRequest<Dispute?>;
public sealed record GetAdminMetricsQuery : IAuthorizableRequest, IRequest<IReadOnlyList<MarketplaceMetric>>;
public sealed record GetNotificationsQuery : IRequest<IReadOnlyList<Notification>>;

public sealed record RegisterCommand(RegisterInput Input) : ITransactionalCommand, IRequest<AuthPayload>;
public sealed record LoginCommand(LoginInput Input) : IRequest<AuthPayload>;
public sealed record LogoutCommand : IRequest<bool>;
public sealed record FollowMemberCommand(FollowMemberInput Input) : ITransactionalCommand, IAuthorizableRequest, IRequest<Member>;
public sealed record UnfollowMemberCommand(FollowMemberInput Input) : ITransactionalCommand, IRequest<Member>;
public sealed record AddFavoriteCommand(AddFavoriteInput Input) : ITransactionalCommand, IRequest<Listing>;
public sealed record RemoveFavoriteCommand(RemoveFavoriteInput Input) : ITransactionalCommand, IRequest<Listing>;
public sealed record AddToCartCommand(AddToCartInput Input) : ITransactionalCommand, IRequest<Cart>;
public sealed record RemoveFromCartCommand(RemoveFromCartInput Input) : ITransactionalCommand, IRequest<Cart>;
public sealed record ClearCartCommand : ITransactionalCommand, IRequest<Cart>;
public sealed record CreateListingCommand(CreateListingInput Input) : ITransactionalCommand, IRequest<Listing>;
public sealed record UpdateListingCommand(UpdateListingInput Input) : ITransactionalCommand, IAuthorizableRequest, IRequest<Listing>;
public sealed record PublishListingCommand(ListingIdInput Input) : ITransactionalCommand, IAuthorizableRequest, IRequest<Listing>;
public sealed record RemoveListingCommand(ListingIdInput Input) : ITransactionalCommand, IAuthorizableRequest, IRequest<Listing>;
public sealed record CreateCheckoutCommand(CreateCheckoutInput Input) : ITransactionalCommand, IRequest<Order>;
public sealed record MarkOrderShippedCommand(MarkOrderShippedInput Input) : ITransactionalCommand, IAuthorizableRequest, IRequest<Order>;
public sealed record ConfirmDeliveryCommand(OrderIdInput Input) : ITransactionalCommand, IAuthorizableRequest, IRequest<Order>;
public sealed record RequestReturnCommand(RequestReturnInput Input) : ITransactionalCommand, IAuthorizableRequest, IRequest<Dispute>;
public sealed record RefundOrderCommand(RefundOrderInput Input) : ITransactionalCommand, IAuthorizableRequest, IRequest<Order>;
public sealed record UpdateProfileCommand(UpdateProfileInput Input) : ITransactionalCommand, IRequest<Member>;
public sealed record UpdateMemberStatusCommand(UpdateMemberStatusInput Input) : ITransactionalCommand, IAuthorizableRequest, IRequest<Member>;
