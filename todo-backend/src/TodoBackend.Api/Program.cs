using TodoBackend.Api.BackgroundServices;
using TodoBackend.Api.Hosting;
using WebPush;
using TodoBackend.Api.Features.Push;
using TodoBackend.Api.Features.Todos;
using System.Security.Cryptography;
using Microsoft.AspNetCore.Authentication;
using TodoBackend.Api.Features.Auth;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using TodoBackend.Api.Data;
using TodoBackend.Api.Configuration;

var builder = WebApplication.CreateBuilder(args);

builder.Logging.ClearProviders();
builder.Logging.AddJsonConsole();

builder.Services.AddOptions<ApiOptions>()
    .BindConfiguration(ApiOptions.SectionName)
    .ValidateDataAnnotations()
    .ValidateOnStart();

builder.Services.AddSingleton(services =>
{
    var settings = new SqliteConnectionStringBuilder
    {
        DataSource = $"todo-{Guid.NewGuid():N}",
        Mode = SqliteOpenMode.Memory,
        Cache = SqliteCacheMode.Shared,
        ForeignKeys = true,
        Pooling = false
    };
    var connection = new SqliteConnection(settings.ConnectionString);
    connection.Open();
    return connection;
});
builder.Services.AddDbContext<TodoDbContext>((services, options) =>
    options.UseSqlite(services.GetRequiredService<SqliteConnection>().ConnectionString));

builder.Services.AddSingleton(services =>
{
    var identity = VapidHelper.GenerateVapidKeys();
    identity.Subject = "mailto:developer@example.invalid";
    return identity;
});
builder.Services.AddScoped<SubscriptionService>();
builder.Services.AddSingleton<ReminderGate>();
builder.Services.AddScoped<ReminderProcessor>();
builder.Services.AddHostedService<ReminderWorker>();
builder.Services.AddHttpClient<IPushSender, WebPushSender>(client => client.Timeout = TimeSpan.FromSeconds(15))
    .ConfigurePrimaryHttpMessageHandler(() => new HttpClientHandler { AllowAutoRedirect = false });
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddScoped<TodoService>();
builder.Services.AddScoped<DevelopmentDataSeeder>();
builder.Services.AddSingleton<PasswordService>();
builder.Services.AddSingleton(services => new TokenService(
    Convert.ToBase64String(RandomNumberGenerator.GetBytes(64)), TimeProvider.System, TimeSpan.FromMinutes(30)));
builder.Services.AddAuthentication("Bearer")
    .AddScheme<AuthenticationSchemeOptions, DatabaseBearerHandler>("Bearer", options => { });
builder.Services.AddAuthorization();
builder.Services.AddCors(options => options.AddDefaultPolicy(policy =>
    policy.WithOrigins("http://localhost:3000").AllowAnyHeader().AllowAnyMethod()));

builder.Services.Configure<RouteOptions>(options => options.ConstraintMap["spa"] = typeof(SpaRouteConstraint));
builder.Services.AddControllers();
builder.Services.AddHealthChecks();
builder.Services.AddProblemDetails();
builder.Services.AddOpenApi(options =>
{
    options.AddDocumentTransformer((document, context, cancellationToken) =>
    {
        var settings = context.ApplicationServices.GetRequiredService<IOptions<ApiOptions>>();
        document.Info.Title = settings.Value.Title;
        return Task.CompletedTask;
    });
});

var app = builder.Build();

await using (var scope = app.Services.CreateAsyncScope())
{
    var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
    await database.Database.EnsureCreatedAsync();
    if (app.Environment.IsDevelopment() && builder.Configuration.GetValue("DevelopmentData:Enabled", false))
    {
        await scope.ServiceProvider.GetRequiredService<DevelopmentDataSeeder>().Seed();
    }
    var username = builder.Configuration["DevelopmentAdmin:Username"];
    var password = builder.Configuration["DevelopmentAdmin:Password"];
    if (app.Environment.IsDevelopment() && !string.IsNullOrWhiteSpace(username) &&
        !string.IsNullOrWhiteSpace(password) &&
        !await database.Users.AnyAsync(user => user.Username == username))
    {
        database.Users.Add(new TodoBackend.Api.Data.Entities.AppUser
        {
            Username = username,
            Password = scope.ServiceProvider.GetRequiredService<PasswordService>().Hash(password),
            Role = "ADMIN",
            Status = "ACTIVE"
        });
        await database.SaveChangesAsync();
    }
}

app.UseExceptionHandler();
app.UseStatusCodePages();
// A published frontend is optional; the development API-only host remains supported.
var hasFrontend = app.Environment.WebRootFileProvider.GetFileInfo("index.html").Exists;
if (hasFrontend)
{
    app.UseWhen(context => SpaRouteConstraint.IsFrontendPath(context.Request.Path),
        frontend => frontend.UseStaticFiles());
}

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

app.MapHealthChecks("/health/live");
app.MapControllers();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

if (hasFrontend)
{
    app.MapFallbackToFile("{*path:nonfile:spa}", "index.html");
}

app.Run();

public partial class Program;
