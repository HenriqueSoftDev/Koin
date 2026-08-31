# Koin — Setup dos serviços (Supabase · Render · Vercel)

Ordem obrigatória: **Supabase → Render → Vercel → ajustar CORS**. Cada serviço depende de um valor gerado no anterior.

```
Supabase (banco)  ──connection string──▶  Render (API)  ──URL da API──▶  Vercel (front)
        ▲                                                                      │
        └───────────────── URL do front (Vercel) volta p/ o CORS da API ◀──────┘
```

---

## 1. Supabase — banco PostgreSQL

1. Criar conta em **supabase.com** (login com GitHub). Ativar 2FA.
2. **New project**:
   - **Name:** `koin`
   - **Database Password:** gere uma senha forte e **guarde** (entra na connection string). *(O aviso de "percent-encode" só vale para o formato URI; nossa connection string é chave-valor do .NET, então a senha vai crua.)*
   - **Region:** `East US (North Virginia)` — **co-localizar com o Render** (que roda nos EUA). Toda query sai da API no Render e vai ao banco; manter os dois na mesma região evita latência transcontinental. A distância "Brasil → banco" só afeta migrations/painel, o que é irrelevante.
   - **Security (checkboxes):** **desmarque** "Enable Data API" e "Automatically expose new tables"; deixe "Enable automatic RLS" **desmarcado**. Acessamos o banco só pela API .NET (EF Core), então não precisamos da API REST automática nem de RLS — e desligar a Data API reduz a superfície de ataque. (Não afeta o Supabase Auth.)
   - **GitHub (optional):** deixar vazio (versionamos o schema via migrations do EF, não pelo fluxo do Supabase).
   - Plano **Free**. Criar e aguardar o provisionamento (~2 min).
3. Pegar a **connection string**: menu **Connect** (botão no topo).
   - ⚠️ Se aparecerem duas (estilo Prisma): use a **`DIRECT_URL` = session-mode pooler, porta `5432`** (host `aws-0-...pooler.supabase.com`), **não** a `DATABASE_URL` de transação (porta `6543`, `pgbouncer=true`). O EF Core usa uma única conexão para runtime e migrations, e o modo sessão suporta tudo (prepared statements etc.). Ambas são IPv4 (o Render Free alcança); evite a "Direct connection" pura, que é só IPv6.
   - O Npgsql não lê o formato URI — converta para chave-valor (troque `[SUA-SENHA]` pela sua; o `Username` inclui o ref do projeto):
     ```
     Host=aws-0-us-east-1.pooler.supabase.com;Port=5432;Database=postgres;Username=postgres.xxxxxxxx;Password=[SUA-SENHA];SSL Mode=Require;Trust Server Certificate=true
     ```
4. **Guardar essa string** — ela é o segredo `ConnectionStrings__Default` usado no Render (passo 2) e no seu `dotnet user-secrets` local.

> A parte de **Supabase Auth** (login/registro) é configurada na Etapa 5 do desenvolvimento, não agora.

---

## 2. Render — API .NET (Docker)

1. Criar conta em **render.com** (login com GitHub). Ativar 2FA e autorizar o acesso ao repositório `HenriqueSoftDev/Koin`.
2. **New +** → **Web Service** → conectar o repositório `Koin`.
3. Configurar:
   - **Name:** `koin-api`
   - **Region:** escolha uma **US East** (ex.: Ohio ou Virginia) para ficar junto do banco Supabase (East US) — co-localizar API e banco minimiza a latência por query. O Render Free não tem região na América do Sul.
   - **Root Directory:** `api/Koin.Api`  ← importante no monorepo (é onde está o `Dockerfile`).
   - **Runtime / Language:** o Render detecta o `Dockerfile` automaticamente. Se perguntar, escolha **Docker**.
   - **Instance Type:** **Free**.
4. **Environment Variables** (seção Environment):
   - `ConnectionStrings__Default` = a connection string do Supabase (passo 1). O `__` (duplo underscore) é como o .NET lê `ConnectionStrings:Default`.
   - *(a variável `PORT` é injetada automaticamente pelo Render — o `Program.cs` já faz o bind nela.)*
5. **Create Web Service**. Acompanhe o build/deploy nos logs.
6. Testar quando ficar "Live":
   - `https://koin-api.onrender.com/health` → deve responder `{"status":"ok"...}`
   - `https://koin-api.onrender.com/health/db` → deve responder `{"database":"connected"}` (prova que a API achou o Supabase).
   - ⏱️ Lembre do **cold start**: após ~15 min parada, a 1ª chamada demora ~30–60 s. Normal no Free.
7. **Guardar a URL** `https://koin-api.onrender.com` — vai para a Vercel (passo 3).

---

## 3. Vercel — front React/Vite (PWA)

1. Criar conta em **vercel.com** (login com GitHub). Ativar 2FA.
2. **Add New… → Project** → importar o repositório `Koin`.
3. Configurar:
   - **Root Directory:** `web`  ← clique em *Edit* e selecione a pasta `web`.
   - **Framework Preset:** `Vite` (detectado automaticamente).
   - **Build Command / Output:** deixe o padrão (`npm run build` / `dist`).
4. **Environment Variables**:
   - `VITE_API_URL` = a URL do Render (`https://koin-api.onrender.com`).
5. **Deploy**. Ao final, você recebe a URL pública, algo como `https://koin.vercel.app`.
6. **Guardar a URL do front** — ela volta para o CORS da API (passo 4).

---

## 4. Fechar o circuito — CORS da API

O front só consegue chamar a API se a origem dele estiver liberada no CORS.

1. No **Render** → serviço `koin-api` → **Environment**:
   - Adicionar `Cors__AllowedOrigins__0` = a URL da Vercel (ex.: `https://koin.vercel.app`, **sem barra no final**).
   - *(o `__0` é o índice 0 do array `Cors:AllowedOrigins` no appsettings.)*
2. Salvar → o Render redeploya sozinho.
3. Abrir a URL da Vercel: a tela deve mostrar **API: online** e **Banco: online**. 🎉

> Se um dia adicionar um domínio próprio ou um segundo ambiente, é só criar `Cors__AllowedOrigins__1`, `__2`, etc.

---

## Resumo dos segredos/valores

| Valor | Gerado em | Usado em |
|---|---|---|
| Connection string (pooler) | Supabase | Render (`ConnectionStrings__Default`) + user-secrets local |
| URL da API | Render | Vercel (`VITE_API_URL`) |
| URL do front | Vercel | Render (`Cors__AllowedOrigins__0`) |

**Nunca** commitar esses valores no Git — todos vão como variáveis de ambiente nos painéis dos serviços (ou `dotnet user-secrets` para desenvolvimento local).
