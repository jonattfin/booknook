var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();

builder.Services.AddSingleton<BookNookStore>();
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
