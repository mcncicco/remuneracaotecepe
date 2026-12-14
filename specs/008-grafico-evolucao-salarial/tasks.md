---
description: "Tarefas para o gráfico de evolução da remuneração líquida"
---

# Tasks: Gráfico de evolução da remuneração líquida

**Input**: Documentos em `specs/008-grafico-evolucao-salarial/`.

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/simulador.md` e `quickstart.md`.

**Tests**: As verificações de cálculo e navegador são exigidas pela constituição e pelos cenários de aceitação.

**Organization**: As tarefas estão agrupadas por história e incluem dependências explícitas.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode ser executada em paralelo com outra tarefa marcada na mesma etapa, sem alterar os mesmos arquivos nem depender de tarefa incompleta.
- **[US1] / [US2]**: História correspondente na especificação.
- Os caminhos são relativos à raiz do repositório.

## Phase 1: Setup

O projeto e as ferramentas de teste já existem; não há infraestrutura nova ou dependências adicionais.

## Phase 2: Foundational

Não há infraestrutura compartilhada nova que precise ser criada antes das histórias.

## Phase 3: User Story 1 - Comparar a evolução das três carreiras (Priority: P1)

**Goal**: Selecionar “Todos” e consultar, no lugar da memória, o gráfico líquido das três carreiras e de todas as faixas, com cartões individuais ocultos.

**Independent Test**: Selecionar “Todos”, verificar três linhas de oito pontos, comparar todos os 24 valores com os resultados individuais e consultar os pontos em computador e celular.

### Tests for User Story 1

- [X] T001 [P] [US1] Em `tests/simulador.spec.js`, testar que “Todos” oculta memória e cartões, exibe três séries e 24 pontos, identifica os eixos e “12 anos ou mais”, e compara os 24 valores exibidos com os respectivos líquidos da memória individual, sob os mesmos parâmetros.
- [X] T002 [P] [US1] Em `tests/responsivo.spec.js`, testar a identificação das três carreiras e a consulta de todos os 24 valores por alternativa textual acessível, por teclado e em viewport móvel, sem depender de cor ou hover.

### Implementation for User Story 1

- [X] T003 [US1] Em `index.html`, adicionar à área do simulador uma região de gráfico com título, identificação de estimativa, legenda e alternativa estruturada associada, exibindo somente valores líquidos; preservar a região de memória e o alvo de navegação existentes.
- [X] T004 [US1] No bloco de estilos existente em `index.html`, estilizar o gráfico, as três séries com diferenciação além de cor, legenda e alternativa textual para computador e celular; garantir que regiões e cartões ocultos não sejam exibidos por regras de layout existentes. O CSS externo minificado permanece inalterado.
- [X] T005 [US1] Em `js/controlador-site.js`, adicionar “Todos” ao seletor como estado distinto, ocultar memória e cartões nesse modo e produzir as séries por faixa usando `SalaryCalculator.calculate` e os parâmetros atuais; implementar o gráfico SVG, eixos de anos e reais e alternativa de valores: “cada faixa disponível aparece uma vez por carreira, em ordem cronológica; não criar faixas ou interpolar valores de remuneração”, mantendo “12 anos ou mais” e a posição proporcional em anos; nunca enviar “Todos” como índice de cálculo.
- [X] T006 [US1] Em `js/controlador-site.js`, tornar visíveis a carreira, o tempo e o líquido de cada ponto com duas casas decimais também por teclado e toque, sem depender exclusivamente de cor; lidar com pontos coincidentes, valores negativos, zero e intervalo vertical nulo sem divisão por zero.

**Checkpoint**: US1 oferece o gráfico e a consulta acessível dos valores, com retorno à memória e aos cartões ao selecionar uma faixa individual.

## Phase 4: User Story 2 - Ajustar parâmetros e voltar à memória (Priority: P2)

**Goal**: Atualizar o gráfico ao modificar o cenário e restaurar memória, cartões e padrões existentes.

**Independent Test**: Com “Todos” selecionado, alterar controles, conferir pontos com a memória individual correspondente, retornar a uma faixa e acionar reset.

### Tests for User Story 2

- [X] T007 [P] [US2] Em `tests/simulador.spec.js`, testar recálculo após alteração de inflação, previdência, benefícios e valores de referência, comparação com faixas individuais, preservação dos demais parâmetros ao trocar o tempo e restauração dos padrões pelo reset.
- [X] T008 [P] [US2] Em `tests/responsivo.spec.js`, testar em tela móvel a alternância entre gráfico e memória, a reexibição dos cartões e a atualização da alternativa acessível após mudança de parâmetro.
- [X] T009 [US2] Em `tests/simulador.spec.js`, cobrir escalas com valores iguais, zero e negativos e séries coincidentes usando cenários controlados; verificar que os pontos permanecem apresentáveis e consultáveis, sem coordenadas inválidas.

### Implementation for User Story 2

- [X] T010 [US2] Em `js/controlador-site.js`, integrar as transições e a atualização: preservar as regras atuais dos controles; “o estado ‘Todos’ não é uma faixa numérica e não deve ser enviado ao cálculo de uma faixa”; alterar qualquer parâmetro aplicável recalcula os pontos; selecionar uma faixa restaura memória e cartões sem alterar os outros parâmetros; reset restaura os padrões.

**Checkpoint**: US2 é verificável por seus próprios cenários após a disponibilidade do gráfico de US1.

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T011 [P] Atualizar `README.md` com a opção “Todos”, consulta dos valores líquidos e a limitação de que “12 anos ou mais” é a última faixa existente, não uma projeção adicional.
- [X] T012 Atualizar em `index.html` os parâmetros de versão dos arquivos JavaScript e CSS efetivamente alterados, mantendo a compatibilidade com GitHub Pages.
- [X] T013 Validar `specs/008-grafico-evolucao-salarial/quickstart.md`: executar testes Node relacionados e Playwright do simulador e responsividade, verificar o gráfico visualmente em computador e celular e confirmar acesso por teclado e toque; comunicar falhas ou impedimentos.
- [X] T014 Revisar o diff de `index.html`, `js/controlador-site.js`, testes e `README.md`; antes de publicar resultados, executar a validação de CSVs indicada em `specs/008-grafico-evolucao-salarial/quickstart.md`, sem compartilhar dados pessoais ou saídas brutas. Não houve publicação nesta implementação.

## Dependencies & Execution Order

### Phase Dependencies

- Setup e Foundational não exigem tarefas.
- US1: T001 e T002 podem ser preparados em paralelo antes da implementação; T003 e T004 estabelecem a apresentação; T005 integra os dados e o gráfico; T006 completa a consulta e os casos-limite.
- US2 depende do gráfico de US1. T007 e T008 podem ser preparados em paralelo depois de T001 e T002; T009 modifica o mesmo arquivo de T007 e deve ocorrer depois dele; T010 depende desses testes e de US1.
- T011 pode ser feito em paralelo após o desenho estar disponível, sem alterar os arquivos de outras tarefas. T012 segue as alterações de recursos; T013 depende da implementação e dos testes; T014 segue a validação e a revisão.

### User Story Dependencies

- **US1 (P1)**: não depende de outra história.
- **US2 (P2)**: depende da apresentação e dos dados de US1; seus fluxos de atualização, troca de faixa e reset têm testes próprios.

### Parallel Opportunities

- US1: T001 em `tests/simulador.spec.js` e T002 em `tests/responsivo.spec.js`.
- US2: T007 em `tests/simulador.spec.js` e T008 em `tests/responsivo.spec.js`; T009 aguarda T007 por compartilhar arquivo.
- T011 altera apenas `README.md` e pode ocorrer em paralelo com alterações em outros arquivos.

## Parallel Example: User Story 1

- T001: cenários de gráfico e comparação dos 24 valores no teste de simulador.
- T002: consulta acessível e responsividade no teste de interface móvel.

## Parallel Example: User Story 2

- T007: atualização de parâmetros e retorno à memória no teste de simulador.
- T008: transições e alternativa acessível no teste de interface móvel.

## Implementation Strategy

### MVP First

Concluir US1 e validar o gráfico, a identificação das carreiras e os valores acessíveis antes de avançar.

### Incremental Delivery

Concluir US2, atualizar documentação e versões, e executar a validação final. Não publicar nem instalar dependências preventivamente; seguir o README somente se uma validação indicar ausência de ferramenta ou navegador.
