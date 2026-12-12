using BookNook.Domain;
using Microsoft.EntityFrameworkCore;

namespace BookNook.Infrastructure;

public sealed class EfRepository<TEntity> : IRepository<TEntity> where TEntity : class
{
    private readonly DbContext _context;
    private readonly DbSet<TEntity> _set;

    public EfRepository(BookNookDbContext context)
    {
        _context = context;
        _set = context.Set<TEntity>();
    }

    public IQueryable<TEntity> Query() => _set.AsNoTracking();
    public Task<TEntity?> FindAsync(object[] keyValues, CancellationToken cancellationToken = default) =>
        _set.FindAsync(keyValues, cancellationToken).AsTask();
    public Task AddAsync(TEntity entity, CancellationToken cancellationToken = default) =>
        _set.AddAsync(entity, cancellationToken).AsTask();
    public void Update(TEntity entity) => _set.Update(entity);
    public void Remove(TEntity entity) => _set.Remove(entity);
    public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default) =>
        _context.SaveChangesAsync(cancellationToken);
    public int SaveChanges() => _context.SaveChanges();
}

public sealed class EfUnitOfWork : IUnitOfWork
{
    private readonly BookNookDbContext _context;

    public EfUnitOfWork(BookNookDbContext context)
    {
        _context = context;
        Members = new EfRepository<MemberEntity>(context);
        Titles = new EfRepository<BookTitleEntity>(context);
        Copies = new EfRepository<BookCopyEntity>(context);
        Reservations = new EfRepository<ReservationEntity>(context);
        Loans = new EfRepository<LoanEntity>(context);
        Lockers = new EfRepository<LockerEntity>(context);
        CustodyEvents = new EfRepository<CustodyEventEntity>(context);
        Issues = new EfRepository<IssueEntity>(context);
        Notifications = new EfRepository<NotificationEntity>(context);
        Metrics = new EfRepository<PilotMetricEntity>(context);
        Cities = new EfRepository<CityEntity>(context);
        Libraries = new EfRepository<LibraryEntity>(context);
    }

    public IRepository<MemberEntity> Members { get; }
    public IRepository<BookTitleEntity> Titles { get; }
    public IRepository<BookCopyEntity> Copies { get; }
    public IRepository<ReservationEntity> Reservations { get; }
    public IRepository<LoanEntity> Loans { get; }
    public IRepository<LockerEntity> Lockers { get; }
    public IRepository<CustodyEventEntity> CustodyEvents { get; }
    public IRepository<IssueEntity> Issues { get; }
    public IRepository<NotificationEntity> Notifications { get; }
    public IRepository<PilotMetricEntity> Metrics { get; }
    public IRepository<CityEntity> Cities { get; }
    public IRepository<LibraryEntity> Libraries { get; }
    public Task<int> CommitAsync(CancellationToken cancellationToken = default) =>
        _context.SaveChangesAsync(cancellationToken);
    public int Commit() => _context.SaveChanges();
}
