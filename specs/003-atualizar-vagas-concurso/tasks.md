---
description: "Task list for updating contest vacancies and candidate projections"
---

# Tasks: Atualização de vagas do concurso

**Input**: Design documents from `/specs/003-atualizar-vagas-concurso/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/website-ui.md`, `quickstart.md`

**Tests**: Testes estão incluídos porque a constituição do projeto exige verificar mudanças em dados, classificação e interface. Os testes com CSVs privados devem ser executados localmente e suas saídas brutas não devem ser compartilhadas.

**Organization**: As tarefas estão agrupadas pelas histórias de usuário para validar cada entrega separadamente.

## Phase 1: Setup

**Purpose**: Confirmar a fonte e os invariantes que precisam ser preservados antes das alterações.

- [X] T001 Conferir as 10 combinações de cargo/especialidade e os campos originais do edital em `csv/vagas-concurso.csv` contra `specs/003-atualizar-vagas-concurso/data-model.md`; registrar que os campos do edital não serão alterados.

---

## Phase 2: Foundational

**Purpose**: Pré-requisitos compartilhados que bloqueiam as histórias de usuário.

Não é necessária nova infraestrutura: fonte CSV, geração dos dados, classificação, página e suítes de teste já existem. Após T001, a implementação da US1 pode começar.

---

## Phase 3: User Story 1 - Consultar os cargos vagos atualizados (Priority: P1) 🎯 MVP

**Goal**: Exibir os 10 quantitativos atuais fornecidos, com subtotais corretos e os números originais do edital preservados.

**Independent Test**: Comparar CSV, dados gerados e tabela com `specs/003-atualizar-vagas-concurso/data-model.md`; confirmar 73 vagas atuais (51 AC, 6 PCD, 16 PPP) e 59 vagas numéricas do edital (36 AC, 10 PCD, 13 PPP).

### Tests for User Story 1

- [X] T002 [P] [US1] Atualizar em `js/resultados-concurso.test.js` as asserções de totais para os 10 registros, subtotais por cargo 24/28/20/1, quadro atual 73/51/6/16 e edital preservado em 59/36/10/13.
- [X] T003 [P] [US1] Ampliar `js/resultados-csv.test.js` para validar soma das modalidades por linha e conferir subtotais por cargo e valores originais do edital conforme `specs/003-atualizar-vagas-concurso/data-model.md`.

### Implementation for User Story 1

- [X] T004 [P] [US1] Atualizar somente `vagas_quadro_total`, `vagas_quadro_ac`, `vagas_quadro_pcd` e `vagas_quadro_ppp` nas 10 linhas de `csv/vagas-concurso.csv` conforme `specs/003-atualizar-vagas-concurso/data-model.md`; manter todos os campos `edital_*` inalterados.
- [X] T005 [P] [US1] Atualizar em `index.html` as 10 linhas da tabela de cargos vagos, os subtotais por cargo, o total geral e os totais por modalidade conforme `specs/003-atualizar-vagas-concurso/data-model.md`.
- [X] T006 [US1] Regenerar `js/vagas-concurso.js` a partir de `csv/vagas-concurso.csv` com `node js/gerar-nomeacoes.js --site-data-only`; conferir que `js/nomeacoes-concurso.js` não sofreu alterações inesperadas.
- [X] T007 [US1] Atualizar em `index.html` o parâmetro `v` da referência a `js/vagas-concurso.js` após a regeneração.
- [X] T008 [US1] Executar `node --test js/resultados-concurso.test.js js/resultados-csv.test.js` e corrigir divergências entre `csv/vagas-concurso.csv`, `js/vagas-concurso.js` e `index.html` sem compartilhar saídas que exponham dados pessoais.

**Checkpoint**: A tabela de estatísticas coincide com os 10 registros e totais aprovados, sem alterar os valores do edital.

---

## Phase 4: User Story 2 - Identificar candidatos conforme as vagas disponíveis (Priority: P1)

**Goal**: Usar os novos quantitativos ao projetar candidatos nas modalidades, preservando as vagas do edital, as vagas adicionais e as regras existentes.

**Independent Test**: Verificar limites atuais e do edital em AC, PCD e PPP, incluindo candidato PCD/Negro em ambas as listas qualificadas, sem duplicar vagas agregadas; confirmar que nomeações são excluídas do saldo projetado.

### Tests for User Story 2

- [X] T009 [P] [US2] Ampliar os casos de limite e concorrência de `assignVacancyTypes` em `js/resultados-concurso.test.js`, verificando vagas atuais menores e maiores que o edital, modalidades com zero vagas, candidato PCD/Negro e candidato já nomeado.
- [X] T010 [P] [US2] Ampliar em `tests/concurso.spec.js` e `tests/fixtures/concurso.js` os cenários fictícios que confirmam a projeção de candidatos dentro das vagas do edital e das vagas atuais adicionais para as três modalidades.

### Implementation for User Story 2

- [X] T011 [US2] Verificar em `js/controlador-site.js` a correspondência entre cada cargo/especialidade de `js/vagas-concurso.js` e os resultados oficiais e estimados; corrigir apenas se os testes de `js/resultados-concurso.test.js` ou `tests/concurso.spec.js` identificarem projeção incorreta, preservando as regras de `js/classificacao-concurso.js`.

**Checkpoint**: Os resultados recalculados respeitam os limites atuais e originais por modalidade, mantendo nomeações, possíveis desistências e classificações estimadas.

---

## Phase 5: User Story 3 - Entender as indicações e suas limitações (Priority: P2)

**Goal**: Tornar explícito o significado de cada destaque e manter clara a diferença entre resultado oficial e estimado.

**Independent Test**: Conferir no navegador a legenda e as classes visuais de nomeação, possível desistência, vaga do edital e vaga atual adicional usando dados fictícios.

### Tests for User Story 3

- [X] T012 [US3] Ampliar `tests/concurso.spec.js` para verificar a legenda das quatro categorias visuais e confirmar que os destaques não confundem classificação estimada com nomeação oficial.

### Implementation for User Story 3

- [X] T013 [US3] Revisar a legenda em `index.html` para que verde-escuro identifique vagas originalmente ofertadas e verde-claro identifique somente vagas atuais acima do limite do edital; preservar azul para nomeação e vermelho-claro para possível desistência inferida.

**Checkpoint**: Cada destaque visível tem explicação correspondente e as projeções não são apresentadas como confirmações oficiais.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Atualizar documentação e executar a validação integrada antes da revisão e publicação.

- [X] T014 [P] Atualizar em `README.md` a descrição dos quantitativos atuais, os totais do edital preservados e o roteiro de validação local, mantendo os avisos de privacidade dos CSVs.
- [X] T015 Executar os comandos de `specs/003-atualizar-vagas-concurso/quickstart.md`, incluindo `npm run test:node`, os testes locais de CSV e `npm run test:e2e`; verificar `index.html` no navegador e revisar os dados da revisão candidata antes de publicar.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sem dependências; T001 confirma fonte e invariantes.
- **Foundational (Phase 2)**: depende de T001; não adiciona infraestrutura.
- **US1 (Phase 3)**: começa após T001; suas alterações na fonte e na tabela são pré-requisitos para integrar os novos resultados.
- **US2 (Phase 4)**: depende da US1 para testar a projeção com o quadro atualizado.
- **US3 (Phase 5)**: depende da US2 para validar a legenda contra os destaques recalculados.
- **Polish (Phase 6)**: depende das três histórias concluídas.

### User Story Dependencies

- **US1 (P1)**: independente após T001; fornece o quadro atualizado e é o MVP.
- **US2 (P1)**: depende dos dados atualizados da US1; usa as regras de classificação existentes.
- **US3 (P2)**: depende dos destaques resultantes da US2 para validar sua interpretação e legenda.

### Within Each User Story

- Na US1, T002 e T003 podem ser preparados em paralelo; depois, T004 e T005 podem ser alterados em paralelo. T006 depende de T004; T007 depende de T005 e T006; T008 depende de todos os dados sincronizados.
- Na US2, T009 e T010 podem ser preparados em paralelo após a US1; T011 valida ou corrige o vínculo dos resultados após esses testes.
- Na US3, T012 deve ser executada antes de T013; o teste de navegador é a verificação independente da legenda.
- T014 pode ser feito em paralelo às validações finais; T015 só termina após todos os dados, testes e documentação estarem sincronizados.

### Parallel Opportunities

- **US1**: T002 (`js/resultados-concurso.test.js`) e T003 (`js/resultados-csv.test.js`) são arquivos distintos. Após os testes, T004 (`csv/vagas-concurso.csv`) e T005 (`index.html`) também são independentes até a geração em T006.
- **US2**: T009 (`js/resultados-concurso.test.js`) e T010 (`tests/concurso.spec.js`, `tests/fixtures/concurso.js`) podem ser preparados em paralelo depois da US1.
- **Polish**: T014 (`README.md`) pode ocorrer em paralelo à execução final, desde que a revisão da documentação seja concluída antes do aceite final.

---

## Parallel Example: User Story 1

Depois de T001, executar em paralelo as tarefas de testes:

```text
T002 — atualizar totais esperados em js/resultados-concurso.test.js
T003 — validar linhas e modalidades em js/resultados-csv.test.js
```

Depois que os testes estiverem definidos, atualizar em paralelo as duas fontes de apresentação:

```text
T004 — atualizar os quantitativos atuais em csv/vagas-concurso.csv
T005 — atualizar as linhas e totais estáticos em index.html
```

Em seguida, regenerar os dados de página, atualizar a versão do script e executar os testes de consistência.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Conferir os dados de origem e os valores do edital em T001.
2. Concluir T002–T008 para atualizar e validar a tabela de cargos vagos.
3. **Parar e validar** os totais da US1 antes de integrar a projeção de candidatos.

### Incremental Delivery

1. US1 atualiza os dados e a tabela; validar contra a imagem e os totais.
2. US2 confirma a projeção de candidatos para o novo quadro; validar limites e modalidades.
3. US3 ajusta e verifica a legenda dos destaques resultantes.
4. Executar T014–T015 e solicitar a revisão/autorização exigida antes da publicação dos resultados.

### Parallel Team Strategy

1. Uma pessoa pode preparar T002/T003 e outra T004/T005 após a confirmação da fonte.
2. Após US1, T009 e T010 podem ser trabalhadas por pessoas diferentes.
3. A alteração de legenda e os testes da US3 permanecem sequenciais por compartilharem o mesmo comportamento de interface.

## Notes

- Todas as tarefas usam checkbox, ID sequencial e caminho de arquivo; tarefas de histórias incluem `[US1]`, `[US2]` ou `[US3]`.
- `[P]` aparece somente em tarefas em arquivos distintos sem dependência de tarefas incompletas.
- A validação local de CSVs privados é obrigatória para publicação dos resultados; não anexar os CSVs nem compartilhar logs brutos.
- Tarefas da US2 não autorizam reescrever regras de classificação que já atendam aos casos de teste.
