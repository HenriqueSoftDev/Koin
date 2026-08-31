using Koin.Api.Data;
using Microsoft.EntityFrameworkCore;

// O plano Free do Render tem um limite baixo de inotify. O watcher que o .NET
// cria para recarregar o appsettings.json estoura esse limite e derruba a app
// ("user limit (128) on inotify instances"). Como nao precisamos de reload de
// config em runtime, desligamos o reloadOnChange antes de montar o builder.
Environment.SetEnvironmentVariable("DOTNET_hostBuilder__reloadConfigOnChange", "false");

var builder = WebApplication.CreateBuilder(args);

// --- Porta ---
// O Render injeta a porta em PORT. Localmente isso nao existe e o Kestrel usa
// as portas do launchSettings/appsettings normalmente.
var port = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrWhiteSpace(port))
    builder.WebHost.UseUrls($"http://0.0.0.0:{port}");

// --- Banco (PostgreSQL / Supabase) ---
// A connection string vem de ConnectionStrings:Default (appsettings) ou da
// variavel de ambiente ConnectionStrings__Default (Render). Pode estar vazia
// em desenvolvimento inicial; o EF so conecta quando uma query e executada.
var connectionString = builder.Configuration.GetConnectionString("Default");
builder.Services.AddDbContext<KoinDbContext>(options =>
{
    if (!string.IsNullOrWhiteSpace(connectionString))
        options.UseNpgsql(connectionString);
});

// --- CORS: liberar apenas a origem do front (Vercel) ---
// Origens configuraveis em Cors:AllowedOrigins (array). Em dev, inclui o Vite local.
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
                     ?? new[] { "http://localhost:5174" };
const string CorsPolicy = "KoinFront";
builder.Services.AddCors(options =>
    options.AddPolicy(CorsPolicy, policy =>
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()));

builder.Services.AddControllers();

var app = builder.Build();

// Em producao (Render) o TLS e terminado pela plataforma; nao forcar redirect
// para evitar loop atras do proxy. Mantido apenas em desenvolvimento.
if (app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

app.UseCors(CorsPolicy);
app.UseAuthorization();
app.MapControllers();

app.Run();
