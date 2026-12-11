var builder = DistributedApplication.CreateBuilder(args);

var postgres = builder.AddPostgres("postgres")
    .WithDataVolume();

var database = postgres.AddDatabase("booknook");

var api = builder.AddDotnetProject("api", "../BookNook.Api/BookNook.Api.csproj")
    .WithReference(database)
    .WaitFor(database);

builder.AddJavaScriptApp("web", "../booknook-web", "dev")
    .WithReference(api)
    .WithHttpEndpoint(env: "PORT")
    .WithExternalHttpEndpoints();

builder.Build().Run();
