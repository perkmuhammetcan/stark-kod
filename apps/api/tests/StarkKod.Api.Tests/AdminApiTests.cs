using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text.Json;
using Dapper;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using Npgsql;

namespace StarkKod.Api.Tests;

/// <summary>Test anahtarıyla imzalanmış Supabase benzeri token'lar üretir (JWKS yerine sabit anahtar).</summary>
public sealed class AdminApiFactory(string connectionString) : WebApplicationFactory<Program>
{
    public const string Issuer = "https://test-ref.supabase.co/auth/v1";
    public static readonly ECDsaSecurityKey Key = new(ECDsa.Create(ECCurve.NamedCurves.nistP256)) { KeyId = "test-key" };

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseSetting("DATABASE_URL", connectionString);
        builder.UseSetting("SUPABASE_JWT_ISSUER", Issuer);
        builder.UseSetting("SUPABASE_JWT_AUDIENCE", "authenticated");
        builder.ConfigureTestServices(services =>
            services.PostConfigure<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme, o =>
            {
                o.ConfigurationManager = null;
                o.TokenValidationParameters.IssuerSigningKey = Key;
            }));
    }

    public static string Token(Guid userId, string issuer = Issuer, string audience = "authenticated",
        DateTime? expires = null, SecurityKey? key = null)
    {
        var now = DateTime.UtcNow;
        return new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Issuer = issuer,
            Audience = audience,
            IssuedAt = now.AddMinutes(-5),
            NotBefore = now.AddMinutes(-5),
            Expires = expires ?? now.AddHours(1),
            Claims = new Dictionary<string, object> { ["sub"] = userId.ToString(), ["role"] = "authenticated", ["email"] = "admin@example.test" },
            SigningCredentials = new SigningCredentials(key ?? Key, SecurityAlgorithms.EcdsaSha256),
        });
    }
}

[Collection(DatabaseCollection.Name)]
public sealed class AdminApiTests(PostgresFixture db) : IAsyncLifetime
{
    private static readonly Guid AdminId = Guid.Parse("00000000-0000-4000-8000-000000000001");
    private static readonly Guid UserId = Guid.Parse("00000000-0000-4000-8000-000000000002");
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    private AdminApiFactory _factory = null!;

    public async ValueTask InitializeAsync()
    {
        await db.ResetAsync();
        await Sql("""
            insert into auth.users (id) values (@AdminId), (@UserId);
            insert into public.admin_users (user_id) values (@AdminId);
            """, new { AdminId, UserId });
        _factory = new AdminApiFactory(db.ConnectionString);
    }

    public ValueTask DisposeAsync() => _factory.DisposeAsync();

    private async Task Sql(string sql, object? args = null)
    {
        await using var connection = new NpgsqlConnection(db.ConnectionString);
        await connection.ExecuteAsync(sql, args);
    }

    private HttpClient Client(string? token = null)
    {
        var client = _factory.CreateClient();
        if (token is not null)
        {
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        }

        return client;
    }

    private async Task<JsonElement> Get(string url)
    {
        var response = await Client(AdminApiFactory.Token(AdminId)).GetAsync(url, Ct);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("no-store", response.Headers.CacheControl?.ToString());
        return await response.Content.ReadFromJsonAsync<JsonElement>(Json, Ct);
    }

    // ---------- Yetki ----------

    [Fact]
    public async Task Token_yoksa_401()
    {
        var response = await Client().GetAsync("/api/admin/overview", Ct);
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Admin_users_tablosunda_olmayan_kullanici_403()
    {
        var response = await Client(AdminApiFactory.Token(UserId)).GetAsync("/api/admin/overview", Ct);
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Yonetici_200()
    {
        var response = await Client(AdminApiFactory.Token(AdminId)).GetAsync("/api/admin/live", Ct);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Theory]
    [InlineData("issuer")]
    [InlineData("audience")]
    [InlineData("expired")]
    [InlineData("key")]
    public async Task Gecersiz_token_401(string kind)
    {
        var token = kind switch
        {
            "issuer" => AdminApiFactory.Token(AdminId, issuer: "https://evil.example/auth/v1"),
            "audience" => AdminApiFactory.Token(AdminId, audience: "anon"),
            "expired" => AdminApiFactory.Token(AdminId, expires: DateTime.UtcNow.AddMinutes(-10)),
            _ => AdminApiFactory.Token(AdminId, key: new ECDsaSecurityKey(ECDsa.Create(ECCurve.NamedCurves.nistP256)) { KeyId = "test-key" }),
        };
        var response = await Client(token).GetAsync("/api/admin/overview", Ct);
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Theory]
    [InlineData("/api/admin/overview?from=2026-12-11&to=2026-12-10")]
    [InlineData("/api/admin/overview?from=10.12.2026")]
    [InlineData("/api/admin/overview?interval=week")]
    [InlineData("/api/admin/overview?from=2025-01-01&to=2026-12-10")]
    [InlineData("/api/admin/timeseries?metric=revenue")]
    [InlineData("/api/admin/timeseries?metric=pageviews&interval=hour&from=2026-10-01&to=2026-12-10")]
    public async Task Hatali_parametre_400(string url)
    {
        var response = await Client(AdminApiFactory.Token(AdminId)).GetAsync(url, Ct);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
    }

    // ---------- Metrikler (spec §10) ----------

    /// <summary>
    /// Aralık: 10–11 Aralık 2026 (İstanbul). Bilinçli sınır durumları:
    /// D İstanbul'da 11'inde 01:00'de başlar (UTC'de 10'u); G 12'si 00:30'da (UTC'de 11'i) → aralık dışı.
    /// F önceki dönemde başlar ama aralıkta biter → yalnızca "Çıkış"a girer. E bot → hiçbir metriğe girmez.
    /// </summary>
    private Task SeedRange() => Sql("""
        insert into public.analytics_sessions
          (id, visitor_hash, started_at, last_seen_at, ended_at, end_reason, entry_path, exit_path,
           referrer_host, utm_source, utm_medium, utm_campaign, device_type, browser, os, country, city,
           pageview_count, click_count, is_bot)
        values
          ('a0000000-0000-4000-8000-00000000000a', 'v1', '2026-12-10 10:00:00+03', '2026-12-10 10:05:00+03', '2026-12-10 10:05:00+03', 'pagehide',
           '/', '/iletisim', 'www.google.com', null, null, null, 'desktop', 'Chrome', 'Windows', 'TR', 'İstanbul', 3, 2, false),
          ('b0000000-0000-4000-8000-00000000000b', 'v1', '2026-12-10 15:00:00+03', '2026-12-10 15:00:05+03', '2026-12-10 15:00:05+03', 'pagehide',
           '/', '/', null, null, null, null, 'mobile', 'Safari', 'iOS', 'TR', 'Ankara', 1, 0, false),
          ('c0000000-0000-4000-8000-00000000000c', 'v2', '2026-12-10 23:59:00+03', '2026-12-11 00:10:00+03', '2026-12-11 00:10:00+03', 'timeout',
           '/urunler', '/hakkimizda', null, 'linkedin', 'social', 'lansman', 'desktop', 'Firefox', 'Linux', 'DE', 'Berlin', 2, 1, false),
          ('d0000000-0000-4000-8000-00000000000d', 'v1', '2026-12-11 01:00:00+03', '2026-12-11 01:00:08+03', null, null,
           '/', '/', null, null, null, null, 'tablet', 'Chrome', 'Android', 'TR', null, 1, 0, false),
          ('e0000000-0000-4000-8000-00000000000e', 'v3', '2026-12-10 11:00:00+03', '2026-12-10 11:01:00+03', '2026-12-10 11:01:00+03', 'pagehide',
           '/', '/', null, null, null, null, 'desktop', 'Other', 'Other', 'US', null, 5, 2, true),
          ('f0000000-0000-4000-8000-00000000000f', 'v4', '2026-12-09 23:00:00+03', '2026-12-10 00:01:00+03', '2026-12-10 00:01:00+03', 'timeout',
           '/', '/', null, null, null, null, 'desktop', 'Edge', 'Windows', 'TR', null, 1, 0, false),
          ('90000000-0000-4000-8000-000000000009', 'v5', '2026-12-12 00:30:00+03', '2026-12-12 00:31:00+03', null, null,
           '/', '/', null, null, null, null, 'desktop', 'Chrome', 'Windows', 'TR', null, 1, 1, false);

        insert into public.analytics_events (session_id, type, path, title, target_id, target_text, target_href, occurred_at) values
          ('a0000000-0000-4000-8000-00000000000a', 'pageview', '/', 'Ana Sayfa', null, null, null, '2026-12-10 10:00:00+03'),
          ('a0000000-0000-4000-8000-00000000000a', 'click', '/', null, 'hero-cta-contact', 'İletişime Geçin', '/iletisim', '2026-12-10 10:00:30+03'),
          ('a0000000-0000-4000-8000-00000000000a', 'pageview', '/urunler', 'Ürünler', null, null, null, '2026-12-10 10:01:00+03'),
          ('a0000000-0000-4000-8000-00000000000a', 'click', '/', null, 'hero-cta-contact', 'İletişime Geçin', '/iletisim', '2026-12-10 10:02:00+03'),
          ('a0000000-0000-4000-8000-00000000000a', 'pageview', '/iletisim', 'İletişim', null, null, null, '2026-12-10 10:04:00+03'),
          ('b0000000-0000-4000-8000-00000000000b', 'pageview', '/', 'Ana Sayfa', null, null, null, '2026-12-10 15:00:00+03'),
          ('c0000000-0000-4000-8000-00000000000c', 'pageview', '/urunler', 'Ürünler', null, null, null, '2026-12-10 23:59:00+03'),
          ('c0000000-0000-4000-8000-00000000000c', 'pageview', '/hakkimizda', 'Hakkımızda', null, null, null, '2026-12-11 00:05:00+03'),
          ('c0000000-0000-4000-8000-00000000000c', 'click', '/hakkimizda', null, null, 'FTF Demo', '/iletisim', '2026-12-11 00:06:00+03'),
          ('d0000000-0000-4000-8000-00000000000d', 'pageview', '/', 'Ana Sayfa', null, null, null, '2026-12-11 01:00:00+03'),
          ('e0000000-0000-4000-8000-00000000000e', 'pageview', '/', 'Ana Sayfa', null, null, null, '2026-12-10 11:00:00+03'),
          ('e0000000-0000-4000-8000-00000000000e', 'click', '/', null, 'bot-click', 'Bot', null, '2026-12-10 11:00:10+03'),
          ('f0000000-0000-4000-8000-00000000000f', 'pageview', '/', 'Ana Sayfa', null, null, null, '2026-12-09 23:00:00+03'),
          ('90000000-0000-4000-8000-000000000009', 'pageview', '/', 'Ana Sayfa', null, null, null, '2026-12-12 00:30:00+03'),
          ('90000000-0000-4000-8000-000000000009', 'click', '/', null, 'out-of-range', 'Dışarıda', null, '2026-12-12 00:31:00+03');

        -- Dönüşüm (iletişim formu): aralıkta 2 (10'u ve 11'i), önceki dönemde 1, aralık dışında 1.
        insert into public.contact_messages (full_name, email, message, kvkk_consent, created_at) values
          ('Ali Veli', 'a@example.com', 'Merhaba, bilgi.', true, '2026-12-10 10:04:30+03'),
          ('Ayşe Kara', 'b@example.com', 'Merhaba, demo.', true, '2026-12-11 09:00:00+03'),
          ('Önceki', 'c@example.com', 'Merhaba, önce.', true, '2026-12-09 12:00:00+03'),
          ('Sonraki', 'd@example.com', 'Merhaba, sonra.', true, '2026-12-12 00:10:00+03');
        """);

    private const string Range = "from=2026-12-10&to=2026-12-11";

    [Fact]
    public async Task Overview_spec_tanimlariyla_birebir()
    {
        await SeedRange();
        var o = await Get($"/api/admin/overview?{Range}");

        Assert.Equal(3, o.GetProperty("clicks").GetInt64());                 // A:2 + C:1
        Assert.Equal(7, o.GetProperty("pageviews").GetInt64());              // A:3 + B:1 + C:2 + D:1
        Assert.Equal(3, o.GetProperty("uniqueVisitors").GetInt64());         // 10'u: v1,v2 · 11'i: v1
        Assert.Equal(4, o.GetProperty("sessionsStarted").GetInt64());        // A,B,C,D
        Assert.Equal(4, o.GetProperty("sessionsEnded").GetInt64());          // A,B,C,F
        Assert.Equal(243.25, o.GetProperty("avgSessionSeconds").GetDouble(), 3); // (300+5+660+8)/4
        Assert.Equal(0.5, o.GetProperty("bounceRate").GetDouble(), 6);       // B ve D / 4
        Assert.Equal(2, o.GetProperty("conversions").GetInt64());            // 10'u ve 11'i
        Assert.Equal(0.5, o.GetProperty("conversionRate").GetDouble(), 6);   // 2 / 4 oturum
        Assert.Equal("2026-12-08", o.GetProperty("previousFrom").GetString());
        Assert.Equal("2026-12-09", o.GetProperty("previousTo").GetString());

        // Önceki dönem: yalnızca F (1 pageview, 1 oturum, 3660 sn, hemen çıkma değil).
        var d = o.GetProperty("deltas");
        Assert.Equal(JsonValueKind.Null, d.GetProperty("clicks").ValueKind);
        Assert.Equal(600, d.GetProperty("pageviews").GetDouble());
        Assert.Equal(200, d.GetProperty("uniqueVisitors").GetDouble());
        Assert.Equal(300, d.GetProperty("sessionsStarted").GetDouble());
        Assert.Equal(JsonValueKind.Null, d.GetProperty("sessionsEnded").ValueKind);
        Assert.Equal(-93.4, d.GetProperty("avgSessionSeconds").GetDouble());
        Assert.Equal(JsonValueKind.Null, d.GetProperty("bounceRate").ValueKind);
        Assert.Equal(100, d.GetProperty("conversions").GetDouble());        // 2 vs 1
        Assert.Equal(-50, d.GetProperty("conversionRate").GetDouble());     // 0.5 vs 1/1
    }

    [Fact]
    public async Task Overview_KPIlari_elle_SQL_ile_ayni()
    {
        await SeedRange();
        var o = await Get($"/api/admin/overview?{Range}");

        await using var c = new NpgsqlConnection(db.ConnectionString);
        const string S = "started_at >= '2026-12-10 00:00+03' and started_at < '2026-12-12 00:00+03' and not is_bot";
        var manual = await c.QuerySingleAsync<(long, long, long, long, long)>($"""
            select
              (select count(*) from analytics_events e join analytics_sessions s on s.id = e.session_id
                where not s.is_bot and e.type = 'click' and e.occurred_at >= '2026-12-10 00:00+03' and e.occurred_at < '2026-12-12 00:00+03'),
              (select count(*) from analytics_events e join analytics_sessions s on s.id = e.session_id
                where not s.is_bot and e.type = 'pageview' and e.occurred_at >= '2026-12-10 00:00+03' and e.occurred_at < '2026-12-12 00:00+03'),
              (select sum(n)::bigint from (select count(distinct visitor_hash) n from analytics_sessions where {S}
                group by (started_at at time zone 'Europe/Istanbul')::date) x),
              (select count(*) from analytics_sessions where {S}),
              (select count(*) from analytics_sessions where not is_bot and ended_at >= '2026-12-10 00:00+03' and ended_at < '2026-12-12 00:00+03')
            """);

        Assert.Equal(manual, (
            o.GetProperty("clicks").GetInt64(),
            o.GetProperty("pageviews").GetInt64(),
            o.GetProperty("uniqueVisitors").GetInt64(),
            o.GetProperty("sessionsStarted").GetInt64(),
            o.GetProperty("sessionsEnded").GetInt64()));
    }

    [Fact]
    public async Task Bos_aralikta_sifirlar_ve_null_farklar()
    {
        var o = await Get("/api/admin/overview?from=2020-01-01&to=2020-01-07");
        Assert.Equal(0, o.GetProperty("pageviews").GetInt64());
        Assert.Equal(0, o.GetProperty("bounceRate").GetDouble());
        Assert.Equal(0, o.GetProperty("avgSessionSeconds").GetDouble());
        Assert.Equal(JsonValueKind.Null, o.GetProperty("deltas").GetProperty("pageviews").ValueKind);
    }

    [Theory]
    [InlineData("pageviews", new double[] { 5, 2 })]      // 10'u: A3+B1+C1 · 11'i: C1+D1
    [InlineData("clicks", new double[] { 2, 1 })]
    [InlineData("visitors", new double[] { 2, 1 })]
    [InlineData("sessionsStarted", new double[] { 3, 1 })]
    [InlineData("sessionsEnded", new double[] { 3, 1 })]  // 10'u: F,A,B · 11'i: C
    [InlineData("bounceRate", new double[] { 1.0 / 3, 1 })]
    [InlineData("conversions", new double[] { 1, 1 })]
    [InlineData("avgSessionSeconds", new double[] { 965.0 / 3, 8 })]
    public async Task Gunluk_zaman_serisi(string metric, double[] expected)
    {
        await SeedRange();
        var series = await Get($"/api/admin/timeseries?metric={metric}&{Range}");

        Assert.Equal(2, series.GetArrayLength());
        Assert.Equal(DateTime.Parse("2026-12-09T21:00:00Z").ToUniversalTime(), series[0].GetProperty("t").GetDateTime().ToUniversalTime());
        Assert.Equal(DateTime.Parse("2026-12-10T21:00:00Z").ToUniversalTime(), series[1].GetProperty("t").GetDateTime().ToUniversalTime());
        for (var i = 0; i < expected.Length; i++)
        {
            Assert.Equal(expected[i], series[i].GetProperty("value").GetDouble(), 6);
        }
    }

    [Fact]
    public async Task Gunluk_seri_toplami_overview_ile_tutarli()
    {
        await SeedRange();
        var o = await Get($"/api/admin/overview?{Range}");
        foreach (var (metric, kpi) in new[] { ("pageviews", "pageviews"), ("clicks", "clicks"), ("visitors", "uniqueVisitors"), ("sessionsStarted", "sessionsStarted"), ("sessionsEnded", "sessionsEnded") })
        {
            var series = await Get($"/api/admin/timeseries?metric={metric}&{Range}&interval=day");
            var sum = series.EnumerateArray().Sum(p => p.GetProperty("value").GetDouble());
            Assert.Equal(o.GetProperty(kpi).GetInt64(), (long)sum);
        }
    }

    [Fact]
    public async Task Tek_gunluk_aralik_saatlik_seri_doner()
    {
        await SeedRange();
        var series = await Get("/api/admin/timeseries?metric=pageviews&from=2026-12-11&to=2026-12-11");

        Assert.Equal(24, series.GetArrayLength());
        Assert.Equal(DateTime.Parse("2026-12-10T21:00:00Z").ToUniversalTime(), series[0].GetProperty("t").GetDateTime().ToUniversalTime());
        Assert.Equal(1, series[0].GetProperty("value").GetDouble()); // 00:05 C
        Assert.Equal(1, series[1].GetProperty("value").GetDouble()); // 01:00 D
        Assert.Equal(2, series.EnumerateArray().Sum(p => p.GetProperty("value").GetDouble()));
    }

    [Fact]
    public async Task Sayfalar_giris_cikis_ve_tiklamalar()
    {
        await SeedRange();

        var pages = await Get($"/api/admin/pages?{Range}");
        Assert.Equal(
            ["/:3:3", "/urunler:2:2", "/hakkimizda:1:1", "/iletisim:1:1"],
            pages.EnumerateArray().Select(p => $"{p.GetProperty("path").GetString()}:{p.GetProperty("views").GetInt64()}:{p.GetProperty("sessions").GetInt64()}"));
        Assert.Equal("Ana Sayfa", pages[0].GetProperty("title").GetString());

        var ee = await Get($"/api/admin/entry-exit?{Range}");
        Assert.Equal(["/:3", "/urunler:1"], PathCounts(ee.GetProperty("entries")));
        Assert.Equal(["/:2", "/hakkimizda:1", "/iletisim:1"], PathCounts(ee.GetProperty("exits")));

        var clicks = await Get($"/api/admin/clicks?{Range}");
        Assert.Equal(2, clicks.GetArrayLength());
        Assert.Equal("hero-cta-contact", clicks[0].GetProperty("targetId").GetString());
        Assert.Equal("İletişime Geçin", clicks[0].GetProperty("text").GetString());
        Assert.Equal("/", clicks[0].GetProperty("path").GetString());
        Assert.Equal(2, clicks[0].GetProperty("count").GetInt64());
        Assert.Equal(JsonValueKind.Null, clicks[1].GetProperty("targetId").ValueKind);
        Assert.Equal("FTF Demo", clicks[1].GetProperty("text").GetString());
        Assert.Equal(1, clicks[1].GetProperty("count").GetInt64());
    }

    [Fact]
    public async Task Kaynaklar_cihazlar_ve_cografya()
    {
        await SeedRange();

        var sources = await Get($"/api/admin/sources?{Range}");
        Assert.Equal([":3", "www.google.com:1"], NameCounts(sources.GetProperty("referrers"))); // null = Doğrudan
        var campaign = Assert.Single(sources.GetProperty("campaigns").EnumerateArray());
        Assert.Equal("linkedin/social/lansman:1",
            $"{campaign.GetProperty("source").GetString()}/{campaign.GetProperty("medium").GetString()}/{campaign.GetProperty("campaign").GetString()}:{campaign.GetProperty("count").GetInt64()}");

        var devices = await Get($"/api/admin/devices?{Range}");
        Assert.Equal(["desktop:2", "mobile:1", "tablet:1"], NameCounts(devices.GetProperty("deviceTypes")));
        Assert.Equal(["Chrome:2", "Firefox:1", "Safari:1"], NameCounts(devices.GetProperty("browsers")));

        var geo = await Get($"/api/admin/geo?{Range}");
        Assert.Equal(["TR:3", "DE:1"], NameCounts(geo.GetProperty("countries")));
        Assert.Equal(
            ["Ankara", "Berlin", "İstanbul"],
            geo.GetProperty("cities").EnumerateArray().Select(c => c.GetProperty("city").GetString()!).Order(StringComparer.Ordinal));
    }

    [Fact]
    public async Task Canli_yalnizca_son_60_saniyede_sinyal_verenleri_sayar()
    {
        await Sql("""
            insert into public.analytics_sessions (id, visitor_hash, started_at, last_seen_at, ended_at, entry_path, exit_path, is_bot) values
              (gen_random_uuid(), 'l1', now() - interval '2 minutes', now() - interval '10 seconds', null, '/', '/urunler', false),
              (gen_random_uuid(), 'l2', now() - interval '1 minute',  now() - interval '5 seconds',  null, '/', '/urunler', false),
              (gen_random_uuid(), 'l3', now() - interval '3 minutes', now() - interval '20 seconds', null, '/iletisim', null, false),
              (gen_random_uuid(), 'l4', now() - interval '5 minutes', now() - interval '2 minutes',  null, '/', '/', false),
              (gen_random_uuid(), 'l5', now() - interval '1 minute',  now() - interval '5 seconds',  now(), '/', '/', false),
              (gen_random_uuid(), 'l6', now() - interval '1 minute',  now() - interval '5 seconds',  null, '/', '/', true);
            """);

        var live = await Get("/api/admin/live");
        Assert.Equal(3, live.GetProperty("activeNow").GetInt64());
        Assert.Equal(["/urunler:2", "/iletisim:1"], PathCounts(live.GetProperty("activePages")));
    }

    [Fact]
    public async Task Mesajlar_sayfali_listelenir_ve_okundu_isaretlenir()
    {
        await Sql("""
            insert into public.contact_messages (full_name, email, subject, message, kvkk_consent, created_at, is_read) values
              ('Ayşe Yılmaz', 'ayse@example.test', 'Genel', 'Merhaba, bilgi almak istiyorum.', true, '2026-12-01 10:00+03', true),
              ('Mehmet Kaya', 'mehmet@example.test', 'FTF Demo Talebi', 'FTF için demo talep ediyoruz.', true, '2026-12-02 10:00+03', false),
              ('Zeynep Ak', 'zeynep@example.test', 'Kariyer', 'Staj başvurusu hakkında yazıyorum.', true, '2026-12-03 10:00+03', false);
            """);

        var page1 = await Get("/api/admin/messages?pageSize=2");
        Assert.Equal(3, page1.GetProperty("total").GetInt64());
        Assert.Equal(2, page1.GetProperty("unread").GetInt64());
        Assert.Equal(["Zeynep Ak", "Mehmet Kaya"], page1.GetProperty("items").EnumerateArray().Select(m => m.GetProperty("fullName").GetString()));

        var unread = await Get("/api/admin/messages?unread=true");
        Assert.Equal(2, unread.GetProperty("total").GetInt64());

        var id = page1.GetProperty("items")[0].GetProperty("id").GetInt64();
        var client = Client(AdminApiFactory.Token(AdminId));
        var patch = await client.PatchAsJsonAsync($"/api/admin/messages/{id}", new { isRead = true }, Ct);
        Assert.Equal(HttpStatusCode.NoContent, patch.StatusCode);
        Assert.Equal(1, (await Get("/api/admin/messages")).GetProperty("unread").GetInt64());

        var missing = await client.PatchAsJsonAsync("/api/admin/messages/999999", new { isRead = true }, Ct);
        Assert.Equal(HttpStatusCode.NotFound, missing.StatusCode);

        var forbidden = await Client(AdminApiFactory.Token(UserId)).PatchAsJsonAsync($"/api/admin/messages/{id}", new { isRead = false }, Ct);
        Assert.Equal(HttpStatusCode.Forbidden, forbidden.StatusCode);
    }

    private static IEnumerable<string> PathCounts(JsonElement list) =>
        list.EnumerateArray().Select(p => $"{p.GetProperty("path").GetString()}:{p.GetProperty("count").GetInt64()}");

    private static IEnumerable<string> NameCounts(JsonElement list) =>
        list.EnumerateArray().Select(p => $"{p.GetProperty("name").GetString()}:{p.GetProperty("count").GetInt64()}");
}
