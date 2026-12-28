namespace TodoBackend.Api.Data.Entities;

public sealed class TodoTemplate
{
    public int Id { get; set; }
    public long OwnerId { get; set; }
    public required string Name { get; set; }
    public required string Title { get; set; }
    public string? ActivityType { get; set; }
    public string? Priority { get; set; }
    public required string TagsJson { get; set; }
}
