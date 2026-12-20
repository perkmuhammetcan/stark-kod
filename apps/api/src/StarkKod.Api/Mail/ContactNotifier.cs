using System.Text;

namespace StarkKod.Api.Mail;

/// <summary>Kaydedilmiş bir iletişim mesajının e-posta içeriği.</summary>
public sealed record ContactMail(string Name, string Email, string? Organization, string Subject, string Message);

/// <summary>
/// İletişim formu e-postaları (karar 0009): yöneticiye bildirim + gönderene otomatik yanıt.
/// Gönderim hatası formu asla başarısız kılmaz; log'a e-posta adresi, ad veya IP yazılmaz.
/// </summary>
public sealed class ContactNotifier(MailOptions options, ILogger<ContactNotifier> log, IMailSender? sender = null)
{
    public bool Enabled => sender is not null;

    public async Task NotifyAsync(ContactMail mail, CancellationToken ct)
    {
        if (sender is null)
        {
            return;
        }

        var messages = new List<OutgoingMail> { Notification(mail) };
        if (options.AutoReply)
        {
            messages.Add(AutoReply(mail.Email));
        }

        try
        {
            await sender.SendAsync(messages, ct);
            log.LogInformation("contact: {Count} e-posta gönderildi", messages.Count);
        }
        catch (Exception ex) when (ex is not OperationCanceledException || !ct.IsCancellationRequested)
        {
            // Yalnızca hata türü; mesaj gövdesi adres içerebileceği için loglanmaz.
            log.LogWarning("contact: e-posta gönderilemedi ({Error})", ex.GetType().Name);
        }
    }

    public OutgoingMail Notification(ContactMail mail)
    {
        var body = new StringBuilder()
            .AppendLine("Web sitesindeki iletişim formundan yeni bir mesaj geldi.")
            .AppendLine()
            .AppendLine($"Ad Soyad : {mail.Name}")
            .AppendLine($"E-posta  : {mail.Email}")
            .AppendLine($"Kurum    : {(string.IsNullOrWhiteSpace(mail.Organization) ? "-" : mail.Organization)}")
            .AppendLine($"Konu     : {mail.Subject}")
            .AppendLine()
            .AppendLine("Mesaj:")
            .AppendLine(mail.Message)
            .AppendLine()
            .AppendLine("Bu e-postayı yanıtladığınızda yanıt doğrudan gönderene gider.")
            .ToString();

        return new OutgoingMail(
            To: options.NotifyAddress,
            Subject: $"[Stark Kod] {mail.Subject} - {SingleLine(mail.Name, 80)}",
            Body: body,
            ReplyTo: mail.Email,
            ReplyToName: SingleLine(mail.Name, 120));
    }

    /// <summary>
    /// Gönderene giden yanıt bilinçli olarak sabit metindir: kullanıcının yazdığı hiçbir şey (ad, mesaj)
    /// eklenmez, böylece form başkalarına içerik taşıyan e-posta göndermek için kullanılamaz.
    /// </summary>
    public static OutgoingMail AutoReply(string to) => new(
        To: to,
        Subject: "Mesajınızı aldık - Stark Kod",
        Body: """
            Merhaba,

            Stark Kod web sitesi üzerinden gönderdiğiniz mesaj bize ulaştı. Ekibimiz mesajınızı
            inceleyip en kısa sürede size dönüş yapacak.

            Bu e-posta otomatik olarak gönderilmiştir. Bu formu siz doldurmadıysanız
            e-postayı dikkate almayabilirsiniz.

            Stark Kod
            """);

    private static string SingleLine(string value, int max)
    {
        var flat = string.Join(' ', value.Split(['\r', '\n', '\t'], StringSplitOptions.RemoveEmptyEntries)).Trim();
        return flat.Length <= max ? flat : flat[..max];
    }
}

public static class MailServiceCollectionExtensions
{
    /// <summary>SMTP yapılandırılmışsa gönderici kaydedilir; değilse ContactNotifier sessizce hiçbir şey yapmaz.</summary>
    public static IServiceCollection AddContactMail(this IServiceCollection services, IConfiguration config)
    {
        var options = MailOptions.FromConfiguration(config);
        services.AddSingleton(options);
        if (options.IsConfigured)
        {
            services.AddSingleton<IMailSender>(new SmtpMailSender(options));
        }

        services.AddSingleton(sp => new ContactNotifier(
            options,
            sp.GetRequiredService<ILogger<ContactNotifier>>(),
            sp.GetService<IMailSender>()));
        return services;
    }
}
