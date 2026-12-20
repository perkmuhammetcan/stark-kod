using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
using StarkKod.Api.Analytics;

namespace StarkKod.Api.Hosting;

/// <summary>
/// Yerleşik rate limiter, IP başına sabit pencere (instance başına; spec §12.1).
/// Bölüm anahtarı IP'dir ve yalnızca bellekte tutulur.
/// </summary>
public static class RateLimiting
{
    public const string CollectPolicy = "collect";
    public const string ContactPolicy = "contact";

    public static IServiceCollection AddApiRateLimiting(this IServiceCollection services, IConfiguration configuration)
    {
        var collectPerMinute = configuration.GetValue("RateLimits:CollectPerMinute", 120);
        var contactPerMinute = configuration.GetValue("RateLimits:ContactPerMinute", 3);

        return services.AddRateLimiter(options =>
        {
            options.AddPolicy(CollectPolicy, http => Window(http, collectPerMinute));
            options.AddPolicy(ContactPolicy, http => Window(http, contactPerMinute));
            options.OnRejected = async (context, ct) =>
            {
                var http = context.HttpContext;
                if (http.Request.Path.StartsWithSegments("/api/collect"))
                {
                    // collect her zaman 204 döner; sınır aşımı da sessizce yutulur.
                    http.Response.StatusCode = StatusCodes.Status204NoContent;
                    return;
                }

                http.Response.StatusCode = StatusCodes.Status429TooManyRequests;
                http.Response.Headers.RetryAfter = "60";
                await TypedResults.Problem(
                        statusCode: StatusCodes.Status429TooManyRequests,
                        title: "Çok fazla istek. Lütfen biraz sonra tekrar deneyin.")
                    .ExecuteAsync(http);
            };
        });
    }

    private static RateLimitPartition<string> Window(HttpContext http, int permitPerMinute) =>
        RateLimitPartition.GetFixedWindowLimiter(
            RequestContext.ClientIp(http),
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = permitPerMinute,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
            });
}
