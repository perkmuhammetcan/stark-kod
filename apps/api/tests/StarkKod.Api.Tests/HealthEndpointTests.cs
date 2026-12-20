using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using StarkKod.Api.Endpoints;

namespace StarkKod.Api.Tests;

/// <summary>
/// Veritabanısız uygulama. Development ortamında user-secrets'taki gerçek DATABASE_URL yüklenir;
/// testlerin uzak veritabanına gitmemesi için açıkça boşaltılır.
/// </summary>
public sealed class NoDbApiFactory : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder) => builder.UseSetting("DATABASE_URL", "");
}

public sealed class HealthEndpointTests(NoDbApiFactory factory) : IClassFixture<NoDbApiFactory>
{
    [Fact]
    public async Task Veritabani_yoksa_health_503_degraded_doner()
    {
        var client = factory.CreateClient();

        var response = await client.GetAsync("/api/health", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<HealthResponse>(TestContext.Current.CancellationToken);
        Assert.Equal(new HealthResponse("degraded", "unconfigured"), body);
    }

    [Fact]
    public async Task Veritabani_yoksa_collect_yine_204_doner()
    {
        var client = factory.CreateClient();

        var response = await client.PostAsync(
            "/api/collect",
            new StringContent("{}", System.Text.Encoding.UTF8, "text/plain"),
            TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    [Fact]
    public async Task Bilinmeyen_uc_nokta_problem_details_ile_404_doner()
    {
        var client = factory.CreateClient();

        var response = await client.GetAsync("/api/yok", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
    }
}
