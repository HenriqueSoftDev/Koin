# Koin

Aplicativo de controle financeiro pessoal (PWA web + mobile) que substitui uma planilha.
Monorepo: back-end .NET 10 + front React/Vite.

📄 Documentação completa em [`docs/GUIA-KOIN.md`](docs/GUIA-KOIN.md).

## Estrutura

```
koin/
├─ api/            # Back-end .NET 10 (Web API + EF Core)
│  └─ Koin.Api/    # /health e /health/db funcionando; Dockerfile para o Render
├─ web/            # Front React + Vite + TypeScript (PWA)
├─ docs/           # Guia do projeto e prompt do Claude Design
└─ .claude/        # launch.json do preview local
```

## Stack e hospedagem (free tier)

| Camada | Tecnologia | Hospedagem |
|---|---|---|
| Front | React + Vite + TS (PWA) | Vercel |
| Back  | .NET 10 Web API + EF Core | Render (Docker) |
| Banco | PostgreSQL | Supabase |
| Auth  | Supabase Auth (API valida o JWT) | — |

## Rodando localmente

**Pré-requisitos:** .NET 10 SDK, Node.js LTS.

### 1. API (porta 5207)
```bash
cd api/Koin.Api
# Connection string do Supabase via user-secrets (não vai para o Git):
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:Default" "Host=...;Database=postgres;Username=...;Password=...;SSL Mode=Require;Trust Server Certificate=true"
dotnet run
```
Sem connection string, a API sobe normalmente e `/health/db` responde `not_configured` (esperado nesta fase).

- `GET /health` → liveness
- `GET /health/db` → readiness (conexão com o banco)

### 2. Front (porta 5174)
```bash
cd web
npm install
npm run dev
```
A tela inicial mostra o status de conexão com a API e o banco. A URL da API vem de `web/.env.development` (`VITE_API_URL`).

## Deploy

Passo a passo de Supabase, Render e Vercel em [`docs/SETUP-SERVICOS.md`](docs/SETUP-SERVICOS.md).
