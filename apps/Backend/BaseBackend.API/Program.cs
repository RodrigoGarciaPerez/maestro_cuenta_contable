using BaseBackend.API.Endpoints;
using BaseBackend.API.Extensions;
using BaseBackend.Application;
using BaseBackend.Infrastructure;
using BaseBackend.Infrastructure.Persistence;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// ─── Services ────────────────────────────────────────────────────────────────
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddExceptionHandling();
builder.Services.AddDaprClient();

builder.Services.AddOpenApi();

builder.Services
    .AddHealthChecks()
    .AddDbContextCheck<ApplicationDbContext>("database", tags: ["ready"]);

// ─── Pipeline ─────────────────────────────────────────────────────────────────
var app = builder.Build();

app.UseExceptionHandler();
app.UseCloudEvents();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference(options =>
    {
        options.Title = "BaseBackend API";
        options.Theme = ScalarTheme.Purple;
    });
}

if (!app.Environment.IsDevelopment())
    app.UseHttpsRedirection();

// Health checks
app.MapHealthChecks("/health", new Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions
{
    Predicate = _ => false   // liveness: no dependencies checked
});
app.MapHealthChecks("/health/ready", new Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions
{
    Predicate = check => check.Tags.Contains("ready")
});

// ─── Endpoints ────────────────────────────────────────────────────────────────
// Register endpoint groups here as the project grows:
// app.MapGroup("/api/v1").MapExampleEndpoints();

app.MapSubscribeHandler();
app.MapGroup("/api/v1/dapr-example").MapDaprExampleEndpoints();

app.Run();
