using Microsoft.AspNetCore.Http.Features;
using Scalar.AspNetCore;
using StarkKod.Api.Analytics;
using StarkKod.Api.Auth;
using StarkKod.Api.Data;
using StarkKod.Api.Endpoints;
using StarkKod.Api.Hosting;
using StarkKod.Api.Mail;

var builder = WebApplication.CreateBuilder(args);

// Vercel (ve diğer container ortamları) dinlenecek portu PORT ile verir; yoksa yerelde 5080.
builder.WebHost.ConfigurePort(builder.Configuration);
// Genel gövde sınırı; /api/collect kendi 16 KB sınırını ayrıca uygular.
builder.WebHost.ConfigureKestrel(o => o.Limits.MaxRequestBodySize = 64 * 1024);
builder.Services.Configure<FormOptions>(o => o.MultipartBodyLengthLimit = 64 * 1024);

// Sentry hata takibi; SENTRY_DSN yoksa kapalı (karar 0014).
builder.AddErrorMonitoring();

builder.Services.AddProblemDetails();
// Okunamayan/bozuk gövde her ortamda 400 ProblemDetails olsun (Development'ta 500'e dönmesin).
builder.Services.Configure<RouteHandlerOptions>(o => o.ThrowOnBadRequest = false);
builder.Services.AddValidation();
builder.Services.AddOpenApi();
builder.Services.AddApiRateLimiting(builder.Configuration);
builder.Services.AddSingleton(TimeProvider.System);

builder.Services.Configure<AnalyticsOptions>(o =>
    o.StoreBots = builder.Configuration.GetValue("ANALYTICS_STORE_BOTS", false));
builder.Services.AddSingleton<ISaltProvider, SaltProvider>();
// DATABASE_URL yoksa veri kaynağı ve AnalyticsStore kaydedilmez (uç noktalar bunu tolere eder).
builder.Services.AddDatabase(builder.Configuration);
// Panel: Supabase JWT (JWKS) + admin_users kontrolü (spec §12.2).
builder.Services.AddSupabaseAuth(builder.Configuration);
builder.Services.AddAdminPolicy();
// İletişim formu e-postaları (Gmail SMTP); SMTP_* yoksa kapalı (karar 0009).
builder.Services.AddContactMail(builder.Configuration);

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

var api = app.MapGroup("/api");
api.MapHealthEndpoints();
api.MapCollectEndpoints();
api.MapContactEndpoints();
api.MapAdminEndpoints();

app.Run();

// WebApplicationFactory<Program> ile entegrasyon testleri için.
public partial class Program;
