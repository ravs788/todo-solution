using TodoBackend.Api.BackgroundServices;
using TodoBackend.Api.Hosting;
using WebPush;
using TodoBackend.Api.Features.Push;
using TodoBackend.Api.Features.Todos;
using System.Security.Cryptography;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using TodoBackend.Api.Features.Auth;
using TodoBackend.Api.Features.Health;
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

builder.Services.AddOptions<BootstrapAdminOptions>()
    .BindConfiguration(BootstrapAdminOptions.SectionName)
    .Validate(options => !builder.Environment.IsProduction() ||
        (!string.IsNullOrWhiteSpace(options.Username) && !string.IsNullOrWhiteSpace(options.Password)),
        "Production requires BootstrapAdmin:Username and BootstrapAdmin:Password from configuration.")
    .Validate(options => string.IsNullOrWhiteSpace(options.Username) == string.IsNullOrWhiteSpace(options.Password),
        "Configure both BootstrapAdmin:Username and BootstrapAdmin:Password, or neither outside Production.")
    .Validate(options => string.IsNullOrWhiteSpace(options.Username) || options.Username == options.Username.Trim(),
        "BootstrapAdmin:Username must not have leading or trailing whitespace.")
    .Validate(options => string.IsNullOrWhiteSpace(options.Password) ||
        (options.Password.Length >= 12 && System.Text.Encoding.UTF8.GetByteCount(options.Password) <= 72),
        "BootstrapAdmin:Password must contain at least 12 characters and at most 72 UTF-8 bytes.")
    .ValidateOnStart();

builder.Services.AddSingleton<TodoDatabaseStorage>();
builder.Services.AddDbContext<TodoDbContext>((services, options) =>
    options.UseSqlite(services.GetRequiredService<TodoDatabaseStorage>().ConnectionString));

builder.Services.AddSingleton(services =>
    VapidIdentity.Load(services.GetRequiredService<IConfiguration>()));
builder.Services.AddScoped<SubscriptionService>();
builder.Services.AddSingleton<ReminderGate>();
builder.Services.AddScoped<ReminderProcessor>();
builder.Services.AddHostedService<ReminderWorker>();
builder.Services.AddHttpClient<IPushSender, WebPushSender>(client => client.Timeout = TimeSpan.FromSeconds(15))
    .ConfigurePrimaryHttpMessageHandler(() => new HttpClientHandler { AllowAutoRedirect = false });
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddScoped<TodoService>();
builder.Services.AddScoped<DevelopmentDataSeeder>();
builder.Services.AddScoped<BootstrapAdminSeeder>();
builder.Services.AddSingleton<PasswordService>();
builder.Services.AddSingleton(services =>
{
    var configuredKey = services.GetRequiredService<IConfiguration>()["Authentication:JwtSigningKey"];
    var key = configuredKey ?? Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));
    try
    {
        return new TokenService(key, services.GetRequiredService<TimeProvider>(), TimeSpan.FromMinutes(30));
    }
    catch (Exception error) when (error is ArgumentException or FormatException)
    {
        throw new InvalidOperationException(
            "Authentication:JwtSigningKey must be Base64 that decodes to at least 64 bytes.");
    }
});
builder.Services.AddAuthentication("Bearer")
    .AddScheme<AuthenticationSchemeOptions, DatabaseBearerHandler>("Bearer", options => { });
builder.Services.AddAuthorization();
builder.Services.AddCors(options => options.AddDefaultPolicy(policy =>
    policy.WithOrigins("http://localhost:3000").AllowAnyHeader().AllowAnyMethod()));

builder.Services.Configure<RouteOptions>(options => options.ConstraintMap["spa"] = typeof(SpaRouteConstraint));
builder.Services.AddControllers();
builder.Services.AddHealthChecks()
    .AddCheck<DatabaseReadinessCheck>("database", tags: ["ready"]);
builder.Services.AddProblemDetails();
builder.Services.AddOpenApi(options =>
{
    options.AddOperationTransformer<TodoCreateOpenApi>();
    options.AddDocumentTransformer((document, context, cancellationToken) =>
    {
        var settings = context.ApplicationServices.GetRequiredService<IOptions<ApiOptions>>();
        document.Info.Title = settings.Value.Title;
        return Task.CompletedTask;
    });
});

var app = builder.Build();

// Reject invalid signing keys before modifying the database or accepting requests.
_ = app.Services.GetRequiredService<TokenService>();
_ = app.Services.GetRequiredService<VapidDetails>();

var fileBacked = app.Services.GetRequiredService<TodoDatabaseStorage>().IsFileBacked;
if (fileBacked && app.Environment.IsProduction())
{
    if (builder.Configuration["Authentication:JwtSigningKey"] is null)
    {
        throw new InvalidOperationException("Production SQLite requires Authentication:JwtSigningKey.");
    }
    if (builder.Configuration.GetValue("Reminders:Enabled", true) &&
        (builder.Configuration["Vapid:PublicKey"] is null ||
         builder.Configuration["Vapid:PrivateKey"] is null ||
         builder.Configuration["Vapid:Subject"] is null))
    {
        throw new InvalidOperationException(
            "Production SQLite with push reminders requires Vapid:PublicKey, Vapid:PrivateKey, and Vapid:Subject.");
    }
}

await using (var scope = app.Services.CreateAsyncScope())
{
    var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
    if (fileBacked)
    {
        await TodoDatabaseSchema.MigrateFile(database, app.Environment.IsProduction());
    }
    else
    {
        await database.Database.EnsureCreatedAsync();
    }
    await scope.ServiceProvider.GetRequiredService<BootstrapAdminSeeder>().Seed();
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

app.MapHealthChecks("/health/live", new HealthCheckOptions { Predicate = _ => false });
app.MapHealthChecks("/health/ready", new HealthCheckOptions { Predicate = check => check.Tags.Contains("ready") });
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
