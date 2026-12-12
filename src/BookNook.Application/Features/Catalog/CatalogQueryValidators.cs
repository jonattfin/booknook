using FluentValidation;

namespace BookNook.Application.Features.Catalog;

public sealed class SearchBooksQueryValidator : AbstractValidator<SearchBooksQuery>
{
    public SearchBooksQueryValidator()
    {
        RuleFor(x => x.Limit).InclusiveBetween(1, 100);
        RuleFor(x => x.Offset).GreaterThanOrEqualTo(0);
        RuleFor(x => x.Sort)
            .Must(sort => sort is null or "relevance" or "newest" or "title")
            .WithMessage("Sort must be relevance, newest, or title.");
    }
}

public sealed class GetBookQueryValidator : AbstractValidator<GetBookQuery>
{
    public GetBookQueryValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
    }
}
