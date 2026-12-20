using System.Collections.Concurrent;
using System.Net;
using System.Net.Http.Json;
using Dapper;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Logging.Abstractions;
using Npgsql;
using StarkKod.Api.Mail;

namespace StarkKod.Api.Tests;

/// <summary>Gerçek SMTP'ye gitmeyen, gönderilenleri toplayan (veya hata fırlatan) gönderici.</summary>
public sealed class FakeMailSender(bool fail = false) : IMailSender
{
    public ConcurrentQueue<OutgoingMail> Sent { get; } = new();

    public Task SendAsync(IReadOnlyList<OutgoingMail> messages, CancellationToken ct)
    {
        if (fail)
        {
            throw new IOException("smtp kapalı");
        }

        foreach (var m in messages)
        {
            Sent.Enqueue(m);
        }

        return Task.CompletedTask;
    }
}

public sealed class MailApiFactory(string connectionString, IMailSender sender, bool autoReply = true) : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseSetting("DATABASE_URL", connectionString);
        builder.UseSetting("RateLimits:ContactPerMinute", "100");
        builder.UseSetting("SMTP_USERNAME", "site@example.com");
        builder.UseSetting("SMTP_PASSWORD", "test-only");
        builder.UseSetting("CONTACT_NOTIFY_TO", "yonetici@example.com");
        builder.UseSetting("CONTACT_AUTOREPLY", autoReply ? "true" : "false");
        builder.ConfigureTestServices(services =>
        {
            services.RemoveAll<IMailSender>();
            services.AddSingleton(sender);
        });
    }
}

[Collection(DatabaseCollection.Name)]
public sealed class ContactMailTests(PostgresFixture db) : IAsyncLifetime
{
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    private static readonly object Payload = new
    {
        name = "Ayşe Yılmaz",
        email = "ayse@example.com",
        organization = "Kooperatif",
        topic = "ftf-demo",
        message = "FTF için demo talep ediyoruz. Gizli içerik.",
        consent = true,
    };

    public ValueTask InitializeAsync() => new(db.ResetAsync());

    public ValueTask DisposeAsync() => ValueTask.CompletedTask;

    private async Task<long> MessageCount()
    {
        await using var connection = new NpgsqlConnection(db.ConnectionString);
        return await connection.ExecuteScalarAsync<long>("select count(*) from public.contact_messages");
    }

    [Fact]
    public async Task Bildirim_ve_otomatik_yanit_gonderilir()
    {
        var sender = new FakeMailSender();
        await using var factory = new MailApiFactory(db.ConnectionString, sender);

        var response = await factory.CreateClient().PostAsJsonAsync("/api/contact", Payload, Ct);

        Assert.Equal(HttpStatusCode.Accepted, response.StatusCode);
        Assert.Equal(1L, await MessageCount());
        var sent = sender.Sent.ToArray();
        Assert.Equal(2, sent.Length);

        var notify = sent[0];
        Assert.Equal("yonetici@example.com", notify.To);
        Assert.Equal("ayse@example.com", notify.ReplyTo);
        Assert.Contains("FTF Demo Talebi", notify.Subject);
        Assert.Contains("Gizli içerik.", notify.Body);
        Assert.Contains("Kooperatif", notify.Body);

        var reply = sent[1];
        Assert.Equal("ayse@example.com", reply.To);
        // Otomatik yanıt kullanıcı içeriği taşımaz (kötüye kullanım koruması).
        Assert.DoesNotContain("Ayşe", reply.Body + reply.Subject);
        Assert.DoesNotContain("Gizli içerik", reply.Body);
    }

    [Fact]
    public async Task Otomatik_yanit_kapatilabilir()
    {
        var sender = new FakeMailSender();
        await using var factory = new MailApiFactory(db.ConnectionString, sender, autoReply: false);

        await factory.CreateClient().PostAsJsonAsync("/api/contact", Payload, Ct);

        var only = Assert.Single(sender.Sent);
        Assert.Equal("yonetici@example.com", only.To);
    }

    [Fact]
    public async Task Gonderim_hatasi_formu_bozmaz_mesaj_kayitli_kalir()
    {
        await using var factory = new MailApiFactory(db.ConnectionString, new FakeMailSender(fail: true));

        var response = await factory.CreateClient().PostAsJsonAsync("/api/contact", Payload, Ct);

        Assert.Equal(HttpStatusCode.Accepted, response.StatusCode);
        Assert.Equal(1L, await MessageCount());
    }

    [Fact]
    public async Task Honeypot_dolu_ise_e_posta_gitmez()
    {
        var sender = new FakeMailSender();
        await using var factory = new MailApiFactory(db.ConnectionString, sender);

        await factory.CreateClient().PostAsJsonAsync("/api/contact", new
        {
            name = "Bot",
            email = "bot@example.com",
            message = "spam spam spam spam",
            consent = true,
            website = "https://spam.example",
        }, Ct);

        Assert.Empty(sender.Sent);
    }
}

public sealed class MailOptionsTests
{
    private static MailOptions From(Dictionary<string, string?> values) =>
        MailOptions.FromConfiguration(new ConfigurationBuilder().AddInMemoryCollection(values).Build());

    [Fact]
    public void Kullanici_veya_sifre_yoksa_kapali()
    {
        Assert.False(From([]).IsConfigured);
        Assert.False(From(new() { ["SMTP_USERNAME"] = "a@example.com" }).IsConfigured);
        Assert.False(From(new() { ["SMTP_USERNAME"] = "a@example.com", ["SMTP_PASSWORD"] = "  " }).IsConfigured);
    }

    [Fact]
    public void Varsayilanlar_gmail_ve_gonderen_adresi()
    {
        var o = From(new() { ["SMTP_USERNAME"] = "a@example.com", ["SMTP_PASSWORD"] = "abcd efgh ijkl mnop" });

        Assert.True(o.IsConfigured);
        Assert.Equal("smtp.gmail.com", o.Host);
        Assert.Equal(587, o.Port);
        Assert.Equal("abcdefghijklmnop", o.Password);
        Assert.Equal("a@example.com", o.FromAddress);
        Assert.Equal("a@example.com", o.NotifyAddress);
        Assert.True(o.AutoReply);
    }

    [Fact]
    public void Yapilandirma_yoksa_notifier_hicbir_sey_yapmaz()
    {
        var notifier = new ContactNotifier(new MailOptions(), NullLogger<ContactNotifier>.Instance);

        Assert.False(notifier.Enabled);
        Assert.True(notifier.NotifyAsync(new ContactMail("A B", "a@example.com", null, "Genel", "mesaj mesaj"), TestContext.Current.CancellationToken).IsCompletedSuccessfully);
    }

    [Fact]
    public void Konu_satirina_satir_sonu_gecmez()
    {
        var notifier = new ContactNotifier(new MailOptions { Username = "a@example.com", Password = "x" }, NullLogger<ContactNotifier>.Instance);

        var mail = notifier.Notification(new ContactMail("Kötü\r\nBcc: x@example.com", "k@example.com", null, "Genel", "mesaj mesaj"));

        Assert.DoesNotContain('\n', mail.Subject);
        Assert.DoesNotContain('\r', mail.Subject);
        Assert.DoesNotContain('\n', mail.ReplyToName!);
    }
}
