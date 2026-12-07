# Feature Specification: Alternância entre RPPS e PREVCOM

**Feature Branch**: `main`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User description: "no meu site, ao marcar o RPPS com o Adesão à PREVCOM-PE marcado, ele desmarca um e marca o outro, só que ao desmarcar os dois, fica estranho, o usuário não pode descarmar os dois ao mesmo tempo, então, eu gostaria que vc adicionaasse a funcionalidade de ao descarcar um, automaticamente marcar o outro."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Manter um regime previdenciário selecionado (Priority: P1)

Como pessoa que usa o simulador de remuneração, quero que sempre haja uma opção previdenciária selecionada entre Regime antigo RPPS e Adesão à PREVCOM-PE, para que o cálculo não fique em um estado sem regime.

**Why this priority**: A seleção define os descontos previdenciários utilizados no cenário; permitir que ambas as opções fiquem desmarcadas deixa o resultado inconsistente com a escolha da pessoa.

**Independent Test**: Alternar entre as duas opções e tentar desmarcar a selecionada; confirmar que exatamente uma opção permanece marcada e que o resultado corresponde à opção selecionada.

**Acceptance Scenarios**:

1. **Given** Adesão à PREVCOM-PE está marcada e Regime antigo RPPS está desmarcado, **When** a pessoa marca Regime antigo RPPS, **Then** Regime antigo RPPS fica marcado e Adesão à PREVCOM-PE fica desmarcada.
2. **Given** Regime antigo RPPS está marcado e Adesão à PREVCOM-PE está desmarcada, **When** a pessoa marca Adesão à PREVCOM-PE, **Then** Adesão à PREVCOM-PE fica marcada e Regime antigo RPPS fica desmarcado.
3. **Given** exatamente uma opção está marcada, **When** a pessoa tenta desmarcar essa opção, **Then** ela é desmarcada e a outra opção é marcada automaticamente, sem estado intermediário persistente com ambas desmarcadas.
4. **Given** uma das opções foi selecionada ou ativada automaticamente, **When** o cenário é recalculado, **Then** os descontos e resultados passam a refletir a opção que permaneceu marcada.
5. **Given** a pessoa restaura os parâmetros do simulador, **When** os controles retornam aos valores padrão, **Then** a seleção previdenciária padrão continua com exatamente uma das opções marcada.

### Edge Cases

- Em interações rápidas ou repetidas, as duas opções não podem permanecer simultaneamente desmarcadas nem simultaneamente marcadas.
- A alternância deve funcionar ao usar os controles por ponteiro ou teclado.
- Restaurar os parâmetros deve preservar a opção previdenciária padrão existente e nunca deixar as duas opções desmarcadas.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O simulador MUST manter exatamente uma das opções Regime antigo RPPS e Adesão à PREVCOM-PE marcada.
- **FR-002**: Ao marcar uma opção previdenciária, o simulador MUST desmarcar a outra opção.
- **FR-003**: Ao desmarcar a opção previdenciária marcada, o simulador MUST marcar automaticamente a outra opção, sem permitir que ambas permaneçam desmarcadas.
- **FR-004**: A seleção automática MUST atualizar o cenário e os resultados de remuneração conforme a opção que ficou marcada.
- **FR-005**: Restaurar os parâmetros MUST manter o padrão previdenciário existente e a regra de exatamente uma opção marcada.
- **FR-006**: A alternância MUST funcionar tanto em interações por ponteiro quanto por teclado.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em todos os cenários de teste de seleção, alternância, desmarcação e restauração, exatamente uma das duas opções previdenciárias permanece marcada.
- **SC-002**: Em 100% das tentativas de desmarcar a única opção marcada, a outra opção é selecionada automaticamente e o resultado acompanha a nova seleção.
- **SC-003**: As duas opções podem ser alternadas por ponteiro e teclado sem deixar o simulador em estado sem seleção.
- **SC-004**: Restaurar os parâmetros mantém a seleção padrão atual e não produz um cenário com ambas as opções desmarcadas.

## Assumptions

- Regime antigo RPPS e Adesão à PREVCOM-PE são escolhas mutuamente exclusivas, e uma delas deve permanecer selecionada.
- O padrão atual do simulador, incluindo a escolha inicial após restaurar os parâmetros, deve ser preservado.
- Não há mudança nas regras previdenciárias, fórmulas ou demais controles; esta funcionalidade trata apenas da alternância entre as duas opções.
