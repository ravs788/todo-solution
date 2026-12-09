using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TodoBackend.Api.Data;

namespace TodoBackend.Api.Features.Admin;

public sealed record UserSummary(long Id, string? Username, string? Status, string? Role);

[ApiController]
[Authorize(Roles = "ADMIN")]
[Route("api/admin")]
public sealed class AdminController(TodoDbContext database) : ControllerBase
{
    [HttpGet("all-users")]
    public async Task<IReadOnlyList<UserSummary>> AllUsers(CancellationToken cancellationToken) =>
        await database.Users.OrderBy(user => user.Id)
            .Select(user => new UserSummary(user.Id, user.Username, user.Status, user.Role))
            .ToListAsync(cancellationToken);

    [HttpGet("pending-users")]
    public async Task<IReadOnlyList<UserSummary>> PendingUsers(CancellationToken cancellationToken) =>
        await database.Users.Where(user => user.Status == "PENDING").OrderBy(user => user.Id)
            .Select(user => new UserSummary(user.Id, user.Username, user.Status, user.Role))
            .ToListAsync(cancellationToken);

    [HttpPost("approve-user/{id:long}")]
    public async Task<IActionResult> ApproveId(long id, CancellationToken cancellationToken)
    {
        var user = await database.Users.FindAsync([id], cancellationToken);
        if (user is null)
        {
            return NotFound();
        }

        user.Status = "ACTIVE";
        await database.SaveChangesAsync(cancellationToken);
        return Ok();
    }

    [HttpPost("/api/auth/approve/{username}")]
    public async Task<IActionResult> ApproveUsername(string username, CancellationToken cancellationToken)
    {
        var user = await database.Users.SingleOrDefaultAsync(item => item.Username == username, cancellationToken);
        if (user is null)
        {
            return NotFound("User not found");
        }
        if (user.Status != "PENDING")
        {
            return Conflict("User is not pending");
        }

        user.Status = "ACTIVE";
        await database.SaveChangesAsync(cancellationToken);
        return Ok("User approved successfully");
    }
}
