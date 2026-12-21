namespace StarkKod.Api.Hosting;

/// <summary>
/// Sentry hata takibi (karar 0014). SENTRY_DSN yoksa hiç etkinleşmez.
/// Ham IP saklanmaz/gönderilmez: kullanıcı alanı, başlıklar (X-Forwarded-For dahil), çerezler,
/// sorgu dizesi ve gövde olaydan silinir; yalnızca hata türü, yığın ve yol gider.
/// </summary>
public static class ErrorMonitoring
{
    public static WebApplicationBuilder AddErrorMonitoring(this WebApplicationBuilder builder)
    {
        var dsn = builder.Configuration["SENTRY_DSN"];
        if (string.IsNullOrWhiteSpace(dsn)) return builder;

        builder.WebHost.UseSentry(o =>
        {
            o.Dsn = dsn;
            o.Environment = builder.Configuration["VERCEL_ENV"] ?? builder.Environment.EnvironmentName;
            var sha = builder.Configuration["VERCEL_GIT_COMMIT_SHA"];
            if (!string.IsNullOrEmpty(sha)) o.Release = sha[..Math.Min(12, sha.Length)];
            o.SendDefaultPii = false;
            o.TracesSampleRate = 0;
            o.SetBeforeSend(Scrub);
        });
        return builder;
    }

    /// <summary>Olaydan kişisel veri taşıyabilecek alanları siler (test edilebilir olsun diye ayrı).</summary>
    public static SentryEvent Scrub(SentryEvent e)
    {
        e.User = new SentryUser();
        e.Request.Headers.Clear();
        e.Request.Cookies = null;
        e.Request.QueryString = null;
        e.Request.Data = null;
        e.Request.Env.Clear();
        if (e.Request.Url is { } url) e.Request.Url = url.Split('?', '#')[0];
        e.ServerName = null;
        return e;
    }
}
