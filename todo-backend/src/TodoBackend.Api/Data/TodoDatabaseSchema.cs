using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.EntityFrameworkCore.Storage;

namespace TodoBackend.Api.Data;

internal static class TodoDatabaseSchema
{
    private const string InitialMigration = "20261211132020_InitialSqlite";
    private const int DevelopmentFileId = 0x544F4444; // TODD
    private const int ProductionFileId = 0x544F4450; // TODP

    public static async Task MigrateFile(TodoDbContext database, bool production)
    {
        var expectedFileId = production ? ProductionFileId : DevelopmentFileId;
        var history = database.GetService<IHistoryRepository>();
        await using (var transaction = await database.Database.BeginTransactionAsync())
        {
            var fileId = (await database.Database.SqlQueryRaw<int>("PRAGMA application_id;").ToListAsync()).Single();
            if (fileId != 0 && fileId != expectedFileId)
            {
                throw new InvalidOperationException("Database:FilePath belongs to a different environment or application.");
            }

            var applied = await history.GetAppliedMigrationsAsync();
            if (applied.Count == 0 || (production && fileId == 0))
            {
                var existingSchema = await ReadSchema(database);
                if (production && (applied.Count > 0 || existingSchema.Count > 0))
                {
                    throw new InvalidOperationException(
                        "Production requires a new SQLite file or a database initialized by this application in Production.");
                }
                if (existingSchema.Count > 0)
                {
                    await AdoptInitialSchema(database, history, existingSchema);
                }
            }

            if (fileId == 0)
            {
                var stamp = production ? "PRAGMA application_id = 0x544F4450;" : "PRAGMA application_id = 0x544F4444;";
                await database.Database.ExecuteSqlRawAsync(stamp);
            }
            await transaction.CommitAsync();
        }

        await database.Database.MigrateAsync();
    }

    private static async Task AdoptInitialSchema(TodoDbContext database, IHistoryRepository history,
        List<string> existingSchema)
    {
        // Compare against the frozen initial migration. Using the current EF model would
        // prevent adoption once a later migration changes the schema.
        await using var connection = new SqliteConnection("Data Source=:memory:;Foreign Keys=True");
        await connection.OpenAsync();
        var options = new DbContextOptionsBuilder<TodoDbContext>().UseSqlite(connection).Options;
        await using var baseline = new TodoDbContext(options);
        await baseline.Database.MigrateAsync(InitialMigration);
        var initialSchema = await ReadSchema(baseline);
        if (!existingSchema.SequenceEqual(initialSchema, StringComparer.Ordinal))
        {
            throw new InvalidOperationException(
                "Database:FilePath has an unrecognized schema. Use a new file or restore a compatible backup.");
        }

        await database.Database.ExecuteSqlRawAsync(history.GetCreateIfNotExistsScript());
        await database.Database.ExecuteSqlRawAsync(
            history.GetInsertScript(new HistoryRow(InitialMigration, ProductInfo.GetVersion())));
    }

    private static async Task<List<string>> ReadSchema(TodoDbContext database)
    {
        await using var command = database.Database.GetDbConnection().CreateCommand();
        command.Transaction = database.Database.CurrentTransaction?.GetDbTransaction();
        command.CommandText = """
            SELECT sql
            FROM sqlite_schema
            WHERE sql IS NOT NULL
              AND name NOT GLOB 'sqlite_*'
              AND name NOT IN ('__EFMigrationsHistory', '__EFMigrationsLock')
            ORDER BY type, name
            """;
        await using var reader = await command.ExecuteReaderAsync();
        var schema = new List<string>();
        while (await reader.ReadAsync())
        {
            schema.Add(reader.GetString(0).ReplaceLineEndings("\n"));
        }
        return schema;
    }
}
