namespace TodoBackend.Api.Configuration;

public sealed class BootstrapAdminOptions
{
    public const string SectionName = "BootstrapAdmin";
    public string? Username { get; set; }
    public string? Password { get; set; }
}
