using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.Extensions.Options;
using StarkKod.Api.Analytics;
using StarkKod.Api.Hosting;

namespace StarkKod.Api.Endpoints;

public static class CollectEndpoints
{
    /// <summary>
    /// POST /api/collect — spec §12.1. Her durumda 204 döner (bot, hatalı gövde, DB hatası dahil);
    /// sebep yalnızca sunucu loguna, IP'siz yazılır.
    /// </summary>
    public static RouteGroupBuilder MapCollectEndpoints(this RouteGroupBuilder api)
    {
        api.MapPost("/collect", HandleAsync)
            .WithName("Collect")
            .WithTags("Analytics")
            .RequireRateLimiting(RateLimiting.CollectPolicy)
            .DisableAntiforgery()
            .Produces(StatusCodes.Status204NoContent);

        return api;
    }

    private static async Task<NoContent> HandleAsync(
        HttpContext http,
        IServiceProvider services,
        IOptions<AnalyticsOptions> options,
        ILoggerFactory loggers,
        CancellationToken ct)
    {
        var log = loggers.CreateLogger("StarkKod.Api.Collect");
        try
        {
            var mediaType = http.Request.ContentType?.Split(';')[0].Trim().ToLowerInvariant();
            if (mediaType is not ("application/json" or "text/plain" or null or ""))
            {
                log.LogInformation("collect reddedildi: content-type {ContentType}", mediaType);
                return TypedResults.NoContent();
            }

            var body = await ReadLimitedAsync(http.Request, CollectPayload.MaxBodyBytes, ct);
            if (body is null)
            {
                log.LogInformation("collect reddedildi: gövde {Max} baytı aşıyor", CollectPayload.MaxBodyBytes);
                return TypedResults.NoContent();
            }

            var batch = CollectPayload.Parse(body, http.Request.Host.Host, out var reason);
            if (batch is null)
            {
                log.LogInformation("collect reddedildi: {Reason}", reason);
                return TypedResults.NoContent();
            }

            var userAgent = http.Request.Headers.UserAgent.ToString();
            var isBot = BotFilter.IsBot(userAgent);
            if (isBot && !options.Value.StoreBots)
            {
                log.LogDebug("collect: bot atlandı");
                return TypedResults.NoContent();
            }

            if (services.GetService<AnalyticsStore>() is not { } store)
            {
                log.LogWarning("collect: veritabanı yapılandırılmamış, olaylar atlandı");
                return TypedResults.NoContent();
            }

            var salt = await store.GetSaltAsync(ct);
            // IP yalnızca bu satırda, yalnızca hash girdisi olarak kullanılır.
            var hash = VisitorHasher.Hash(salt, RequestContext.ClientIp(http), userAgent);
            var ctx = new SessionContext(
                hash,
                UserAgentParser.Parse(userAgent),
                RequestContext.Country(http),
                RequestContext.City(http),
                isBot);

            await store.WriteAsync(batch, ctx, ct);
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested)
        {
            // İstemci bağlantıyı kapattı (sendBeacon); yapılacak bir şey yok.
        }
        catch (Exception ex)
        {
            log.LogError(ex, "collect: olaylar yazılamadı");
        }

        return TypedResults.NoContent();
    }

    /// <summary>Gövdeyi en fazla <paramref name="max"/> bayt okur; aşarsa <c>null</c>.</summary>
    private static async Task<byte[]?> ReadLimitedAsync(HttpRequest request, int max, CancellationToken ct)
    {
        if (request.ContentLength > max)
        {
            return null;
        }

        var buffer = new byte[max + 1];
        var total = 0;
        int read;
        while (total <= max && (read = await request.Body.ReadAsync(buffer.AsMemory(total, max + 1 - total), ct)) > 0)
        {
            total += read;
        }

        return total > max ? null : buffer[..total];
    }
}
