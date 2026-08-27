# Prompt — Claude Design (protótipo de front do Koin)

> Copiar e colar no Claude Design para gerar o protótipo de front-end navegável.

---

# Briefing de produto — App de controle financeiro pessoal (PWA)

Quero que você construa o protótipo de front-end navegável (todas as telas e a navegação entre elas) para um aplicativo de controle financeiro pessoal chamado **Koin**, para servir de referência antes do desenvolvimento.

## Contexto
O app substitui uma planilha de controle financeiro pessoal. É de uso individual (um único usuário), em Português do Brasil, moeda Real (R$). Será um PWA mobile-first (instalável na tela inicial do celular), mas também usado no navegador em telas maiores. Desenhe pensando primeiro no mobile e indique como o layout se adapta ao desktop (ex.: navegação inferior no mobile vira barra lateral no desktop).

## Direção visual
Aplicativo financeiro: transmita confiança, clareza e organização. Interface limpa, muito legível, com hierarquia forte de números (saldos e totais em destaque). Suporte a tema claro e escuro. Use cor de forma funcional: verde/positivo para receitas e saldo positivo, vermelho/negativo para gastos e saldo negativo, além de uma cor de acento consistente. Nada de excesso de decoração — é uma ferramenta de uso diário.

## Navegação principal
Navegação inferior no mobile com 5 itens: **Início** (dashboard do mês), **Lançamentos**, **Cartões**, **Patrimônio** e **Mais**. O item "Mais" abre um menu para: Metas, Categorias, Panorama Anual e Configurações. No desktop, tudo isso vira uma barra lateral fixa com todos os itens visíveis.

## Princípio importante de arquitetura das telas
**Lançamentos e Patrimônio são módulos independentes.** Registrar entradas e saídas (Lançamentos) NÃO altera os saldos das contas nem o Patrimônio. O módulo Patrimônio é um controle manual próprio, ajustado apenas dentro da sua própria seção. Portanto, nenhum formulário de lançamento deve pedir ou vincular "conta".

## Telas do protótipo

### 1. Login
Tela simples de acesso (e-mail + senha). Só o essencial.

### 2. Início — Dashboard Mensal (tela principal)
- Seletor de mês no topo (navegar entre meses, ex.: "Agosto 2026").
- Três cards de resumo no topo: **Receitas do mês**, **Gastos do mês**, **Saldo** (receitas − gastos), com destaque numérico grande.
- Gráfico de pizza/rosca: **gastos por categoria**.
- Lista de **Despesas Fixas** do mês com status **Pago / Pendente** (com opção de marcar como pago direto na lista).
- Card **Gastos por forma de pagamento** (Pix, Débito, Dinheiro, Cartão de Crédito).
- Total da fatura de cartão do mês em destaque.
- Botão flutuante "+" para novo lançamento, presente nas telas principais.

### 3. Lançamentos — Extrato do mês
- Lista/extrato dos lançamentos do mês selecionado, com data, descrição, categoria, forma de pagamento e valor (entradas em verde, saídas em vermelho).
- Filtros: por tipo (entrada/saída), categoria, forma de pagamento, e por classe da saída (Fixo / Variável / Cartão).
- Estado vazio quando não há lançamentos no mês.

### 4. Novo/Editar Lançamento (a tela mais importante — capriche nos estados)
Formulário com um seletor no topo: **Entrada** ou **Saída**. Nenhum campo de conta aqui — lançamentos não impactam o Patrimônio.

- **Se Entrada:** valor, data, descrição, categoria (opcional) e um toggle **"Entrada recorrente"** (ex.: salário, adiantamento) — ao ativar, mostrar campo de frequência (mensal) e que os lançamentos dos próximos meses serão gerados automaticamente.
- **Se Saída:** valor, data, descrição, categoria, e um seletor de **classe da saída**:
  - **Despesa Fixa** → mostra status Pago/Pendente + toggle "recorrente" (gera nos meses seguintes).
  - **Gasto Variável do mês** → forma de pagamento (Pix / Débito / Dinheiro).
  - **Compra no Cartão de Crédito** → seleção do cartão + campo **"Parcelar em N vezes"**. Ao informar parcelas (ex.: 6x), deixar visível que a compra será desdobrada nas 6 faturas seguintes.
- Campos aparecem/somem conforme a seleção (formulário condicional). Mostre no protótipo pelo menos 3 variações do formulário: entrada recorrente, saída fixa, e compra parcelada no cartão.

### 5. Cartões — Lista
- Lista de cartões cadastrados, cada um mostrando nome, limite total, limite usado/disponível (barra de progresso) e valor da fatura atual.
- Botão para cadastrar novo cartão.

### 6. Cadastrar/Editar Cartão
- Campos: Nome, Dia de Fechamento, Dia de Vencimento, Limite. (Sem dados sensíveis — nada de número do cartão.)

### 7. Detalhe do Cartão — Faturas
- Fatura **aberta** em destaque (total, data de fechamento e vencimento) + lista de lançamentos/parcelas que a compõem.
- Faturas **fechadas/anteriores** acessíveis (histórico).
- A lógica é a de um cartão de crédito comum: a compra entra na fatura conforme a data da compra vs. o dia de fechamento; compras parceladas aparecem distribuídas nas faturas dos meses seguintes.

### 8. Patrimônio — Contas (módulo manual e independente)
- Card de topo com **Patrimônio Total** (soma dos saldos de todas as contas).
- Lista de contas (correntes e corretoras, ex.: Nubank, Mercado Pago, Rico) com o saldo atual de cada uma, ajustável manualmente.
- Divisão de investimentos por classe: **Reserva**, **Renda Fixa**, **Renda Variável**.
- Botão para **Transferência / Aporte** entre contas.
- Botão para cadastrar nova conta.
- Deixe explícito que esta seção é totalmente manual e independente dos lançamentos do dia a dia.

### 9. Cadastrar Conta / Transferência / Aporte
- Cadastro de conta: Nome, tipo (corrente/corretora), saldo inicial.
- Transferência/Aporte: conta de origem, conta de destino (ou classe de investimento), valor, data. Apenas move o saldo entre contas dentro do módulo Patrimônio — não é uma despesa e não aparece nos gastos do mês nem no dashboard.

### 10. Metas — Lista
- Lista de metas financeiras, cada uma com objetivo, valor total, data limite e **barra de progresso** (total aportado vs. total da meta).

### 11. Detalhe/Nova Meta + Aporte
- Cadastro de meta: Objetivo, Valor Total, Data Limite.
- Dentro da meta: histórico de aportes (data, valor) e botão para registrar novo aporte vinculado àquela meta.

### 12. Categorias
- Lista de categorias de gasto, cada uma com cor e nome.
- Cadastro/edição: Nome, Cor, Descrição.

### 13. Panorama Anual
- Tabela consolidada mês a mês: **Entradas**, **Gastos**, **Saldo** por mês.
- Gráfico de **evolução do Patrimônio Total** ao longo do ano.
- Gráfico de barras Entradas vs. Gastos por mês.

### 14. Configurações
- Área para gerenciar **lançamentos recorrentes** ativos (ver, pausar, editar as recorrências que geram entradas/saídas automáticas).
- Preferências gerais do app (ex.: tema claro/escuro).

## Regras de negócio que impactam o design (deixe visíveis nas telas)
1. **Recorrência:** entradas e saídas marcadas como recorrentes geram automaticamente os lançamentos dos meses futuros. O usuário cadastra uma vez.
2. **Adiantamento salarial:** é apenas outro tipo de entrada recorrente (ex.: "Adiantamento"), separado do salário.
3. **Parcelamento:** uma compra parcelada em N vezes cria N lançamentos, um em cada fatura futura — já registrados desde o momento da compra (permite previsão futura).
4. **Fatura:** funciona como um cartão de crédito comum (data da compra vs. dia de fechamento define em qual fatura entra).
5. **Patrimônio é independente dos lançamentos:** registrar entradas/saídas não altera os saldos das contas. Todos os ajustes de saldo, transferências e aportes são feitos manualmente na seção Patrimônio, que não impacta as despesas mensais nem o fluxo comum do sistema.

## Fluxos de usuário a mapear (navegação entre as telas)
- **Registrar gasto variável:** Início → botão "+" → Novo Lançamento (Saída → Variável) → salva → volta ao Início atualizado.
- **Cadastrar despesa fixa recorrente:** Novo Lançamento (Saída → Fixa → recorrente) → aparece já nos meses seguintes.
- **Compra parcelada no cartão:** Novo Lançamento (Saída → Cartão → 6x) → parcelas distribuídas nas faturas → visível no Detalhe do Cartão.
- **Salário + adiantamento:** duas entradas recorrentes distintas no mês.
- **Ajustar patrimônio:** Patrimônio → Transferência/Aporte (ou editar saldo da conta) → saldos atualizados, sem afetar gastos nem lançamentos.
- **Meta + aporte:** Metas → Nova Meta → registrar aporte → progresso atualiza.
- **Acompanhar o mês:** Início → navegar entre meses → Panorama Anual para a visão consolidada.

## Entregável esperado
Um protótipo de front-end navegável com todas as telas acima, agrupadas por módulo e com a navegação funcional entre elas refletindo os fluxos principais. Inclua os estados relevantes (formulário em suas variações condicionais, listas preenchidas e estados vazios) e use dados de exemplo realistas em português. Priorize a clareza da informação financeira e a consistência visual entre as telas, em tema claro e escuro.
