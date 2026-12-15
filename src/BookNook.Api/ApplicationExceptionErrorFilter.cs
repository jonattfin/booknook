using BookNook.Application;
using HotChocolate;
using HotChocolate.Execution;

public sealed class ApplicationExceptionErrorFilter : IErrorFilter
{
    public IError OnError(IError error)
    {
        if (error.Exception is not BookNookException exception)
            return error;

        return error
            .WithMessage(exception.Message)
            .WithCode(exception.Code);
    }
}
