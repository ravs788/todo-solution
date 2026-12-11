using System.Net;
using WebPush;
using StoredSubscription = TodoBackend.Api.Data.Entities.PushSubscription;

namespace TodoBackend.Api.Features.Push;

public enum PushOutcome { Sent, Expired, Retry }

public interface IPushSender
{
    Task<PushOutcome> Send(StoredSubscription subscription, string payload, CancellationToken cancellationToken);
}

public sealed class WebPushSender(HttpClient client, VapidDetails identity) : IPushSender
{
    public async Task<PushOutcome> Send(StoredSubscription subscription, string payload,
        CancellationToken cancellationToken)
    {
        var requestData = new SubscriptionRequest(subscription.Endpoint,
            new SubscriptionKeys(subscription.P256dhKey, subscription.AuthKey));
        if (!SubscriptionValidation.IsValid(requestData))
        {
            return PushOutcome.Expired;
        }
        using var push = new WebPushClient();
        push.SetVapidDetails(identity);
        using var request = push.GenerateRequestDetails(new WebPush.PushSubscription(
            subscription.Endpoint, subscription.P256dhKey, subscription.AuthKey), payload);
        using var response = await client.SendAsync(request, cancellationToken);
        if (response.StatusCode is HttpStatusCode.Gone or HttpStatusCode.NotFound)
        {
            return PushOutcome.Expired;
        }
        return response.IsSuccessStatusCode ? PushOutcome.Sent : PushOutcome.Retry;
    }
}
