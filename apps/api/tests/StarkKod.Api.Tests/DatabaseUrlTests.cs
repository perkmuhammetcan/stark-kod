using Npgsql;
using StarkKod.Api.Data;

namespace StarkKod.Api.Tests;

/// <summary>DATABASE_URL hem Npgsql dizesi hem postgresql:// adresi olarak okunur; bozuk değer uygulamayı çökertmez.</summary>
public class DatabaseUrlTests
{
    [Fact]
    public void Npgsql_dizesi_okunur()
    {
        var csb = Database.TryParse("Host=db.example;Port=6543;Database=postgres;Username=postgres.ref;Password=p;SSL Mode=Require");
        Assert.NotNull(csb);
        Assert.Equal("db.example", csb.Host);
        Assert.Equal(6543, csb.Port);
        Assert.Equal(SslMode.Require, csb.SslMode);
    }

    [Theory]
    [InlineData("\"Host=db.example;Username=u;Password=p\"")]
    [InlineData("  'Host=db.example;Username=u;Password=p'\n")]
    [InlineData("\uFEFFHost=db.example;Username=u;Password=p")]
    [InlineData("DATABASE_URL = Host=db.example;Username=u;Password=p")]
    public void Tirnak_ve_bosluk_atilir(string raw)
    {
        var csb = Database.TryParse(raw);
        Assert.NotNull(csb);
        Assert.Equal("db.example", csb.Host);
    }

    [Fact]
    public void Postgresql_adresi_cevrilir_ve_kacisli_parola_cozulur()
    {
        var csb = Database.TryParse("postgresql://postgres.ref:p%40ss%3Aw0rd@aws-0-eu-central-1.pooler.supabase.com:6543/postgres");
        Assert.NotNull(csb);
        Assert.Equal("aws-0-eu-central-1.pooler.supabase.com", csb.Host);
        Assert.Equal(6543, csb.Port);
        Assert.Equal("postgres", csb.Database);
        Assert.Equal("postgres.ref", csb.Username);
        Assert.Equal("p@ss:w0rd", csb.Password);
        Assert.Equal(SslMode.Require, csb.SslMode);
    }

    [Theory]
    [InlineData("bozuk-deger")]
    [InlineData("postgresql://")]
    public void Gecersiz_deger_null_doner(string raw) => Assert.Null(Database.TryParse(raw));
}
