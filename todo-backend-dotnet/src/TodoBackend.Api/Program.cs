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

builder.Services.AddOptions<DatabaseOptions>()
    .BindConfiguration(DatabaseOptions.SectionName)
    .ValidateDataAnnotations()
    .ValidateOnStart();

builder.Services.AddDbContext<TodoDbContext>((services, options) =>
{
    var settings = services.GetRequiredService<IOptions<DatabaseOptions>>().Value;
    var connection = new Microsoft.Data.Sqlite.SqliteConnectionStringBuilder(settings.ConnectionString)
    {
        ForeignKeys = true
    };
    options.UseSqlite(connection.ConnectionString);
});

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

if (app.Environment.IsDevelopment() &&
    app.Services.GetRequiredService<IOptions<DatabaseOptions>>().Value.InitializeSchema)
{
    await using var scope = app.Services.CreateAsyncScope();
    var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
    await database.Database.EnsureCreatedAsync();
}

app.UseExceptionHandler();
app.UseStatusCodePages();

app.MapHealthChecks("/health/live");
app.MapControllers();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.Run();

public partial class Program;
