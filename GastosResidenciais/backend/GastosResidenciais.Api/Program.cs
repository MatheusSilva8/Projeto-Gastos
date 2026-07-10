using GastosResidenciais.Api.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// ----------------------------------------------------------------------
// Configuração de serviços (Dependency Injection)
// ----------------------------------------------------------------------

// Controllers da API (Pessoas, Transacoes, Totais).
builder.Services.AddControllers();

// Swagger/OpenAPI: gera uma documentação interativa dos endpoints,
// acessível em /swagger quando a API está rodando em ambiente de desenvolvimento.
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Banco de dados SQLite via Entity Framework Core.
// O arquivo do banco (gastos.db) é criado automaticamente na pasta do projeto.
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")
                       ?? "Data Source=gastos.db"));

// CORS: libera o acesso da API para o front-end React, que roda em uma porta
// diferente durante o desenvolvimento (por padrão, http://localhost:5173 no Vite).
const string CorsPolicyFrontend = "FrontendPolicy";
builder.Services.AddCors(options =>
{
    options.AddPolicy(CorsPolicyFrontend, policy =>
    {
        policy.WithOrigins(
                "http://localhost:5173",
                "http://127.0.0.1:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// ----------------------------------------------------------------------
// Criação automática do banco de dados
// ----------------------------------------------------------------------
// EnsureCreated() cria o arquivo do banco e as tabelas com base nos modelos
// (Pessoa/Transacao) caso ainda não existam. É uma abordagem simples, ideal
// para este escopo do projeto. Em um cenário maior/produtivo, o recomendado
// seria usar EF Core Migrations (dotnet ef migrations) para versionar o schema.
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}

// ----------------------------------------------------------------------
// Pipeline HTTP
// ----------------------------------------------------------------------
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors(CorsPolicyFrontend);
app.UseAuthorization();
app.MapControllers();

app.Run();
