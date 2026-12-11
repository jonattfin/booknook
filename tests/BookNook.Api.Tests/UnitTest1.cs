namespace BookNook.Api.Tests;

public class BookNookStoreTests
{
    [Fact]
    public void SearchBooksFiltersByTitleAndLanguage()
    {
        var store = new BookNookStore();

        var results = store.SearchBooks(new SearchBooksInput(Query: "Martian", Language: "English"));

        Assert.Single(results);
        Assert.Equal("The Martian", results[0].Title);
    }

    [Fact]
    public void RequestBookRejectsOverdueBorrower()
    {
        var store = new BookNookStore();

        Assert.Throws<HotChocolate.GraphQLException>(
            () => store.RequestBook(new RequestBookInput("title-1")));
    }

    [Fact]
    public void RequestRenewalRejectsLimitReachedLoan()
    {
        var store = new BookNookStore();

        Assert.Throws<HotChocolate.GraphQLException>(
            () => store.RequestRenewal(new RequestRenewalInput("loan-2")));
    }

    [Fact]
    public void AddBookCopyCreatesKnownTitleCopy()
    {
        var store = new BookNookStore();

        var copy = store.AddBookCopy(new AddBookCopyInput(
            "9780307887436",
            null,
            null,
            null,
            null,
            null,
            "Good",
            true,
            "Home shelf"));

        Assert.Equal("title-1", copy.TitleId);
        Assert.Equal("member-1", copy.OwnerId);
        Assert.Equal(CopyState.Draft, copy.State);
    }
}
