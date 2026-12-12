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
    IRepository<ListingEntity> Listings { get; }
    IRepository<OrderEntity> Orders { get; }
    IRepository<DisputeEntity> Disputes { get; }
    IRepository<NotificationEntity> Notifications { get; }
    IRepository<MarketplaceMetricEntity> Metrics { get; }
    IRepository<CartEntity> Carts { get; }
    IRepository<CartItemEntity> CartItems { get; }
    IRepository<FavoriteEntity> Favorites { get; }
    IRepository<FollowEntity> Follows { get; }
    IRepository<AddressEntity> Addresses { get; }
    IRepository<LibraryEntity> Libraries { get; }
    Task<int> CommitAsync(CancellationToken cancellationToken = default);
    int Commit();
}
