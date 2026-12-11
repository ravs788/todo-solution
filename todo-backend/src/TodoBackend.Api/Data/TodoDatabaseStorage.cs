using Microsoft.Data.Sqlite;

namespace TodoBackend.Api.Data;

internal sealed class TodoDatabaseStorage : IDisposable
{
    private readonly SqliteConnection? memoryAnchor;

    public TodoDatabaseStorage(IConfiguration configuration, IWebHostEnvironment environment)
    {
        var filePath = configuration["Database:FilePath"];
        var settings = new SqliteConnectionStringBuilder { ForeignKeys = true, Pooling = false };

        if (string.IsNullOrWhiteSpace(filePath))
        {
            settings.DataSource = $"todo-{Guid.NewGuid():N}";
            settings.Mode = SqliteOpenMode.Memory;
            settings.Cache = SqliteCacheMode.Shared;
            memoryAnchor = new SqliteConnection(settings.ConnectionString);
            memoryAnchor.Open();
        }
        else
        {
            if (!environment.IsDevelopment() && !environment.IsProduction())
            {
                throw new InvalidOperationException("Database:FilePath is available only in Development and Production.");
            }
            if (!Path.IsPathFullyQualified(filePath))
            {
                throw new InvalidOperationException("Database:FilePath must be an absolute path.");
            }

            var fullPath = Path.GetFullPath(filePath);
            if (environment.WebRootPath is { } webRoot)
            {
                var relative = Path.GetRelativePath(webRoot, fullPath);
                var isOutsideWebRoot = Path.IsPathRooted(relative) || relative == ".." ||
                    relative.StartsWith($"..{Path.DirectorySeparatorChar}", StringComparison.Ordinal);
                if (!isOutsideWebRoot)
                {
                    throw new InvalidOperationException("Database:FilePath must be outside the public web root.");
                }
            }

            settings.DataSource = fullPath;
            settings.Mode = SqliteOpenMode.ReadWriteCreate;
        }

        ConnectionString = settings.ConnectionString;
    }

    public string ConnectionString { get; }
    public bool IsFileBacked => memoryAnchor is null;

    public void Dispose() => memoryAnchor?.Dispose();
}
