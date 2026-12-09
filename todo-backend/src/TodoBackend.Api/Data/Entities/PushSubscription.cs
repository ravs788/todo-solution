namespace TodoBackend.Api.Data.Entities;

public sealed class PushSubscription
{
    public long Id { get; set; }
    public long UserId { get; set; }
    public AppUser User { get; set; } = null!;
    public string? Endpoint { get; set; }
    public string? P256dhKey { get; set; }
    public string? AuthKey { get; set; }
}
