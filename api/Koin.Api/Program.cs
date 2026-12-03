using System.Security.Claims;
using Koin.Api.Common;
using Koin.Api.Data;
using Koin.Api.Features.Categorias;
using Koin.Api.Features.Lancamentos;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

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
// Padrão (regex) opcional para liberar deploys de preview da Vercel do projeto.
// A trava principal continua sendo o JWT; o CORS é defesa em profundidade.
var previewPattern = builder.Configuration["Cors:PreviewPattern"];
// Regex compilada uma vez, com timeout, para não expor a verificação de origem
// a um padrão custoso (ReDoS). O padrão vem da config, não do request.
var previewRegex = string.IsNullOrWhiteSpace(previewPattern)
    ? null
    : new System.Text.RegularExpressions.Regex(
        previewPattern,
        System.Text.RegularExpressions.RegexOptions.Compiled,
        TimeSpan.FromMilliseconds(200));
const string CorsPolicy = "KoinFront";
builder.Services.AddCors(options =>
    options.AddPolicy(CorsPolicy, policy =>
        policy.SetIsOriginAllowed(origin =>
                  allowedOrigins.Contains(origin) ||
                  (previewRegex?.IsMatch(origin) ?? false))
              .AllowAnyHeader()
              .AllowAnyMethod()));

// --- Autenticacao: JWT do Supabase Auth (assimetrico ES256 via JWKS) ---
// O Authority aponta para o issuer do Supabase; o ASP.NET Core busca o JWKS
// pelo OIDC discovery e rotaciona as chaves automaticamente. Sem segredo
// compartilhado. A URL do projeto vem de Supabase:Url (config/env).
var supabaseUrl = builder.Configuration["Supabase:Url"]?.TrimEnd('/');
if (!string.IsNullOrWhiteSpace(supabaseUrl))
{
    var authority = $"{supabaseUrl}/auth/v1";
    builder.Services
        .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
        .AddJwtBearer(options =>
        {
            options.Authority = authority;
            options.RequireHttpsMetadata = true;
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidIssuer = authority,
                ValidateAudience = true,
                ValidAudience = "authenticated",
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,
                NameClaimType = ClaimTypes.NameIdentifier, // sub -> User.Identity.Name
            };
        });
}
builder.Services.AddAuthorization();

// --- Injeção de dependência (features) ---
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentUser, CurrentUser>();
builder.Services.AddScoped<ICategoriaService, CategoriaService>();
builder.Services.AddScoped<ILancamentoService, LancamentoService>();
builder.Services.AddScoped<Koin.Api.Features.Dashboard.IDashboardService, Koin.Api.Features.Dashboard.DashboardService>();
builder.Services.AddScoped<Koin.Api.Features.Cartoes.ICartaoService, Koin.Api.Features.Cartoes.CartaoService>();
builder.Services.AddScoped<Koin.Api.Features.Contas.IContaService, Koin.Api.Features.Contas.ContaService>();
builder.Services.AddScoped<Koin.Api.Features.Metas.IMetaService, Koin.Api.Features.Metas.MetaService>();
builder.Services.AddScoped<Koin.Api.Features.Panorama.IPanoramaService, Koin.Api.Features.Panorama.PanoramaService>();
builder.Services.AddScoped<Koin.Api.Features.Assinaturas.IAssinaturaService, Koin.Api.Features.Assinaturas.AssinaturaService>();

// --- Tratamento global de erros (ProblemDetails / RFC 7807) ---
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

builder.Services
    .AddControllers()
    .AddJsonOptions(o =>
        // Enums viajam como texto ("Despesa"/"Receita"), não como número.
        o.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter()));

var app = builder.Build();

// Aplica migrations pendentes no startup (cria/atualiza as tabelas no Supabase).
if (!string.IsNullOrWhiteSpace(connectionString))
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<KoinDbContext>();
    try
    {
        db.Database.Migrate();
    }
    catch (Exception ex)
    {
        app.Logger.LogError(ex, "Falha ao aplicar migrations no startup.");
    }
}

app.UseExceptionHandler();

// Em producao (Render) o TLS e terminado pela plataforma; nao forcar redirect
// para evitar loop atras do proxy. Mantido apenas em desenvolvimento.
if (app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

app.UseCors(CorsPolicy);
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
