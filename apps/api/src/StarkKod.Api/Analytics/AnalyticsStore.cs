using Dapper;
using Npgsql;

namespace StarkKod.Api.Analytics;

public sealed record SessionContext(
    string VisitorHash,
    UserAgentInfo Agent,
    string? Country,
    string? City,
    bool IsBot);

/// <summary>Toplu olayları tek işlemde yazar. Sayaçlar ve zaman damgaları SQL'de, atomik güncellenir.</summary>
public sealed class AnalyticsStore(NpgsqlDataSource dataSource, ISaltProvider salts)
{
    public async Task<string> GetSaltAsync(CancellationToken ct)
    {
        await using var connection = await dataSource.OpenConnectionAsync(ct);
        return await salts.GetTodaySaltAsync(connection, ct);
    }

    public async Task WriteAsync(CleanBatch batch, SessionContext ctx, CancellationToken ct)
    {
        await using var connection = await dataSource.OpenConnectionAsync(ct);
        await using var tx = await connection.BeginTransactionAsync(ct);

        var start = batch.Events.FirstOrDefault(e => e.Kind == EventKind.SessionStart);
        var sid = batch.SessionId;

        // Oturumu oluştur ya da (30 dk içinde dönüldüyse) yeniden aç. İlk değerler korunur.
        await connection.ExecuteAsync(new CommandDefinition(
            """
            insert into public.analytics_sessions as s
              (id, visitor_hash, entry_path, referrer_host, utm_source, utm_medium, utm_campaign,
               device_type, browser, os, country, city, language, is_bot)
            values
              (@sid, @hash, @entry, @referrer, @utmSource, @utmMedium, @utmCampaign,
               @device, @browser, @os, @country, @city, @language, @isBot)
            on conflict (id) do update set
              last_seen_at  = now(),
              ended_at      = case when s.ended_at > now() - interval '30 minutes' then null else s.ended_at end,
              end_reason    = case when s.ended_at > now() - interval '30 minutes' then null else s.end_reason end,
              referrer_host = coalesce(s.referrer_host, excluded.referrer_host),
              utm_source    = coalesce(s.utm_source, excluded.utm_source),
              utm_medium    = coalesce(s.utm_medium, excluded.utm_medium),
              utm_campaign  = coalesce(s.utm_campaign, excluded.utm_campaign),
              language      = coalesce(s.language, excluded.language)
            """,
            new
            {
                sid,
                hash = ctx.VisitorHash,
                entry = (start ?? batch.Events[0]).Path,
                referrer = start?.ReferrerHost,
                utmSource = start?.UtmSource,
                utmMedium = start?.UtmMedium,
                utmCampaign = start?.UtmCampaign,
                device = ctx.Agent.DeviceType,
                browser = ctx.Agent.Browser,
                os = ctx.Agent.Os,
                country = ctx.Country,
                city = ctx.City,
                language = start?.Language,
                isBot = ctx.IsBot,
            },
            tx,
            cancellationToken: ct));

        foreach (var e in batch.Events)
        {
            var sql = e.Kind switch
            {
                EventKind.Pageview =>
                    """
                    with ev as (
                      insert into public.analytics_events (session_id, type, path, title)
                      values (@sid, 'pageview', @path, @title)
                      returning session_id)
                    update public.analytics_sessions
                       set pageview_count = pageview_count + 1, exit_path = @path, last_seen_at = now()
                     where id = (select session_id from ev)
                    """,
                EventKind.Click =>
                    """
                    with ev as (
                      insert into public.analytics_events (session_id, type, path, target_id, target_text, target_href)
                      values (@sid, 'click', @path, @targetId, @targetText, @targetHref)
                      returning session_id)
                    update public.analytics_sessions
                       set click_count = click_count + 1, last_seen_at = now()
                     where id = (select session_id from ev)
                    """,
                EventKind.SessionEnd =>
                    """
                    update public.analytics_sessions
                       set ended_at = now(), end_reason = 'pagehide', last_seen_at = now(),
                           exit_path = coalesce(exit_path, @path)
                     where id = @sid
                    """,
                _ => null, // session_start ve heartbeat yukarıdaki upsert ile işlendi.
            };

            if (sql is null)
            {
                continue;
            }

            await connection.ExecuteAsync(new CommandDefinition(
                sql,
                new { sid, path = e.Path, title = e.Title, targetId = e.TargetId, targetText = e.TargetText, targetHref = e.TargetHref },
                tx,
                cancellationToken: ct));
        }

        await tx.CommitAsync(ct);
    }
}
