namespace StarkKod.Api.Analytics;

public sealed record UserAgentInfo(string DeviceType, string Browser, string Os);

/// <summary>Hafif User-Agent ayrıştırıcı: cihaz türü, tarayıcı ailesi, işletim sistemi (sürümsüz).</summary>
public static class UserAgentParser
{
    public static UserAgentInfo Parse(string? ua)
    {
        ua ??= string.Empty;
        return new UserAgentInfo(Device(ua), Browser(ua), Os(ua));
    }

    private static bool Has(string ua, string token) => ua.Contains(token, StringComparison.OrdinalIgnoreCase);

    private static string Device(string ua)
    {
        if (Has(ua, "iPad") || Has(ua, "Tablet") || (Has(ua, "Android") && !Has(ua, "Mobile")))
        {
            return "tablet";
        }

        return Has(ua, "Mobi") || Has(ua, "iPhone") || Has(ua, "iPod") ? "mobile" : "desktop";
    }

    private static string Browser(string ua) => ua switch
    {
        _ when Has(ua, "Edg/") || Has(ua, "EdgA/") || Has(ua, "EdgiOS/") => "Edge",
        _ when Has(ua, "OPR/") || Has(ua, "Opera") => "Opera",
        _ when Has(ua, "SamsungBrowser/") => "Samsung Internet",
        _ when Has(ua, "YaBrowser/") => "Yandex",
        _ when Has(ua, "Firefox/") || Has(ua, "FxiOS/") => "Firefox",
        _ when Has(ua, "CriOS/") || Has(ua, "Chrome/") || Has(ua, "Chromium/") => "Chrome",
        _ when Has(ua, "Safari/") => "Safari",
        _ => "Diğer",
    };

    private static string Os(string ua) => ua switch
    {
        _ when Has(ua, "iPhone") || Has(ua, "iPad") || Has(ua, "iPod") => "iOS",
        _ when Has(ua, "Android") => "Android",
        _ when Has(ua, "Windows") => "Windows",
        _ when Has(ua, "CrOS") => "ChromeOS",
        _ when Has(ua, "Mac OS X") || Has(ua, "Macintosh") => "macOS",
        _ when Has(ua, "Linux") => "Linux",
        _ => "Diğer",
    };
}
