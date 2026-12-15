using BookNook.Application;
using BookNook.Domain;
using MediatR;

namespace BookNook.Infrastructure;

public sealed class SocialAndCartHandlers : MarketplaceHandlerBase,
    IRequestHandler<FollowMemberCommand, Member>,
    IRequestHandler<UnfollowMemberCommand, Member>,
    IRequestHandler<AddFavoriteCommand, Listing>,
    IRequestHandler<RemoveFavoriteCommand, Listing>,
    IRequestHandler<GetMyFavoritesQuery, IReadOnlyList<Listing>>,
    IRequestHandler<GetCartQuery, Cart>,
    IRequestHandler<AddToCartCommand, Cart>,
    IRequestHandler<RemoveFromCartCommand, Cart>,
    IRequestHandler<ClearCartCommand, Cart>
{
    private readonly ICurrentMemberContext _currentMember;
    public SocialAndCartHandlers(BookNookDbContext context, ICurrentMemberContext currentMember) : base(context) =>
        _currentMember = currentMember;

    public async Task<Member> Handle(FollowMemberCommand request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var followed = Context.Members.FirstOrDefault(x => x.Id == request.Input.MemberId)
            ?? throw new NotFoundException("Member not found.");
        if (!Context.Follows.Any(x => x.FollowerId == _currentMember.CurrentMemberId
            && x.FollowedId == request.Input.MemberId))
        {
            await Context.Follows.AddAsync(new FollowEntity
            {
                Id = $"follow-{NextId(Context.Follows.Select(x => x.Id))}",
                FollowerId = _currentMember.CurrentMemberId,
                FollowedId = request.Input.MemberId,
                CreatedAt = DateTime.UtcNow.ToString("O")
            }, ct);
        }
        return MapMember(followed);
    }
    public async Task<Member> Handle(UnfollowMemberCommand request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var followed = Context.Members.FirstOrDefault(x => x.Id == request.Input.MemberId)
            ?? throw new NotFoundException("Member not found.");
        var follow = Context.Follows.FirstOrDefault(x =>
            x.FollowerId == _currentMember.CurrentMemberId && x.FollowedId == request.Input.MemberId);
        if (follow is not null)
        {
            Context.Follows.Remove(follow);
        }
        return MapMember(followed);
    }
    public async Task<Listing> Handle(AddFavoriteCommand request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var listing = Context.Listings.FirstOrDefault(x => x.Id == request.Input.ListingId)
            ?? throw new NotFoundException("Listing not found.");
        if (!Context.Favorites.Any(x => x.MemberId == _currentMember.CurrentMemberId
            && x.ListingId == request.Input.ListingId))
        {
            await Context.Favorites.AddAsync(new FavoriteEntity
            {
                Id = $"favorite-{NextId(Context.Favorites.Select(x => x.Id))}",
                MemberId = _currentMember.CurrentMemberId,
                ListingId = request.Input.ListingId,
                CreatedAt = DateTime.UtcNow.ToString("O")
            }, ct);
        }
        return MapListing(listing);
    }
    public async Task<Listing> Handle(RemoveFavoriteCommand request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var listing = Context.Listings.FirstOrDefault(x => x.Id == request.Input.ListingId)
            ?? throw new NotFoundException("Listing not found.");
        var favorite = Context.Favorites.FirstOrDefault(x =>
            x.MemberId == _currentMember.CurrentMemberId && x.ListingId == request.Input.ListingId);
        if (favorite is not null)
        {
            Context.Favorites.Remove(favorite);
        }
        return MapListing(listing);
    }
    public Task<IReadOnlyList<Listing>> Handle(GetMyFavoritesQuery request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var listingIds = Context.Favorites
            .Where(x => x.MemberId == _currentMember.CurrentMemberId)
            .Select(x => x.ListingId).ToHashSet();
        return Task.FromResult<IReadOnlyList<Listing>>(Context.Listings
            .Where(x => listingIds.Contains(x.Id)).Select(MapListing).ToList());
    }
    public Task<Cart> Handle(GetCartQuery request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        return Task.FromResult(MapCart(GetOrCreateCart()));
    }
    public async Task<Cart> Handle(AddToCartCommand request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var listing = Context.Listings.FirstOrDefault(x => x.Id == request.Input.ListingId)
            ?? throw new NotFoundException("Listing not found.");
        if (listing.Status != "Active")
            throw new BusinessRuleException("Sold and reserved listings cannot enter the cart.");
        var cart = GetOrCreateCart();
        if (!Context.CartItems.Any(x => x.CartId == cart.Id && x.ListingId == request.Input.ListingId))
        {
            await Context.CartItems.AddAsync(new CartItemEntity
            {
                Id = $"cart-item-{NextId(Context.CartItems.Select(x => x.Id))}",
                CartId = cart.Id,
                ListingId = request.Input.ListingId,
                AddedAt = DateTime.UtcNow.ToString("O")
            }, ct);
        }
        return MapCart(cart);
    }
    public async Task<Cart> Handle(RemoveFromCartCommand request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var cart = GetOrCreateCart();
        var item = Context.CartItems.FirstOrDefault(x =>
            x.CartId == cart.Id && x.ListingId == request.Input.ListingId);
        if (item is not null)
        {
            Context.CartItems.Remove(item);
        }
        return MapCart(cart);
    }
    public async Task<Cart> Handle(ClearCartCommand request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var cart = GetOrCreateCart();
        foreach (var item in Context.CartItems.Where(x => x.CartId == cart.Id).ToList())
            Context.CartItems.Remove(item);
        return MapCart(cart);
    }

    private CartEntity GetOrCreateCart()
    {
        var cart = Context.Carts.FirstOrDefault(x => x.MemberId == _currentMember.CurrentMemberId);
        if (cart is not null) return cart;
        cart = new CartEntity
        {
            Id = $"cart-{NextId(Context.Carts.Select(x => x.Id))}",
            MemberId = _currentMember.CurrentMemberId
        };
        Context.Carts.Add(cart);
        return cart;
    }
    private Cart MapCart(CartEntity cart)
    {
        var listingIds = Context.CartItems
            .Where(x => x.CartId == cart.Id)
            .AsEnumerable()
            .Select(x => x.ListingId)
            .ToHashSet();
        listingIds.UnionWith(Context.CartItems.Local
            .Where(x => x.CartId == cart.Id)
            .Select(x => x.ListingId));
        var listings = Context.Listings.Where(x => listingIds.Contains(x.Id))
            .Select(MapListing).ToList();
        var subtotal = listings.Sum(x => x.PriceMinor);
        return new Cart(cart.Id, listings, listings.Count, subtotal, "RON");
    }
}
