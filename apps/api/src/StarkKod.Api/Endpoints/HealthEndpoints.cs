namespace StarkKod.Api.Endpoints;

public static class HealthEndpoints
{
    /// <summary>GET /api/health — spec §12.1. Veritabanı kontrolü Faz 3'te eklenir.</summary>
    public static RouteGroupBuilder MapHealthEndpoints(this RouteGroupBuilder api)
    {
        api.MapGet("/health", () => TypedResults.Ok(new HealthResponse("ok")))
            .WithName("GetHealth")
            .WithTags("Health");

        return api;
    }
}

public sealed record HealthResponse(string Status);
