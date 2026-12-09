using System.ComponentModel.DataAnnotations;

namespace TodoBackend.Api.Configuration;

public sealed class ApiOptions
{
    public const string SectionName = "Api";

    [Required]
    [StringLength(100)]
    public string Title { get; set; } = string.Empty;
}
