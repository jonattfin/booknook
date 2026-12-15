using System.Text.Json;
using BookNook.Application;
using BookNook.Domain;
using MediatR;

namespace BookNook.Infrastructure;

public sealed class ListingQueryHandlers : MarketplaceHandlerBase,
    IRequestHandler<GetListingQuery, Listing?>,
    IRequestHandler<GetTitleQuery, BookTitle?>,
    IRequestHandler<SearchListingsQuery, ListingSearchPage>,
    IRequestHandler<GetMyListingsQuery, IReadOnlyList<Listing>>,
    IRequestHandler<GetMemberListingsQuery, ListingSearchPage>,
    IRequestHandler<GetMyOrdersQuery, IReadOnlyList<Order>>,
    IRequestHandler<GetSellerOrdersQuery, IReadOnlyList<Order>>,
    IRequestHandler<GetDisputeQuery, Dispute?>,
    IRequestHandler<GetAdminMetricsQuery, IReadOnlyList<MarketplaceMetric>>,
    IRequestHandler<GetNotificationsQuery, IReadOnlyList<Notification>>
{
    private readonly ICurrentMemberContext _currentMember;
    public ListingQueryHandlers(BookNookDbContext context, ICurrentMemberContext currentMember) : base(context) =>
        _currentMember = currentMember;

    public Task<Listing?> Handle(GetListingQuery request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var entity = Context.Listings.FirstOrDefault(x => x.Id == request.Id);
        return Task.FromResult(entity is null ? null : MapListing(entity));
    }
    public Task<BookTitle?> Handle(GetTitleQuery request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var entity = Context.Titles.FirstOrDefault(x => x.Id == request.Id);
        return Task.FromResult(entity is null ? null : MapTitle(entity));
    }
    public Task<ListingSearchPage> Handle(SearchListingsQuery request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var input = request.Input ?? new SearchListingsInput();
        var query = input.Query?.Trim();
        var result = Context.Listings.Where(x => x.Status == "Active").AsEnumerable();
        if (!string.IsNullOrWhiteSpace(query))
            result = result.Where(x =>
            {
                var title = Context.Titles.FirstOrDefault(t => t.Id == x.TitleId);
                return title != null && (title.Title.Contains(query, StringComparison.OrdinalIgnoreCase)
                    || title.Isbn.Contains(query, StringComparison.OrdinalIgnoreCase)
                    || (JsonSerializer.Deserialize<string[]>(title.AuthorsJson)?.Any(a =>
                        a.Contains(query, StringComparison.OrdinalIgnoreCase)) ?? false));
            });
        if (!string.IsNullOrWhiteSpace(input.Condition))
            result = result.Where(x => x.Condition.Equals(input.Condition, StringComparison.OrdinalIgnoreCase));
        if (!string.IsNullOrWhiteSpace(input.Format))
            result = result.Where(x => x.Format.Equals(input.Format, StringComparison.OrdinalIgnoreCase));
        if (input.MinPriceMinor.HasValue) result = result.Where(x => x.PriceMinor >= input.MinPriceMinor.Value);
        if (input.MaxPriceMinor.HasValue) result = result.Where(x => x.PriceMinor <= input.MaxPriceMinor.Value);
        if (input.FreeShipping == true) result = result.Where(x => x.ShippingMinor == 0);
        result = input.Sort?.ToLowerInvariant() switch
        {
            "priceasc" => result.OrderBy(x => x.PriceMinor),
            "pricedesc" => result.OrderByDescending(x => x.PriceMinor),
            "newest" => result.OrderByDescending(x => x.CreatedAt),
            _ => result.OrderByDescending(x => x.ImageCount).ThenBy(x => x.PriceMinor)
        };
        var ordered = result.ToList();
        var limit = Math.Clamp(input.Limit, 1, 100);
        var offset = Math.Max(0, input.Offset);
        var items = ordered.Skip(offset).Take(limit).Select(MapListing).ToList();
        return Task.FromResult(new ListingSearchPage(items, ordered.Count, limit, offset,
            offset + items.Count < ordered.Count));
    }
    public Task<IReadOnlyList<Listing>> Handle(GetMyListingsQuery request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        return Task.FromResult<IReadOnlyList<Listing>>(Context.Listings
            .Where(x => x.SellerId == _currentMember.CurrentMemberId).Select(MapListing).ToList());
    }
    public Task<ListingSearchPage> Handle(GetMemberListingsQuery request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var listings = Context.Listings.Where(x => x.SellerId == request.Input.MemberId)
            .OrderByDescending(x => x.CreatedAt).ToList();
        var limit = Math.Clamp(request.Input.Limit, 1, 100);
        var offset = Math.Max(0, request.Input.Offset);
        var items = listings.Skip(offset).Take(limit).Select(MapListing).ToList();
        return Task.FromResult(new ListingSearchPage(items, listings.Count, limit, offset,
            offset + items.Count < listings.Count));
    }
    public Task<IReadOnlyList<Order>> Handle(GetMyOrdersQuery request, CancellationToken ct) =>
        Task.FromResult<IReadOnlyList<Order>>(Context.Orders
            .Where(x => x.BuyerId == _currentMember.CurrentMemberId).Select(MapOrder).ToList());
    public Task<IReadOnlyList<Order>> Handle(GetSellerOrdersQuery request, CancellationToken ct) =>
        Task.FromResult<IReadOnlyList<Order>>(Context.Orders
            .Where(x => x.SellerId == _currentMember.CurrentMemberId).Select(MapOrder).ToList());
    public Task<Dispute?> Handle(GetDisputeQuery request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var entity = Context.Disputes.FirstOrDefault(x => x.Id == request.Id);
        return Task.FromResult(entity is null ? null : MapDispute(entity));
    }
    public Task<IReadOnlyList<MarketplaceMetric>> Handle(GetAdminMetricsQuery request, CancellationToken ct) =>
        Task.FromResult<IReadOnlyList<MarketplaceMetric>>(Context.Metrics.Select(MapMetric).ToList());
    public Task<IReadOnlyList<Notification>> Handle(GetNotificationsQuery request, CancellationToken ct) =>
        Task.FromResult<IReadOnlyList<Notification>>(Context.Notifications.Select(MapNotification).ToList());
}

public sealed class ListingCommandHandlers : MarketplaceHandlerBase,
    IRequestHandler<CreateListingCommand, Listing>,
    IRequestHandler<UpdateListingCommand, Listing>,
    IRequestHandler<PublishListingCommand, Listing>,
    IRequestHandler<RemoveListingCommand, Listing>,
    IRequestHandler<CreateCheckoutCommand, Order>,
    IRequestHandler<MarkOrderShippedCommand, Order>,
    IRequestHandler<ConfirmDeliveryCommand, Order>,
    IRequestHandler<RequestReturnCommand, Dispute>,
    IRequestHandler<RefundOrderCommand, Order>
{
    private readonly ICurrentMemberContext _currentMember;
    public ListingCommandHandlers(BookNookDbContext context, ICurrentMemberContext currentMember) : base(context) =>
        _currentMember = currentMember;

    public async Task<Listing> Handle(CreateListingCommand request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var input = request.Input;
        var title = Context.Titles.FirstOrDefault(x => x.Isbn == input.Isbn.Trim());
        if (title is null)
        {
            if (string.IsNullOrWhiteSpace(input.Title))
                throw new BusinessRuleException("Title is required for an unknown ISBN.");
            title = new BookTitleEntity
            {
                Id = $"title-{NextId(Context.Titles.Select(x => x.Id))}", Isbn = input.Isbn.Trim(),
                Title = input.Title!, AuthorsJson = JsonSerializer.Serialize(input.Authors?.ToList() ?? new()),
                Publisher = input.Publisher ?? "Unknown", Language = input.Language ?? "English",
                PublicationYear = input.PublicationYear ?? DateTime.UtcNow.Year, ActiveListingCount = 0
            };
            await Context.Titles.AddAsync(title, ct);
        }
        var listing = new ListingEntity
        {
            Id = $"listing-{NextId(Context.Listings.Select(x => x.Id))}", TitleId = title.Id,
            SellerId = _currentMember.CurrentMemberId, Format = input.Format, Condition = input.Condition,
            Status = "Draft", Description = input.Description,
            DefectsJson = JsonSerializer.Serialize(input.Defects?.ToList() ?? new()),
            PriceMinor = input.PriceMinor, Currency = input.Currency, ShippingMinor = input.ShippingMinor,
            ImageCount = input.ImageCount,
            ImageUrlsJson = JsonSerializer.Serialize(input.ImageUrls?.ToList() ?? new()),
            CreatedAt = DateTime.UtcNow.ToString("O")
        };
        await Context.Listings.AddAsync(listing, ct);
        return MapListing(listing);
    }
    public async Task<Listing> Handle(UpdateListingCommand request, CancellationToken ct)
    {
        var listing = Context.Listings.Single(x =>
            x.Id == request.Input.ListingId && x.SellerId == _currentMember.CurrentMemberId);
        var input = request.Input;
        if (listing.Status == "Sold") throw new BusinessRuleException("Sold listings cannot be edited.");
        if (input.Format is not null) listing.Format = input.Format;
        if (input.Condition is not null) listing.Condition = input.Condition;
        if (input.Description is not null) listing.Description = input.Description;
        if (input.Defects is not null) listing.DefectsJson = JsonSerializer.Serialize(input.Defects);
        if (input.PriceMinor.HasValue) listing.PriceMinor = input.PriceMinor.Value;
        if (input.ShippingMinor.HasValue) listing.ShippingMinor = input.ShippingMinor.Value;
        if (input.ImageUrls is not null)
        {
            listing.ImageUrlsJson = JsonSerializer.Serialize(input.ImageUrls);
            listing.ImageCount = input.ImageUrls.Count;
        }
        Context.Listings.Update(listing);
        return MapListing(listing);
    }
    public async Task<Listing> Handle(PublishListingCommand request, CancellationToken ct)
    {
        var listing = Context.Listings.Single(x =>
            x.Id == request.Input.ListingId && x.SellerId == _currentMember.CurrentMemberId);
        if (listing.PriceMinor <= 0) throw new BusinessRuleException("A listing price is required.");
        listing.Status = "Active";
        Context.Listings.Update(listing);
        return MapListing(listing);
    }
    public async Task<Listing> Handle(RemoveListingCommand request, CancellationToken ct)
    {
        var listing = Context.Listings.Single(x =>
            x.Id == request.Input.ListingId && x.SellerId == _currentMember.CurrentMemberId);
        listing.Status = "Removed";
        Context.Listings.Update(listing);
        return MapListing(listing);
    }
    public async Task<Order> Handle(CreateCheckoutCommand request, CancellationToken ct)
    {
        var input = request.Input;
        var listing = Context.Listings.FirstOrDefault(x => x.Id == input.ListingId && x.Status == "Active")
            ?? throw new ConflictException("Listing is unavailable.");
        var title = Context.Titles.Single(x => x.Id == listing.TitleId);
        listing.Status = "Sold";
        var order = new OrderEntity
        {
            Id = $"order-{NextId(Context.Orders.Select(x => x.Id))}",
            BuyerId = _currentMember.CurrentMemberId, SellerId = listing.SellerId,
            ListingId = listing.Id, ListingTitleSnapshot = title.Title,
            ItemSubtotalMinor = listing.PriceMinor, ShippingMinor = (int)listing.ShippingMinor,
            TotalMinor = listing.PriceMinor + (int)listing.ShippingMinor, Currency = listing.Currency,
            Status = "Paid", PaymentReference = $"pi_{input.IdempotencyKey}",
            CreatedAt = DateTime.UtcNow.ToString("O")
        };
        Context.Listings.Update(listing);
        await Context.Orders.AddAsync(order, ct);
        return MapOrder(order);
    }
    public async Task<Order> Handle(MarkOrderShippedCommand request, CancellationToken ct)
    {
        var order = Context.Orders.Single(x =>
            x.Id == request.Input.OrderId && x.SellerId == _currentMember.CurrentMemberId);
        order.Status = "Shipped";
        order.Carrier = request.Input.Carrier;
        order.TrackingNumber = request.Input.TrackingNumber;
        Context.Orders.Update(order);
        return MapOrder(order);
    }
    public async Task<Order> Handle(ConfirmDeliveryCommand request, CancellationToken ct)
    {
        var order = Context.Orders.Single(x =>
            x.Id == request.Input.OrderId && x.BuyerId == _currentMember.CurrentMemberId);
        order.Status = "Completed";
        Context.Orders.Update(order);
        return MapOrder(order);
    }
    public async Task<Dispute> Handle(RequestReturnCommand request, CancellationToken ct)
    {
        var order = Context.Orders.Single(x =>
            x.Id == request.Input.OrderId && x.BuyerId == _currentMember.CurrentMemberId);
        var dispute = new DisputeEntity
        {
            Id = $"dispute-{NextId(Context.Disputes.Select(x => x.Id))}", OrderId = order.Id,
            ReporterId = _currentMember.CurrentMemberId, Category = request.Input.Reason,
            Status = "Open", Description = request.Input.Description,
            CreatedAt = DateTime.UtcNow.ToString("O")
        };
        order.Status = "Disputed";
        Context.Orders.Update(order);
        await Context.Disputes.AddAsync(dispute, ct);
        return MapDispute(dispute);
    }
    public async Task<Order> Handle(RefundOrderCommand request, CancellationToken ct)
    {
        var order = Context.Orders.FirstOrDefault(x => x.Id == request.Input.OrderId)
            ?? throw new NotFoundException("Order not found.");
        var amount = request.Input.AmountMinor ?? order.TotalMinor;
        if (amount > order.TotalMinor) throw new BusinessRuleException("Refund exceeds the order total.");
        order.Status = amount == order.TotalMinor ? "Refunded" : "PartiallyRefunded";
        Context.Orders.Update(order);
        return MapOrder(order);
    }
}
