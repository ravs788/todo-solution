using Microsoft.EntityFrameworkCore;
using TodoBackend.Api.Data;
using TodoBackend.Api.Data.Entities;

namespace TodoBackend.Api.Features.Todos;

public sealed class TodoService(TodoDbContext database, TimeProvider clock)
{
    public async Task<List<TodoItem>> List(string username, CancellationToken cancellationToken) =>
        await database.Todos.Include(todo => todo.Tags).Where(todo => todo.Username == username)
            .OrderBy(todo => todo.SortIndex).ThenBy(todo => todo.Id).ToListAsync(cancellationToken);

    public Task<TodoItem?> Find(int id, string username, CancellationToken cancellationToken) =>
        database.Todos.Include(todo => todo.Tags).SingleOrDefaultAsync(
            todo => todo.Id == id && todo.Username == username, cancellationToken);

    public async Task<TodoItem> Create(TodoRequest request, string username, CancellationToken cancellationToken)
    {
        await using var transaction = await database.Database.BeginTransactionAsync(cancellationToken);
        var todo = await Insert(request, username, cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return todo;
    }

    public async Task<TodoItem?> Restore(TodoRequest request, string username, Guid operationId,
        CancellationToken cancellationToken)
    {
        await using var transaction = await database.Database.BeginTransactionAsync(cancellationToken);
        var previous = await database.TodoRestores.FindAsync([username, operationId], cancellationToken);
        if (previous is not null)
        {
            return await Find(previous.TodoId, username, cancellationToken);
        }

        var todo = await Insert(request, username, cancellationToken);
        database.TodoRestores.Add(new TodoRestore { Username = username, OperationId = operationId, TodoId = todo.Id });
        await database.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return todo;
    }

    private async Task<TodoItem> Insert(TodoRequest request, string username, CancellationToken cancellationToken)
    {
        var lastIndex = await database.Todos.Where(todo => todo.Username == username)
            .MaxAsync(todo => todo.SortIndex, cancellationToken);
        var todo = new TodoItem
        {
            Title = request.Title!,
            Username = username,
            Completed = request.Completed ?? false,
            StartDate = request.StartDate,
            ActivityType = request.ActivityType,
            EndDate = request.EndDate,
            ReminderAt = request.ReminderAt,
            ReminderStatus = request.ReminderAt.HasValue ? ReminderStatus.Pending : null,
            Priority = ParsePriority(request.Priority),
            SortIndex = (lastIndex ?? -1) + 1,
            Tags = await ResolveTags(request.Tags ?? [], cancellationToken)
        };
        database.Todos.Add(todo);
        await database.SaveChangesAsync(cancellationToken);
        return todo;
    }

    public async Task<TodoItem?> Update(int id, TodoRequest request, string username,
        CancellationToken cancellationToken)
    {
        await using var transaction = await database.Database.BeginTransactionAsync(cancellationToken);
        var todo = await Find(id, username, cancellationToken);
        if (todo is null)
        {
            return null;
        }

        var wasCompleted = todo.Completed;
        todo.Title = request.Title ?? todo.Title;
        todo.Completed = request.Completed ?? todo.Completed;
        todo.ActivityType = request.ActivityType ?? todo.ActivityType;
        todo.EndDate = request.EndDate ?? todo.EndDate;
        if (request.Tags is not null)
        {
            todo.Tags.Clear();
            foreach (var tag in await ResolveTags(request.Tags, cancellationToken))
            {
                todo.Tags.Add(tag);
            }
        }
        todo.ReminderVersion = Guid.NewGuid().ToString("N");
        todo.ReminderAttempts = 0;
        todo.NextReminderAttemptAt = null;
        todo.ReminderAt = request.ReminderAt;
        todo.ReminderStatus = request.ReminderAt.HasValue ? ReminderStatus.Pending : null;
        if (request.Priority is not null)
        {
            todo.Priority = ParsePriority(request.Priority);
        }
        if (!wasCompleted && todo.Completed && request.EndDate is null)
        {
            todo.EndDate = clock.GetLocalNow().DateTime;
        }

        await database.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return todo;
    }

    public async Task<bool> Delete(int id, string username, CancellationToken cancellationToken) =>
        await database.Todos.Where(todo => todo.Id == id && todo.Username == username)
            .ExecuteDeleteAsync(cancellationToken) > 0;

    public async Task<List<TodoItem>> Reorder(IReadOnlyList<int>? orderedIds, string username,
        CancellationToken cancellationToken)
    {
        if (orderedIds is null || orderedIds.Count == 0)
        {
            return await List(username, cancellationToken);
        }
        if (orderedIds.Distinct().Count() != orderedIds.Count)
        {
            throw new ArgumentException("Reorder IDs must be unique.", nameof(orderedIds));
        }

        await using var transaction = await database.Database.BeginTransactionAsync(cancellationToken);
        var current = await List(username, cancellationToken);
        var byId = current.ToDictionary(todo => todo.Id);
        if (orderedIds.Any(id => !byId.ContainsKey(id)))
        {
            throw new ArgumentException("Reorder IDs must belong to the current user.", nameof(orderedIds));
        }

        var selected = orderedIds.ToHashSet();
        var slots = current.Select((todo, index) => (todo, index))
            .Where(item => selected.Contains(item.todo.Id)).Select(item => item.index).ToList();
        for (var index = 0; index < slots.Count; index++)
        {
            current[slots[index]] = byId[orderedIds[index]];
        }
        for (var index = 0; index < current.Count; index++)
        {
            current[index].SortIndex = index;
        }

        await database.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return current;
    }

    public static Priority? ParsePriority(string? value)
    {
        if (value is null)
        {
            return null;
        }
        if (!Enum.GetNames<Priority>().Contains(value, StringComparer.OrdinalIgnoreCase))
        {
            throw new ArgumentException("Priority must be HIGH, MEDIUM, or LOW.", nameof(value));
        }

        return Enum.Parse<Priority>(value, true);
    }

    internal static IEnumerable<string> NormalizeTagNames(IEnumerable<string?> names) =>
        names.Where(name => !string.IsNullOrWhiteSpace(name))
            .Select(name => name!.Trim().ToLowerInvariant()).Distinct();

    private async Task<List<Tag>> ResolveTags(IEnumerable<string?> names, CancellationToken cancellationToken)
    {
        var tags = new List<Tag>();
        foreach (var name in NormalizeTagNames(names))
        {
            var tag = await database.Tags.SingleOrDefaultAsync(tag => tag.Name == name, cancellationToken);
            if (tag is null)
            {
                tag = new Tag { Name = name };
                database.Tags.Add(tag);
            }
            tags.Add(tag);
        }
        return tags;
    }
}
