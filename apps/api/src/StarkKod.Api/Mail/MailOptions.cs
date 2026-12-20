namespace StarkKod.Api.Mail;

/// <summary>
/// SMTP ayarları (spec §15, karar 0009). Yalnızca ortam değişkenlerinden okunur;
/// SMTP_USERNAME veya SMTP_PASSWORD yoksa e-posta özelliği kapalıdır.
/// </summary>
public sealed class MailOptions
{
    public string Host { get; set; } = "smtp.gmail.com";
    public int Port { get; set; } = 587;
    public string? Username { get; set; }
    public string? Password { get; set; }

    /// <summary>Gönderen adresi; boşsa <see cref="Username"/>.</summary>
    public string? From { get; set; }
    public string FromName { get; set; } = "Stark Kod";

    /// <summary>Yeni mesaj bildiriminin gideceği adres; boşsa gönderen adresi.</summary>
    public string? NotifyTo { get; set; }

    /// <summary>Gönderene otomatik yanıt gitsin mi?</summary>
    public bool AutoReply { get; set; } = true;

    /// <summary>Tek gönderim denemesinin üst süresi (sunucusuz ortamda isteği uzun tutmamak için).</summary>
    public TimeSpan Timeout { get; set; } = TimeSpan.FromSeconds(8);

    public bool IsConfigured => !string.IsNullOrWhiteSpace(Username) && !string.IsNullOrWhiteSpace(Password);

    public string FromAddress => string.IsNullOrWhiteSpace(From) ? Username! : From!;

    public string NotifyAddress => string.IsNullOrWhiteSpace(NotifyTo) ? FromAddress : NotifyTo!;

    public static MailOptions FromConfiguration(IConfiguration config) => new()
    {
        Host = Value(config, "SMTP_HOST") ?? "smtp.gmail.com",
        Port = config.GetValue("SMTP_PORT", 587),
        Username = Value(config, "SMTP_USERNAME"),
        // Gmail uygulama şifreleri boşluklu gösterilir ("abcd efgh ..."); boşlukları atıyoruz.
        Password = Value(config, "SMTP_PASSWORD")?.Replace(" ", string.Empty),
        From = Value(config, "MAIL_FROM"),
        FromName = Value(config, "MAIL_FROM_NAME") ?? "Stark Kod",
        NotifyTo = Value(config, "CONTACT_NOTIFY_TO"),
        AutoReply = config.GetValue("CONTACT_AUTOREPLY", true),
    };

    private static string? Value(IConfiguration config, string key)
    {
        var value = config[key];
        return string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }
}
