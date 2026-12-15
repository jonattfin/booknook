namespace BookNook.Application;

public interface ICurrentMemberContext
{
    string CurrentMemberId { get; }
    string CreateSession(string memberId);
    bool RemoveSession();
}
