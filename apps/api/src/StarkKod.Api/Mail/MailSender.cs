using MailKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace StarkKod.Api.Mail;

/// <summary>Sağlayıcıdan bağımsız, düz metin e-posta.</summary>
public sealed record OutgoingMail(string To, string Subject, string Body, string? ReplyTo = null, string? ReplyToName = null);

/// <summary>E-posta gönderici. Sağlayıcı değişirse (ör. Resend) yalnızca bu arayüzün uygulaması değişir.</summary>
public interface IMailSender
{
    /// <summary>İletileri tek bağlantıda gönderir.</summary>
    Task SendAsync(IReadOnlyList<OutgoingMail> messages, CancellationToken ct);
}

/// <summary>MailKit ile SMTP (STARTTLS) gönderimi; Gmail uygulama şifresiyle çalışır.</summary>
public sealed class SmtpMailSender(MailOptions options) : IMailSender
{
    public async Task SendAsync(IReadOnlyList<OutgoingMail> messages, CancellationToken ct)
    {
        if (messages.Count == 0)
        {
            return;
        }

        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(ct);
        timeout.CancelAfter(options.Timeout);

        using var client = new SmtpClient { Timeout = (int)options.Timeout.TotalMilliseconds };
        await client.ConnectAsync(options.Host, options.Port, SecureSocketOptions.StartTls, timeout.Token);
        await client.AuthenticateAsync(options.Username!, options.Password!, timeout.Token);

        foreach (var mail in messages)
        {
            await client.SendAsync(new SendRequest(ToMime(mail)), timeout.Token);
        }

        await client.DisconnectAsync(quit: true, timeout.Token);
    }

    private MimeMessage ToMime(OutgoingMail mail)
    {
        var message = new MimeMessage();
        message.From.Add(new MailboxAddress(options.FromName, options.FromAddress));
        message.To.Add(MailboxAddress.Parse(mail.To));
        if (mail.ReplyTo is not null)
        {
            message.ReplyTo.Add(new MailboxAddress(mail.ReplyToName ?? string.Empty, mail.ReplyTo));
        }

        message.Subject = mail.Subject;
        message.Body = new TextPart("plain") { Text = mail.Body };
        return message;
    }
}
