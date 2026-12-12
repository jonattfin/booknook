using System.Text.Json;
using System.Security.Cryptography;
using System.Text;
using BookNook.Domain;
using BookNook.Infrastructure;
using Microsoft.AspNetCore.Http;

public sealed class BookNookStore
{
    private readonly BookNookDbContext _context;
    private readonly IUnitOfWork _unitOfWork;
    private readonly object _sync = new();
    private readonly IHttpContextAccessor? _httpContextAccessor;
    private readonly Dictionary<string, string> _sessions = new();

    public string CurrentMemberId
    {
        get
        {
            var authorization = _httpContextAccessor?.HttpContext?.Request.Headers.Authorization.ToString();
            if (authorization?.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase) == true)
            {
                var token = authorization["Bearer ".Length..].Trim();
                if (_sessions.TryGetValue(token, out var memberId))
                    return memberId;
            }
            return "member-1";
        }
    }
    public BookNookDbContext Context => _context;

    public BookNookStore() : this(BookNookDbContext.CreateInMemory(Guid.NewGuid().ToString())) { }

    public BookNookStore(BookNookDbContext context)
        : this(context, null) { }

    public BookNookStore(BookNookDbContext context, IHttpContextAccessor? httpContextAccessor)
    {
        _context = context;
        _unitOfWork = new EfUnitOfWork(context);
        _httpContextAccessor = httpContextAccessor;
        if (!context.Members.Any()) BookNookSeed.Seed(context);
    }

    public Member GetMe(CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        return MapMember(_unitOfWork.Members.Query().Single(x => x.Id == CurrentMemberId));
    }

    public AuthPayload Register(RegisterInput input, CancellationToken ct = default)
    {
        lock (_sync)
        {
            ct.ThrowIfCancellationRequested();
            var username = input.Username.Trim();
            if (username.Length < 3) throw new GraphQLException("Username must be at least 3 characters.");
            if (input.Password.Length < 6) throw new GraphQLException("Password must be at least 6 characters.");
            if (_unitOfWork.Members.Query().Any(x => x.Username.Equals(username, StringComparison.OrdinalIgnoreCase)))
                throw new GraphQLException("That username is already registered.");

            var memberId = $"member-{NextId(_unitOfWork.Members.Query().Select(x => x.Id))}";
            var salt = Guid.NewGuid().ToString("N");
            var member = new MemberEntity
            {
                Id = memberId,
                Username = username,
                PasswordSalt = salt,
                PasswordHash = HashPassword(input.Password, salt),
                DisplayName = input.DisplayName.Trim(),
                Email = input.Email?.Trim() ?? $"{username}@example.com",
                Role = "buyerSeller",
                Status = "Active",
                StorefrontName = $"{input.DisplayName.Trim()}'s library",
                AvatarUrl = $"https://i.pravatar.cc/160?u={Uri.EscapeDataString(username)}",
                Location = "Romania",
                Biography = "New BookNook reader"
            };
            var library = new LibraryEntity
            {
                Id = $"library-{NextId(_unitOfWork.Libraries.Query().Select(x => x.Id))}",
                MemberId = memberId,
                Name = $"{member.DisplayName}'s library",
                Description = "My personal book collection",
                CreatedAt = DateTime.UtcNow.ToString("O")
            };
            _unitOfWork.Members.AddAsync(member).GetAwaiter().GetResult();
            _unitOfWork.Libraries.AddAsync(library).GetAwaiter().GetResult();
            _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
            return CreateAuthPayload(member, library);
        }
    }

    public AuthPayload Login(LoginInput input, CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        var member = _unitOfWork.Members.Query().FirstOrDefault(x =>
            x.Username.Equals(input.Username.Trim(), StringComparison.OrdinalIgnoreCase));
        if (member is null || member.PasswordHash != HashPassword(input.Password, member.PasswordSalt))
            throw new GraphQLException("Invalid username or password.");

        var library = _unitOfWork.Libraries.Query().Single(x => x.MemberId == member.Id);
        return CreateAuthPayload(member, library);
    }

    public bool Logout(CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        var authorization = _httpContextAccessor?.HttpContext?.Request.Headers.Authorization.ToString();
        if (authorization?.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase) == true)
        {
            _sessions.Remove(authorization["Bearer ".Length..].Trim());
            return true;
        }
        return false;
    }

    public Library GetMyLibrary(CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        var library = _unitOfWork.Libraries.Query().Single(x => x.MemberId == CurrentMemberId);
        return MapLibrary(library);
    }

    public Library GetMemberLibrary(string memberId, CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        var library = _unitOfWork.Libraries.Query().FirstOrDefault(x => x.MemberId == memberId)
            ?? throw new GraphQLException("Library not found.");
        return MapLibrary(library);
    }


    public IReadOnlyList<Member> GetMembers(CancellationToken ct = default) =>
        Execute(ct, () => _unitOfWork.Members.Query().Select(MapMember).ToList());

    public MemberPage GetMembers(MembersInput? input, CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        input ??= new MembersInput();
        var limit = Math.Clamp(input.Limit, 1, 100);
        var offset = Math.Max(0, input.Offset);
        var members = _unitOfWork.Members.Query().OrderBy(x => x.Id).ToList();
        var items = members.Skip(offset).Take(limit).Select(MapMember).ToList();
        return new MemberPage(items, members.Count, limit, offset, offset + items.Count < members.Count);
    }

    public Member? GetMember(string id, CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        var member = _unitOfWork.Members.Query().FirstOrDefault(x => x.Id == id);
        return member is null ? null : MapMember(member);
    }

    public IReadOnlyList<Notification> GetNotifications(CancellationToken ct = default) =>
        Execute(ct, () => _unitOfWork.Notifications.Query().Select(MapNotification).ToList());

    public IReadOnlyList<MarketplaceMetric> GetAdminMetrics(CancellationToken ct = default) =>
        Execute(ct, () => _unitOfWork.Metrics.Query().Select(MapMetric).ToList());

    public BookTitle? GetTitle(string id, CancellationToken ct = default)
    {
        lock (_sync)
        {
            ct.ThrowIfCancellationRequested();
            var entity = _unitOfWork.Titles.Query().FirstOrDefault(x => x.Id == id);
            return entity is null ? null : MapTitle(entity);
        }
    }

    public Listing? GetListing(string id, CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        var entity = _unitOfWork.Listings.Query().FirstOrDefault(x => x.Id == id);
        return entity is null ? null : MapListing(entity);
    }

    public ListingSearchPage SearchListings(SearchListingsInput? input, CancellationToken ct = default)
    {
        lock (_sync)
        {
            ct.ThrowIfCancellationRequested();
            input ??= new SearchListingsInput();
            var query = input.Query?.Trim();
            var result = _unitOfWork.Listings.Query()
                .Where(x => x.Status == "Active")
                .AsEnumerable();

        if (!string.IsNullOrWhiteSpace(query))
            result = result.Where(x =>
            {
                var title = _unitOfWork.Titles.Query().FirstOrDefault(t => t.Id == x.TitleId);
                return title != null && (
                    title.Title.Contains(query, StringComparison.OrdinalIgnoreCase) ||
                    title.Isbn.Contains(query, StringComparison.OrdinalIgnoreCase) ||
                    (JsonSerializer.Deserialize<string[]>(title.AuthorsJson)?.Any(a =>
                        a.Contains(query, StringComparison.OrdinalIgnoreCase)) ?? false));
            });
        if (!string.IsNullOrWhiteSpace(input.Condition))
            result = result.Where(x => x.Condition.Equals(input.Condition, StringComparison.OrdinalIgnoreCase));
        if (!string.IsNullOrWhiteSpace(input.Format))
            result = result.Where(x => x.Format.Equals(input.Format, StringComparison.OrdinalIgnoreCase));
        if (input.MinPriceMinor.HasValue)
            result = result.Where(x => x.PriceMinor >= input.MinPriceMinor.Value);
        if (input.MaxPriceMinor.HasValue)
            result = result.Where(x => x.PriceMinor <= input.MaxPriceMinor.Value);
        if (input.FreeShipping == true)
            result = result.Where(x => x.ShippingMinor == 0);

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
            return new ListingSearchPage(items, ordered.Count, limit, offset, offset + items.Count < ordered.Count);
        }
    }

    public IReadOnlyList<Listing> GetMyListings(CancellationToken ct = default) =>
        Execute(ct, () => _unitOfWork.Listings.Query()
            .Where(x => x.SellerId == CurrentMemberId).Select(MapListing).ToList());

    public ListingSearchPage GetMemberListings(MemberListingsInput input, CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        var listings = _unitOfWork.Listings.Query()
            .Where(x => x.SellerId == input.MemberId)
            .OrderByDescending(x => x.CreatedAt)
            .ToList();
        var limit = Math.Clamp(input.Limit, 1, 100);
        var offset = Math.Max(0, input.Offset);
        var items = listings.Skip(offset).Take(limit).Select(MapListing).ToList();
        return new ListingSearchPage(items, listings.Count, limit, offset, offset + items.Count < listings.Count);
    }

    public IReadOnlyList<Order> GetMyOrders(CancellationToken ct = default) =>
        Execute(ct, () => _unitOfWork.Orders.Query()
            .Where(x => x.BuyerId == CurrentMemberId).Select(MapOrder).ToList());

    public IReadOnlyList<Order> GetSellerOrders(CancellationToken ct = default) =>
        Execute(ct, () => _unitOfWork.Orders.Query()
            .Where(x => x.SellerId == CurrentMemberId).Select(MapOrder).ToList());

    public Dispute? GetDispute(string id, CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        var entity = _unitOfWork.Disputes.Query().FirstOrDefault(x => x.Id == id);
        return entity is null ? null : MapDispute(entity);
    }

    public Listing CreateListing(CreateListingInput input, CancellationToken ct = default)
    {
        lock (_sync)
        {
            ct.ThrowIfCancellationRequested();
            var title = _unitOfWork.Titles.Query().FirstOrDefault(x =>
                x.Isbn == input.Isbn.Trim());
            if (title is null)
            {
                if (string.IsNullOrWhiteSpace(input.Title))
                    throw new GraphQLException("Title is required for an unknown ISBN.");
                title = new BookTitleEntity
                {
                    Id = $"title-{NextId(_unitOfWork.Titles.Query().Select(x => x.Id))}",
                    Isbn = input.Isbn.Trim(),
                    Title = input.Title!,
                    AuthorsJson = JsonSerializer.Serialize(input.Authors?.ToList() ?? new List<string>()),
                    Publisher = input.Publisher ?? "Unknown",
                    Language = input.Language ?? "English",
                    PublicationYear = input.PublicationYear ?? DateTime.UtcNow.Year,
                    ActiveListingCount = 0
                };
                _unitOfWork.Titles.AddAsync(title).GetAwaiter().GetResult();
            }

            var listing = new ListingEntity
            {
                Id = $"listing-{NextId(_unitOfWork.Listings.Query().Select(x => x.Id))}",
                TitleId = title.Id,
                SellerId = CurrentMemberId,
                Format = input.Format,
                Condition = input.Condition,
                Status = "Draft",
                Description = input.Description,
                DefectsJson = JsonSerializer.Serialize(input.Defects?.ToList() ?? new List<string>()),
                PriceMinor = input.PriceMinor,
                Currency = input.Currency,
                ShippingMinor = input.ShippingMinor,
                ImageCount = input.ImageCount,
                ImageUrlsJson = JsonSerializer.Serialize(input.ImageUrls?.ToList() ?? new List<string>()),
                CreatedAt = DateTime.UtcNow.ToString("O")
            };
            _unitOfWork.Listings.AddAsync(listing).GetAwaiter().GetResult();
            _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
            return MapListing(listing);
        }
    }

    public Listing UpdateListing(UpdateListingInput input, CancellationToken ct = default)
    {
        lock (_sync)
        {
            var listing = GetOwnedListing(input.ListingId);
            if (listing.Status == "Sold") throw new GraphQLException("Sold listings cannot be edited.");
            if (input.Format is not null) listing.Format = input.Format;
            if (input.Condition is not null) listing.Condition = input.Condition;
            if (input.Description is not null) listing.Description = input.Description;
            if (input.Defects is not null) listing.DefectsJson = JsonSerializer.Serialize(input.Defects);
            if (input.PriceMinor.HasValue) listing.PriceMinor = input.PriceMinor.Value;
            if (input.ShippingMinor.HasValue) listing.ShippingMinor = (decimal)input.ShippingMinor.Value;
            if (input.ImageUrls is not null)
            {
                listing.ImageUrlsJson = JsonSerializer.Serialize(input.ImageUrls);
                listing.ImageCount = input.ImageUrls.Count;
            }
            _unitOfWork.Listings.Update(listing);
            _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
            return MapListing(listing);
        }
    }

    public Listing PublishListing(ListingIdInput input, CancellationToken ct = default)
    {
        lock (_sync)
        {
            var listing = GetOwnedListing(input.ListingId);
            if (listing.PriceMinor <= 0) throw new GraphQLException("A listing price is required.");
            listing.Status = "Active";
            _unitOfWork.Listings.Update(listing);
            _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
            return MapListing(listing);
        }
    }

    public Listing RemoveListing(ListingIdInput input, CancellationToken ct = default)
    {
        lock (_sync)
        {
            var listing = GetOwnedListing(input.ListingId);
            listing.Status = "Removed";
            _unitOfWork.Listings.Update(listing);
            _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
            return MapListing(listing);
        }
    }

    public Order CreateCheckout(CreateCheckoutInput input, CancellationToken ct = default)
    {
        lock (_sync)
        {
            var listing = _unitOfWork.Listings.Query().FirstOrDefault(x =>
                x.Id == input.ListingId && x.Status == "Active");
            if (listing is null) throw new GraphQLException("Listing is unavailable.");
            listing.Status = "Reserved";
            var title = _unitOfWork.Titles.Query().Single(x => x.Id == listing.TitleId);
            var order = new OrderEntity
            {
                Id = $"order-{NextId(_unitOfWork.Orders.Query().Select(x => x.Id))}",
                BuyerId = CurrentMemberId,
                SellerId = listing.SellerId,
                ListingId = listing.Id,
                ListingTitleSnapshot = title.Title,
                ItemSubtotalMinor = listing.PriceMinor,
                ShippingMinor = (int)listing.ShippingMinor,
                TotalMinor = listing.PriceMinor + (int)listing.ShippingMinor,
                Currency = listing.Currency,
                Status = "Paid",
                PaymentReference = $"pi_{input.IdempotencyKey}",
                CreatedAt = DateTime.UtcNow.ToString("O")
            };
            listing.Status = "Sold";
            _unitOfWork.Listings.Update(listing);
            _unitOfWork.Orders.AddAsync(order).GetAwaiter().GetResult();
            _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
            return MapOrder(order);
        }
    }

    public Order MarkOrderShipped(MarkOrderShippedInput input, CancellationToken ct = default)
    {
        lock (_sync)
        {
            var order = GetSellerOrder(input.OrderId);
            order.Status = "Shipped";
            order.Carrier = input.Carrier;
            order.TrackingNumber = input.TrackingNumber;
            _unitOfWork.Orders.Update(order);
            _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
            return MapOrder(order);
        }
    }

    public Order ConfirmDelivery(OrderIdInput input, CancellationToken ct = default)
    {
        lock (_sync)
        {
            var order = GetBuyerOrder(input.OrderId);
            order.Status = "Completed";
            _unitOfWork.Orders.Update(order);
            _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
            return MapOrder(order);
        }
    }

    public Dispute RequestReturn(RequestReturnInput input, CancellationToken ct = default)
    {
        lock (_sync)
        {
            var order = GetBuyerOrder(input.OrderId);
            var dispute = new DisputeEntity
            {
                Id = $"dispute-{NextId(_unitOfWork.Disputes.Query().Select(x => x.Id))}",
                OrderId = order.Id,
                ReporterId = CurrentMemberId,
                Category = input.Reason,
                Status = "Open",
                Description = input.Description,
                CreatedAt = DateTime.UtcNow.ToString("O")
            };
            order.Status = "Disputed";
            _unitOfWork.Orders.Update(order);
            _unitOfWork.Disputes.AddAsync(dispute).GetAwaiter().GetResult();
            _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
            return MapDispute(dispute);
        }
    }

    public Order RefundOrder(RefundOrderInput input, CancellationToken ct = default)
    {
        lock (_sync)
        {
            var order = _unitOfWork.Orders.Query().FirstOrDefault(x => x.Id == input.OrderId)
                ?? throw new GraphQLException("Order not found.");
            var amount = input.AmountMinor ?? order.TotalMinor;
            if (amount > order.TotalMinor) throw new GraphQLException("Refund exceeds the order total.");
            order.Status = amount == order.TotalMinor ? "Refunded" : "PartiallyRefunded";
            _unitOfWork.Orders.Update(order);
            _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
            return MapOrder(order);
        }
    }

    public Member UpdateProfile(UpdateProfileInput input, CancellationToken ct = default)
    {
        var member = _unitOfWork.Members.Query().Single(x => x.Id == CurrentMemberId);
        member.DisplayName = input.DisplayName;
        member.Email = input.Email;
        member.StorefrontName = input.StorefrontName;
        _unitOfWork.Members.Update(member);
        _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
        return MapMember(member);
    }

    public Member UpdateMemberStatus(UpdateMemberStatusInput input, CancellationToken ct = default)
    {
        var member = _unitOfWork.Members.Query().FirstOrDefault(x => x.Id == input.MemberId)
            ?? throw new GraphQLException("Member not found.");
        member.Status = input.Status;
        _unitOfWork.Members.Update(member);
        _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
        return MapMember(member);
    }

    public IReadOnlyList<Listing> GetMyFavorites(CancellationToken ct = default) =>
        Execute(ct, () =>
        {
            var listingIds = _unitOfWork.Favorites.Query()
                .Where(x => x.MemberId == CurrentMemberId)
                .Select(x => x.ListingId)
                .ToHashSet();
            return _unitOfWork.Listings.Query()
                .Where(x => listingIds.Contains(x.Id))
                .Select(MapListing)
                .ToList();
        });

    public Listing AddFavorite(AddFavoriteInput input, CancellationToken ct = default)
    {
        lock (_sync)
        {
            ct.ThrowIfCancellationRequested();
            var listing = _unitOfWork.Listings.Query().FirstOrDefault(x => x.Id == input.ListingId)
                ?? throw new GraphQLException("Listing not found.");
            if (!_unitOfWork.Favorites.Query().Any(x => x.MemberId == CurrentMemberId && x.ListingId == input.ListingId))
            {
                _unitOfWork.Favorites.AddAsync(new FavoriteEntity
                {
                    Id = $"favorite-{NextId(_unitOfWork.Favorites.Query().Select(x => x.Id))}",
                    MemberId = CurrentMemberId,
                    ListingId = input.ListingId,
                    CreatedAt = DateTime.UtcNow.ToString("O")
                }).GetAwaiter().GetResult();
                _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
            }
            return MapListing(listing);
        }
    }

    public Listing RemoveFavorite(RemoveFavoriteInput input, CancellationToken ct = default)
    {
        lock (_sync)
        {
            ct.ThrowIfCancellationRequested();
            var listing = _unitOfWork.Listings.Query().FirstOrDefault(x => x.Id == input.ListingId)
                ?? throw new GraphQLException("Listing not found.");
            var favorite = _unitOfWork.Favorites.Query()
                .FirstOrDefault(x => x.MemberId == CurrentMemberId && x.ListingId == input.ListingId);
            if (favorite is not null)
            {
                _unitOfWork.Favorites.Remove(favorite);
                _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
            }
            return MapListing(listing);
        }
    }

    public Member FollowMember(FollowMemberInput input, CancellationToken ct = default)
    {
        lock (_sync)
        {
            ct.ThrowIfCancellationRequested();
            if (input.MemberId == CurrentMemberId)
                throw new GraphQLException("Members cannot follow themselves.");
            var followed = _unitOfWork.Members.Query().FirstOrDefault(x => x.Id == input.MemberId)
                ?? throw new GraphQLException("Member not found.");
            if (!_unitOfWork.Follows.Query().Any(x => x.FollowerId == CurrentMemberId && x.FollowedId == input.MemberId))
            {
                _unitOfWork.Follows.AddAsync(new FollowEntity
                {
                    Id = $"follow-{NextId(_unitOfWork.Follows.Query().Select(x => x.Id))}",
                    FollowerId = CurrentMemberId,
                    FollowedId = input.MemberId,
                    CreatedAt = DateTime.UtcNow.ToString("O")
                }).GetAwaiter().GetResult();
                _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
            }
            return MapMember(followed);
        }
    }

    public Member UnfollowMember(FollowMemberInput input, CancellationToken ct = default)
    {
        lock (_sync)
        {
            ct.ThrowIfCancellationRequested();
            var followed = _unitOfWork.Members.Query().FirstOrDefault(x => x.Id == input.MemberId)
                ?? throw new GraphQLException("Member not found.");
            var follow = _unitOfWork.Follows.Query()
                .FirstOrDefault(x => x.FollowerId == CurrentMemberId && x.FollowedId == input.MemberId);
            if (follow is not null)
            {
                _unitOfWork.Follows.Remove(follow);
                _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
            }
            return MapMember(followed);
        }
    }

    public Cart GetCart(CancellationToken ct = default)
    {
        lock (_sync)
        {
            ct.ThrowIfCancellationRequested();
            return MapCart(GetOrCreateCart());
        }
    }

    public Cart AddToCart(AddToCartInput input, CancellationToken ct = default)
    {
        lock (_sync)
        {
            ct.ThrowIfCancellationRequested();
            var listing = _unitOfWork.Listings.Query().FirstOrDefault(x => x.Id == input.ListingId)
                ?? throw new GraphQLException("Listing not found.");
            if (listing.Status != "Active")
                throw new GraphQLException("Sold and reserved listings cannot enter the cart.");
            var cart = GetOrCreateCart();
            if (!_unitOfWork.CartItems.Query().Any(x => x.CartId == cart.Id && x.ListingId == input.ListingId))
            {
                _unitOfWork.CartItems.AddAsync(new CartItemEntity
                {
                    Id = $"cart-item-{NextId(_unitOfWork.CartItems.Query().Select(x => x.Id))}",
                    CartId = cart.Id,
                    ListingId = input.ListingId,
                    AddedAt = DateTime.UtcNow.ToString("O")
                }).GetAwaiter().GetResult();
                _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
            }
            return MapCart(cart);
        }
    }

    public Cart RemoveFromCart(RemoveFromCartInput input, CancellationToken ct = default)
    {
        lock (_sync)
        {
            ct.ThrowIfCancellationRequested();
            var cart = GetOrCreateCart();
            var item = _unitOfWork.CartItems.Query()
                .FirstOrDefault(x => x.CartId == cart.Id && x.ListingId == input.ListingId);
            if (item is not null)
            {
                _unitOfWork.CartItems.Remove(item);
                _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
            }
            return MapCart(cart);
        }
    }

    public Cart ClearCart(CancellationToken ct = default)
    {
        lock (_sync)
        {
            ct.ThrowIfCancellationRequested();
            var cart = GetOrCreateCart();
            foreach (var item in _unitOfWork.CartItems.Query().Where(x => x.CartId == cart.Id).ToList())
                _unitOfWork.CartItems.Remove(item);
            _unitOfWork.CommitAsync(ct).GetAwaiter().GetResult();
            return MapCart(cart);
        }
    }

    private CartEntity GetOrCreateCart()
    {
        var cart = _unitOfWork.Carts.Query().FirstOrDefault(x => x.MemberId == CurrentMemberId);
        if (cart is not null) return cart;
        cart = new CartEntity
        {
            Id = $"cart-{NextId(_unitOfWork.Carts.Query().Select(x => x.Id))}",
            MemberId = CurrentMemberId
        };
        _unitOfWork.Carts.AddAsync(cart).GetAwaiter().GetResult();
        _unitOfWork.CommitAsync(CancellationToken.None).GetAwaiter().GetResult();
        return cart;
    }

    private Cart MapCart(CartEntity cart)
    {
        var listingIds = _unitOfWork.CartItems.Query()
            .Where(x => x.CartId == cart.Id)
            .Select(x => x.ListingId)
            .ToHashSet();
        var listings = _unitOfWork.Listings.Query()
            .Where(x => listingIds.Contains(x.Id))
            .Select(MapListing)
            .ToList();
        var subtotal = listings.Sum(x => x.PriceMinor);
        return new Cart(cart.Id, listings, listings.Count, subtotal, "RON");
    }

    private ListingEntity GetOwnedListing(string id) =>
        _unitOfWork.Listings.Query().FirstOrDefault(x => x.Id == id && x.SellerId == CurrentMemberId)
        ?? throw new GraphQLException("Listing not found.");

    private OrderEntity GetSellerOrder(string id) =>
        _unitOfWork.Orders.Query().FirstOrDefault(x => x.Id == id && x.SellerId == CurrentMemberId)
        ?? throw new GraphQLException("Order not found.");

    private OrderEntity GetBuyerOrder(string id) =>
        _unitOfWork.Orders.Query().FirstOrDefault(x => x.Id == id && x.BuyerId == CurrentMemberId)
        ?? throw new GraphQLException("Order not found.");

    private static T Execute<T>(CancellationToken ct, Func<T> action)
    {
        ct.ThrowIfCancellationRequested();
        return action();
    }

    private static string NextId(IEnumerable<string> ids)
    {
        var numbers = ids.Select(x => x.Split('-').Last()).Select(x =>
            int.TryParse(x, out var value) ? value : 0);
        return (numbers.DefaultIfEmpty(0).Max() + 1).ToString();
    }

    private AuthPayload CreateAuthPayload(MemberEntity member, LibraryEntity library)
    {
        var token = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
        lock (_sync)
        {
            _sessions[token] = member.Id;
        }
        return new AuthPayload(token, MapMember(member), MapLibrary(library));
    }

    private static string HashPassword(string password, string salt) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(salt + password)));

    private static Member MapMember(MemberEntity x) =>
        new(x.Id, x.DisplayName, x.Email, x.Role, x.Status, x.StorefrontName, x.SalesCount, x.PurchaseCount,
            x.Rating, x.AvatarUrl, x.Location, x.Biography);
    private static BookTitle MapTitle(BookTitleEntity x) =>
        new(x.Id, x.Isbn, x.Title, DeserializeStringList(x.AuthorsJson),
            x.Publisher, x.Language, x.PublicationYear, x.CoverColor, x.CoverImage, x.Summary, x.ActiveListingCount);
    private static Listing MapListing(ListingEntity x) =>
        new(x.Id, x.TitleId, x.SellerId, x.Format, x.Condition, x.Status, x.Description,
            DeserializeStringList(x.DefectsJson),
            x.PriceMinor, x.Currency, x.ShippingMinor, x.ImageCount, DeserializeStringList(x.ImageUrlsJson), x.CreatedAt);
    private static Order MapOrder(OrderEntity x) =>
        new(x.Id, x.BuyerId, x.SellerId, x.ListingId, x.ListingTitleSnapshot, x.ItemSubtotalMinor,
            x.ShippingMinor, x.TotalMinor, x.Currency, x.Status, x.PaymentReference, x.TrackingNumber, x.Carrier, x.CreatedAt);
    private static Dispute MapDispute(DisputeEntity x) =>
        new(x.Id, x.OrderId, x.ReporterId, x.Category, x.Status, x.Description, x.ResolutionNote, x.RefundMinor, x.CreatedAt);
    private static Notification MapNotification(NotificationEntity x) =>
        new(x.Id, x.Title, x.Message, x.Read, x.Href);
    private static MarketplaceMetric MapMetric(MarketplaceMetricEntity x) =>
        new(x.Period, x.ActiveMembers, x.ActiveListings, x.CompletedSales, x.CheckoutConversion, x.PaymentFailurePercent, x.DisputePercent);

    private Library MapLibrary(LibraryEntity x)
    {
        var listings = _unitOfWork.Listings.Query()
            .Where(listing => listing.SellerId == x.MemberId)
            .OrderByDescending(listing => listing.CreatedAt)
            .Select(MapListing)
            .ToList();
        return new Library(x.Id, x.MemberId, x.Name, x.Description, x.CreatedAt, listings);
    }

    private static IReadOnlyList<string> DeserializeStringList(string json)
    {
        if (string.IsNullOrWhiteSpace(json)) return Array.Empty<string>();
        try
        {
            return JsonSerializer.Deserialize<string[]>(json) ?? Array.Empty<string>();
        }
        catch (JsonException)
        {
            return Array.Empty<string>();
        }
    }
}
