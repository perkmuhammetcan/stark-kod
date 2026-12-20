using Scalar.AspNetCore;
using StarkKod.Api.Endpoints;
using StarkKod.Api.Hosting;

var builder = WebApplication.CreateBuilder(args);

// Vercel (ve diğer container ortamları) dinlenecek portu PORT ile verir; yoksa yerelde 5080.
builder.WebHost.ConfigurePort(builder.Configuration);

builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

var api = app.MapGroup("/api");
api.MapHealthEndpoints();

app.Run();

// WebApplicationFactory<Program> ile entegrasyon testleri için.
public partial class Program;
