using Dapr;
using Dapr.Client;

namespace BaseBackend.API.Endpoints;

public static class DaprExampleEndpoints
{
    private const string StateStoreName = "statestore";
    private const string PubSubName = "pubsub";
    private const string TopicName = "orders";

    public static RouteGroupBuilder MapDaprExampleEndpoints(this RouteGroupBuilder group)
    {
        // ── State Store ──────────────────────────────────────────────────────
        group.MapPost("/state/{key}", async (string key, OrderEvent value, DaprClient dapr) =>
        {
            await dapr.SaveStateAsync(StateStoreName, key, value);
            return Results.Ok(new { key, saved = true });
        })
        .WithSummary("Saves an order event to the Dapr state store.");

        group.MapGet("/state/{key}", async (string key, DaprClient dapr) =>
        {
            var value = await dapr.GetStateAsync<OrderEvent>(StateStoreName, key);
            return value is not null ? Results.Ok(value) : Results.NotFound();
        })
        .WithSummary("Retrieves an order event from the Dapr state store.");

        // ── Pub / Sub ────────────────────────────────────────────────────────
        group.MapPost("/publish", async (OrderEvent order, DaprClient dapr) =>
        {
            await dapr.PublishEventAsync(PubSubName, TopicName, order);
            return Results.Accepted();
        })
        .WithSummary("Publishes an order event to the Dapr pub/sub topic.");

        // Dapr calls this endpoint to deliver subscribed messages.
        group.MapPost("/orders", [Topic(PubSubName, TopicName)] (OrderEvent order, ILogger<OrderEvent> logger) =>
        {
            logger.LogInformation(
                "Received order event: {OrderId} – {Description} (${Amount})",
                order.OrderId, order.Description, order.Amount);
            return Results.Ok();
        })
        .WithSummary("Dapr subscription handler for the 'orders' topic.");

        return group;
    }
}

public record OrderEvent(string OrderId, string Description, decimal Amount);
