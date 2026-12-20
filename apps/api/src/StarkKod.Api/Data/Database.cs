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

        var csb = new NpgsqlConnectionStringBuilder(raw)
        {
            NoResetOnClose = true,
            MaxAutoPrepare = 0,
            Pooling = true,
            // Supabase GSSAPI kullanmaz; chiseled imajda libgssapi yok, denemesi her açılışta hata loglar.
            GssEncryptionMode = GssEncryptionMode.Disable,
        };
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
}
