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

    public IQueryable<TEntity> Query() => _set;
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
        Listings = new EfRepository<ListingEntity>(context);
        Orders = new EfRepository<OrderEntity>(context);
        Disputes = new EfRepository<DisputeEntity>(context);
        Notifications = new EfRepository<NotificationEntity>(context);
        Metrics = new EfRepository<MarketplaceMetricEntity>(context);
        Carts = new EfRepository<CartEntity>(context);
        CartItems = new EfRepository<CartItemEntity>(context);
        Favorites = new EfRepository<FavoriteEntity>(context);
        Follows = new EfRepository<FollowEntity>(context);
        Addresses = new EfRepository<AddressEntity>(context);
        Libraries = new EfRepository<LibraryEntity>(context);
    }

    public IRepository<MemberEntity> Members { get; }
    public IRepository<BookTitleEntity> Titles { get; }
    public IRepository<ListingEntity> Listings { get; }
    public IRepository<OrderEntity> Orders { get; }
    public IRepository<DisputeEntity> Disputes { get; }
    public IRepository<NotificationEntity> Notifications { get; }
    public IRepository<MarketplaceMetricEntity> Metrics { get; }
    public IRepository<CartEntity> Carts { get; }
    public IRepository<CartItemEntity> CartItems { get; }
    public IRepository<FavoriteEntity> Favorites { get; }
    public IRepository<FollowEntity> Follows { get; }
    public IRepository<AddressEntity> Addresses { get; }
    public IRepository<LibraryEntity> Libraries { get; }
    public Task<int> CommitAsync(CancellationToken cancellationToken = default) =>
        _context.SaveChangesAsync(cancellationToken);
    public int Commit() => _context.SaveChanges();
}
