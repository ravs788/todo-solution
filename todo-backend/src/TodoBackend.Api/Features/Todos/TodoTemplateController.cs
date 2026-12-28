using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TodoBackend.Api.Data;
using TodoBackend.Api.Data.Entities;

namespace TodoBackend.Api.Features.Todos;

public sealed record CreateTodoTemplateRequest(int SourceTodoId, string? Name);

public sealed record UpdateTodoTemplateRequest(
    string? Name, string? Title, string? ActivityType, string? Priority, List<string?>? Tags);

public sealed record TodoTemplateResponse(
    int Id, string Name, string Title, string? ActivityType, string? Priority, IReadOnlyList<string> Tags)
{
    internal static TodoTemplateResponse From(TodoTemplate template) => new(
        template.Id, template.Name, template.Title, template.ActivityType, template.Priority,
        JsonSerializer.Deserialize<string[]>(template.TagsJson)!);
}

[ApiController]
[Authorize]
[Route("api/todo-templates")]
public sealed class TodoTemplateController(TodoDbContext database, TodoService todos) : ControllerBase
{
    private long OwnerId => long.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private IQueryable<TodoTemplate> OwnedTemplates =>
        database.TodoTemplates.Where(template => template.OwnerId == OwnerId);

    [HttpGet]
    public async Task<IReadOnlyList<TodoTemplateResponse>> List(CancellationToken cancellationToken)
    {
        var templates = await OwnedTemplates.AsNoTracking().OrderBy(template => template.Name)
            .ThenBy(template => template.Id).ToListAsync(cancellationToken);
        return templates.Select(TodoTemplateResponse.From).ToList();
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<TodoTemplateResponse>> Find(int id, CancellationToken cancellationToken)
    {
        var template = await OwnedTemplates.AsNoTracking()
            .SingleOrDefaultAsync(template => template.Id == id, cancellationToken);
        return template is null ? NotFound() : Ok(TodoTemplateResponse.From(template));
    }

    [HttpPost]
    public async Task<ActionResult<TodoTemplateResponse>> Create(
        CreateTodoTemplateRequest request, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
        {
            return BadRequest("Enter a template name.");
        }

        var source = await todos.Find(request.SourceTodoId, User.Identity!.Name!, cancellationToken);
        if (source is null)
        {
            return NotFound();
        }

        var template = new TodoTemplate
        {
            OwnerId = OwnerId,
            Name = request.Name.Trim(),
            Title = source.Title,
            ActivityType = source.ActivityType,
            Priority = source.Priority?.ToString().ToUpperInvariant(),
            TagsJson = JsonSerializer.Serialize(source.Tags.Select(tag => tag.Name).Order(StringComparer.Ordinal))
        };
        database.TodoTemplates.Add(template);
        await database.SaveChangesAsync(cancellationToken);
        return CreatedAtAction(nameof(Find), new { id = template.Id }, TodoTemplateResponse.From(template));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<TodoTemplateResponse>> Update(
        int id, UpdateTodoTemplateRequest request, CancellationToken cancellationToken)
    {
        var template = await OwnedTemplates.SingleOrDefaultAsync(template => template.Id == id, cancellationToken);
        if (template is null)
        {
            return NotFound();
        }
        if (string.IsNullOrWhiteSpace(request.Name) || string.IsNullOrWhiteSpace(request.Title))
        {
            return BadRequest("Enter a template name and Todo title.");
        }

        string? priority;
        try
        {
            priority = TodoService.ParsePriority(request.Priority)?.ToString().ToUpperInvariant();
        }
        catch (ArgumentException)
        {
            return BadRequest("Priority must be HIGH, MEDIUM, or LOW.");
        }

        template.Name = request.Name.Trim();
        template.Title = request.Title;
        template.Priority = priority;
        template.ActivityType = request.ActivityType;
        template.TagsJson = JsonSerializer.Serialize(TodoService.NormalizeTagNames(request.Tags ?? []).Order(StringComparer.Ordinal));
        try
        {
            await database.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateConcurrencyException)
        {
            return NotFound();
        }
        return Ok(TodoTemplateResponse.From(template));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken) =>
        await OwnedTemplates.Where(template => template.Id == id).ExecuteDeleteAsync(cancellationToken) == 0
            ? NotFound()
            : NoContent();
}
