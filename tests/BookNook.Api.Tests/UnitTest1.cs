namespace BookNook.Api.Tests;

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

        Assert.Equal(4, store.Context.Members.Count());
        Assert.Equal(6, store.Context.Titles.Count());
        Assert.Equal(5, store.Context.Listings.Count());
        Assert.Equal(2, store.Context.Orders.Count());
    }

    [Fact]
    public void SearchListingsFiltersByTitleAndActiveStatus()
    {
        var store = new BookNookStore();

        var results = store.SearchListings(new SearchListingsInput(Query: "Martian"));

        Assert.Equal(2, results.Items.Count);
        Assert.Equal("listing-1", results.Items[0].Id);
        Assert.Equal(2, results.TotalCount);
    }

    [Fact]
    public void CreateAndPublishListingCreatesSellerInventory()
    {
        var store = new BookNookStore();
        var listing = store.CreateListing(new CreateListingInput(
            "9780307887436", null, null, null, null, null,
            "Paperback", "Good", "Clean used copy", null, 1499, "USD", 499, 2));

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
            "listing-1", "address-1", "shipping-1", "checkout-test"));

        Assert.Equal("Paid", order.Status);
        Assert.Equal("Sold", store.GetListing("listing-1")!.Status);
        Assert.Equal(1798, order.TotalMinor);
    }
}
