---
description: "Tarefas para comparar regimes previdenciários no gráfico"
---

# Tasks: Comparação de regimes no gráfico

**Input**: Documentos em `specs/009-comparar-regimes-grafico/`.

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/simulador.md` e `quickstart.md`. A funcionalidade `specs/008-grafico-evolucao-salarial/` já está presente no código local e suas alterações não publicadas devem ser preservadas.

**Tests**: A constituição e os critérios de aceitação exigem testes de cálculo e navegador. Escrever os novos cenários antes da implementação e confirmar que falham pelo comportamento ainda ausente.

**Organization**: As tarefas estão agrupadas por história e incluem dependências explícitas.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode ser executada em paralelo com outra tarefa marcada na mesma etapa, sem alterar os mesmos arquivos nem depender de tarefa incompleta.
- **[US1] / [US2]**: História correspondente na especificação.
- Os caminhos são relativos à raiz do repositório.

## Phase 1: Setup

O projeto, o gráfico da funcionalidade 008 e as ferramentas de teste já existem. Não criar infraestrutura ou instalar dependências preventivamente.

## Phase 2: Foundational

Não há infraestrutura compartilhada nova; manter as alterações locais existentes e não modificar as fórmulas.

## Phase 3: User Story 1 - Comparar os dois regimes durante a carreira (Priority: P1)

**Goal**: Selecionar um ou ambos os regimes em “Todos” e consultar, no mesmo gráfico e na alternativa textual, os valores das três carreiras.

**Independent Test**: Para cada regime, obter na memória os valores das oito faixas; selecionar “Todos” e ambos os regimes; verificar seis séries, 48 pontos e 48 valores correspondentes em centavos, além de seleção, escala, acessibilidade e aviso.

### Tests for User Story 1

- [X] T001 [P] [US1] Em `tests/simulador.spec.js`, testar um e dois regimes: três séries e 24 pontos ou seis séries e 48 pontos; comparar cada ponto e valor textual com a memória correspondente dos dois regimes, manter parâmetros, confirmar cálculos separados com faixa numérica e os pares `(oldRegime: true, prevcom: false)` e `(oldRegime: false, prevcom: true)`, sem `(true, true)`; verificar a proteção contra desmarcar o último, o retorno seguro à memória e o aviso sobre abate-teto. Adaptar os testes existentes que desmarcam o único regime no gráfico.
- [X] T002 [P] [US1] Em `tests/responsivo.spec.js`, testar identificação de carreira, regime, tempo e líquido dos 48 pontos por alternativa textual, teclado e toque, sem depender de cor, mesmo com séries coincidentes; verificar visualização e aviso em viewport móvel.

### Implementation for User Story 1

- [X] T003 [US1] Em `index.html`, adaptar legenda, descrição, tabela e estilos do gráfico para identificar carreira e regime sem depender apenas de cor; acrescentar indicação acessível quando for necessário manter um regime e aviso legível de estimativa e diferença de tratamento do abate-teto, sem afirmar correção jurídica; preservar alvo de navegação e cartões ocultos em “Todos”.
- [X] T004 [US1] Em `js/controlador-site.js`, adaptar os controles existentes para que o domínio seja “RPPS antigo e PREVCOM; um ou dois ativos em ‘Todos’, exatamente um na memória”; impedir desmarcar o último em “Todos” e comunicar o motivo. Registrar o regime que estava sozinho ao selecionar ambos e, ao sair com ambos, restaurá-lo antes de calcular a memória; com um ativo, mantê-lo. Manter a alternância exclusiva no modo individual e o reset existente.
- [X] T005 [US1] Em `js/controlador-site.js`, calcular cada faixa uma vez por regime selecionado com os mesmos parâmetros não previdenciários e os pares explícitos de T001, sem alterar `js/calculadora-remuneracao.js`; produzir três ou seis séries e 24 ou 48 pontos, preservando as oito faixas, suas posições proporcionais e “12 anos ou mais”.
- [X] T006 [US1] Em `js/controlador-site.js`, renderizar legenda, pontos, detalhes e tabela com “Identidade: regime, carreira e faixa de tempo” e “remuneração líquida mensal estimada, formatada em reais com duas casas”; usar escala comum com “R$ 14.000 a R$ 50.000” por padrão e ampliar apenas os limites necessários para incluir todos os pontos ativos; manter valores iguais, zero, negativos e sobrepostos consultáveis e coordenadas finitas.

**Checkpoint**: US1 oferece a comparação dos regimes, consulta acessível e retorno seguro à memória sem alterar fórmulas.

## Phase 4: User Story 2 - Ajustar parâmetros e retornar à memória (Priority: P2)

**Goal**: Recalcular ambos os regimes, preservar os parâmetros na troca de tempo e manter a seleção correta após transições sucessivas e reset.

**Independent Test**: Selecionar ambos, alterar inflação e outro parâmetro, comparar novamente os resultados com as memórias individuais e retornar após as duas ordens de seleção e uma sequência dois → um → dois; conferir também reset e comportamento exclusivo da memória.

### Tests for User Story 2

- [X] T007 [P] [US2] Em `tests/simulador.spec.js`, testar atualização dos dois regimes após mudanças de inflação, previdência, benefícios e valores de referência, com comparação das 48 combinações atualizadas à memória; cobrir as duas ordens de seleção, dois → um → dois, saída com um ou dois, preservação dos demais parâmetros, exclusividade individual, reset e detalhes sem dados obsoletos. Verificar os limites R$ 14.000 e R$ 50.000 quando ambos cabem e a ampliação correta acima e abaixo do intervalo considerando os dois regimes.
- [X] T008 [P] [US2] Em `tests/responsivo.spec.js`, testar em tela móvel alteração de parâmetros com ambos os regimes, atualização da tabela e do detalhe, alternância para uma faixa individual, reexibição de memória e cartões e reset, usando teclado ou toque.

### Implementation for User Story 2

- [X] T009 [US2] Em `js/controlador-site.js`, integrar a atualização e as transições testadas: “Ao sair de ambos para um e voltar a ambos, atualizar a referência para o regime que ficou sozinho”; recalcular os cenários ao alterar parâmetros, limpar ou atualizar detalhes e tabela, restaurar memória e cartões preservando demais parâmetros e, no reset, restaurar os padrões e descartar o estado transitório.

**Checkpoint**: US2 mantém os dois cenários sincronizados, restaura o regime correto e preserva o comportamento individual.

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T010 [P] Atualizar `README.md` para documentar seleção e consulta dos dois regimes no gráfico, retorno à seleção exclusiva, escala padrão com ampliação e limitação existente do abate-teto, sem alegar correção jurídica.
- [X] T011 [P] Em `index.html`, atualizar os parâmetros de versão dos arquivos JavaScript e CSS efetivamente alterados para evitar cache antigo no GitHub Pages.
- [X] T012 Validar `specs/009-comparar-regimes-grafico/quickstart.md`: executar `node --test js/calculadora-remuneracao.test.js`, `npm.cmd run test:e2e -- tests/simulador.spec.js tests/responsivo.spec.js` e `npm.cmd run test:node`; verificar visualmente o gráfico em desktop e celular e o acesso por teclado e toque; comunicar falhas ou impedimentos.
- [X] T013 Revisar o diff de `index.html`, `js/controlador-site.js`, testes e `README.md` e executar `git --no-pager diff --check`; antes de publicar resultados, realizar a validação de CSVs indicada em `specs/009-comparar-regimes-grafico/quickstart.md`, sem compartilhar dados pessoais ou saídas brutas. Não houve publicação nesta implementação.

## Dependencies & Execution Order

### Phase Dependencies

- Setup e Foundational não exigem novas tarefas; o gráfico 008 local é pré-requisito.
- US1: T001 e T002 podem ser preparados em paralelo antes da implementação. T003 prepara a interface; T004 gerencia seleção e retorno seguro; T005 calcula os cenários; T006 apresenta os resultados. T004–T006 alteram o mesmo controlador e são sequenciais.
- US2 depende da comparação de US1. T007 e T008 podem ser preparados em paralelo após US1 e antes de T009; T009 integra os fluxos adicionais no controlador.
- T010 e T011 podem ocorrer em paralelo após a implementação, pois alteram arquivos diferentes. T012 depende da implementação e dos testes; T013 segue a validação e a revisão.

### User Story Dependencies

- **US1 (P1)**: depende apenas do gráfico 008 existente; seu checkpoint já inclui retorno seguro à memória.
- **US2 (P2)**: depende das séries e controles de US1 e amplia a validação e integração de atualização, transições sucessivas e reset.

### Parallel Opportunities

- T001 em `tests/simulador.spec.js` e T002 em `tests/responsivo.spec.js`.
- Após US1, T007 em `tests/simulador.spec.js` e T008 em `tests/responsivo.spec.js`.
- Após a implementação, T010 em `README.md` e T011 em `index.html`.

## Parallel Example: User Story 1

- T001: cenários de comparação, precisão, seleção e segurança de cálculo no teste do simulador.
- T002: consulta textual e acessibilidade das 48 combinações no teste móvel.

## Parallel Example: User Story 2

- T007: atualização, escalas e transições no teste do simulador.
- T008: atualização e retorno à memória no teste móvel.

## Implementation Strategy

### MVP First

Concluir US1, incluindo seleção segura ao retornar à memória, e validar as seis séries e os 48 valores antes de avançar.

### Incremental Delivery

Concluir US2, atualizar documentação e versões e executar a validação final. Não publicar nem instalar dependências preventivamente; seguir o README somente se uma validação indicar ausência de ferramenta ou navegador.
