using System.Text.Json;
using System.Text.Json.Serialization;

namespace StarkKod.Api.Analytics;

/// <summary>POST /api/collect gövdesi (spec §12.1). Alanlar istemciden gelir; hiçbirine güvenilmez.</summary>
public sealed class CollectRequest
{
    public string? SessionId { get; set; }
    public List<CollectEvent>? Events { get; set; }
}

public sealed class CollectEvent
{
    public string? Type { get; set; }
    public string? Path { get; set; }
    public string? Title { get; set; }
    public string? Referrer { get; set; }
    public CollectUtm? Utm { get; set; }
    public string? Language { get; set; }
    public string? TargetId { get; set; }
    public string? Text { get; set; }
    public string? Href { get; set; }
}

public sealed class CollectUtm
{
    public string? Source { get; set; }
    public string? Medium { get; set; }
    public string? Campaign { get; set; }
}

public enum EventKind { SessionStart, Pageview, Click, Heartbeat, SessionEnd }

/// <summary>Doğrulanmış ve kırpılmış olay. Zaman damgası yok: sunucu now() kullanır.</summary>
public sealed record CleanEvent(
    EventKind Kind,
    string Path,
    string? Title = null,
    string? TargetId = null,
    string? TargetText = null,
    string? TargetHref = null,
    string? ReferrerHost = null,
    string? UtmSource = null,
    string? UtmMedium = null,
    string? UtmCampaign = null,
    string? Language = null);

public sealed record CleanBatch(Guid SessionId, IReadOnlyList<CleanEvent> Events);

public static class CollectPayload
{
    public const int MaxBodyBytes = 16 * 1024;
    public const int MaxEvents = 25;

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        NumberHandling = JsonNumberHandling.Strict,
    };

    /// <summary>Gövdeyi ayrıştırır ve doğrular. Geçersizse <c>null</c> ve sebep döner.</summary>
    public static CleanBatch? Parse(ReadOnlySpan<byte> body, string? ownHost, out string? reason)
    {
        CollectRequest? request;
        try
        {
            request = JsonSerializer.Deserialize<CollectRequest>(body, Json);
        }
        catch (JsonException)
        {
            reason = "json";
            return null;
        }

        if (request is null || !Guid.TryParse(request.SessionId, out var sessionId) || sessionId == Guid.Empty)
        {
            reason = "session";
            return null;
        }

        if (request.Events is not { Count: > 0 and <= MaxEvents } events)
        {
            reason = "events";
            return null;
        }

        var clean = new List<CleanEvent>(events.Count);
        foreach (var e in events)
        {
            var ev = Clean(e, ownHost);
            if (ev is not null)
            {
                clean.Add(ev);
            }
        }

        if (clean.Count == 0)
        {
            reason = "empty";
            return null;
        }

        reason = null;
        return new CleanBatch(sessionId, clean);
    }

    private static CleanEvent? Clean(CollectEvent e, string? ownHost)
    {
        var path = NormalizePath(e.Path);
        if (path is null || IsUntracked(path))
        {
            return null;
        }

        return e.Type switch
        {
            "session_start" => new CleanEvent(
                EventKind.SessionStart,
                path,
                ReferrerHost: ReferrerHost(e.Referrer, ownHost),
                UtmSource: Text.Clip(e.Utm?.Source, 100),
                UtmMedium: Text.Clip(e.Utm?.Medium, 100),
                UtmCampaign: Text.Clip(e.Utm?.Campaign, 100),
                Language: Text.Clip(e.Language, 35)),
            "pageview" => new CleanEvent(EventKind.Pageview, path, Title: Text.Clip(e.Title, 200)),
            "click" => new CleanEvent(
                EventKind.Click,
                path,
                TargetId: Text.Clip(e.TargetId, 100),
                TargetText: Text.Clip(CollapseWhitespace(e.Text), 80),
                TargetHref: Text.Clip(e.Href, 500)),
            "heartbeat" => new CleanEvent(EventKind.Heartbeat, path),
            "session_end" => new CleanEvent(EventKind.SessionEnd, path),
            _ => null,
        };
    }

    /// <summary>Yalnızca kök göreli yol; sorgu/fragman atılır, en fazla 300 karakter.</summary>
    public static string? NormalizePath(string? path)
    {
        if (string.IsNullOrWhiteSpace(path) || path[0] != '/' || path.StartsWith("//", StringComparison.Ordinal))
        {
            return null;
        }

        var end = path.IndexOfAny(['?', '#']);
        if (end >= 0)
        {
            path = path[..end];
        }

        if (path.Length > 1)
        {
            path = path.TrimEnd('/');
        }

        return path.Length is 0 or > 300 ? null : path;
    }

    /// <summary>/panel rotaları izlenmez (spec §10.1).</summary>
    public static bool IsUntracked(string path) =>
        path.Equals("/panel", StringComparison.OrdinalIgnoreCase) ||
        path.StartsWith("/panel/", StringComparison.OrdinalIgnoreCase);

    private static string? ReferrerHost(string? referrer, string? ownHost)
    {
        if (!Uri.TryCreate(referrer, UriKind.Absolute, out var uri) ||
            (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps))
        {
            return null;
        }

        var host = uri.IdnHost.ToLowerInvariant();
        if (host.StartsWith("www.", StringComparison.Ordinal))
        {
            host = host[4..];
        }

        var own = ownHost?.Split(':')[0].ToLowerInvariant();
        if (own is not null && own.StartsWith("www.", StringComparison.Ordinal))
        {
            own = own[4..];
        }

        return host == own ? null : Text.Clip(host, 255);
    }

    private static string? CollapseWhitespace(string? value) =>
        value is null ? null : string.Join(' ', value.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));
}
