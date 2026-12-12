using BookNook.Domain;
using MediatR;

namespace BookNook.Application.Features.Catalog;

public sealed record SearchBooksQuery(
    string? Query,
    string? Language,
    string? Sort,
    string? CityId = null,
    string? LibraryId = null,
    int Limit = 20,
    int Offset = 0) : IRequest<BookSearchPage>;

public sealed record BookSearchPage(
    IReadOnlyList<BookTitleEntity> Items,
    int TotalCount,
    int Page,
    int PageSize,
    bool HasNextPage);

public sealed class SearchBooksQueryHandler : IRequestHandler<SearchBooksQuery, BookSearchPage>
{
    private readonly IUnitOfWork _unitOfWork;

    public SearchBooksQueryHandler(IUnitOfWork unitOfWork) => _unitOfWork = unitOfWork;

    public Task<BookSearchPage> Handle(SearchBooksQuery request, CancellationToken cancellationToken)
    {
        var result = _unitOfWork.Titles.Query().AsEnumerable();
        if (!string.IsNullOrWhiteSpace(request.Query))
        {
            var query = request.Query.Trim();
            result = result.Where(x =>
                x.Title.Contains(query, StringComparison.OrdinalIgnoreCase) ||
                x.Isbn.Contains(query, StringComparison.OrdinalIgnoreCase));
        }
        if (!string.IsNullOrWhiteSpace(request.Language) && request.Language != "All")
            result = result.Where(x => x.Language.Equals(request.Language, StringComparison.OrdinalIgnoreCase));

        if (!string.IsNullOrWhiteSpace(request.CityId))
        {
            var libraryIds = _unitOfWork.Libraries.Query()
                .Where(x => x.CityId == request.CityId)
                .Select(x => x.Id)
                .ToHashSet();
            var titleIds = _unitOfWork.Copies.Query()
                .Where(x => x.LibraryId != null && libraryIds.Contains(x.LibraryId))
                .Select(x => x.TitleId)
                .ToHashSet();
            result = result.Where(x => titleIds.Contains(x.Id));
        }
        if (!string.IsNullOrWhiteSpace(request.LibraryId))
        {
            var titleIds = _unitOfWork.Copies.Query()
                .Where(x => x.LibraryId == request.LibraryId)
                .Select(x => x.TitleId)
                .ToHashSet();
            result = result.Where(x => titleIds.Contains(x.Id));
        }

        result = request.Sort?.ToLowerInvariant() switch
        {
            "newest" => result.OrderByDescending(x => x.PublicationYear).ThenBy(x => x.Title),
            "title" => result.OrderBy(x => x.Title),
            _ => result.OrderByDescending(x => x.AvailableCopies).ThenBy(x => x.Title)
        };

        var ordered = result.ToList();
        var limit = Math.Clamp(request.Limit, 1, 100);
        var offset = Math.Max(0, request.Offset);
        var items = ordered.Skip(offset).Take(limit).ToList();
        var page = offset / limit + 1;

        return Task.FromResult(new BookSearchPage(
            items,
            ordered.Count,
            page,
            limit,
            offset + items.Count < ordered.Count));
    }
}

public sealed record GetBookQuery(string Id) : IRequest<BookTitleEntity?>;

public sealed class GetBookQueryHandler : IRequestHandler<GetBookQuery, BookTitleEntity?>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetBookQueryHandler(IUnitOfWork unitOfWork) => _unitOfWork = unitOfWork;

    public async Task<BookTitleEntity?> Handle(GetBookQuery request, CancellationToken cancellationToken) =>
        await _unitOfWork.Titles.FindAsync(new object[] { request.Id }, cancellationToken);
}
