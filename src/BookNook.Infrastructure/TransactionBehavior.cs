using BookNook.Application;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace BookNook.Infrastructure;

public sealed class TransactionBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : notnull
{
    private readonly BookNookDbContext _context;

    public TransactionBehavior(BookNookDbContext context)
    {
        _context = context;
    }

    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken cancellationToken)
    {
        if (request is not ITransactionalCommand)
            return await next();

        if (!_context.Database.IsRelational())
        {
            var inMemoryResponse = await next();
            await _context.SaveChangesAsync(cancellationToken);
            return inMemoryResponse;
        }

        await using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            var response = await next();
            await _context.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
            return response;
        }
        catch
        {
            await transaction.RollbackAsync(cancellationToken);
            throw;
        }
    }
}
