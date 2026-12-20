using Npgsql;
using Testcontainers.PostgreSql;

namespace StarkKod.Api.Tests;

/// <summary>
/// Gerçek PostgreSQL (Testcontainers) üzerinde supabase/migrations dosyalarını çalıştırır.
/// Supabase'e özgü parçalar taklit edilir: auth.users, anon/authenticated rolleri ve cron.schedule.
/// pg_cron uzantısı düz PostgreSQL'de olmadığı için migration'daki CREATE EXTENSION satırı atlanır.
/// </summary>
public sealed class PostgresFixture : IAsyncLifetime
{
    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder("postgres:17-alpine").Build();

    public string ConnectionString => _container.GetConnectionString();

    public async ValueTask InitializeAsync()
    {
        await _container.StartAsync();
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();

        await Exec(connection, """
            create schema auth;
            create table auth.users (id uuid primary key);
            create role anon nologin;
            create role authenticated nologin;
            create schema cron;
            create table cron.job (jobname text primary key, schedule text, command text);
            create function cron.schedule(name text, sched text, cmd text) returns bigint language sql as
              $$ insert into cron.job values (name, sched, cmd)
                 on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command;
                 select 1::bigint $$;
            """);

        foreach (var file in Directory.GetFiles(MigrationsDir(), "*.sql").Order())
        {
            var sql = (await File.ReadAllTextAsync(file))
                .Replace("create extension if not exists pg_cron;", "", StringComparison.OrdinalIgnoreCase);
            await Exec(connection, sql);
        }
    }

    public ValueTask DisposeAsync() => _container.DisposeAsync();

    public async Task ResetAsync()
    {
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await Exec(connection, """
            truncate public.analytics_events, public.analytics_sessions, public.analytics_daily_salts,
                     public.contact_messages, public.admin_users restart identity cascade;
            delete from auth.users;
            """);
    }

    /// <summary>cron.job'daki bir işin komutunu çalıştırır (pg_cron'un yerine).</summary>
    public async Task RunCronJobAsync(string jobName)
    {
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using var get = new NpgsqlCommand("select command from cron.job where jobname = @n", connection);
        get.Parameters.AddWithValue("n", jobName);
        var command = (string)(await get.ExecuteScalarAsync())!;
        await Exec(connection, command);
    }

    private static async Task Exec(NpgsqlConnection connection, string sql)
    {
        await using var cmd = new NpgsqlCommand(sql, connection);
        await cmd.ExecuteNonQueryAsync();
    }

    private static string MigrationsDir()
    {
        for (var dir = new DirectoryInfo(AppContext.BaseDirectory); dir is not null; dir = dir.Parent)
        {
            var candidate = Path.Combine(dir.FullName, "supabase", "migrations");
            if (Directory.Exists(candidate))
            {
                return candidate;
            }
        }

        throw new DirectoryNotFoundException("supabase/migrations bulunamadı");
    }
}

[CollectionDefinition(Name)]
public sealed class DatabaseCollection : ICollectionFixture<PostgresFixture>
{
    public const string Name = "database";
}
