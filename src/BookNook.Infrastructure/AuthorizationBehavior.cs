using BookNook.Application;
using MediatR;

namespace BookNook.Infrastructure;

public sealed class AuthorizationBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : notnull
{
    private readonly BookNookDbContext _context;
    private readonly ICurrentMemberContext _currentMember;

    public AuthorizationBehavior(
        BookNookDbContext context,
        ICurrentMemberContext currentMember)
    {
        _context = context;
        _currentMember = currentMember;
    }

    public Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken cancellationToken)
    {
        if (request is not IAuthorizableRequest)
            return next();

        cancellationToken.ThrowIfCancellationRequested();
        var memberId = _currentMember.CurrentMemberId;
        var member = _context.Members.FirstOrDefault(x => x.Id == memberId);

        var authorized = request switch
        {
            GetAdminMetricsQuery or UpdateMemberStatusCommand
                => member?.Role == "admin",

            UpdateListingCommand update
                => _context.Listings.Any(x =>
                    x.Id == update.Input.ListingId && x.SellerId == memberId),

            PublishListingCommand publish
                => _context.Listings.Any(x =>
                    x.Id == publish.Input.ListingId && x.SellerId == memberId),

            RemoveListingCommand remove
                => _context.Listings.Any(x =>
                    x.Id == remove.Input.ListingId && x.SellerId == memberId),

            MarkOrderShippedCommand shipped
                => _context.Orders.Any(x =>
                    x.Id == shipped.Input.OrderId && x.SellerId == memberId),

            ConfirmDeliveryCommand delivery
                => _context.Orders.Any(x =>
                    x.Id == delivery.Input.OrderId && x.BuyerId == memberId),

            RequestReturnCommand returnRequest
                => _context.Orders.Any(x =>
                    x.Id == returnRequest.Input.OrderId && x.BuyerId == memberId),

            RefundOrderCommand refund
                => member?.Role == "admin" || _context.Orders.Any(x =>
                    x.Id == refund.Input.OrderId && x.SellerId == memberId),

            FollowMemberCommand follow
                => follow.Input.MemberId != memberId,

            _ => false
        };

        if (!authorized)
            throw new ForbiddenException();

        return next();
    }
}
