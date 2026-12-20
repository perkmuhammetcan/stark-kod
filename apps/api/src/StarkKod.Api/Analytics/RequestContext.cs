namespace StarkKod.Api.Analytics;

/// <summary>İstek başlıklarından istemci bilgisi. IP yalnızca bellekte; asla loglanmaz/saklanmaz.</summary>
public static class RequestContext
{
    public static string ClientIp(HttpContext http)
    {
        var forwarded = http.Request.Headers["x-forwarded-for"].ToString();
        if (!string.IsNullOrWhiteSpace(forwarded))
        {
            return forwarded.Split(',')[0].Trim();
        }

        return http.Connection.RemoteIpAddress?.ToString() ?? "unknown";
    }

    public static string? Country(HttpContext http)
    {
        var value = http.Request.Headers["x-vercel-ip-country"].ToString().Trim();
        return value.Length == 2 && value.All(char.IsAsciiLetter) ? value.ToUpperInvariant() : null;
    }

    public static string? City(HttpContext http)
    {
        var value = http.Request.Headers["x-vercel-ip-city"].ToString();
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        try
        {
            value = Uri.UnescapeDataString(value);
        }
        catch (UriFormatException)
        {
            return null;
        }

        return Text.Clip(value.Trim(), 100);
    }
}

public static class Text
{
    public static string? Clip(string? value, int max)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        value = value.Trim();
        return value.Length <= max ? value : value[..max];
    }
}
