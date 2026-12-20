using System.Text;
using StarkKod.Api.Analytics;

namespace StarkKod.Api.Tests;

public sealed class VisitorHasherTests
{
    [Fact]
    public void Ayni_girdi_ayni_hash_ve_64_karakter_kucuk_hex()
    {
        var a = VisitorHasher.Hash("tuz", "203.0.113.7", "Mozilla/5.0");
        var b = VisitorHasher.Hash("tuz", "203.0.113.7", "Mozilla/5.0");

        Assert.Equal(a, b);
        Assert.Matches("^[0-9a-f]{64}$", a);
        Assert.DoesNotContain("203.0.113.7", a);
    }

    [Fact]
    public void Tuz_degisince_hash_degisir_gunler_arasi_takip_edilemez()
    {
        Assert.NotEqual(
            VisitorHasher.Hash("pazartesi", "203.0.113.7", "UA"),
            VisitorHasher.Hash("sali", "203.0.113.7", "UA"));
    }

    [Fact]
    public void Ip_veya_ua_degisince_hash_degisir()
    {
        var baseline = VisitorHasher.Hash("tuz", "203.0.113.7", "UA");
        Assert.NotEqual(baseline, VisitorHasher.Hash("tuz", "203.0.113.8", "UA"));
        Assert.NotEqual(baseline, VisitorHasher.Hash("tuz", "203.0.113.7", "UA2"));
    }
}

public sealed class BotFilterTests
{
    [Theory]
    [InlineData("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")]
    [InlineData("Mozilla/5.0 (compatible; bingbot/2.0)")]
    [InlineData("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/120.0 Safari/537.36")]
    [InlineData("Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36 Chrome-Lighthouse")]
    [InlineData("facebookexternalhit/1.1")]
    [InlineData("curl/8.5.0")]
    [InlineData("python-requests/2.32")]
    [InlineData("Mozilla/5.0 (compatible; AhrefsBot/7.0)")]
    [InlineData("")]
    [InlineData(null)]
    public void Botlar_yakalanir(string? ua) => Assert.True(BotFilter.IsBot(ua));

    [Theory]
    [InlineData("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")]
    [InlineData("Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1")]
    [InlineData("Mozilla/5.0 (Macintosh; Intel Mac OS X 14.6; rv:133.0) Gecko/20100101 Firefox/133.0")]
    [InlineData("Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0 Mobile Safari/537.36")]
    public void Gercek_tarayicilar_bot_degildir(string ua) => Assert.False(BotFilter.IsBot(ua));
}

public sealed class UserAgentParserTests
{
    [Theory]
    [InlineData("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36", "desktop", "Chrome", "Windows")]
    [InlineData("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0", "desktop", "Edge", "Windows")]
    [InlineData("Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1", "mobile", "Safari", "iOS")]
    [InlineData("Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0 Mobile/15E148 Safari/604.1", "tablet", "Chrome", "iOS")]
    [InlineData("Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36", "tablet", "Chrome", "Android")]
    [InlineData("Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0 Mobile Safari/537.36", "mobile", "Samsung Internet", "Android")]
    [InlineData("Mozilla/5.0 (Macintosh; Intel Mac OS X 14.6; rv:133.0) Gecko/20100101 Firefox/133.0", "desktop", "Firefox", "macOS")]
    public void Cihaz_tarayici_os_ayristirilir(string ua, string device, string browser, string os)
    {
        var info = UserAgentParser.Parse(ua);
        Assert.Equal(new UserAgentInfo(device, browser, os), info);
    }
}

public sealed class CollectPayloadTests
{
    private const string Sid = "3f6c1c1e-7d0a-4b8e-9a51-2b0f1c9d6e11";

    private static CleanBatch? Parse(string json, out string? reason) =>
        CollectPayload.Parse(Encoding.UTF8.GetBytes(json), "stark-kod-web.vercel.app", out reason);

    [Fact]
    public void Spec_ornegi_ayristirilir_ve_kirpilir()
    {
        var longText = new string('x', 200);
        var batch = Parse($$"""
            { "sessionId": "{{Sid}}", "events": [
              { "type": "session_start", "path": "/?utm_source=x", "referrer": "https://www.google.com/search?q=a",
                "utm": { "source": "linkedin", "medium": "social", "campaign": "lansman" }, "language": "tr-TR" },
              { "type": "pageview", "path": "/urunler/farm-technology-and-finance/", "title": "FTF" },
              { "type": "click", "path": "/", "targetId": "hero-cta-contact", "text": "  İletişime\n  Geçin {{longText}}", "href": "/iletisim" },
              { "type": "heartbeat", "path": "/" },
              { "type": "session_end", "path": "/iletisim" }
            ] }
            """, out var reason);

        Assert.Null(reason);
        Assert.NotNull(batch);
        Assert.Equal(5, batch.Events.Count);
        var start = batch.Events[0];
        Assert.Equal("/", start.Path);
        Assert.Equal("google.com", start.ReferrerHost);
        Assert.Equal("linkedin", start.UtmSource);
        Assert.Equal("/urunler/farm-technology-and-finance", batch.Events[1].Path);
        var click = batch.Events[2];
        Assert.Equal(80, click.TargetText!.Length);
        Assert.StartsWith("İletişime Geçin", click.TargetText);
    }

    [Fact]
    public void Kendi_alan_adindan_gelen_referrer_bos_sayilir()
    {
        var batch = Parse($$"""{ "sessionId": "{{Sid}}", "events": [ { "type": "session_start", "path": "/", "referrer": "https://stark-kod-web.vercel.app/iletisim" } ] }""", out _);
        Assert.Null(batch!.Events[0].ReferrerHost);
    }

    [Theory]
    [InlineData("""{ "sessionId": "x", "events": [ { "type": "pageview", "path": "/" } ] }""", "session")]
    [InlineData("""{ "sessionId": "3f6c1c1e-7d0a-4b8e-9a51-2b0f1c9d6e11", "events": [] }""", "events")]
    [InlineData("""{ "sessionId": "3f6c1c1e-7d0a-4b8e-9a51-2b0f1c9d6e11", "events": [ { "type": "hack", "path": "/" } ] }""", "empty")]
    [InlineData("""{ "sessionId": "3f6c1c1e-7d0a-4b8e-9a51-2b0f1c9d6e11", "events": [ { "type": "pageview", "path": "https://evil.example/" } ] }""", "empty")]
    [InlineData("""{ "sessionId": "3f6c1c1e-7d0a-4b8e-9a51-2b0f1c9d6e11", "events": [ { "type": "pageview", "path": "//evil.example" } ] }""", "empty")]
    [InlineData("""{ "sessionId": "3f6c1c1e-7d0a-4b8e-9a51-2b0f1c9d6e11", "events": [ { "type": "pageview", "path": "/panel/mesajlar" } ] }""", "empty")]
    [InlineData("not json", "json")]
    public void Gecersiz_govdeler_reddedilir(string json, string expected)
    {
        Assert.Null(Parse(json, out var reason));
        Assert.Equal(expected, reason);
    }

    [Fact]
    public void Yirmi_bes_olaydan_fazlasi_reddedilir()
    {
        var events = string.Join(',', Enumerable.Repeat("""{ "type": "heartbeat", "path": "/" }""", 26));
        Assert.Null(Parse($$"""{ "sessionId": "{{Sid}}", "events": [ {{events}} ] }""", out var reason));
        Assert.Equal("events", reason);
    }
}
