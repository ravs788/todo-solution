namespace TodoBackend.Api.Data.Entities;

public sealed class AppUser
{
    public long Id { get; set; }
    public string? Username { get; set; }
    public string? Password { get; set; }
    public string? Status { get; set; }
    public string? Role { get; set; }
}
