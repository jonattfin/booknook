using BookNook.Domain;
using MediatR;

namespace BookNook.Application.Features.Borrowing;

public sealed record RequestBookCommand(string MemberId, string TitleId) : IRequest<ReservationEntity>;

public sealed class RequestBookCommandHandler : IRequestHandler<RequestBookCommand, ReservationEntity>
{
    private readonly IUnitOfWork _unitOfWork;

    public RequestBookCommandHandler(IUnitOfWork unitOfWork) => _unitOfWork = unitOfWork;

    public async Task<ReservationEntity> Handle(RequestBookCommand request, CancellationToken cancellationToken)
    {
        if (_unitOfWork.Reservations.Query().Any(x => x.MemberId == request.MemberId &&
            x.TitleId == request.TitleId &&
            (x.Status == "Active" || x.Status == "Ready for pickup")))
            throw new InvalidOperationException("You are already in this queue.");

        var copy = _unitOfWork.Copies.Query().FirstOrDefault(x =>
            x.TitleId == request.TitleId && x.LendingAvailable && x.State == "Available");
        ReservationEntity reservation;
        if (copy is not null)
        {
            reservation = new ReservationEntity
            {
                Id = $"reservation-{NextId(_unitOfWork.Reservations.Query().Select(x => x.Id))}",
                MemberId = request.MemberId,
                TitleId = request.TitleId,
                CopyId = copy.Id,
                Status = "Ready for pickup",
                Deadline = DateTime.UtcNow.AddHours(48).ToString("O")
            };
            copy.State = "AwaitingOwnerDeposit";
            _unitOfWork.Copies.Update(copy);
        }
        else
        {
            reservation = new ReservationEntity
            {
                Id = $"reservation-{NextId(_unitOfWork.Reservations.Query().Select(x => x.Id))}",
                MemberId = request.MemberId,
                TitleId = request.TitleId,
                Status = "Active",
                QueuePosition = _unitOfWork.Reservations.Query()
                    .Count(x => x.TitleId == request.TitleId && x.Status == "Active") + 1
            };
        }

        await _unitOfWork.Reservations.AddAsync(reservation);
        await _unitOfWork.CommitAsync(cancellationToken);
        return reservation;
    }

    private static int NextId(IEnumerable<string> keys) =>
        keys.Select(x => x.Contains('-') ? x[(x.LastIndexOf('-') + 1)..] : x)
            .Select(x => int.TryParse(x, out var value) ? value : 0)
            .DefaultIfEmpty(0).Max() + 1;
}

public sealed record CancelReservationCommand(string MemberId, string ReservationId) : IRequest<ReservationEntity>;

public sealed class CancelReservationCommandHandler : IRequestHandler<CancelReservationCommand, ReservationEntity>
{
    private readonly IUnitOfWork _unitOfWork;

    public CancelReservationCommandHandler(IUnitOfWork unitOfWork) => _unitOfWork = unitOfWork;

    public async Task<ReservationEntity> Handle(CancelReservationCommand request, CancellationToken cancellationToken)
    {
        var reservation = _unitOfWork.Reservations.Query().FirstOrDefault(x => x.Id == request.ReservationId)
            ?? throw new InvalidOperationException("Reservation not found.");
        if (reservation.MemberId != request.MemberId)
            throw new InvalidOperationException("Only the reserving member can cancel this reservation.");
        if (reservation.Status is "Completed" or "Canceled")
            throw new InvalidOperationException("Reservation cannot be canceled.");

        reservation.Status = "Canceled";
        reservation.CopyId = null;
        reservation.QueuePosition = null;
        _unitOfWork.Reservations.Update(reservation);
        await _unitOfWork.CommitAsync(cancellationToken);
        return reservation;
    }
}
