using System.Data.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TodoBackend.Api.Data;

namespace TodoBackend.Api.Features.Health;

[ApiController]
[AllowAnonymous]
[Route("api/db-health")]
public sealed class DatabaseHealthController(TodoDbContext database) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken cancellationToken)
    {
        try
        {
            await database.Database.ExecuteSqlRawAsync("SELECT 1", cancellationToken);
            return Content("Database connection is successful!", "text/plain");
        }
        catch (DbException)
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable, "Database connection is NOT valid!");
        }
    }
}
