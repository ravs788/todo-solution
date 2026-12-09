namespace TodoBackend.Api.Data.Entities;

public sealed class Tag
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public ICollection<TodoItem> Todos { get; set; } = new List<TodoItem>();
}
