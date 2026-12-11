using System.Net.Mime;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace TodoBackend.Api.Features.Todos;

[ApiController]
[Authorize]
[Route("api/todos")]
public sealed class TodoController(TodoService service) : ControllerBase
{
    [HttpGet]
    public async Task<IReadOnlyList<TodoResponse>> List(CancellationToken cancellationToken) =>
        (await service.List(User.Identity!.Name!, cancellationToken)).Select(TodoResponse.From).ToList();

    [HttpGet("{id:int}")]
    [ProducesResponseType<TodoResponse>(StatusCodes.Status200OK, MediaTypeNames.Application.Json)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden, "application/problem+json")]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound, "application/problem+json")]
    public async Task<IActionResult> Find(int id, CancellationToken cancellationToken)
    {
        var todo = await service.Find(id, User.Identity!.Name!, cancellationToken);
        return todo is null ? NotFound() : Ok(TodoResponse.From(todo));
    }

    [HttpPost]
    [ProducesResponseType<TodoResponse>(StatusCodes.Status200OK, MediaTypeNames.Application.Json)]
    [ProducesResponseType<string>(StatusCodes.Status400BadRequest, MediaTypeNames.Text.Plain, MediaTypeNames.Application.Json)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden, "application/problem+json")]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status410Gone, "application/problem+json")]
    public async Task<IActionResult> Create(TodoRequest request, CancellationToken cancellationToken,
        [FromHeader(Name = "Idempotency-Key")] string? restoreKey = null)
    {
        if (string.IsNullOrWhiteSpace(request.Title))
        {
            return BadRequest();
        }
        try
        {
            var username = User.Identity!.Name!;
            if (restoreKey is null)
            {
                return Ok(TodoResponse.From(await service.Create(request, username, cancellationToken)));
            }
            if (!Guid.TryParseExact(restoreKey, "D", out var operationId) || operationId == Guid.Empty)
            {
                return BadRequest("Idempotency-Key must be a nonempty UUID.");
            }
            var restored = await service.Restore(request, username, operationId, cancellationToken);
            return restored is null ? StatusCode(StatusCodes.Status410Gone) : Ok(TodoResponse.From(restored));
        }
        catch (ArgumentException)
        {
            return BadRequest("Priority must be HIGH, MEDIUM, or LOW.");
        }
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, TodoRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var todo = await service.Update(id, request, User.Identity!.Name!, cancellationToken);
            return todo is null ? NotFound() : Ok(TodoResponse.From(todo));
        }
        catch (ArgumentException)
        {
            return BadRequest("Priority must be HIGH, MEDIUM, or LOW.");
        }
    }

    [HttpPut("reorder")]
    public async Task<IActionResult> Reorder([FromBody] List<int>? ids, CancellationToken cancellationToken)
    {
        try
        {
            var ordered = await service.Reorder(ids, User.Identity!.Name!, cancellationToken);
            return Ok(ordered.Select(TodoResponse.From).ToList());
        }
        catch (ArgumentException exception)
        {
            return BadRequest(exception.Message);
        }
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken) =>
        await service.Delete(id, User.Identity!.Name!, cancellationToken) ? NoContent() : NotFound();
}
