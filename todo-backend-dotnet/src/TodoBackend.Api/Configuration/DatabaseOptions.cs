using System.ComponentModel.DataAnnotations;
using Microsoft.Data.Sqlite;

namespace TodoBackend.Api.Configuration;

public sealed class DatabaseOptions : IValidatableObject
{
    public const string SectionName = "Database";

    [Required]
    public string ConnectionString { get; set; } = string.Empty;

    public bool InitializeSchema { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        SqliteConnectionStringBuilder settings;
        try
        {
            settings = new SqliteConnectionStringBuilder(ConnectionString);
        }
        catch (ArgumentException)
        {
            return [new ValidationResult("Database connection string must be valid SQLite configuration.")];
        }

        if (string.IsNullOrWhiteSpace(settings.DataSource))
        {
            return [new ValidationResult("Database connection string requires a data source.")];
        }

        return [];
    }
}
