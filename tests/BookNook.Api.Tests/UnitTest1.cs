using BookNook.Application;
using BookNook.Infrastructure;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;

namespace BookNook.Api.Tests;

public class MediatRMarketplaceTests
{
    private static (ISender Sender, BookNookDbContext Context, IHttpContextAccessor Accessor) Create()
    {
        var context = BookNookDbContext.CreateInMemory(Guid.NewGuid().ToString());
        var accessor = new HttpContextAccessor();
        var services = new ServiceCollection();
        services.AddSingleton(context);
        services.AddSingleton<IHttpContextAccessor>(accessor);
        services.AddSingleton<ICurrentMemberContext, CurrentMemberContext>();
        services.AddMediatR(configuration =>
        {
            configuration.RegisterServicesFromAssemblies(
                typeof(GetMeQuery).Assembly,
                typeof(BookNookDbContext).Assembly);
            configuration.AddOpenBehavior(typeof(AuthorizationBehavior<,>));
            configuration.AddOpenBehavior(typeof(TransactionBehavior<,>));
        });
        var provider = services.BuildServiceProvider();
        return (provider.GetRequiredService<ISender>(), context, accessor);
    }

    [Fact]
    public async Task CanceledRequestDoesNotExecuteHandler()
    {
        var (sender, _, _) = Create();
        using var cancellation = new CancellationTokenSource();
        cancellation.Cancel();
        await Assert.ThrowsAsync<OperationCanceledException>(() =>
            sender.Send(new SearchListingsQuery(new SearchListingsInput()), cancellation.Token));
    }

    [Fact]
    public async Task StartupSeedsMarketplaceEntities()
    {
        var (_, context, _) = Create();
        Assert.Equal(20, context.Members.Count());
        Assert.Equal(1000, context.Titles.Count());
        Assert.Equal(1000, context.Listings.Count());
        Assert.Equal(2, context.Orders.Count());
    }

    [Fact]
    public async Task SearchListingsFiltersByTitleAndActiveStatus()
    {
        var (sender, _, _) = Create();
        var results = await sender.Send(new SearchListingsQuery(new SearchListingsInput(Query: "Martian")));
        Assert.True(results.Items.Count > 0);
        Assert.Contains(results.Items, x => x.Status == "Active");
    }

    [Fact]
    public async Task CreateAndPublishListingCreatesSellerInventory()
    {
        var (sender, _, _) = Create();
        var listing = await sender.Send(new CreateListingCommand(new CreateListingInput(
            "9780307887436", "Clean used book", null, null, null, null,
            "Paperback", "Good", "Clean used copy", null, 1499, "USD", 499, 2, null)));
        Assert.Equal("Draft", listing.Status);
        var published = await sender.Send(new PublishListingCommand(new ListingIdInput(listing.Id)));
        Assert.Equal("Active", published.Status);
        var myListings = await sender.Send(new GetMyListingsQuery());
        Assert.Contains(myListings, x => x.Id == listing.Id);
    }

    [Fact]
    public async Task CheckoutReservesAndSellsListing()
    {
        var (sender, _, _) = Create();
        var order = await sender.Send(new CreateCheckoutCommand(new CreateCheckoutInput(
            "listing-2", "address-1", "shipping-1", "checkout-test")));
        Assert.Equal("Paid", order.Status);
        Assert.Equal("Sold", (await sender.Send(new GetListingQuery("listing-2")))!.Status);
        Assert.Equal(order.ItemSubtotalMinor + order.ShippingMinor, order.TotalMinor);
    }

    [Fact]
    public async Task CartIsServerBackedAndPreventsDuplicates()
    {
        var (sender, _, _) = Create();
        var first = await sender.Send(new AddToCartCommand(new AddToCartInput("listing-2")));
        var second = await sender.Send(new AddToCartCommand(new AddToCartInput("listing-2")));
        Assert.Single(second.Items);
        Assert.Equal(first.SubtotalMinor, second.SubtotalMinor);
    }

    [Fact]
    public async Task SoldListingCannotBeAddedToCart()
    {
        var (sender, _, _) = Create();
        await sender.Send(new CreateCheckoutCommand(new CreateCheckoutInput(
            "listing-2", "address-1", "shipping-1", "cart-test")));
        await Assert.ThrowsAsync<BusinessRuleException>(() =>
            sender.Send(new AddToCartCommand(new AddToCartInput("listing-2"))));
    }

    [Fact]
    public async Task FollowAndFavoriteMutationsAreIdempotent()
    {
        var (sender, _, _) = Create();
        var followed = await sender.Send(new FollowMemberCommand(new FollowMemberInput("member-2")));
        var followedAgain = await sender.Send(new FollowMemberCommand(new FollowMemberInput("member-2")));
        var favorite = await sender.Send(new AddFavoriteCommand(new AddFavoriteInput("listing-2")));
        var favoriteAgain = await sender.Send(new AddFavoriteCommand(new AddFavoriteInput("listing-2")));
        Assert.Equal(followed.Id, followedAgain.Id);
        Assert.Single(await sender.Send(new GetMyFavoritesQuery()));
        Assert.Equal(favorite.Id, favoriteAgain.Id);
    }

    [Fact]
    public async Task MemberAndMemberListingQueriesArePaginated()
    {
        var (sender, _, _) = Create();
        var members = await sender.Send(new GetMembersQuery(new MembersInput(5, 0)));
        var listings = await sender.Send(new GetMemberListingsQuery(new MemberListingsInput("member-1", 12, 0)));
        Assert.Equal(20, members.TotalCount);
        Assert.Equal(5, members.Items.Count);
        Assert.True(listings.TotalCount > 0);
        Assert.True(listings.Items.Count <= 12);
    }

    [Fact]
    public async Task SeededTitlesMapForSearchAndDetailPages()
    {
        var (sender, _, _) = Create();
        Assert.NotNull(await sender.Send(new GetTitleQuery("title-124")));
        Assert.NotNull(await sender.Send(new GetTitleQuery("title-632")));
    }

    [Fact]
    public async Task MemberLibraryContainsOnlyMarketplaceListings()
    {
        var (sender, _, _) = Create();
        var library = await sender.Send(new GetMemberLibraryQuery("member-1"));
        Assert.NotEmpty(library.Listings);
        Assert.All(library.Listings, listing => Assert.Equal("member-1", listing.SellerId));
    }

    [Fact]
    public async Task UnauthorizedSellerMutationIsRejectedBeforeHandler()
    {
        var (sender, _, _) = Create();
        await Assert.ThrowsAsync<ForbiddenException>(() =>
            sender.Send(new UpdateListingCommand(new UpdateListingInput(
                "listing-2", "Hardcover", null, null, null, null, null, null))));
    }

    [Fact]
    public async Task MemberCannotFollowSelf()
    {
        var (sender, _, _) = Create();
        await Assert.ThrowsAsync<ForbiddenException>(() =>
            sender.Send(new FollowMemberCommand(new FollowMemberInput("member-1"))));
    }

    [Fact]
    public async Task RegistrationCreatesUserLibraryAndAuthenticatedBookCanBeAdded()
    {
        var (sender, context, accessor) = Create();
        var auth = await sender.Send(new RegisterCommand(new RegisterInput(
            "reader-one", "secret123", "Reader One", "reader.one@example.com")));
        Assert.Equal("Reader One", auth.Member.Name);
        Assert.Single(context.Libraries.Where(x => x.MemberId == auth.Member.Id));
        accessor.HttpContext = new DefaultHttpContext();
        accessor.HttpContext.Request.Headers.Authorization = $"Bearer {auth.Token}";
        var listing = await sender.Send(new CreateListingCommand(new CreateListingInput(
            "9780000000001", "My First Book", new[] { "Test Author" },
            "Test Publisher", "English", 2026, "Paperback", "Good",
            "A personal copy", null, 1499, "RON", 499, 2, null)));
        Assert.Equal("Draft", listing.Status);
        var library = await sender.Send(new GetMyLibraryQuery());
        Assert.Contains(library.Listings, x => x.Id == listing.Id);
    }

    [Fact]
    public async Task SeededUserCanLoginAndRejectsWrongPassword()
    {
        var (sender, _, _) = Create();
        var auth = await sender.Send(new LoginCommand(new LoginInput("ana.popescu", "password")));
        Assert.Equal("Ana Popescu", auth.Member.Name);
        Assert.Equal("Ana Popescu's library", auth.Library.Name);
        await Assert.ThrowsAsync<BusinessRuleException>(() =>
            sender.Send(new LoginCommand(new LoginInput("ana.popescu", "wrong-password"))));
    }
}
