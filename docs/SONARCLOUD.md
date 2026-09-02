# SonarCloud — análise e cobertura de testes

Guia para configurar o SonarCloud com **quality gate** e **cobertura de testes** no Koin
(monorepo `.NET` + `React`). Referência para aplicar quando quiser — nada aqui está
ativo ainda.

## Por que aparece "Quality Gate not computed"

Hoje o check do SonarCloud roda em **Automatic Analysis** (o Sonar varre o repositório
sozinho). Nesse modo ele **não recebe a cobertura de testes** (coverage) nem roda o
analisador do .NET com o build, então o quality gate fica "não computado" e o check
entra como *neutral* (o `1 neutral` que aparece no GitHub).

Para ter quality gate de verdade + cobertura, troca-se a Automatic Analysis por uma
**análise via CI** (GitHub Actions), que:
1. compila o back-end com o `dotnet-sonarscanner`;
2. roda os testes coletando cobertura (`coverlet`, formato *opencover*);
3. (opcional) roda os testes do front coletando cobertura (`lcov`);
4. envia tudo ao SonarCloud, que então computa o gate.

## Passo a passo

### 1. SonarCloud

1. Projeto já vinculado em https://sonarcloud.io (org do GitHub `HenriqueSoftDev`).
2. **Administration → Analysis Method → desligar "Automatic Analysis"**
   (obrigatório: senão a análise da CI conflita e o gate continua não computando).
3. Anote o **Project Key** e o **Organization** (Administration → ver a URL/Information).
4. Gere um token em **My Account → Security → Generate Token**.

### 2. GitHub

Em **Settings → Secrets and variables → Actions**, crie o secret:
- `SONAR_TOKEN` = o token gerado acima.

### 3. Cobertura do back-end (.NET)

Adicione o coletor de cobertura no projeto de testes (uma vez):

```bash
dotnet add api/Koin.Api.Tests/Koin.Api.Tests.csproj package coverlet.msbuild
```

### 4. (Opcional) cobertura do front (React)

O front ainda não tem testes. Quando adicionar (Vitest é o natural com Vite):

```bash
npm --prefix web i -D vitest @vitest/coverage-v8
```

e um script em `web/package.json`:

```json
"test:coverage": "vitest run --coverage --coverage.reporter=lcov"
```

Sem isso, deixe a linha do front comentada no workflow — o gate do back-end já funciona.

### 5. Workflow do GitHub Actions

Crie `.github/workflows/sonar.yml` (troque `<ORG>` e confirme o project key):

```yaml
name: SonarCloud
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  analysis:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0 # blame/novo-código: o Sonar precisa do histórico

      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '10.x'
          dotnet-quality: 'preview' # remover quando .NET 10 for GA

      - uses: actions/setup-java@v4 # o scanner do Sonar roda sobre a JVM
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Instalar o scanner
        run: dotnet tool install --global dotnet-sonarscanner

      # (opcional) front + cobertura lcov
      # - name: Front (testes + cobertura)
      #   working-directory: web
      #   run: |
      #     npm ci
      #     npm run test:coverage

      - name: Sonar begin
        run: >
          dotnet-sonarscanner begin
          /k:"HenriqueSoftDev_Koin"
          /o:"<ORG>"
          /d:sonar.host.url="https://sonarcloud.io"
          /d:sonar.token="${{ secrets.SONAR_TOKEN }}"
          /d:sonar.cs.opencover.reportsPaths="**/coverage.opencover.xml"
          /d:sonar.exclusions="web/dist/**,**/Migrations/**,**/bin/**,**/obj/**"
          /d:sonar.coverage.exclusions="**/Migrations/**,**/Program.cs,web/**"
        # /d:sonar.javascript.lcov.reportPaths="web/coverage/lcov.info"  # se tiver front

      - name: Build + testes com cobertura
        run: |
          dotnet build api/Koin.slnx -c Release
          dotnet test api/Koin.Api.Tests/Koin.Api.Tests.csproj -c Release --no-build \
            -p:CollectCoverage=true \
            -p:CoverletOutputFormat=opencover \
            -p:CoverletOutput=coverage.opencover.xml

      - name: Sonar end
        run: dotnet-sonarscanner end /d:sonar.token="${{ secrets.SONAR_TOKEN }}"
```

### 6. Quality gate

No SonarCloud, **Quality Gates** → use o "Sonar way" (padrão) ou crie um customizado.
Um gate típico para portfólio: 0 bugs/vulnerabilidades no código novo, cobertura do
código novo ≥ 80%, sem code smells "blocker". O check volta a computar `pass/fail`
e some o "not computed".

## Notas

- `sonar.exclusions` tira do analisador o que não é código-fonte (dist, migrations, bin/obj).
- `sonar.coverage.exclusions` tira da métrica de cobertura o que não faz sentido testar
  (Migrations, `Program.cs`, e o front enquanto não houver testes).
- O project key acima (`HenriqueSoftDev_Koin`) é o padrão do SonarCloud; confirme o valor
  exato em **Information** do projeto.
- .NET 10 ainda em preview → `dotnet-quality: preview`. Quando virar GA, remova essa linha.
