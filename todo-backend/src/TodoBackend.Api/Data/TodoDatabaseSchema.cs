using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.EntityFrameworkCore.Storage;

namespace TodoBackend.Api.Data;

internal static class TodoDatabaseSchema
{
    private const string InitialMigration = "20261211132020_InitialSqlite";

    public static async Task MigrateFile(TodoDbContext database)
    {
        var history = database.GetService<IHistoryRepository>();
        await using (var transaction = await database.Database.BeginTransactionAsync())
        {
            if ((await history.GetAppliedMigrationsAsync()).Count == 0)
            {
                var existingSchema = await ReadSchema(database);
                if (existingSchema.Count > 0)
                {
                    await AdoptInitialSchema(database, history, existingSchema);
                }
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
