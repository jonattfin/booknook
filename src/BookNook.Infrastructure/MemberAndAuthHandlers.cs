using System.Security.Cryptography;
using System.Text;
using BookNook.Application;
using BookNook.Domain;
using MediatR;

namespace BookNook.Infrastructure;

public sealed class GetMeHandler : MarketplaceHandlerBase, IRequestHandler<GetMeQuery, Member>
{
    private readonly ICurrentMemberContext _currentMember;
    public GetMeHandler(BookNookDbContext context, ICurrentMemberContext currentMember) : base(context) =>
        _currentMember = currentMember;
    public Task<Member> Handle(GetMeQuery request, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        return Task.FromResult(MapMember(Context.Members.Single(x => x.Id == _currentMember.CurrentMemberId)));
    }
}

public sealed class GetMyLibraryHandler : MarketplaceHandlerBase, IRequestHandler<GetMyLibraryQuery, Library>
{
    private readonly ICurrentMemberContext _currentMember;
    public GetMyLibraryHandler(BookNookDbContext context, ICurrentMemberContext currentMember) : base(context) =>
        _currentMember = currentMember;
    public Task<Library> Handle(GetMyLibraryQuery request, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var library = Context.Libraries.Single(x => x.MemberId == _currentMember.CurrentMemberId);
        return Task.FromResult(MapLibrary(library));
    }
}

public sealed class GetMemberLibraryHandler : MarketplaceHandlerBase, IRequestHandler<GetMemberLibraryQuery, Library>
{
    public GetMemberLibraryHandler(BookNookDbContext context) : base(context) { }
    public Task<Library> Handle(GetMemberLibraryQuery request, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var library = Context.Libraries.FirstOrDefault(x => x.MemberId == request.MemberId)
            ?? throw new NotFoundException("Library not found.");
        return Task.FromResult(MapLibrary(library));
    }
}

public sealed class GetMemberHandler : MarketplaceHandlerBase, IRequestHandler<GetMemberQuery, Member?>
{
    public GetMemberHandler(BookNookDbContext context) : base(context) { }
    public Task<Member?> Handle(GetMemberQuery request, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var member = Context.Members.FirstOrDefault(x => x.Id == request.Id);
        return Task.FromResult(member is null ? null : MapMember(member));
    }
}

public sealed class GetMembersHandler : MarketplaceHandlerBase, IRequestHandler<GetMembersQuery, MemberPage>
{
    public GetMembersHandler(BookNookDbContext context) : base(context) { }
    public Task<MemberPage> Handle(GetMembersQuery request, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var input = request.Input ?? new MembersInput();
        var limit = Math.Clamp(input.Limit, 1, 100);
        var offset = Math.Max(0, input.Offset);
        var members = Context.Members.OrderBy(x => x.Id).ToList();
        var items = members.Skip(offset).Take(limit).Select(MapMember).ToList();
        return Task.FromResult(new MemberPage(items, members.Count, limit, offset,
            offset + items.Count < members.Count));
    }
}

public sealed class RegisterHandler : MarketplaceHandlerBase, IRequestHandler<RegisterCommand, AuthPayload>
{
    private readonly ICurrentMemberContext _currentMember;
    public RegisterHandler(BookNookDbContext context, ICurrentMemberContext currentMember) : base(context) =>
        _currentMember = currentMember;
    public async Task<AuthPayload> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var input = request.Input;
        var username = input.Username.Trim();
        if (username.Length < 3) throw new BusinessRuleException("Username must be at least 3 characters.");
        if (input.Password.Length < 6) throw new BusinessRuleException("Password must be at least 6 characters.");
        if (Context.Members.Any(x => x.Username.Equals(username, StringComparison.OrdinalIgnoreCase)))
            throw new ConflictException("That username is already registered.");
        var memberId = $"member-{NextId(Context.Members.Select(x => x.Id))}";
        var salt = Guid.NewGuid().ToString("N");
        var member = new MemberEntity
        {
            Id = memberId, Username = username, PasswordSalt = salt,
            PasswordHash = HashPassword(input.Password, salt),
            DisplayName = input.DisplayName.Trim(),
            Email = input.Email?.Trim() ?? $"{username}@example.com",
            Role = "buyerSeller", Status = "Active",
            StorefrontName = $"{input.DisplayName.Trim()}'s library",
            AvatarUrl = $"https://i.pravatar.cc/160?u={Uri.EscapeDataString(username)}",
            Location = "Romania", Biography = "New BookNook reader"
        };
        var library = new LibraryEntity
        {
            Id = $"library-{NextId(Context.Libraries.Select(x => x.Id))}",
            MemberId = memberId, Name = $"{member.DisplayName}'s library",
            Description = "My personal book collection",
            CreatedAt = DateTime.UtcNow.ToString("O")
        };
        await Context.Members.AddAsync(member, cancellationToken);
        await Context.Libraries.AddAsync(library, cancellationToken);
        var token = _currentMember.CreateSession(member.Id);
        return new AuthPayload(token, MapMember(member), MapLibrary(library));
    }

    private static string HashPassword(string password, string salt) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(salt + password)));
}

public sealed class LoginHandler : MarketplaceHandlerBase, IRequestHandler<LoginCommand, AuthPayload>
{
    private readonly ICurrentMemberContext _currentMember;
    public LoginHandler(BookNookDbContext context, ICurrentMemberContext currentMember) : base(context) =>
        _currentMember = currentMember;
    public Task<AuthPayload> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var member = Context.Members.FirstOrDefault(x =>
            x.Username.Equals(request.Input.Username.Trim(), StringComparison.OrdinalIgnoreCase));
        if (member is null || member.PasswordHash != HashPassword(request.Input.Password, member.PasswordSalt))
            throw new BusinessRuleException("Invalid username or password.");
        var library = Context.Libraries.Single(x => x.MemberId == member.Id);
        var token = _currentMember.CreateSession(member.Id);
        return Task.FromResult(new AuthPayload(token, MapMember(member), MapLibrary(library)));
    }
    private static string HashPassword(string password, string salt) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(salt + password)));
}

public sealed class LogoutHandler : MarketplaceHandlerBase, IRequestHandler<LogoutCommand, bool>
{
    private readonly ICurrentMemberContext _currentMember;
    public LogoutHandler(BookNookDbContext context, ICurrentMemberContext currentMember) : base(context) =>
        _currentMember = currentMember;
    public Task<bool> Handle(LogoutCommand request, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        return Task.FromResult(_currentMember.RemoveSession());
    }
}

public sealed class UpdateProfileHandler : MarketplaceHandlerBase, IRequestHandler<UpdateProfileCommand, Member>
{
    private readonly ICurrentMemberContext _currentMember;
    public UpdateProfileHandler(BookNookDbContext context, ICurrentMemberContext currentMember) : base(context) =>
        _currentMember = currentMember;
    public async Task<Member> Handle(UpdateProfileCommand request, CancellationToken cancellationToken)
    {
        var member = Context.Members.Single(x => x.Id == _currentMember.CurrentMemberId);
        member.DisplayName = request.Input.DisplayName;
        member.Email = request.Input.Email;
        member.StorefrontName = request.Input.StorefrontName;
        Context.Members.Update(member);
        return MapMember(member);
    }
}

public sealed class UpdateMemberStatusHandler : MarketplaceHandlerBase, IRequestHandler<UpdateMemberStatusCommand, Member>
{
    public UpdateMemberStatusHandler(BookNookDbContext context) : base(context) { }
    public async Task<Member> Handle(UpdateMemberStatusCommand request, CancellationToken cancellationToken)
    {
        var member = Context.Members.FirstOrDefault(x => x.Id == request.Input.MemberId)
            ?? throw new NotFoundException("Member not found.");
        member.Status = request.Input.Status;
        Context.Members.Update(member);
        return MapMember(member);
    }
}
