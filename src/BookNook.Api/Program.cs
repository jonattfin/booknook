using BookNook.Application;
using BookNook.Application.Behaviors;
using BookNook.Application.Features.Catalog;
using BookNook.Domain;
using BookNook.Infrastructure;
using FluentValidation;

var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();

builder.Services.AddSingleton<BookNookDbContext>(_ =>
    BookNookDbContext.CreateInMemory("BookNook"));
builder.Services.AddSingleton<IUnitOfWork>(provider =>
    new EfUnitOfWork(provider.GetRequiredService<BookNookDbContext>()));
builder.Services.AddSingleton<BookNookStore>();
builder.Services.AddMediatR(config =>
{
    config.RegisterServicesFromAssembly(typeof(SearchBooksQuery).Assembly);
    config.AddOpenBehavior(typeof(ValidationBehavior<,>));
});
builder.Services.AddValidatorsFromAssembly(typeof(SearchBooksQuery).Assembly);
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.AllowAnyOrigin()
            .AllowAnyHeader()
            .AllowAnyMethod());
});

builder.Services
    .AddGraphQLServer()
    .AddQueryType<Query>()
    .AddTypeExtension<MemberQueries>()
    .AddTypeExtension<CatalogQueries>()
    .AddTypeExtension<OperationsQueries>()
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
