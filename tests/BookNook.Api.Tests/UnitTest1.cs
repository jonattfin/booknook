namespace BookNook.Api.Tests;

using BookNook.Application;
using BookNook.Application.Features.Catalog;
using FluentValidation;
using BookNook.Infrastructure;
using BookNook.Domain;

public class BookNookStoreTests
{
    [Fact]
    public async Task FluentValidationRejectsInvalidSearchLimit()
    {
        var context = BookNookDbContext.CreateInMemory();
        var unitOfWork = new EfUnitOfWork(context);
        var validator = new SearchBooksQueryValidator();

        var result = await validator.ValidateAsync(new SearchBooksQuery(null, null, null, Limit: 101));

        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, error => error.PropertyName == "Limit");
    }

    [Fact]
    public void CanceledRequestDoesNotExecuteStoreOperation()
    {
        var store = new BookNookStore();
        using var cancellation = new CancellationTokenSource();
        cancellation.Cancel();

        Assert.Throws<OperationCanceledException>(() =>
            store.SearchBooks(new SearchBooksInput(), cancellation.Token));
    }

    [Fact]
    public void StartupSeedsEntityFrameworkDatabase()
    {
        var store = new BookNookStore();

        Assert.Equal(5, store.Context.Members.Count());
        Assert.Equal(12, store.Context.Titles.Count());
        Assert.Equal(12, store.Context.Copies.Count());
        Assert.Equal(3, store.Context.Lockers.Count());
    }

    [Fact]
    public void SearchBooksFiltersByTitleAndLanguage()
    {
        var store = new BookNookStore();

        var results = store.SearchBooks(new SearchBooksInput(Query: "Martian", Language: "English"));

        Assert.Single(results.Items);
        Assert.Equal("The Martian", results.Items[0].Title);
        Assert.Equal(1, results.TotalCount);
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
