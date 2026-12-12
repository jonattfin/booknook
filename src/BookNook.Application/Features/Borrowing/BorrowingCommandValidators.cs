using BookNook.Domain;
using FluentValidation;

namespace BookNook.Application.Features.Borrowing;

public sealed class RequestBookCommandValidator : AbstractValidator<RequestBookCommand>
{
    public RequestBookCommandValidator(IUnitOfWork unitOfWork)
    {
        RuleFor(x => x.MemberId).NotEmpty();
        RuleFor(x => x.TitleId)
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
            .Must(titleId => unitOfWork.Titles.Query().Any(x => x.Id == titleId))
            .WithMessage("Book title not found.");
        RuleFor(x => x)
            .Must(command => !unitOfWork.Reservations.Query().Any(x =>
                x.MemberId == command.MemberId &&
                x.TitleId == command.TitleId &&
                (x.Status == "Active" || x.Status == "Ready for pickup")))
            .WithMessage("You are already in this queue.")
            .WithName("Reservation");
    }
}

public sealed class CancelReservationCommandValidator : AbstractValidator<CancelReservationCommand>
{
    public CancelReservationCommandValidator(IUnitOfWork unitOfWork)
    {
        RuleFor(x => x.MemberId).NotEmpty();
        RuleFor(x => x.ReservationId)
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
            .Must(id => unitOfWork.Reservations.Query().Any(x => x.Id == id))
            .WithMessage("Reservation not found.");
        RuleFor(x => x)
            .Must(command =>
            {
                var reservation = unitOfWork.Reservations.Query()
                    .FirstOrDefault(x => x.Id == command.ReservationId);
                return reservation is null || reservation.MemberId == command.MemberId;
            })
            .WithMessage("Only the reserving member can cancel this reservation.");
        RuleFor(x => x)
            .Must(command =>
            {
                var reservation = unitOfWork.Reservations.Query()
                    .FirstOrDefault(x => x.Id == command.ReservationId);
                return reservation is null ||
                    (reservation.Status != "Completed" && reservation.Status != "Canceled");
            })
            .WithMessage("Reservation cannot be canceled.");
    }
}
