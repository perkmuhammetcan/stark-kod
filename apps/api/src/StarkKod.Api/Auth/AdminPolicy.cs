using Dapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Caching.Memory;
using Npgsql;

namespace StarkKod.Api.Auth;

/// <summary>Kimliği doğrulanmış kullanıcının <c>public.admin_users</c> tablosunda olmasını şart koşar (spec §12.2).</summary>
public sealed class AdminRequirement : IAuthorizationRequirement;

/// <summary>Yönetici kontrolü; sonuç kısa süre bellekte tutulur (her istekte veritabanına gidilmez).</summary>
public sealed class AdminDirectory(NpgsqlDataSource dataSource, IMemoryCache cache)
{
    public static readonly TimeSpan CacheFor = TimeSpan.FromSeconds(60);

    public async Task<bool> IsAdminAsync(Guid userId, CancellationToken ct)
    {
        if (cache.TryGetValue(("admin", userId), out bool cached))
        {
            return cached;
        }

        await using var connection = await dataSource.OpenConnectionAsync(ct);
        var isAdmin = await connection.ExecuteScalarAsync<bool>(new CommandDefinition(
            "select exists (select 1 from public.admin_users where user_id = @userId)",
            new { userId },
            cancellationToken: ct));

        cache.Set(("admin", userId), isAdmin, CacheFor);
        return isAdmin;
    }
}

public sealed class AdminHandler(IServiceProvider services, ILogger<AdminHandler> log) : AuthorizationHandler<AdminRequirement>
{
    protected override async Task HandleRequirementAsync(AuthorizationHandlerContext context, AdminRequirement requirement)
    {
        if (!Guid.TryParse(context.User.FindFirst("sub")?.Value, out var userId))
        {
            return;
        }

        if (services.GetService<AdminDirectory>() is not { } directory)
        {
            log.LogWarning("admin: veritabanı yapılandırılmamış, yetki verilmedi");
            return;
        }

        var ct = (context.Resource as HttpContext)?.RequestAborted ?? CancellationToken.None;
        if (await directory.IsAdminAsync(userId, ct))
        {
            context.Succeed(requirement);
        }
    }
}

public static class AdminPolicy
{
    public const string Name = "admin";

    public static IServiceCollection AddAdminPolicy(this IServiceCollection services)
    {
        services.AddMemoryCache();
        services.AddSingleton<IAuthorizationHandler, AdminHandler>();
        services.AddAuthorizationBuilder()
            .AddPolicy(Name, p => p.RequireAuthenticatedUser().AddRequirements(new AdminRequirement()));
        return services;
    }
}
