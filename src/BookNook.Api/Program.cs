var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();

builder.Services
    .AddGraphQLServer()
    .AddQueryType<Query>()
    .AddTypeExtension<MemberQueries>();

var app = builder.Build();

app.MapGraphQL();
app.MapDefaultEndpoints();

app.Run();

public sealed class Query
{
    public string Health() => "BookNook API is healthy";
}

public sealed class MemberQueries
{
    [GraphQLName("me")]
    public Member Me() =>
        new("not-authenticated", "Development Member", "member");
}

public sealed record Member(
    string Id,
    string DisplayName,
    string Role);
