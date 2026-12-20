using System.Text.RegularExpressions;

namespace StarkKod.Api.Analytics;

/// <summary>User-Agent desen listesiyle bot tespiti (spec §12.1). Boş UA da bot sayılır.</summary>
public static partial class BotFilter
{
    [GeneratedRegex(
        @"bot\b|bot/|crawl|spider|slurp|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|" +
        @"preview|facebookexternalhit|embedly|quora link|whatsapp|telegram|discord|curl/|wget/|" +
        @"python-requests|python-urllib|aiohttp|httpx|go-http-client|okhttp|java/|libwww|axios/|node-fetch|" +
        @"undici|postman|insomnia|phantomjs|selenium|puppeteer|playwright|scrapy|httpclient|feedfetcher|vercel",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex Pattern();

    public static bool IsBot(string? userAgent) =>
        string.IsNullOrWhiteSpace(userAgent) || Pattern().IsMatch(userAgent);
}
