namespace StarkKod.Api.Hosting;

public static class PortConfiguration
{
    public const int DefaultPort = 5080;

    /// <summary>
    /// PORT ortam değişkeni varsa Kestrel tüm arayüzlerde o porta bağlanır (container / Vercel).
    /// Yoksa ve başka bir URL yapılandırılmamışsa yerelde http://localhost:5080 kullanılır.
    /// </summary>
    public static IWebHostBuilder ConfigurePort(this IWebHostBuilder webHost, IConfiguration configuration)
    {
        var url = ResolveUrl(configuration["PORT"], configuration["urls"] ?? configuration["ASPNETCORE_URLS"]);
        if (url is not null)
        {
            webHost.UseUrls(url);
        }

        return webHost;
    }

    /// <returns>Kullanılacak URL; mevcut yapılandırma korunacaksa <c>null</c>.</returns>
    public static string? ResolveUrl(string? port, string? configuredUrls)
    {
        if (int.TryParse(port, out var parsed) && parsed is > 0 and <= 65535)
        {
            return $"http://0.0.0.0:{parsed}";
        }

        return string.IsNullOrWhiteSpace(configuredUrls) ? $"http://localhost:{DefaultPort}" : null;
    }
}
