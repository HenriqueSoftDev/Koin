# Koin — Guia do Projeto

> Aplicativo de controle financeiro pessoal (PWA web + mobile) que substitui a planilha atual.
> Documento único de referência: arquitetura, stack, funcionalidades, regras de negócio, design e passo a passo de desenvolvimento.

- **Nome:** Koin
- **Tipo:** PWA (Progressive Web App) mobile-first, também usável no desktop
- **Idioma / moeda:** Português do Brasil · Real (R$)
- **Uso:** individual (um único usuário)
- **Status:** planejamento — desenvolvimento ainda não iniciado

---

## 1. Visão geral

O Koin substitui uma planilha de controle financeiro pessoal por uma aplicação em nuvem, orientada a módulos, com telas de **entrada de dados** (lançamentos, cartões, contas, metas, categorias) e telas de **visualização** (dashboard mensal e panorama anual). Arquitetura cliente-servidor com API RESTful separando front-end e back-end.

---

## 2. Arquitetura

Cliente-servidor com API REST. Regras de negócio, cálculos e acesso a dados centralizados no back-end; o front-end apenas consome a API.

```
┌──────────────┐      HTTPS/REST      ┌──────────────┐      EF Core      ┌──────────────┐
│  Front-end   │  ───────────────▶    │   Back-end   │  ─────────────▶   │  PostgreSQL  │
│ React PWA    │  ◀───────────────    │  .NET Web API│  ◀─────────────   │  (Supabase)  │
│ (Vercel)     │       JSON           │  (Render)    │                   │              │
└──────────────┘                      └──────────────┘                   └──────────────┘
```

**Princípios:**
- Todo cálculo (fatura, patrimônio, saldos, totais) fica no back-end. Nunca duplicar regra no front.
- Dashboards saem **agregados do banco (SQL/EF)** — não trazer todos os lançamentos para somar no navegador.
- Camadas no .NET sem exagero: `Controller → Service → DbContext (EF Core)`. Sem repositório genérico sobre o EF, sem Clean Architecture completa (over-engineering para projeto solo).

---

## 3. Stack e hospedagem (custo zero — opção "mais simples")

Decisão: priorizar simplicidade e **não exigir cartão de crédito**, aceitando o *cold start*.

| Camada | Tecnologia | Hospedagem | Observação do free tier |
|---|---|---|---|
| Front-end | React + Vite + TypeScript (PWA) | **Vercel** (Hobby) | Sempre rápido; licença não-comercial (uso pessoal ok) |
| Back-end | **.NET 10** (LTS) Web API + EF Core | **Render** (Free) | Dorme após ~15 min → 1ª chamada espera ~30–60s (cold start aceito) |
| Banco | PostgreSQL | **Supabase** (Free) | Pausa após 7 dias inativo · 500 MB · traz Auth de brinde |

> Limites de free tier mudam com frequência — conferir no momento do deploy.

**Segurança (checklist de produção):** HTTPS em tudo (já vem dos hosts) · **autenticação via Supabase Auth** (a API valida o JWT do Supabase, sem gerenciar senhas) · CORS travado na origem da Vercel · segredos em variáveis de ambiente (nunca no Git) · EF Core protege de SQL Injection por parametrização · rate limiting no login · validação de entrada no servidor · `pg_dump` agendado como backup próprio · 2FA nas contas dos provedores.

---

## 4. Modelo de dados (núcleo)

```
Conta            id · nome · tipo(corrente/corretora) · saldo_inicial · saldo_atual
Cartao           id · nome · dia_fechamento · dia_vencimento · limite
Categoria        id · nome · cor · descricao
Lancamento       id · data · valor · tipo(entrada/saida) · classe(fixo/variavel/cartao)
                 · forma_pagto · pago(bool) · categoria_id · recorrente(bool) · recorrencia_id?
Compra           id · valor_total · n_parcelas · cartao_id   →  gera N Parcelas
Parcela          id · compra_id · numero · valor · mes_fatura · cartao_id
Meta             id · objetivo · valor_total · data_limite
Aporte           id · meta_id? · conta_id? · valor · data · classe(reserva/RF/RV)?
Transferencia    id · origem_id · destino_id · valor · data   (move saldo, NÃO é despesa)
```

> **Importante:** `Lancamento` **não** referencia `Conta`. Lançamentos e Patrimônio são independentes (ver Regra 5).

---

## 5. Módulos e funcionalidades

- **Lançamentos** — Entradas (salário, adiantamento) e Saídas classificadas em Despesa Fixa (com status pago/pendente), Gasto Variável do mês e Compra no Cartão (com parcelas). Cada saída tem forma de pagamento (Pix/Débito/Dinheiro/Cartão) e categoria.
- **Cartões** — Cadastro (nome, dia de fechamento, dia de vencimento, limite — sem dados sensíveis). Faturas aberta e fechadas a partir dos lançamentos e parcelas.
- **Contas & Patrimônio** — Cadastro de contas correntes e corretoras, saldo inicial, transferências e aportes (Reserva / Renda Fixa / Renda Variável). Controle **manual e independente** dos lançamentos.
- **Metas** — CRUD de metas (objetivo, valor total, data limite) com aportes mensais vinculados e barra de progresso.
- **Categorias** — CRUD (nome, cor, descrição).
- **Dashboards** — Visão Mensal (receitas vs. gastos, saldo, pizza por categoria, fixos pagos/pendentes, gastos por forma de pagamento) e Panorama Anual (consolidação mês a mês + evolução do patrimônio).

---

## 6. Regras de negócio (confirmadas)

1. **Recorrência** — Entradas e saídas marcadas como recorrentes geram automaticamente os lançamentos dos meses futuros. Cadastra-se uma vez.
2. **Adiantamento salarial** — É outro tipo de entrada recorrente (ex.: "Adiantamento"), separado do salário.
3. **Parcelamento** — Compra em N vezes cria N lançamentos, um em cada fatura futura, já registrados no ato da compra (permite previsão futura).
4. **Fatura** — Funciona como cartão de crédito comum: a data da compra vs. o dia de fechamento define em qual fatura a compra entra.
5. **Patrimônio independente dos lançamentos** — Registrar entradas/saídas **não** altera saldos de contas. Todo ajuste de saldo, transferência e aporte é feito manualmente na seção Patrimônio, sem impactar despesas mensais nem o fluxo comum.
6. **Importação de histórico** — Os dados da planilha atual serão importados **diretamente no banco** (via script/SQL), sem funcionalidade de import dentro do app.

---

## 7. Direção visual

Aplicativo financeiro: confiança, clareza e organização. Interface limpa, muito legível, com hierarquia forte de números. Tema claro e escuro. Cor funcional: verde/positivo para receitas e saldo positivo, vermelho/negativo para gastos, mais uma cor de acento consistente. Sem excesso de decoração — ferramenta de uso diário. Mobile-first (navegação inferior) adaptando para barra lateral no desktop.

---

## 8. Telas e navegação

**Navegação:** barra inferior no mobile — **Início · Lançamentos · Cartões · Patrimônio · Mais** ("Mais" → Metas, Categorias, Panorama Anual, Configurações). No desktop vira barra lateral com todos os itens.

| # | Tela | Essência |
|---|---|---|
| 1 | Login | Acesso (e-mail + senha) |
| 2 | Início — Dashboard Mensal | Seletor de mês · cards Receitas/Gastos/Saldo · pizza por categoria · fixos pago/pendente · gastos por forma de pagamento · total da fatura |
| 3 | Lançamentos | Extrato do mês com filtros · estado vazio |
| 4 | Novo/Editar Lançamento | Entrada/Saída · formulário condicional (recorrente, fixa, parcelada) · **sem campo de conta** |
| 5 | Cartões — Lista | Limite usado/disponível · fatura atual |
| 6 | Cadastrar/Editar Cartão | Nome, fechamento, vencimento, limite |
| 7 | Detalhe do Cartão — Faturas | Fatura aberta + histórico · parcelas distribuídas |
| 8 | Patrimônio — Contas | Patrimônio total · contas · Reserva/RF/RV · manual e independente |
| 9 | Conta / Transferência / Aporte | Cadastro de conta · mover saldo (não é despesa) |
| 10 | Metas — Lista | Progresso aportado vs. total |
| 11 | Detalhe/Nova Meta + Aporte | Objetivo, valor, data · aportes vinculados |
| 12 | Categorias | Lista + CRUD (nome, cor, descrição) |
| 13 | Panorama Anual | Tabela mês a mês · evolução do patrimônio · entradas vs. gastos |
| 14 | Configurações | Gerenciar recorrências · preferências (tema) |

O protótipo visual dessas telas é gerado no **Claude Design** (prompt no Anexo A) e serve de referência para a implementação do front real.

---

## 9. Passo a passo de desenvolvimento

Filosofia: **desenvolvimento local, mas provisionar o banco e subir um "esqueleto andante" cedo** para descobrir problemas de integração/deploy quando ainda é barato. Depois, construir features em **fatias verticais** (cada fatia funciona de ponta a ponta).

### Etapa 0 — Preparação
- Instalar: .NET 10 SDK, Node.js (LTS), Git, editor.
- Criar contas: GitHub, Supabase, Render, Vercel.
- **Repositório: monorepo** — um repo `koin/` com `api/` (.NET) e `web/` (React). No Render e na Vercel, apontar o *root directory* de cada serviço para a subpasta correspondente. Ativar 2FA nas contas.

### Etapa 1 — Banco primeiro (Supabase)
- Provisionar o projeto PostgreSQL no Supabase e guardar a **connection string** como segredo.
- *Por que primeiro:* é a fundação; a API depende dela desde o dia 1. Esboçar o schema do núcleo (seção 4).

### Etapa 2 — Esqueleto da API (.NET + EF Core)
- Projeto Web API, configurar EF Core apontando para o Supabase (connection string via *user-secrets* local).
- Primeira migration com as tabelas núcleo + endpoint `GET /health`.
- Rodar local conectado ao banco remoto.

### Etapa 3 — Esqueleto do front (React + Vite + PWA)
- App Vite + TS, configuração PWA (manifest + service worker), estrutura de rotas/navegação (as 5 abas).
- Tela de login placeholder consumindo o `/health` da API.
- Usar o protótipo do Claude Design como referência visual.

### Etapa 4 — Esqueleto andante em produção (walking skeleton)
- Deploy da API no **Render** e do front na **Vercel**, ambos apontando para o Supabase.
- Configurar CORS (origem da Vercel), variáveis de ambiente, HTTPS.
- **Validar o fluxo completo em produção com um endpoint trivial ANTES de construir features.**

### Etapa 5 — Autenticação (Supabase Auth)
- Login/registro delegados ao **Supabase Auth**; o front recebe o JWT do Supabase e o envia à API. A API **valida o token** do Supabase (chave/JWKS) em um middleware e protege as rotas. Sem gerenciar senhas na API.

### Etapa 6 — Lançamentos + Categorias (MVP utilizável)
- CRUD de categorias e o coração do app: entradas/saídas com forma de pagamento e status pago/pendente, incluindo recorrência. Já substitui ~70% da planilha.

### Etapa 7 — Cartões & Faturas
- Cadastro de cartão, compras parceladas, fechamento de fatura. **Regra mais delicada** — isolar em serviço e cobrir com testes.

### Etapa 8 — Patrimônio & Metas
- Contas, saldos, transferências/aportes (independentes dos lançamentos) e metas com aportes vinculados.

### Etapa 9 — Dashboards & PWA final
- Visão mensal e Panorama anual com gráficos (agregações no back-end). Finalizar manifest/service worker para instalar na tela inicial.

### Etapa 10 — Importar histórico
- Script/SQL para carregar os dados de 2026 direto no banco (sem feature no app).

---

## Anexo A — Prompt do Claude Design

Prompt pronto para gerar o protótipo de front navegável (todas as telas, fluxos, estados, temas claro/escuro):
Ver arquivo **`prompt-claude-design.md`** neste mesmo diretório.
