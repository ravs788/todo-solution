using System.Net;
using System.Data.Common;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using TodoBackend.Api.Data;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Xunit;
using TodoBackend.Api.Configuration;

namespace TodoBackend.Tests;

public sealed class FoundationTests
{
    [Theory]
    [InlineData("Development", "/health/live")]
    [InlineData("Development", "/health/ready")]
    [InlineData("Production", "/health/live")]
    [InlineData("Production", "/health/ready")]
    public async Task HealthyHostServesBothProbesAnonymously(string environment, string path)
    {
        await using var factory = CreateFactory(environment);
        using var client = factory.CreateClient();

        using var response = await client.GetAsync(path, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("Healthy", await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
    }

    [Fact]
    public async Task DatabaseFailureMakesHostUnreadyWithoutAffectingLiveness()
    {
        var connections = new RejectConnectionsInterceptor();
        await using var factory = CreateFactory("Production").WithWebHostBuilder(builder =>
            builder.ConfigureServices(services => services.AddDbContext<TodoDbContext>(options =>
                options.AddInterceptors(connections))));
        using var client = factory.CreateClient();
        connections.Reject = true;

        using var readiness = await client.GetAsync("/health/ready", TestContext.Current.CancellationToken);
        using var liveness = await client.GetAsync("/health/live", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.ServiceUnavailable, readiness.StatusCode);
        Assert.Equal("Unhealthy", await readiness.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
        Assert.Equal(HttpStatusCode.OK, liveness.StatusCode);
    }

    [Theory]
    [InlineData("Development")]
    [InlineData("Production")]
    public async Task LegacyDatabaseHealthChecksTheDatabaseAnonymously(string environment)
    {
        await using var factory = CreateFactory(environment);
        using var client = factory.CreateClient();

        using var response = await client.GetAsync("/api/db-health", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("text/plain", response.Content.Headers.ContentType?.MediaType);
        Assert.Equal("Database connection is successful!",
            await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
    }

    [Fact]
    public async Task LegacyDatabaseHealthReturnsUnavailableWithoutPrivateFailureDetails()
    {
        var connections = new RejectConnectionsInterceptor();
        await using var factory = CreateFactory("Production").WithWebHostBuilder(builder =>
            builder.ConfigureServices(services => services.AddDbContext<TodoDbContext>(options =>
                options.AddInterceptors(connections))));
        using var client = factory.CreateClient();
        connections.Reject = true;

        using var response = await client.GetAsync("/api/db-health", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
        var body = await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken);
        Assert.Contains("Database connection is NOT valid!", body);
        Assert.DoesNotContain("Private health failure", body);
    }

    [Fact]
    public async Task DevelopmentExposesOpenApiWithConfiguredTitle()
    {
        await using var factory = CreateFactory("Development").WithWebHostBuilder(builder =>
            builder.ConfigureAppConfiguration((context, configuration) =>
                configuration.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["Api:Title"] = "Configured API"
                })));
        using var client = factory.CreateClient();

        using var response = await client.GetAsync("/openapi/v1.json", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
        Assert.Equal("Configured API", document.RootElement.GetProperty("info").GetProperty("title").GetString());
        Assert.True(document.RootElement.TryGetProperty("paths", out _));
    }

    [Fact]
    public async Task ProductionKeepsOpenApiPrivate()
    {
        await using var factory = CreateFactory("Production");
        using var client = factory.CreateClient();

        using var response = await client.GetAsync("/openapi/v1.json", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task UnexpectedExceptionsReturnProblemDetailsWithoutExceptionContents()
    {
        await using var factory = CreateFactory("Production").WithWebHostBuilder(builder =>
            builder.ConfigureServices(services =>
                services.AddControllers().AddApplicationPart(typeof(FailureController).Assembly)));
        using var client = factory.CreateClient();

        using var response = await client.GetAsync("/test/failure", TestContext.Current.CancellationToken);
        var body = await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.InternalServerError, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        using var document = JsonDocument.Parse(body);
        Assert.Equal(500, document.RootElement.GetProperty("status").GetInt32());
        Assert.DoesNotContain(FailureController.ExceptionContents, body);
        Assert.False(document.RootElement.TryGetProperty("stackTrace", out _));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void MissingTitlePreventsStartup(string? title)
    {
        using var factory = CreateFactory("Production").WithWebHostBuilder(builder =>
            builder.ConfigureAppConfiguration((context, configuration) =>
                configuration.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["Api:Title"] = title
                })));

        var exception = Assert.Throws<OptionsValidationException>(() => factory.CreateClient());

        Assert.Contains(nameof(ApiOptions.Title), exception.Message);
    }

    private sealed class RejectConnectionsInterceptor : DbConnectionInterceptor
    {
        public bool Reject { get; set; }

        public override InterceptionResult ConnectionOpening(DbConnection connection,
            ConnectionEventData eventData, InterceptionResult result) =>
            Reject ? throw new Microsoft.Data.Sqlite.SqliteException("Private health failure", 14) : result;

        public override ValueTask<InterceptionResult> ConnectionOpeningAsync(DbConnection connection,
            ConnectionEventData eventData, InterceptionResult result,
            CancellationToken cancellationToken = default) =>
            Reject ? throw new Microsoft.Data.Sqlite.SqliteException("Private health failure", 14) : ValueTask.FromResult(result);
    }

    private static WebApplicationFactory<Program> CreateFactory(string environment) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment(environment);
            builder.ConfigureAppConfiguration((_, configuration) => configuration.AddInMemoryCollection(
                new Dictionary<string, string?>
                {
                    ["BootstrapAdmin:Username"] = environment == "Production" ? "foundation-administrator" : null,
                    ["BootstrapAdmin:Password"] = environment == "Production" ? "synthetic-foundation-password" : null
                }));
        });
}

[ApiController]
[Route("test/failure")]
public sealed class FailureController : ControllerBase
{
    public const string ExceptionContents = "Private exception contents";

    [HttpGet]
    public IActionResult Get() => throw new InvalidOperationException(ExceptionContents);
}
