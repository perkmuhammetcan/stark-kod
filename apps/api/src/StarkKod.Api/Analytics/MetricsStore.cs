using Dapper;
using Npgsql;

namespace StarkKod.Api.Analytics;

public sealed record OverviewMetrics(
    long Clicks,
    long Pageviews,
    long UniqueVisitors,
    long SessionsStarted,
    long SessionsEnded,
    double AvgSessionSeconds,
    double BounceRate,
    long Conversions,
    double ConversionRate);

public sealed record OverviewDeltas(
    double? Clicks,
    double? Pageviews,
    double? UniqueVisitors,
    double? SessionsStarted,
    double? SessionsEnded,
    double? AvgSessionSeconds,
    double? BounceRate,
    double? Conversions,
    double? ConversionRate);

public sealed record OverviewResponse(
    long Clicks,
    long Pageviews,
    long UniqueVisitors,
    long SessionsStarted,
    long SessionsEnded,
    double AvgSessionSeconds,
    double BounceRate,
    long Conversions,
    double ConversionRate,
    OverviewDeltas Deltas,
    DateOnly From,
    DateOnly To,
    DateOnly PreviousFrom,
    DateOnly PreviousTo);

public sealed record TimePoint(DateTime T, double Value);

public sealed record PathCount(string? Path, long Count);

public sealed record LiveResponse(long ActiveNow, IReadOnlyList<PathCount> ActivePages);

public sealed record PageRow(string Path, string? Title, long Views, long Sessions);

public sealed record EntryExitResponse(IReadOnlyList<PathCount> Entries, IReadOnlyList<PathCount> Exits);

public sealed record ClickRow(string? TargetId, string? Text, string? Href, string? Path, long Count);

public sealed record NameCount(string? Name, long Count);

public sealed record CampaignRow(string? Source, string? Medium, string? Campaign, long Count);

public sealed record SourcesResponse(IReadOnlyList<NameCount> Referrers, IReadOnlyList<CampaignRow> Campaigns);

public sealed record DevicesResponse(
    IReadOnlyList<NameCount> DeviceTypes,
    IReadOnlyList<NameCount> Browsers,
    IReadOnlyList<NameCount> OperatingSystems);

public sealed record CityRow(string? Country, string City, long Count);

public sealed record GeoResponse(IReadOnlyList<NameCount> Countries, IReadOnlyList<CityRow> Cities);

public sealed record MessageRow(
    long Id,
    string FullName,
    string Email,
    string? Company,
    string? Subject,
    string Message,
    DateTime CreatedAt,
    bool IsRead);

public sealed record MessagesResponse(IReadOnlyList<MessageRow> Items, long Total, long Unread, int Page, int PageSize);

/// <summary>
/// Panel metrikleri (spec §10). Kurallar: bot oturumları ve onların olayları hariç; gün sınırları
/// Europe/Istanbul; aralıklar yarı açık [start, end). "Oturum" metrikleri aralıkta BAŞLAYAN oturumlara,
/// "Çıkış" aralıkta BİTEN oturumlara, tıklama/görüntüleme aralıktaki olaylara göre sayılır.
/// </summary>
public sealed class MetricsStore(NpgsqlDataSource dataSource)
{
    public static readonly string[] SeriesMetrics =
        ["pageviews", "clicks", "visitors", "sessionsStarted", "sessionsEnded", "avgSessionSeconds", "bounceRate", "conversions"];

    /// <summary>Aralıkta başlayan, bot olmayan oturumlar.</summary>
    private const string StartedSessions =
        "s as (select * from public.analytics_sessions where not is_bot and started_at >= @start and started_at < @end)";

    /// <summary>Hemen çıkma: tek (ya da hiç) pageview, sıfır tıklama ve 10 sn'den kısa oturum.</summary>
    private const string BounceCondition =
        "pageview_count <= 1 and click_count = 0 and coalesce(ended_at, last_seen_at) - started_at < interval '10 seconds'";

    private const string Duration = "extract(epoch from coalesce(ended_at, last_seen_at) - started_at)::float8";

    public async Task<OverviewResponse> OverviewAsync(DateRange range, CancellationToken ct)
    {
        var previous = range.Previous();
        await using var connection = await dataSource.OpenConnectionAsync(ct);
        var current = await QueryOverview(connection, range, ct);
        var before = await QueryOverview(connection, previous, ct);

        return new OverviewResponse(
            current.Clicks,
            current.Pageviews,
            current.UniqueVisitors,
            current.SessionsStarted,
            current.SessionsEnded,
            current.AvgSessionSeconds,
            current.BounceRate,
            current.Conversions,
            current.ConversionRate,
            new OverviewDeltas(
                Delta(current.Clicks, before.Clicks),
                Delta(current.Pageviews, before.Pageviews),
                Delta(current.UniqueVisitors, before.UniqueVisitors),
                Delta(current.SessionsStarted, before.SessionsStarted),
                Delta(current.SessionsEnded, before.SessionsEnded),
                Delta(current.AvgSessionSeconds, before.AvgSessionSeconds),
                Delta(current.BounceRate, before.BounceRate),
                Delta(current.Conversions, before.Conversions),
                Delta(current.ConversionRate, before.ConversionRate)),
            range.From,
            range.To,
            previous.From,
            previous.To);
    }

    /// <summary>Önceki döneme göre yüzde fark; önceki dönem 0 ise karşılaştırma yapılamaz (null).</summary>
    public static double? Delta(double current, double previous) =>
        previous == 0 ? null : Math.Round((current - previous) / previous * 100, 1);

    private static Task<OverviewMetrics> QueryOverview(NpgsqlConnection connection, DateRange range, CancellationToken ct) =>
        connection.QuerySingleAsync<OverviewMetrics>(new CommandDefinition(
            $"""
            with {StartedSessions},
            ev as (
              select count(*) filter (where e.type = 'click')    as clicks,
                     count(*) filter (where e.type = 'pageview') as pageviews
                from public.analytics_events e
                join public.analytics_sessions x on x.id = e.session_id
               where not x.is_bot and e.occurred_at >= @start and e.occurred_at < @end),
            -- Dönüşüm hedefi: iletişim formu gönderildi (karar 0010). Honeypot'a takılanlar zaten kaydedilmez.
            conv as (
              select 1 from public.contact_messages where created_at >= @start and created_at < @end),
            daily as (
              select count(distinct visitor_hash) as n
                from s
               group by (started_at at time zone 'Europe/Istanbul')::date)
            select
              ev.clicks,
              ev.pageviews,
              (select coalesce(sum(n), 0)::bigint from daily) as uniquevisitors,
              (select count(*) from s) as sessionsstarted,
              (select count(*) from public.analytics_sessions
                where not is_bot and ended_at >= @start and ended_at < @end) as sessionsended,
              (select coalesce(avg({Duration}), 0) from s) as avgsessionseconds,
              (select coalesce(count(*) filter (where {BounceCondition})::float8 / nullif(count(*), 0), 0) from s) as bouncerate,
              (select count(*) from conv) as conversions,
              coalesce((select count(*) from conv)::float8 / nullif((select count(*) from s), 0), 0) as conversionrate
            from ev
            """,
            new { start = range.Start, end = range.End },
            cancellationToken: ct));

    public async Task<IReadOnlyList<TimePoint>> TimeseriesAsync(DateRange range, string metric, CancellationToken ct)
    {
        var unit = range.Interval == Bucket.Hour ? "hour" : "day";
        string Trunc(string column) => $"date_trunc('{unit}', {column} at time zone 'Europe/Istanbul')";

        var values = metric switch
        {
            "pageviews" or "clicks" =>
                $"""
                select {Trunc("e.occurred_at")} as bucket, count(*)::float8 as value
                  from public.analytics_events e
                  join public.analytics_sessions x on x.id = e.session_id
                 where not x.is_bot and e.type = @type and e.occurred_at >= @start and e.occurred_at < @end
                 group by 1
                """,
            "visitors" => $"select {Trunc("started_at")} as bucket, count(distinct visitor_hash)::float8 as value from s group by 1",
            "sessionsStarted" => $"select {Trunc("started_at")} as bucket, count(*)::float8 as value from s group by 1",
            "sessionsEnded" =>
                $"""
                select {Trunc("ended_at")} as bucket, count(*)::float8 as value
                  from public.analytics_sessions
                 where not is_bot and ended_at >= @start and ended_at < @end
                 group by 1
                """,
            "avgSessionSeconds" => $"select {Trunc("started_at")} as bucket, avg({Duration}) as value from s group by 1",
            "bounceRate" =>
                $"select {Trunc("started_at")} as bucket, count(*) filter (where {BounceCondition})::float8 / count(*) as value from s group by 1",
            "conversions" =>
                $"""
                select {Trunc("created_at")} as bucket, count(*)::float8 as value
                  from public.contact_messages
                 where created_at >= @start and created_at < @end
                 group by 1
                """,
            _ => throw new ArgumentOutOfRangeException(nameof(metric)),
        };

        await using var connection = await dataSource.OpenConnectionAsync(ct);
        var rows = await connection.QueryAsync<TimePoint>(new CommandDefinition(
            $"""
            with {StartedSessions},
            v as ({values}),
            buckets as (
              select generate_series(@fromLocal, @toLocal - interval '1 {unit}', interval '1 {unit}') as bucket)
            select (b.bucket at time zone 'Europe/Istanbul') as t, coalesce(v.value, 0) as value
              from buckets b
              left join v on v.bucket = b.bucket
             order by b.bucket
            """,
            new
            {
                start = range.Start,
                end = range.End,
                type = metric == "clicks" ? "click" : "pageview",
                fromLocal = range.From.ToDateTime(TimeOnly.MinValue, DateTimeKind.Unspecified),
                toLocal = range.To.AddDays(1).ToDateTime(TimeOnly.MinValue, DateTimeKind.Unspecified),
            },
            cancellationToken: ct));

        return rows.AsList();
    }

    /// <summary>Şu an sitede: kapanmamış ve son 60 sn içinde sinyal vermiş oturumlar; sayfa = son görüntülenen.</summary>
    public async Task<LiveResponse> LiveAsync(CancellationToken ct)
    {
        await using var connection = await dataSource.OpenConnectionAsync(ct);
        var pages = (await connection.QueryAsync<PathCount>(new CommandDefinition(
            """
            select coalesce(exit_path, entry_path) as path, count(*) as count
              from public.analytics_sessions
             where not is_bot and ended_at is null and last_seen_at > now() - interval '60 seconds'
             group by 1
             order by 2 desc, 1
            """,
            cancellationToken: ct))).AsList();

        return new LiveResponse(pages.Sum(p => p.Count), pages);
    }

    public async Task<IReadOnlyList<PageRow>> PagesAsync(DateRange range, int limit, CancellationToken ct)
    {
        await using var connection = await dataSource.OpenConnectionAsync(ct);
        var rows = await connection.QueryAsync<PageRow>(new CommandDefinition(
            """
            select e.path,
                   mode() within group (order by e.title) as title,
                   count(*) as views,
                   count(distinct e.session_id) as sessions
              from public.analytics_events e
              join public.analytics_sessions x on x.id = e.session_id
             where not x.is_bot and e.type = 'pageview' and e.occurred_at >= @start and e.occurred_at < @end
             group by e.path
             order by views desc, e.path
             limit @limit
            """,
            new { start = range.Start, end = range.End, limit },
            cancellationToken: ct));
        return rows.AsList();
    }

    public async Task<EntryExitResponse> EntryExitAsync(DateRange range, int limit, CancellationToken ct)
    {
        await using var connection = await dataSource.OpenConnectionAsync(ct);
        var args = new { start = range.Start, end = range.End, limit };

        var entries = await connection.QueryAsync<PathCount>(new CommandDefinition(
            $"""
            with {StartedSessions}
            select entry_path as path, count(*) as count from s group by 1 order by 2 desc, 1 limit @limit
            """,
            args,
            cancellationToken: ct));

        // Çıkış sayfası, aralıkta BİTEN oturumların son görüntülenen sayfasıdır (Çıkış metriğiyle tutarlı).
        var exits = await connection.QueryAsync<PathCount>(new CommandDefinition(
            """
            select coalesce(exit_path, entry_path) as path, count(*) as count
              from public.analytics_sessions
             where not is_bot and ended_at >= @start and ended_at < @end
             group by 1
             order by 2 desc, 1
             limit @limit
            """,
            args,
            cancellationToken: ct));

        return new EntryExitResponse(entries.AsList(), exits.AsList());
    }

    /// <summary>En çok tıklanan öğeler: <c>target_id</c>, yoksa <c>target_text</c> bazında.</summary>
    public async Task<IReadOnlyList<ClickRow>> ClicksAsync(DateRange range, int limit, CancellationToken ct)
    {
        await using var connection = await dataSource.OpenConnectionAsync(ct);
        var rows = await connection.QueryAsync<ClickRow>(new CommandDefinition(
            """
            select max(e.target_id) as targetid,
                   mode() within group (order by e.target_text) as text,
                   mode() within group (order by e.target_href) as href,
                   mode() within group (order by e.path) as path,
                   count(*) as count
              from public.analytics_events e
              join public.analytics_sessions x on x.id = e.session_id
             where not x.is_bot and e.type = 'click' and e.occurred_at >= @start and e.occurred_at < @end
             group by coalesce(e.target_id, e.target_text, e.target_href)
             order by count desc, targetid nulls last, text
             limit @limit
            """,
            new { start = range.Start, end = range.End, limit },
            cancellationToken: ct));
        return rows.AsList();
    }

    /// <summary>Trafik kaynakları: referrer host'u (null = Doğrudan) ve UTM kampanyaları.</summary>
    public async Task<SourcesResponse> SourcesAsync(DateRange range, int limit, CancellationToken ct)
    {
        await using var connection = await dataSource.OpenConnectionAsync(ct);
        var args = new { start = range.Start, end = range.End, limit };
        var referrers = await GroupCount(connection, "referrer_host", args, ct);
        var campaigns = await connection.QueryAsync<CampaignRow>(new CommandDefinition(
            $"""
            with {StartedSessions}
            select utm_source as source, utm_medium as medium, utm_campaign as campaign, count(*) as count
              from s
             where utm_source is not null or utm_medium is not null or utm_campaign is not null
             group by 1, 2, 3
             order by 4 desc, 1, 2, 3
             limit @limit
            """,
            args,
            cancellationToken: ct));
        return new SourcesResponse(referrers, campaigns.AsList());
    }

    public async Task<DevicesResponse> DevicesAsync(DateRange range, int limit, CancellationToken ct)
    {
        await using var connection = await dataSource.OpenConnectionAsync(ct);
        var args = new { start = range.Start, end = range.End, limit };
        return new DevicesResponse(
            await GroupCount(connection, "device_type", args, ct),
            await GroupCount(connection, "browser", args, ct),
            await GroupCount(connection, "os", args, ct));
    }

    public async Task<GeoResponse> GeoAsync(DateRange range, int limit, CancellationToken ct)
    {
        await using var connection = await dataSource.OpenConnectionAsync(ct);
        var args = new { start = range.Start, end = range.End, limit };
        var countries = await GroupCount(connection, "country", args, ct);
        var cities = await connection.QueryAsync<CityRow>(new CommandDefinition(
            $"""
            with {StartedSessions}
            select country, city, count(*) as count from s where city is not null
             group by 1, 2 order by 3 desc, 2 limit @limit
            """,
            args,
            cancellationToken: ct));
        return new GeoResponse(countries, cities.AsList());
    }

    /// <summary>Aralıkta başlayan oturumları tek bir sütuna göre sayar. Sütun adı yalnızca sabit listeden gelir.</summary>
    private static async Task<IReadOnlyList<NameCount>> GroupCount(
        NpgsqlConnection connection, string column, object args, CancellationToken ct)
    {
        if (column is not ("referrer_host" or "device_type" or "browser" or "os" or "country"))
        {
            throw new ArgumentOutOfRangeException(nameof(column));
        }

        var rows = await connection.QueryAsync<NameCount>(new CommandDefinition(
            $"""
            with {StartedSessions}
            select {column}::text as name, count(*) as count from s group by 1 order by 2 desc, 1 nulls first limit @limit
            """,
            args,
            cancellationToken: ct));
        return rows.AsList();
    }

    public async Task<MessagesResponse> MessagesAsync(int page, int pageSize, bool unreadOnly, CancellationToken ct)
    {
        await using var connection = await dataSource.OpenConnectionAsync(ct);
        var args = new { limit = pageSize, offset = (page - 1) * pageSize, unreadOnly };
        var items = await connection.QueryAsync<MessageRow>(new CommandDefinition(
            """
            select id, full_name as fullname, email, company, subject, message, created_at as createdat, is_read as isread
              from public.contact_messages
             where not @unreadOnly or not is_read
             order by created_at desc, id desc
             limit @limit offset @offset
            """,
            args,
            cancellationToken: ct));
        var counts = await connection.QuerySingleAsync<(long Total, long Unread)>(new CommandDefinition(
            """
            select count(*) filter (where not @unreadOnly or not is_read) as total,
                   count(*) filter (where not is_read) as unread
              from public.contact_messages
            """,
            args,
            cancellationToken: ct));
        return new MessagesResponse(items.AsList(), counts.Total, counts.Unread, page, pageSize);
    }

    /// <summary>Okundu bilgisini günceller; mesaj yoksa false döner.</summary>
    public async Task<bool> SetMessageReadAsync(long id, bool isRead, CancellationToken ct)
    {
        await using var connection = await dataSource.OpenConnectionAsync(ct);
        var affected = await connection.ExecuteAsync(new CommandDefinition(
            "update public.contact_messages set is_read = @isRead where id = @id",
            new { id, isRead },
            cancellationToken: ct));
        return affected > 0;
    }
}
