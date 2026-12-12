using System.Linq.Expressions;

namespace BookNook.Domain;

public interface IRepository<TEntity> where TEntity : class
{
    IQueryable<TEntity> Query();
    Task<TEntity?> FindAsync(object[] keyValues, CancellationToken cancellationToken = default);
    Task AddAsync(TEntity entity, CancellationToken cancellationToken = default);
    void Update(TEntity entity);
    void Remove(TEntity entity);
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    int SaveChanges();
}

public interface IUnitOfWork
{
    IRepository<MemberEntity> Members { get; }
    IRepository<BookTitleEntity> Titles { get; }
    IRepository<BookCopyEntity> Copies { get; }
    IRepository<ReservationEntity> Reservations { get; }
    IRepository<LoanEntity> Loans { get; }
    IRepository<LockerEntity> Lockers { get; }
    IRepository<CustodyEventEntity> CustodyEvents { get; }
    IRepository<IssueEntity> Issues { get; }
    IRepository<NotificationEntity> Notifications { get; }
    IRepository<PilotMetricEntity> Metrics { get; }
    IRepository<CityEntity> Cities { get; }
    IRepository<LibraryEntity> Libraries { get; }
    Task<int> CommitAsync(CancellationToken cancellationToken = default);
    int Commit();
}
