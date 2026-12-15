using BookNook.Domain;
using BookNook.Infrastructure;
using BookNook.Application;
using MediatR;

var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();

builder.Services.AddSingleton<BookNookDbContext>(_ =>
    BookNookDbContext.CreateInMemory("BookNook"));
builder.Services.AddHttpContextAccessor();
builder.Services.AddSingleton<ICurrentMemberContext, CurrentMemberContext>();
builder.Services.AddMediatR(configuration =>
{
    configuration.RegisterServicesFromAssemblies(
        typeof(GetMeQuery).Assembly,
        typeof(BookNookDbContext).Assembly);
    configuration.AddOpenBehavior(typeof(AuthorizationBehavior<,>));
    configuration.AddOpenBehavior(typeof(TransactionBehavior<,>));
});
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.AllowAnyOrigin()
            .AllowAnyHeader()
            .AllowAnyMethod());
});

builder.Services
    .AddGraphQLServer()
    .AddErrorFilter<ApplicationExceptionErrorFilter>()
    .AddQueryType<Query>()
    .AddTypeExtension<MemberQueries>()
    .AddTypeExtension<MarketplaceQueries>()
    .AddFiltering()
    .AddSorting()
    .AddProjections()
    .AddMutationType<Mutation>();

var app = builder.Build();

app.UseCors();
app.MapGraphQL();
app.MapDefaultEndpoints();

app.Run();

public sealed class Query
{
    public string Health() => "BookNook API is healthy";
}
