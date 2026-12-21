using StarkKod.Api.Hosting;

namespace StarkKod.Api.Tests;

public sealed class ErrorMonitoringTests
{
    [Fact]
    public void Scrub_IP_baslik_cerez_sorgu_ve_govdeyi_siler()
    {
        var e = new SentryEvent(new InvalidOperationException("x"))
        {
            User = new SentryUser { IpAddress = "1.2.3.4", Email = "a@b.c" },
            ServerName = "host",
        };
        e.Request.Url = "https://api.test/api/contact?t=1#x";
        e.Request.QueryString = "t=1";
        e.Request.Cookies = "a=b";
        e.Request.Data = new { message = "merhaba" };
        e.Request.Headers["X-Forwarded-For"] = "1.2.3.4";
        e.Request.Env["REMOTE_ADDR"] = "1.2.3.4";

        var r = ErrorMonitoring.Scrub(e);

        Assert.Null(r.User.IpAddress);
        Assert.Null(r.User.Email);
        Assert.Empty(r.Request.Headers);
        Assert.Empty(r.Request.Env);
        Assert.Null(r.Request.Cookies);
        Assert.Null(r.Request.QueryString);
        Assert.Null(r.Request.Data);
        Assert.Null(r.ServerName);
        Assert.Equal("https://api.test/api/contact", r.Request.Url);
    }
}
