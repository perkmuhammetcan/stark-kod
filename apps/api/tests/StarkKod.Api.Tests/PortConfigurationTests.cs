using StarkKod.Api.Hosting;

namespace StarkKod.Api.Tests;

public sealed class PortConfigurationTests
{
    [Fact]
    public void PORT_varsa_tum_arayuzlerde_o_port_kullanilir() =>
        Assert.Equal("http://0.0.0.0:8080", PortConfiguration.ResolveUrl("8080", "http://localhost:5264"));

    [Fact]
    public void PORT_ve_URL_yoksa_5080_kullanilir() =>
        Assert.Equal("http://localhost:5080", PortConfiguration.ResolveUrl(null, null));

    [Fact]
    public void PORT_yoksa_mevcut_URL_yapilandirmasi_korunur() =>
        Assert.Null(PortConfiguration.ResolveUrl(null, "http://localhost:6000"));

    [Theory]
    [InlineData("abc")]
    [InlineData("0")]
    [InlineData("70000")]
    public void Gecersiz_PORT_yok_sayilir(string port) =>
        Assert.Equal("http://localhost:5080", PortConfiguration.ResolveUrl(port, null));
}
