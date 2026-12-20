using System.Security.Cryptography;
using Dapper;
using Npgsql;

namespace StarkKod.Api.Analytics;

public interface ISaltProvider
{
    Task<string> GetTodaySaltAsync(NpgsqlConnection connection, CancellationToken ct);
}

/// <summary>
/// Günün tuzunu veritabanından okur; yoksa kriptografik rastgele üretip yazar (yarışa dayanıklı).
/// Sonuç gün değişene kadar bellekte tutulur. Eski tuzları pg_cron siler.
/// </summary>
public sealed class SaltProvider(TimeProvider time) : ISaltProvider
{
    private (DateOnly Day, string Salt)? _cached;

    public async Task<string> GetTodaySaltAsync(NpgsqlConnection connection, CancellationToken ct)
    {
        var today = IstanbulClock.Today(time);
        if (_cached is { } c && c.Day == today)
        {
            return c.Salt;
        }

        var candidate = Convert.ToHexStringLower(RandomNumberGenerator.GetBytes(32));
        var salt = await connection.ExecuteScalarAsync<string>(new CommandDefinition(
            """
            insert into public.analytics_daily_salts (day, salt) values (@day, @salt)
            on conflict (day) do nothing;
            select salt from public.analytics_daily_salts where day = @day;
            """,
            new { day = today, salt = candidate },
            cancellationToken: ct));

        _cached = (today, salt!);
        return salt!;
    }
}
