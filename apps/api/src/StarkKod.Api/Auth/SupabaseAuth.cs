using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Protocols;
using Microsoft.IdentityModel.Protocols.OpenIdConnect;
using Microsoft.IdentityModel.Tokens;

namespace StarkKod.Api.Auth;

/// <summary>
/// Supabase Auth erişim token'larını doğrular (spec §12.2): issuer <c>SUPABASE_JWT_ISSUER</c>
/// (yoksa <c>SUPABASE_URL</c> + <c>/auth/v1</c>), audience <c>SUPABASE_JWT_AUDIENCE</c>,
/// imza anahtarları <c>{issuer}/.well-known/jwks.json</c> adresinden alınır ve önbelleklenir.
/// Issuer yapılandırılmamışsa hiçbir token geçerli sayılmaz (yönetici uç noktaları 401 döner).
/// </summary>
public static class SupabaseAuth
{
    public static IServiceCollection AddSupabaseAuth(this IServiceCollection services, IConfiguration configuration)
    {
        var issuer = ResolveIssuer(configuration);
        var audience = configuration["SUPABASE_JWT_AUDIENCE"] is { Length: > 0 } a ? a : "authenticated";

        services
            .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(o =>
            {
                // "sub" gibi talepler olduğu gibi kalsın (ClaimTypes.NameIdentifier'a eşlenmesin).
                o.MapInboundClaims = false;
                o.RequireHttpsMetadata = false; // yerel Supabase http://127.0.0.1:54321 üzerinde çalışır
                o.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidIssuer = issuer ?? "urn:stark-kod:issuer-not-configured",
                    ValidateAudience = true,
                    ValidAudience = audience,
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.FromSeconds(30),
                    ValidateIssuerSigningKey = true,
                    NameClaimType = "email",
                };

                if (issuer is not null)
                {
                    o.ConfigurationManager = new ConfigurationManager<OpenIdConnectConfiguration>(
                        $"{issuer}/.well-known/jwks.json",
                        new JwksRetriever(),
                        new HttpDocumentRetriever { RequireHttps = issuer.StartsWith("https://", StringComparison.OrdinalIgnoreCase) })
                    {
                        AutomaticRefreshInterval = TimeSpan.FromHours(1),
                        RefreshInterval = TimeSpan.FromMinutes(1),
                    };
                }
            });

        return services;
    }

    public static string? ResolveIssuer(IConfiguration configuration)
    {
        if (configuration["SUPABASE_JWT_ISSUER"] is { Length: > 0 } explicitIssuer)
        {
            return explicitIssuer.TrimEnd('/');
        }

        return configuration["SUPABASE_URL"] is { Length: > 0 } url ? $"{url.TrimEnd('/')}/auth/v1" : null;
    }

    /// <summary>Supabase bir OIDC keşif belgesi değil, doğrudan JWKS sunar; anahtarları yapılandırmaya taşır.</summary>
    private sealed class JwksRetriever : IConfigurationRetriever<OpenIdConnectConfiguration>
    {
        public async Task<OpenIdConnectConfiguration> GetConfigurationAsync(
            string address, IDocumentRetriever retriever, CancellationToken cancel)
        {
            var json = await retriever.GetDocumentAsync(address, cancel);
            var config = new OpenIdConnectConfiguration { JsonWebKeySet = new JsonWebKeySet(json) };
            foreach (var key in config.JsonWebKeySet.GetSigningKeys())
            {
                config.SigningKeys.Add(key);
            }

            return config;
        }
    }
}
