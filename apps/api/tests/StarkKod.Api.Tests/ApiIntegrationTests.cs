using System.Net;
using System.Net.Http.Json;
using System.Text;
using Dapper;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Npgsql;

namespace StarkKod.Api.Tests;

public sealed class DbApiFactory(string connectionString, int contactPerMinute = 100) : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseSetting("DATABASE_URL", connectionString);
        builder.UseSetting("RateLimits:CollectPerMinute", "1000");
        builder.UseSetting("RateLimits:ContactPerMinute", contactPerMinute.ToString());
    }
}

[Collection(DatabaseCollection.Name)]
public sealed class ApiIntegrationTests(PostgresFixture db) : IAsyncLifetime
{
    private const string Chrome = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
    private const string Ip = "203.0.113.77";
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    private DbApiFactory _factory = null!;

    public async ValueTask InitializeAsync()
    {
        await db.ResetAsync();
        _factory = new DbApiFactory(db.ConnectionString);
    }

    public ValueTask DisposeAsync() => _factory.DisposeAsync();

    private async Task<HttpResponseMessage> Collect(string json, string ua = Chrome, string contentType = "text/plain")
    {
        var client = _factory.CreateClient();
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/collect")
        {
            Content = new StringContent(json, Encoding.UTF8, contentType),
        };
        request.Headers.TryAddWithoutValidation("User-Agent", ua);
        request.Headers.TryAddWithoutValidation("x-forwarded-for", $"{Ip}, 10.0.0.1");
        request.Headers.TryAddWithoutValidation("x-vercel-ip-country", "tr");
        request.Headers.TryAddWithoutValidation("x-vercel-ip-city", "Pendik%2C%20%C4%B0stanbul");
        return await client.SendAsync(request, Ct);
    }

    private async Task<T> Scalar<T>(string sql, object? args = null)
    {
        await using var connection = new NpgsqlConnection(db.ConnectionString);
        return (await connection.ExecuteScalarAsync<T>(sql, args))!;
    }

    private static string Batch(Guid sid, params string[] events) =>
        $$"""{ "sessionId": "{{sid}}", "events": [ {{string.Join(',', events)}} ] }""";

    [Fact]
    public async Task Oturum_olaylar_ve_sayaclar_dogru_yazilir()
    {
        var sid = Guid.NewGuid();

        var r1 = await Collect(Batch(sid,
            """{ "type": "session_start", "path": "/", "referrer": "https://www.linkedin.com/feed", "utm": { "source": "linkedin" }, "language": "tr-TR" }""",
            """{ "type": "pageview", "path": "/", "title": "Stark Kod" }""",
            """{ "type": "click", "path": "/", "targetId": "hero-cta-contact", "text": "İletişime Geçin", "href": "/iletisim" }"""));
        var r2 = await Collect(Batch(sid,
            """{ "type": "pageview", "path": "/iletisim", "title": "İletişim" }""",
            """{ "type": "heartbeat", "path": "/iletisim" }"""), contentType: "application/json");

        Assert.Equal(HttpStatusCode.NoContent, r1.StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, r2.StatusCode);

        await using var connection = new NpgsqlConnection(db.ConnectionString);
        var s = await connection.QuerySingleAsync(
            "select entry_path, exit_path, pageview_count, click_count, referrer_host, utm_source, device_type, browser, os, country, city, language, ended_at, is_bot from public.analytics_sessions where id = @sid",
            new { sid });
        Assert.Equal("/", (string)s.entry_path);
        Assert.Equal("/iletisim", (string)s.exit_path);
        Assert.Equal(2, (int)s.pageview_count);
        Assert.Equal(1, (int)s.click_count);
        Assert.Equal("linkedin.com", (string)s.referrer_host);
        Assert.Equal("linkedin", (string)s.utm_source);
        Assert.Equal("desktop", (string)s.device_type);
        Assert.Equal("Chrome", (string)s.browser);
        Assert.Equal("Windows", (string)s.os);
        Assert.Equal("TR", (string)s.country);
        Assert.Equal("Pendik, İstanbul", (string)s.city);
        Assert.Equal("tr-TR", (string)s.language);
        Assert.Null(s.ended_at);
        Assert.False((bool)s.is_bot);

        Assert.Equal(3L, await Scalar<long>("select count(*) from public.analytics_events where session_id = @sid", new { sid }));
        Assert.Equal("hero-cta-contact", await Scalar<string>("select target_id from public.analytics_events where type = 'click'"));
    }

    [Fact]
    public async Task Ham_ip_veritabaninda_hicbir_yerde_yok()
    {
        await Collect(Batch(Guid.NewGuid(),
            """{ "type": "session_start", "path": "/" }""",
            """{ "type": "pageview", "path": "/" }"""));

        // Tüm public tablolarının tüm satırlarını metne çevirip IP'yi ara.
        var hits = await Scalar<long>("""
            select (select count(*) from public.analytics_sessions s where s::text like '%' || @ip || '%')
                 + (select count(*) from public.analytics_events e where e::text like '%' || @ip || '%')
                 + (select count(*) from public.analytics_daily_salts d where d::text like '%' || @ip || '%')
            """, new { ip = Ip });
        Assert.Equal(0L, hits);
        Assert.Matches("^[0-9a-f]{64}$", await Scalar<string>("select visitor_hash from public.analytics_sessions"));
    }

    [Fact]
    public async Task Ayni_gun_ayni_ziyaretci_ayni_hash_tek_tuz()
    {
        await Collect(Batch(Guid.NewGuid(), """{ "type": "session_start", "path": "/" }"""));
        await Collect(Batch(Guid.NewGuid(), """{ "type": "session_start", "path": "/kvkk" }"""));

        Assert.Equal(1L, await Scalar<long>("select count(distinct visitor_hash) from public.analytics_sessions"));
        Assert.Equal(2L, await Scalar<long>("select count(*) from public.analytics_sessions"));
        Assert.Equal(1L, await Scalar<long>("select count(*) from public.analytics_daily_salts"));
    }

    [Fact]
    public async Task Bot_istekleri_sayilmaz()
    {
        var response = await Collect(
            Batch(Guid.NewGuid(), """{ "type": "session_start", "path": "/" }""", """{ "type": "pageview", "path": "/" }"""),
            ua: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(0L, await Scalar<long>("select count(*) from public.analytics_sessions"));
    }

    [Fact]
    public async Task Pagehide_oturumu_kapatir_ve_30_dk_icinde_donunce_yeniden_acilir()
    {
        var sid = Guid.NewGuid();
        await Collect(Batch(sid, """{ "type": "session_start", "path": "/" }""", """{ "type": "pageview", "path": "/" }"""));
        await Collect(Batch(sid, """{ "type": "session_end", "path": "/" }"""));

        Assert.Equal("pagehide", await Scalar<string>("select end_reason from public.analytics_sessions where id = @sid", new { sid }));

        await Collect(Batch(sid, """{ "type": "heartbeat", "path": "/" }"""));
        Assert.True(await Scalar<bool>("select ended_at is null and end_reason is null from public.analytics_sessions where id = @sid", new { sid }));
    }

    [Fact]
    public async Task Bosta_kalan_oturum_cron_ile_timeout_olur()
    {
        var sid = Guid.NewGuid();
        await Collect(Batch(sid, """{ "type": "session_start", "path": "/" }"""));
        await using (var connection = new NpgsqlConnection(db.ConnectionString))
        {
            await connection.ExecuteAsync("update public.analytics_sessions set last_seen_at = now() - interval '31 minutes' where id = @sid", new { sid });
        }

        await db.RunCronJobAsync("close-stale-sessions");

        Assert.Equal("timeout", await Scalar<string>("select end_reason from public.analytics_sessions where id = @sid", new { sid }));
    }

    [Theory]
    [InlineData("not json")]
    [InlineData("""{ "sessionId": "nope", "events": [] }""")]
    public async Task Hatali_govde_her_zaman_204_ve_yazmaz(string body)
    {
        var response = await Collect(body);
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(0L, await Scalar<long>("select count(*) from public.analytics_sessions"));
    }

    [Fact]
    public async Task On_alti_kb_ustu_govde_204_ve_yazmaz()
    {
        var padding = new string('a', 17 * 1024);
        var response = await Collect(Batch(Guid.NewGuid(), $$"""{ "type": "pageview", "path": "/", "title": "{{padding}}" }"""));

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(0L, await Scalar<long>("select count(*) from public.analytics_sessions"));
    }

    [Fact]
    public async Task Iletisim_mesaji_kaydedilir_ve_202_doner()
    {
        var client = _factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/contact", new
        {
            name = "Ayşe Yılmaz",
            email = "ayse@example.com",
            organization = "Kooperatif",
            topic = "ftf-demo",
            message = "FTF için demo talep ediyoruz.",
            consent = true,
        }, Ct);

        Assert.Equal(HttpStatusCode.Accepted, response.StatusCode);
        Assert.Equal("FTF Demo Talebi", await Scalar<string>("select subject from public.contact_messages"));
    }

    [Fact]
    public async Task Honeypot_dolu_ise_202_ama_kayit_yok()
    {
        var client = _factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/contact", new
        {
            name = "Bot",
            email = "bot@example.com",
            message = "spam spam spam spam",
            consent = true,
            website = "https://spam.example",
        }, Ct);

        Assert.Equal(HttpStatusCode.Accepted, response.StatusCode);
        Assert.Equal(0L, await Scalar<long>("select count(*) from public.contact_messages"));
    }

    [Fact]
    public async Task Gecersiz_iletisim_400_validation_problem()
    {
        var client = _factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/contact", new
        {
            name = "A",
            email = "gecersiz",
            message = "kısa",
            consent = false,
        }, Ct);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        var body = await response.Content.ReadAsStringAsync(Ct);
        Assert.Contains("Name", body);
        Assert.Contains("Email", body);
        Assert.Contains("Message", body);
        Assert.Contains("Consent", body);
        Assert.Equal(0L, await Scalar<long>("select count(*) from public.contact_messages"));
    }

    [Fact]
    public async Task Iletisim_dakikada_3_istekle_sinirli()
    {
        await using var limited = new DbApiFactory(db.ConnectionString, contactPerMinute: 3);
        var client = limited.CreateClient();
        var payload = new { name = "Ali Veli", email = "ali@example.com", message = "Merhaba, bilgi almak istiyorum.", consent = true };

        var statuses = new List<HttpStatusCode>();
        for (var i = 0; i < 4; i++)
        {
            statuses.Add((await client.PostAsJsonAsync("/api/contact", payload, Ct)).StatusCode);
        }

        Assert.Equal([HttpStatusCode.Accepted, HttpStatusCode.Accepted, HttpStatusCode.Accepted, HttpStatusCode.TooManyRequests], statuses);
    }

    [Fact]
    public async Task Health_veritabaniyla_ok_doner()
    {
        var response = await _factory.CreateClient().GetAsync("/api/health", Ct);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("""{"status":"ok","db":"ok"}""", await response.Content.ReadAsStringAsync(Ct));
    }
}
