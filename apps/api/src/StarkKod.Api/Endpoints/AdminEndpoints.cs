using StarkKod.Api.Analytics;
using StarkKod.Api.Auth;

namespace StarkKod.Api.Endpoints;

public sealed record MessageReadUpdate(bool IsRead);

/// <summary>
/// Yönetici uç noktaları (spec §12.2): Bearer JWT + <c>admin</c> policy. Ortak sorgu parametreleri:
/// <c>from</c>, <c>to</c> (yyyy-MM-dd, Europe/Istanbul, dahil), <c>interval</c> (hour | day).
/// Yanıtlar önbelleğe alınmaz.
/// </summary>
public static class AdminEndpoints
{
    public static RouteGroupBuilder MapAdminEndpoints(this RouteGroupBuilder api)
    {
        var admin = api.MapGroup("/admin")
            .WithTags("Admin")
            .RequireAuthorization(AdminPolicy.Name)
            .ProducesProblem(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status403Forbidden)
            .ProducesProblem(StatusCodes.Status503ServiceUnavailable)
            .AddEndpointFilter(async (ctx, next) =>
            {
                ctx.HttpContext.Response.Headers.CacheControl = "no-store";
                return await next(ctx);
            });

        admin.MapGet("/overview", (MetricQuery q, IServiceProvider sp, CancellationToken ct) =>
            Run(q, sp, (store, range) => store.OverviewAsync(range, ct)));

        admin.MapGet("/live", async (IServiceProvider sp, CancellationToken ct) =>
            sp.GetService<MetricsStore>() is { } store
                ? Results.Ok(await store.LiveAsync(ct))
                : Unavailable());

        admin.MapGet("/timeseries", (MetricQuery q, string? metric, IServiceProvider sp, CancellationToken ct) =>
        {
            if (metric is null || !MetricsStore.SeriesMetrics.Contains(metric))
            {
                return Task.FromResult(Invalid(new()
                {
                    ["metric"] = [$"metric şunlardan biri olmalı: {string.Join(", ", MetricsStore.SeriesMetrics)}."],
                }));
            }

            return Run(q, sp, (store, range) => store.TimeseriesAsync(range, metric, ct));
        });

        admin.MapGet("/pages", (MetricQuery q, IServiceProvider sp, CancellationToken ct) =>
            Run(q, sp, (store, range) => store.PagesAsync(range, q.Take, ct)));

        admin.MapGet("/entry-exit", (MetricQuery q, IServiceProvider sp, CancellationToken ct) =>
            Run(q, sp, (store, range) => store.EntryExitAsync(range, q.Take, ct)));

        admin.MapGet("/clicks", (MetricQuery q, IServiceProvider sp, CancellationToken ct) =>
            Run(q, sp, (store, range) => store.ClicksAsync(range, q.Take, ct)));

        admin.MapGet("/sources", (MetricQuery q, IServiceProvider sp, CancellationToken ct) =>
            Run(q, sp, (store, range) => store.SourcesAsync(range, q.Take, ct)));

        admin.MapGet("/devices", (MetricQuery q, IServiceProvider sp, CancellationToken ct) =>
            Run(q, sp, (store, range) => store.DevicesAsync(range, q.Take, ct)));

        admin.MapGet("/geo", (MetricQuery q, IServiceProvider sp, CancellationToken ct) =>
            Run(q, sp, (store, range) => store.GeoAsync(range, q.Take, ct)));

        admin.MapGet("/messages", async (int? page, int? pageSize, bool? unread, IServiceProvider sp, CancellationToken ct) =>
        {
            if (sp.GetService<MetricsStore>() is not { } store)
            {
                return Unavailable();
            }

            var p = Math.Max(page ?? 1, 1);
            var size = Math.Clamp(pageSize ?? 20, 1, 50);
            return Results.Ok(await store.MessagesAsync(p, size, unread ?? false, ct));
        });

        admin.MapPatch("/messages/{id:long}", async (long id, MessageReadUpdate body, IServiceProvider sp, CancellationToken ct) =>
        {
            if (sp.GetService<MetricsStore>() is not { } store)
            {
                return Unavailable();
            }

            return await store.SetMessageReadAsync(id, body.IsRead, ct)
                ? Results.NoContent()
                : Results.Problem(statusCode: StatusCodes.Status404NotFound, title: "Mesaj bulunamadı.");
        }).DisableAntiforgery();

        return api;
    }

    private static async Task<IResult> Run<T>(
        MetricQuery q, IServiceProvider sp, Func<MetricsStore, DateRange, Task<T>> query)
    {
        if (!DateRange.TryParse(q.From, q.To, q.Interval, sp.GetRequiredService<TimeProvider>(), out var range, out var errors))
        {
            return Invalid(errors);
        }

        if (sp.GetService<MetricsStore>() is not { } store)
        {
            return Unavailable();
        }

        return Results.Ok(await query(store, range));
    }

    private static IResult Invalid(Dictionary<string, string[]> errors) =>
        Results.ValidationProblem(errors, title: "Geçersiz sorgu parametresi.");

    private static IResult Unavailable() =>
        Results.Problem(statusCode: StatusCodes.Status503ServiceUnavailable, title: "Veritabanı yapılandırılmamış.");
}

/// <summary>Ortak sorgu parametreleri.</summary>
public sealed record MetricQuery(string? From, string? To, string? Interval, int? Limit)
{
    public int Take => Math.Clamp(Limit ?? 20, 1, 100);

    public static ValueTask<MetricQuery?> BindAsync(HttpContext http)
    {
        var q = http.Request.Query;
        int? limit = int.TryParse(q["limit"], out var l) ? l : null;
        return ValueTask.FromResult<MetricQuery?>(new MetricQuery(q["from"], q["to"], q["interval"], limit));
    }
}
