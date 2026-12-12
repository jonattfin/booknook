using BookNook.Domain;
using FluentValidation;

namespace BookNook.Application.Features.Catalog;

public sealed class AddBookCopyCommandValidator : AbstractValidator<AddBookCopyCommand>
{
    public AddBookCopyCommandValidator(IUnitOfWork unitOfWork)
    {
        RuleFor(x => x.Isbn)
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
            .MaximumLength(32);

        RuleFor(x => x.Title).MaximumLength(300);
        RuleFor(x => x.Publisher).MaximumLength(200);
        RuleFor(x => x.Language).MaximumLength(100);
        RuleFor(x => x.PublicationYear)
            .InclusiveBetween(1000, 2100)
            .When(x => x.PublicationYear.HasValue);

        RuleFor(x => x.Condition)
            .NotEmpty()
            .Must(x => x is "New" or "Good" or "Fair" or "Damaged")
            .WithMessage("Condition must be New, Good, Fair, or Damaged.");

        RuleFor(x => x.OwnerMemberId).NotEmpty();
        RuleFor(x => x.CityId).NotEmpty();
        RuleFor(x => x.LibraryId)
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
            .Must(libraryId =>
            {
                var library = unitOfWork.Libraries.Query()
                    .FirstOrDefault(x => x.Id == libraryId);
                return library is not null;
            })
            .WithMessage("Library not found.");
        RuleFor(x => x)
            .Must(command =>
            {
                var library = unitOfWork.Libraries.Query()
                    .FirstOrDefault(x => x.Id == command.LibraryId);
                return library is null || library.CityId == command.CityId;
            })
            .WithMessage("Library must belong to the selected city.");

        RuleFor(x => x.Title)
            .Cascade(CascadeMode.Stop)
            .MustAsync(async (command, _, cancellationToken) =>
            {
                cancellationToken.ThrowIfCancellationRequested();
                await Task.CompletedTask;
                var isbn = command.Isbn.Trim();
                return unitOfWork.Titles.Query().Any(x => x.Isbn == isbn) ||
                    !string.IsNullOrWhiteSpace(command.Title);
            })
            .WithMessage("Title is required for an unknown ISBN.");
    }
}
