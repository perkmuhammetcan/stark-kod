using System.Globalization;

namespace StarkKod.Api.Analytics;

public enum Bucket
{
    Hour,
    Day,
}

/// <summary>
/// Panel sorgularının tarih aralığı (spec §12.2): <c>from</c> ve <c>to</c> Europe/Istanbul günleridir ve
/// ikisi de dahildir. SQL'e yarı açık UTC aralığı [Start, End) olarak geçer.
/// </summary>
public sealed record DateRange(DateOnly From, DateOnly To, Bucket Interval)
{
    public const int MaxDays = 400;
    public const int MaxHourlyDays = 31;

    public DateTime Start => IstanbulClock.StartOfDayUtc(From);
    public DateTime End => IstanbulClock.StartOfDayUtc(To.AddDays(1));
    public int Days => To.DayNumber - From.DayNumber + 1;

    /// <summary>Hemen önceki eşit uzunluktaki dönem (% fark hesabı için).</summary>
    public DateRange Previous() => this with { From = From.AddDays(-Days), To = From.AddDays(-1) };

    /// <summary>Sorgu parametrelerini doğrular; hatalıysa alan adı → mesaj sözlüğü döner.</summary>
    public static bool TryParse(
        string? from, string? to, string? interval, TimeProvider time,
        out DateRange range, out Dictionary<string, string[]> errors)
    {
        errors = [];
        var today = IstanbulClock.Today(time);
        var toDay = today;
        var fromDay = today.AddDays(-6);

        if (!string.IsNullOrEmpty(to) && !TryDate(to, out toDay))
        {
            errors["to"] = ["Tarih yyyy-AA-gg biçiminde olmalı."];
        }

        if (!string.IsNullOrEmpty(from) && !TryDate(from, out fromDay))
        {
            errors["from"] = ["Tarih yyyy-AA-gg biçiminde olmalı."];
        }
        else if (string.IsNullOrEmpty(from) && !string.IsNullOrEmpty(to))
        {
            fromDay = toDay.AddDays(-6);
        }

        range = new DateRange(fromDay, toDay, Bucket.Day);
        if (errors.Count > 0)
        {
            return false;
        }

        if (fromDay > toDay)
        {
            errors["from"] = ["Başlangıç tarihi bitişten sonra olamaz."];
            return false;
        }

        if (range.Days > MaxDays)
        {
            errors["from"] = [$"Aralık en fazla {MaxDays} gün olabilir."];
            return false;
        }

        switch (interval?.ToLowerInvariant())
        {
            case null or "":
                range = range with { Interval = range.Days == 1 ? Bucket.Hour : Bucket.Day };
                break;
            case "day":
                break;
            case "hour" when range.Days <= MaxHourlyDays:
                range = range with { Interval = Bucket.Hour };
                break;
            case "hour":
                errors["interval"] = [$"Saatlik görünüm en fazla {MaxHourlyDays} gün için kullanılabilir."];
                return false;
            default:
                errors["interval"] = ["interval 'hour' ya da 'day' olmalı."];
                return false;
        }

        return true;
    }

    private static bool TryDate(string value, out DateOnly day) =>
        DateOnly.TryParseExact(value, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out day);
}
