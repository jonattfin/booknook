using BookNook.Application;
using System.Security.Cryptography;

public sealed class CurrentMemberContext : ICurrentMemberContext
{
    private readonly IHttpContextAccessor _httpContextAccessor;
    private readonly object _sync = new();
    private readonly Dictionary<string, string> _sessions = new();

    public CurrentMemberContext(IHttpContextAccessor httpContextAccessor) =>
        _httpContextAccessor = httpContextAccessor;

    public string CurrentMemberId
    {
        get
        {
            var authorization = _httpContextAccessor.HttpContext?.Request.Headers.Authorization.ToString();
            if (authorization?.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase) == true)
            {
                var token = authorization["Bearer ".Length..].Trim();
                lock (_sync)
                    if (_sessions.TryGetValue(token, out var memberId))
                        return memberId;
            }
            return "member-1";
        }
    }

    public string CreateSession(string memberId)
    {
        var token = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
        lock (_sync)
            _sessions[token] = memberId;
        return token;
    }

    public bool RemoveSession()
    {
        var authorization = _httpContextAccessor.HttpContext?.Request.Headers.Authorization.ToString();
        if (authorization?.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase) != true)
            return false;
        var token = authorization["Bearer ".Length..].Trim();
        lock (_sync)
            return _sessions.Remove(token);
    }
}
