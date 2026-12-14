---
description: "Tarefas para atualizar o auxílio-alimentação no simulador"
---

# Tasks: Reajustar auxílio-alimentação

**Input**: Documentos em `specs/007-reajustar-auxilio-alimentacao/`.

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/simulador.md` e `quickstart.md`.

**Tests**: As verificações de cálculo e navegador são exigidas pela constituição e pelos cenários de aceitação.

**Organization**: As tarefas estão agrupadas por história, com dependências explícitas entre elas.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode ser executada em paralelo com outra tarefa marcada na mesma etapa, sem alterar os mesmos arquivos.
- **[US1] / [US2]**: História correspondente na especificação.
- Os caminhos são relativos à raiz do repositório.

## Phase 1: Setup

O projeto e as ferramentas de teste já existem; não há inicialização nem dependências novas a adicionar.

## Phase 2: Foundational

Não há infraestrutura ou modelo novo que bloqueie as histórias.

## Phase 3: User Story 1 - Simular remuneração com auxílio atualizado (Priority: P1)

**Goal**: Aplicar R$ 2.470,60 ao auxílio e refletir a diferença de R$ 224,60 nos benefícios e no líquido, sem alterar outros componentes.

**Independent Test**: Verificar todas as carreiras e faixas, comparar resultados de referência e conferir auxílio, benefícios e líquido na memória e nos cartões.

### Tests for User Story 1

- [X] T001 [P] [US1] Em `js/calculadora-remuneracao.test.js`, atualizar os valores líquidos de referência afetados e testar o auxílio de R$ 2.470,60 em todas as carreiras e faixas; conferir com referências anteriores o acréscimo calculado de R$ 224,60 em benefícios e líquido e a preservação dos demais componentes e descontos, permitindo até R$ 0,01 na diferença dos totais exibidos.
- [X] T002 [P] [US1] Em `tests/simulador.spec.js`, atualizar os líquidos esperados dos testes inicial e de restauração e verificar `2.470,60` na linha de auxílio das três carreiras, a consistência dos totais e a correspondência entre cartões e memória de cálculo.

### Implementation for User Story 1

- [X] T003 [US1] Em `js/calculadora-remuneracao.js`, substituir o valor fixo de `food` por 2470.60, preservando as fórmulas existentes de benefícios, líquido, descontos e demais verbas.
- [X] T004 [US1] Em `index.html`, atualizar o parâmetro `v` da referência a `js/calculadora-remuneracao.js` para impedir o uso da versão anterior em cache.

**Checkpoint**: A alteração de valor e a apresentação de US1 podem ser verificadas sem depender de US2.

## Phase 4: User Story 2 - Comparar cenários sem reajuste adicional do auxílio (Priority: P2)

**Goal**: Garantir que o auxílio atualizado não seja alterado pela inflação, previdência ou demais controles independentes.

**Independent Test**: Comparar cenários equivalentes com inflação e previdência alternadas e verificar o auxílio de R$ 2.470,60; conferir também os controles de função, localização, campo e saúde.

### Tests for User Story 2

- [X] T005 [P] [US2] Em `js/calculadora-remuneracao.test.js`, verificar o valor exato de `food` com inflação ligada e desligada, opções previdenciárias distintas e controles de função, localização, campo e saúde, preservando os testes existentes das demais verbas.
- [X] T006 [P] [US2] Em `tests/simulador.spec.js`, verificar a linha de auxílio antes e após alternar inflação e previdência, sem remover a verificação existente de independência das outras verbas.

### Implementation for User Story 2

US1 já altera o valor fixo independente dos controles; não se prevê alteração adicional de produção. Se os testes revelarem dependência indevida, corrigi-la em `js/calculadora-remuneracao.js` sem modificar as regras das demais verbas.

**Checkpoint**: As duas histórias estão verificáveis em conjunto e US2 é verificável por seus cenários próprios.

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T007 [P] Atualizar `README.md` para registrar o auxílio de R$ 2.470,60 como exceção ao valor original da planilha, informado pela pessoa solicitante, sem alegar fonte normativa ou vigência não fornecidas.
- [X] T008 Validar os cenários em `specs/007-reajustar-auxilio-alimentacao/quickstart.md`: executar `node --test js/calculadora-remuneracao.test.js`, `npm run test:node` e `npm run test:e2e -- tests/simulador.spec.js`; conferir a interface em navegador e comunicar falhas ou impedimentos.
- [X] T009 Revisar o diff de `js/calculadora-remuneracao.js`, `js/calculadora-remuneracao.test.js`, `tests/simulador.spec.js`, `index.html` e `README.md`; antes de qualquer publicação de resultados, executar o teste de consistência dos CSVs indicado em `specs/007-reajustar-auxilio-alimentacao/quickstart.md`, sem compartilhar dados pessoais ou saídas brutas. Não houve publicação nesta implementação.

## Dependencies & Execution Order

### Phase Dependencies

- Setup e Foundational não exigem tarefas.
- US1: T001 e T002 podem ser preparados em paralelo; T003 depende dos testes preparados, e T004 depende da alteração de T003.
- US2 depende do valor atualizado de US1; T005 e T006 podem ser preparados em paralelo depois de T001 e T002, respectivamente, para evitar alterações simultâneas nos mesmos arquivos.
- T007 pode ocorrer em paralelo após T003; T008 depende de T003–T006; T009 depende da revisão das alterações e da validação anterior.

### User Story Dependencies

- **US1 (P1)**: não depende de outra história.
- **US2 (P2)**: depende de US1 fornecer o novo valor fixo; seus cenários são testados separadamente.

### Parallel Opportunities

- Em US1, T001 e T002 atuam em arquivos de teste distintos.
- Em US2, T005 e T006 atuam em arquivos de teste distintos após a conclusão das respectivas alterações de US1.
- Após T003, T007 pode ser feita paralelamente às tarefas em outros arquivos.

## Parallel Example: User Story 1

- T001: testes de cálculo em `js/calculadora-remuneracao.test.js`.
- T002: testes de interface em `tests/simulador.spec.js`.

## Parallel Example: User Story 2

- T005: cenários de opções no teste de cálculo.
- T006: cenários de opções no teste de navegador.

## Implementation Strategy

### MVP First

Concluir US1 e validar o novo valor, os totais e a apresentação antes de prosseguir.

### Incremental Delivery

Concluir US2, atualizar a documentação e executar a validação final. Não publicar dados nem executar instalações preventivas; instalar dependências apenas se os comandos de validação indicarem ausência.
