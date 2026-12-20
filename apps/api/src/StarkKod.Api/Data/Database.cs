using Npgsql;
using StarkKod.Api.Analytics;
using StarkKod.Api.Auth;

namespace StarkKod.Api.Data;

public static class Database
{
    /// <summary>
    /// DATABASE_URL (Npgsql bağlantı dizesi) varsa tek bir <see cref="NpgsqlDataSource"/> kaydeder.
    /// Supavisor transaction pooler için gerekli ayarlar (spec §12.3) dizede yoksa zorlanır.
    /// Bağlantı dizesi yoksa kaynak kaydedilmez; uç noktalar veritabanısız çalışmayı tolere eder.
    /// </summary>
    public static IServiceCollection AddDatabase(this IServiceCollection services, IConfiguration configuration)
    {
        var raw = configuration["DATABASE_URL"];
        if (string.IsNullOrWhiteSpace(raw))
        {
            return services;
        }

        var csb = TryParse(raw);
        if (csb is null)
        {
            // Değer asla loglanmaz (parola içerir); API veritabanısız açılır, /api/health "db" hatası verir.
            Console.Error.WriteLine(
                "DATABASE_URL okunamadı: Npgsql bağlantı dizesi ya da postgresql:// adresi bekleniyor. " + Describe(raw));
            return services;
        }

        csb.NoResetOnClose = true;
        csb.MaxAutoPrepare = 0;
        csb.Pooling = true;
        // Supabase GSSAPI kullanmaz; chiseled imajda libgssapi yok, denemesi her açılışta hata loglar.
        csb.GssEncryptionMode = GssEncryptionMode.Disable;
        if (csb.MaxPoolSize > 5)
        {
            csb.MaxPoolSize = 5;
        }

        services.AddSingleton(_ => new NpgsqlDataSourceBuilder(csb.ConnectionString).Build());
        services.AddSingleton<AnalyticsStore>();
        services.AddSingleton<MetricsStore>();
        services.AddSingleton<AdminDirectory>();
        return services;
    }

    /// <summary>
    /// Npgsql anahtar=değer dizesini ya da Supabase panelindeki postgresql:// adresini kabul eder.
    /// Baştaki/sondaki boşluk ve tırnaklar (panele yapıştırırken sık eklenir) atılır. Geçersizse null.
    /// </summary>
    public static NpgsqlConnectionStringBuilder? TryParse(string raw)
    {
        var value = raw.Trim().Trim('\uFEFF', '"', '\'').Trim();
        // user-secrets listesinden satırın tamamı yapıştırıldıysa ("DATABASE_URL = ...") önek atılır.
        if (value.StartsWith("DATABASE_URL", StringComparison.OrdinalIgnoreCase))
        {
            value = value["DATABASE_URL".Length..].TrimStart(' ', '=', ':').Trim().Trim('"', '\'');
        }

        try
        {
            if (value.StartsWith("postgres://", StringComparison.OrdinalIgnoreCase)
                || value.StartsWith("postgresql://", StringComparison.OrdinalIgnoreCase))
            {
                var uri = new Uri(value);
                if (uri.Host.Length == 0 || uri.UserInfo.Length == 0)
                {
                    return null;
                }

                var user = uri.UserInfo.Split(':', 2);
                return new NpgsqlConnectionStringBuilder
                {
                    Host = uri.Host,
                    Port = uri.IsDefaultPort || uri.Port <= 0 ? 5432 : uri.Port,
                    Database = uri.AbsolutePath.Trim('/') is { Length: > 0 } db ? Uri.UnescapeDataString(db) : "postgres",
                    Username = Uri.UnescapeDataString(user[0]),
                    Password = user.Length > 1 ? Uri.UnescapeDataString(user[1]) : null,
                    SslMode = SslMode.Require,
                };
            }

            return new NpgsqlConnectionStringBuilder(value);
        }
        catch (Exception e) when (e is ArgumentException or UriFormatException or FormatException)
        {
            return null;
        }
    }

    /// <summary>Değeri ifşa etmeden biçim teşhisi: uzunluk, ilk karakter türü ve beklenen işaretler.</summary>
    internal static string Describe(string raw)
    {
        var v = raw.Trim();
        var first = v.Length == 0 ? "yok" : char.IsLetter(v[0]) ? "harf" : $"U+{(int)v[0]:X4}";
        return $"(uzunluk {raw.Length}, ilk karakter {first}, 'Host=' {v.Contains("Host=", StringComparison.OrdinalIgnoreCase)}, "
            + $"'://' {v.Contains("://", StringComparison.Ordinal)}, ';' sayısı {v.Count(c => c == ';')}, satır sonu {v.Contains('\n')})";
    }
}
