using TodoBackend.Api.Data.Entities;

namespace TodoBackend.Api.Features.Todos;

public sealed record TodoRequest
{
    public string? Title { get; init; }
    public bool? Completed { get; init; }
    public DateTime? StartDate { get; init; }
    public string? ActivityType { get; init; }
    public DateTime? EndDate { get; init; }
    public List<string?>? Tags { get; init; }
    public DateTime? ReminderAt { get; init; }
    public string? Priority { get; init; }
}

public sealed record TagResponse(int Id, string Name);

public sealed record TodoResponse(
    int Id, string Title, bool Completed, DateTime? StartDate, string Username,
    string? ActivityType, DateTime? EndDate, IReadOnlyList<TagResponse> Tags,
    DateTime? ReminderAt, string? ReminderStatus, int? SortIndex, string? Priority, string ReminderVersion)
{
    public static TodoResponse From(TodoItem todo) => new(
        todo.Id, todo.Title, todo.Completed, todo.StartDate, todo.Username, todo.ActivityType,
        todo.EndDate, todo.Tags.OrderBy(tag => tag.Name).Select(tag => new TagResponse(tag.Id, tag.Name)).ToList(),
        todo.ReminderAt, todo.ReminderStatus?.ToString().ToUpperInvariant(), todo.SortIndex,
        todo.Priority?.ToString().ToUpperInvariant(), todo.ReminderVersion);
}
