namespace BookNook.Application;

public abstract class BookNookException : Exception
{
    protected BookNookException(string message, string code) : base(message)
    {
        Code = code;
    }

    public string Code { get; }
}

public sealed class BusinessRuleException : BookNookException
{
    public BusinessRuleException(string message) : base(message, "BUSINESS_RULE") { }
}

public sealed class ForbiddenException : BookNookException
{
    public ForbiddenException(string message = "Forbidden.") : base(message, "FORBIDDEN") { }
}

public sealed class NotFoundException : BookNookException
{
    public NotFoundException(string message) : base(message, "NOT_FOUND") { }
}

public sealed class ConflictException : BookNookException
{
    public ConflictException(string message) : base(message, "CONFLICT") { }
}
