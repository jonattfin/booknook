namespace BookNook.Api.Tests;

using HotChocolate;
using BookNook.Infrastructure;

public class BookNookStoreTests
{
    [Fact]
    public void CanceledRequestDoesNotExecuteStoreOperation()
    {
        var store = new BookNookStore();
        using var cancellation = new CancellationTokenSource();
        cancellation.Cancel();

        Assert.Throws<OperationCanceledException>(() =>
            store.SearchListings(new SearchListingsInput(), cancellation.Token));
    }

    [Fact]
    public void StartupSeedsMarketplaceEntities()
    {
        var store = new BookNookStore();

        Assert.Equal(20, store.Context.Members.Count());
        Assert.Equal(1000, store.Context.Titles.Count());
        Assert.Equal(1000, store.Context.Listings.Count());
        Assert.Equal(2, store.Context.Orders.Count());
    }

    [Fact]
    public void SearchListingsFiltersByTitleAndActiveStatus()
    {
        var store = new BookNookStore();

        var results = store.SearchListings(new SearchListingsInput(Query: "Martian"));

        Assert.True(results.Items.Count > 0);
        Assert.Contains(results.Items, x => x.Status == "Active");
    }

    [Fact]
    public void CreateAndPublishListingCreatesSellerInventory()
    {
        var store = new BookNookStore();
        var listing = store.CreateListing(new CreateListingInput(
            "9780307887436", "Clean used book", null, null, null, null,
            "Paperback", "Good", "Clean used copy", null, 1499, "USD", 499, 2, null));

        Assert.Equal("Draft", listing.Status);

        var published = store.PublishListing(new ListingIdInput(listing.Id));
        Assert.Equal("Active", published.Status);
        Assert.Contains(store.GetMyListings(), x => x.Id == listing.Id);
    }

    [Fact]
    public void CheckoutReservesAndSellsListing()
    {
        var store = new BookNookStore();

        var order = store.CreateCheckout(new CreateCheckoutInput(
            "listing-2", "address-1", "shipping-1", "checkout-test"));

        Assert.Equal("Paid", order.Status);
        Assert.Equal("Sold", store.GetListing("listing-2")!.Status);
        Assert.Equal(order.ItemSubtotalMinor + order.ShippingMinor, order.TotalMinor);
    }

    [Fact]
    public void CartIsServerBackedAndPreventsDuplicates()
    {
        var store = new BookNookStore();

        var first = store.AddToCart(new AddToCartInput("listing-2"));
        var second = store.AddToCart(new AddToCartInput("listing-2"));

        Assert.Single(second.Items);
        Assert.Equal(first.SubtotalMinor, second.SubtotalMinor);
    }

    [Fact]
    public void SoldListingCannotBeAddedToCart()
    {
        var store = new BookNookStore();
        store.CreateCheckout(new CreateCheckoutInput("listing-2", "address-1", "shipping-1", "cart-test"));

        Assert.Throws<GraphQLException>(() => store.AddToCart(new AddToCartInput("listing-2")));
    }

    [Fact]
    public void FollowAndFavoriteMutationsAreIdempotent()
    {
        var store = new BookNookStore();

        var followed = store.FollowMember(new FollowMemberInput("member-2"));
        var followedAgain = store.FollowMember(new FollowMemberInput("member-2"));
        var favorite = store.AddFavorite(new AddFavoriteInput("listing-2"));
        var favoriteAgain = store.AddFavorite(new AddFavoriteInput("listing-2"));

        Assert.Equal(followed.Id, followedAgain.Id);
        Assert.Single(store.GetMyFavorites());
        Assert.Equal(favorite.Id, favoriteAgain.Id);
    }

    [Fact]
    public void MemberAndMemberListingQueriesArePaginated()
    {
        var store = new BookNookStore();

        var members = store.GetMembers(new MembersInput(5, 0));
        var listings = store.GetMemberListings(new MemberListingsInput("member-1", 12, 0));

        Assert.Equal(20, members.TotalCount);
        Assert.Equal(5, members.Items.Count);
        Assert.True(listings.TotalCount > 0);
        Assert.True(listings.Items.Count <= 12);
    }

    [Fact]
    public void SeededTitlesMapForSearchAndDetailPages()
    {
        var store = new BookNookStore();

        Assert.NotNull(store.GetTitle("title-124"));
        Assert.NotNull(store.GetTitle("title-632"));
    }

    [Fact]
    public void MemberLibraryContainsOnlyMarketplaceListings()
    {
        var store = new BookNookStore();

        var library = store.GetMemberLibrary("member-1");

        Assert.NotEmpty(library.Listings);
        Assert.All(library.Listings, listing => Assert.Equal("member-1", listing.SellerId));
    }

    [Fact]
    public void RegistrationCreatesUserLibraryAndAuthenticatedBookCanBeAdded()
    {
        var context = BookNookDbContext.CreateInMemory(Guid.NewGuid().ToString());
        var accessor = new Microsoft.AspNetCore.Http.HttpContextAccessor();
        var store = new BookNookStore(context, accessor);

        var auth = store.Register(new RegisterInput(
            "reader-one",
            "secret123",
            "Reader One",
            "reader.one@example.com"));

        Assert.Equal("Reader One", auth.Member.Name);
        Assert.Single(context.Libraries.Where(x => x.MemberId == auth.Member.Id));

        accessor.HttpContext = new Microsoft.AspNetCore.Http.DefaultHttpContext();
        accessor.HttpContext.Request.Headers.Authorization = $"Bearer {auth.Token}";

        var listing = store.CreateListing(new CreateListingInput(
            "9780000000001",
            "My First Book",
            new[] { "Test Author" },
            "Test Publisher",
            "English",
            2026,
            "Paperback",
            "Good",
            "A personal copy",
            null,
            1499,
            "RON",
            499,
            2,
            null));

        Assert.Equal("Draft", listing.Status);
        Assert.Contains(store.GetMyLibrary().Listings, x => x.Id == listing.Id);
    }

    [Fact]
    public void SeededUserCanLoginAndRejectsWrongPassword()
    {
        var store = new BookNookStore();

        var auth = store.Login(new LoginInput("ana.popescu", "password"));

        Assert.Equal("Ana Popescu", auth.Member.Name);
        Assert.Equal("Ana Popescu's library", auth.Library.Name);
        Assert.Throws<GraphQLException>(() =>
            store.Login(new LoginInput("ana.popescu", "wrong-password")));
    }
}
