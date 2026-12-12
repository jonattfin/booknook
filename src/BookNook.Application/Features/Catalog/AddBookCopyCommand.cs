using BookNook.Domain;
using MediatR;

namespace BookNook.Application.Features.Catalog;

public sealed record AddBookCopyCommand(
    string Isbn,
    string? Title,
    IReadOnlyList<string>? Authors,
    string? Publisher,
    string? Language,
    int? PublicationYear,
    string Condition,
    bool LendingAvailable,
    string? Notes,
    string OwnerMemberId,
    string CityId = "city-1",
    string LibraryId = "library-1") : IRequest<BookCopyEntity>;

public sealed class AddBookCopyCommandHandler : IRequestHandler<AddBookCopyCommand, BookCopyEntity>
{
    private readonly IUnitOfWork _unitOfWork;

    public AddBookCopyCommandHandler(IUnitOfWork unitOfWork) => _unitOfWork = unitOfWork;

    public async Task<BookCopyEntity> Handle(AddBookCopyCommand request, CancellationToken cancellationToken)
    {
        var isbn = request.Isbn.Trim();

        var title = _unitOfWork.Titles.Query().FirstOrDefault(x => x.Isbn == isbn);
        if (title is null)
        {
            title = new BookTitleEntity
            {
                Id = $"title-{NextId(_unitOfWork.Titles.Query().Select(x => x.Id))}",
                Isbn = isbn,
                Title = request.Title!,
                AuthorsJson = System.Text.Json.JsonSerializer.Serialize(request.Authors?.ToList() ?? new List<string>()),
                Publisher = request.Publisher ?? "Unknown",
                Language = request.Language ?? "English",
                PublicationYear = request.PublicationYear ?? DateTime.UtcNow.Year,
                CoverColor = "#31566f"
            };
            await _unitOfWork.Titles.AddAsync(title);
        }

        var copy = new BookCopyEntity
        {
            Id = $"copy-{NextId(_unitOfWork.Copies.Query().Select(x => x.Id))}",
            Code = $"BN-WOOD-{Random.Shared.Next(1000, 9999)}",
            TitleId = title.Id,
            OwnerId = request.OwnerMemberId,
            Condition = request.Condition,
            State = "Draft",
            Location = "Owner",
            LendingAvailable = request.LendingAvailable,
            Notes = request.Notes,
            LibraryId = request.LibraryId
        };
        await _unitOfWork.Copies.AddAsync(copy);
        await _unitOfWork.CommitAsync(cancellationToken);
        return copy;
    }

    private static int NextId(IEnumerable<string> keys) =>
        keys.Select(x => x.Contains('-') ? x[(x.LastIndexOf('-') + 1)..] : x)
            .Select(x => int.TryParse(x, out var value) ? value : 0)
            .DefaultIfEmpty(0).Max() + 1;
}
