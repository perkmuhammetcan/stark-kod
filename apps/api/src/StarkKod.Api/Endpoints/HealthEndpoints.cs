using Microsoft.AspNetCore.Http.HttpResults;
using Npgsql;

namespace StarkKod.Api.Endpoints;

public static class HealthEndpoints
{
    /// <summary>GET /api/health — spec §12.1: { status, db }. Veritabanına ulaşılamazsa 503.</summary>
    public static RouteGroupBuilder MapHealthEndpoints(this RouteGroupBuilder api)
    {
        api.MapGet("/health", HandleAsync)
            .WithName("GetHealth")
            .WithTags("Health");

        return api;
    }

    private static async Task<Results<Ok<HealthResponse>, JsonHttpResult<HealthResponse>>> HandleAsync(
        IServiceProvider services,
        ILoggerFactory loggers,
        CancellationToken ct)
    {
        var db = "unconfigured";
        if (services.GetService<NpgsqlDataSource>() is { } dataSource)
        {
            try
            {
                using var timeout = CancellationTokenSource.CreateLinkedTokenSource(ct);
                timeout.CancelAfter(TimeSpan.FromSeconds(3));
                await using var command = dataSource.CreateCommand("select 1");
                await command.ExecuteScalarAsync(timeout.Token);
                db = "ok";
            }
            catch (Exception ex) when (ex is NpgsqlException or OperationCanceledException or TimeoutException)
            {
                loggers.CreateLogger("StarkKod.Api.Health").LogWarning(ex, "health: veritabanına ulaşılamadı");
                db = "error";
            }
        }

        return db == "ok"
            ? TypedResults.Ok(new HealthResponse("ok", db))
            : TypedResults.Json(new HealthResponse("degraded", db), statusCode: StatusCodes.Status503ServiceUnavailable);
    }
}

public sealed record HealthResponse(string Status, string Db);
