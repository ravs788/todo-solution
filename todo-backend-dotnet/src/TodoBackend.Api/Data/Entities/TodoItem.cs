namespace TodoBackend.Api.Data.Entities;

public sealed class TodoItem
{
    public int Id { get; set; }
    public required string Title { get; set; }
    public bool Completed { get; set; }
    public DateTime? StartDate { get; set; }
    public required string Username { get; set; }
    public string? ActivityType { get; set; }
    public DateTime? EndDate { get; set; }
    public DateTime? ReminderAt { get; set; }
    public ReminderStatus? ReminderStatus { get; set; }
    public int? SortIndex { get; set; }
    public int ReminderAttempts { get; set; }
    public DateTime? NextReminderAttemptAt { get; set; }
    public string ReminderVersion { get; set; } = Guid.NewGuid().ToString("N");
    public Priority? Priority { get; set; }
    public ICollection<Tag> Tags { get; set; } = new List<Tag>();
}

public enum Priority
{
    High,
    Medium,
    Low
}

public enum ReminderStatus
{
    Pending,
    Sent,
    Failed
}
