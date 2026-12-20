using System.ComponentModel.DataAnnotations;
using Dapper;
using Npgsql;
using StarkKod.Api.Analytics;
using StarkKod.Api.Hosting;
using StarkKod.Api.Mail;

namespace StarkKod.Api.Endpoints;

/// <summary>İletişim formu gövdesi. <c>Website</c> bal küpüdür (honeypot): dolu gelirse kayıt yapılmaz.</summary>
public sealed record ContactRequest(
    [property: Required, StringLength(120, MinimumLength = 2)] string Name,
    [property: Required, EmailAddress, StringLength(254)] string Email,
    [property: StringLength(200)] string? Organization,
    [property: StringLength(40)] string? Topic,
    [property: Required, StringLength(5000, MinimumLength = 10)] string Message,
    [property: Range(typeof(bool), "true", "true", ErrorMessage = "KVKK onayı zorunludur.")] bool Consent,
    string? Website = null);

public static class ContactEndpoints
{
    private static readonly Dictionary<string, string> Topics = new(StringComparer.OrdinalIgnoreCase)
    {
        ["genel"] = "Genel",
        ["ftf-demo"] = "FTF Demo Talebi",
        ["is-birligi"] = "İş Birliği",
        ["kariyer"] = "Kariyer",
    };

    /// <summary>POST /api/contact — spec §12.1: doğrulama, honeypot, IP başına dakikada 3 istek; 202 döner.</summary>
    public static RouteGroupBuilder MapContactEndpoints(this RouteGroupBuilder api)
    {
        api.MapPost("/contact", HandleAsync)
            .WithName("Contact")
            .WithTags("Contact")
            .RequireRateLimiting(RateLimiting.ContactPolicy)
            .DisableAntiforgery()
            .Produces(StatusCodes.Status202Accepted)
            .ProducesValidationProblem()
            .ProducesProblem(StatusCodes.Status429TooManyRequests)
            .ProducesProblem(StatusCodes.Status503ServiceUnavailable);

        return api;
    }

    private static async Task<IResult> HandleAsync(
        ContactRequest request,
        IServiceProvider services,
        ContactNotifier notifier,
        ILoggerFactory loggers,
        CancellationToken ct)
    {
        var log = loggers.CreateLogger("StarkKod.Api.Contact");
        if (!string.IsNullOrWhiteSpace(request.Website))
        {
            log.LogInformation("contact: honeypot dolu, kayıt yapılmadı");
            return TypedResults.Accepted((string?)null);
        }

        if (services.GetService<NpgsqlDataSource>() is not { } db)
        {
            log.LogWarning("contact: veritabanı yapılandırılmamış");
            return TypedResults.Problem(statusCode: StatusCodes.Status503ServiceUnavailable, title: "Mesaj şu an alınamıyor.");
        }

        var mail = new ContactMail(
            Name: request.Name.Trim(),
            Email: request.Email.Trim(),
            Organization: Text.Clip(request.Organization, 200),
            Subject: Topics.GetValueOrDefault(request.Topic ?? "genel", "Genel"),
            Message: request.Message.Trim());

        await using var connection = await db.OpenConnectionAsync(ct);
        await connection.ExecuteAsync(new CommandDefinition(
            """
            insert into public.contact_messages (full_name, email, company, subject, message, kvkk_consent)
            values (@name, @email, @company, @subject, @message, true)
            """,
            new
            {
                name = mail.Name,
                email = mail.Email,
                company = mail.Organization,
                subject = mail.Subject,
                message = mail.Message,
            },
            cancellationToken: ct));

        log.LogInformation("contact: mesaj kaydedildi");

        // Kayıttan sonra, yanıttan önce: sunucusuz ortamda yanıt sonrası iş kesilebilir.
        // Hata/zaman aşımı yutulur; mesaj zaten kayıtlı olduğundan form yine 202 döner (karar 0009).
        await notifier.NotifyAsync(mail, ct);
        return TypedResults.Accepted((string?)null);
    }
}
