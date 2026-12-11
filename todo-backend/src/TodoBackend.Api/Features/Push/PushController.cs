using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebPush;

namespace TodoBackend.Api.Features.Push;

[ApiController]
[Authorize]
[Route("api/push")]
public sealed class PushController(SubscriptionService subscriptions, VapidDetails identity) : ControllerBase
{
    private long UserId => long.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [AllowAnonymous]
    [HttpGet("public-key")]
    public IActionResult PublicKey() => Ok(new { publicKey = identity.PublicKey });

    [HttpPost("subscribe")]
    public async Task<IActionResult> Subscribe(SubscriptionRequest request, CancellationToken cancellationToken)
    {
        if (!SubscriptionValidation.IsValid(request))
        {
            return BadRequest(new { error = "Invalid subscription data" });
        }
        if (!await subscriptions.Save(UserId, request, cancellationToken))
        {
            return Conflict(new { error = "This browser subscription could not be transferred. Reconnect with a new subscription." });
        }
        return Ok(new { message = "Subscription saved successfully" });
    }

    [HttpPost("unsubscribe")]
    public async Task<IActionResult> Unsubscribe(SubscriptionRequest request, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Endpoint))
        {
            return BadRequest(new { error = "Endpoint required" });
        }
        await subscriptions.Remove(UserId, request.Endpoint, cancellationToken);
        return Ok(new { message = "Subscription removed successfully" });
    }

    [HttpGet("subscriptions")]
    public Task<List<SubscriptionSummary>> List(CancellationToken cancellationToken) =>
        subscriptions.List(UserId, cancellationToken);

    [HttpGet("status")]
    public async Task<IActionResult> Status(CancellationToken cancellationToken) =>
        Ok(new { hasActiveSubscription = await subscriptions.HasActive(UserId, cancellationToken) });
}
