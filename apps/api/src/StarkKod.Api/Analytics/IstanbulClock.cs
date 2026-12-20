namespace StarkKod.Api.Analytics;

/// <summary>Metrikler ve günlük tuz Europe/Istanbul gününe göre hesaplanır (spec §10).</summary>
public static class IstanbulClock
{
    private static readonly TimeZoneInfo Zone = Resolve();

    public static DateOnly Today(TimeProvider time) =>
        DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(time.GetUtcNow(), Zone).DateTime);

    private static TimeZoneInfo Resolve()
    {
        try
        {
            return TimeZoneInfo.FindSystemTimeZoneById("Europe/Istanbul");
        }
        catch (TimeZoneNotFoundException)
        {
            // tzdata olmayan minimal imajlar için: Türkiye 2016'dan beri sabit UTC+3.
            return TimeZoneInfo.CreateCustomTimeZone("Europe/Istanbul", TimeSpan.FromHours(3), "Istanbul", "Istanbul");
        }
    }
}
