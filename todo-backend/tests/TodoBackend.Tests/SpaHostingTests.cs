using System.Net;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;
using Xunit;

namespace TodoBackend.Tests;

public sealed class SpaHostingTests
{
    [Theory]
    [InlineData("/")]
    [InlineData("/settings")]
    [InlineData("/todo/42")]
    [InlineData("/create")]
    [InlineData("/deep/client/route?tab=details")]
    [InlineData("/apiary")]
    public async Task DirectClientRoutesServeTheApplicationShell(string path)
    {
        using var files = new FrontendFiles();
        await using var factory = CreateFactory(files);
        using var client = factory.CreateClient();
        using var response = await client.GetAsync(path, TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("text/html", response.Content.Headers.ContentType?.MediaType);
        Assert.Equal(FrontendFiles.Html, await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
    }

    [Theory]
    [InlineData("/api")]
    [InlineData("/api/missing")]
    [InlineData("/API/missing")]
    [InlineData("/health/missing")]
    [InlineData("/openapi/missing")]
    [InlineData("/static/missing.js")]
    [InlineData("/missing.css")]
    [InlineData("/api/shadow.txt")]
    [InlineData("/health/shadow.txt")]
    [InlineData("/openapi/shadow.txt")]
    public async Task MissingServerRoutesAndAssetsNeverReturnHtmlOrShadowFiles(string path)
    {
        using var files = new FrontendFiles();
        await using var factory = CreateFactory(files);
        using var client = factory.CreateClient();
        using var response = await client.GetAsync(path, TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.NotEqual("text/html", response.Content.Headers.ContentType?.MediaType);
        var body = await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken);
        Assert.DoesNotContain(FrontendFiles.Html, body);
        Assert.DoesNotContain("shadow file", body);
    }

    [Fact]
    public async Task StaticAssetsHeadRequestsAndServerEndpointsKeepTheirOwnSemantics()
    {
        using var files = new FrontendFiles();
        await using var factory = CreateFactory(files);
        using var client = factory.CreateClient();
        using var asset = await client.GetAsync("/static/app.js", TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.OK, asset.StatusCode);
        Assert.Contains("javascript", asset.Content.Headers.ContentType!.MediaType!);
        Assert.Equal("console.log('spa asset');", await asset.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));

        using var headRequest = new HttpRequestMessage(HttpMethod.Head, "/settings");
        using var head = await client.SendAsync(headRequest, TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.OK, head.StatusCode);
        Assert.Equal("text/html", head.Content.Headers.ContentType?.MediaType);
        Assert.Empty(await head.Content.ReadAsByteArrayAsync(TestContext.Current.CancellationToken));

        using var api = await client.GetAsync("/api/todos", TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.Forbidden, api.StatusCode);
        using var health = await client.GetAsync("/health/live", TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.OK, health.StatusCode);
        Assert.Equal("Healthy", await health.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
        using var post = await client.PostAsync("/settings", null, TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.MethodNotAllowed, post.StatusCode);
    }

    [Fact]
    public async Task ApiOnlyHostStillReturnsNotFoundForClientRoutes()
    {
        await using var factory = new ApiFactory();
        using var client = factory.CreateClient();
        using var response = await client.GetAsync("/settings", TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private static WebApplicationFactory<Program> CreateFactory(FrontendFiles files) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Production");
            builder.UseWebRoot(files.Root);
            builder.ConfigureAppConfiguration((_, configuration) => configuration.AddInMemoryCollection(
                new Dictionary<string, string?>
                {
                    ["Reminders:Enabled"] = "false",
                    ["BootstrapAdmin:Username"] = "hosting-verification-administrator",
                    ["BootstrapAdmin:Password"] = "synthetic-hosting-admin-password"
                }));
        });

    private sealed class FrontendFiles : IDisposable
    {
        public const string Html = "<!doctype html><html><body>SPA test shell</body></html>";
        public string Root { get; } = Path.Combine(Path.GetTempPath(), $"todo-spa-{Guid.NewGuid():N}");
        public FrontendFiles()
        {
            Directory.CreateDirectory(Path.Combine(Root, "static"));
            File.WriteAllText(Path.Combine(Root, "index.html"), Html);
            File.WriteAllText(Path.Combine(Root, "static", "app.js"), "console.log('spa asset');");
            foreach (var name in new[] { "api", "health", "openapi" })
            {
                Directory.CreateDirectory(Path.Combine(Root, name));
                File.WriteAllText(Path.Combine(Root, name, "shadow.txt"), "shadow file");
            }
        }
        public void Dispose() => Directory.Delete(Root, recursive: true);
    }
}
