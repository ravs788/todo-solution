using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TodoBackend.Api.Data;

namespace TodoBackend.Api.Features.Tags;

[ApiController]
[AllowAnonymous]
[Route("api/tags")]
public sealed class TagController(TodoDbContext database) : ControllerBase
{
    [HttpGet]
    [HttpGet("suggest")]
    public async Task<IReadOnlyList<string>> Suggest([FromQuery] string? search, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(search))
        {
            return [];
        }

        var term = search.Trim().ToLowerInvariant();
        return await database.Tags.Where(tag => tag.Name.ToLower().Contains(term))
            .OrderBy(tag => tag.Name).Select(tag => tag.Name).Take(10).ToListAsync(cancellationToken);
    }
}
