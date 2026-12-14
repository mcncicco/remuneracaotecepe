# Feature Specification: Resumo flutuante no gráfico

**Feature Branch**: `main`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "Ao selecionar Todos e passar o mouse no ponto específico, ele mostra a projeção no eixo vertical. Agora, gostaria que ele mostrasse um quadro flutuante, no tooltip que aparece atualmente, com um resumo da memória de cálculo contendo base da remuneração, rendimentos indenizatórios, descontos, bruto e líquido."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Consultar resumo ao passar sobre ponto (Priority: P1)

Como pessoa que compara a remuneração das carreiras no gráfico, quero que o tooltip do ponto consultado apresente um resumo consolidado da memória de cálculo para entender rapidamente a composição do valor líquido.

**Why this priority**: O resumo adiciona contexto financeiro ao ponto sem exigir que a pessoa abra ou procure a memória completa.

**Independent Test**: Ativar o modo Todos, posicionar o ponteiro sobre um ponto e verificar o quadro flutuante com carreira, regime, tempo e os cinco valores consolidados.

**Acceptance Scenarios**:

1. **Given** o gráfico está aberto no modo Todos, **When** a pessoa passa o mouse sobre um ponto específico, **Then** um quadro flutuante aparece próximo ao ponto e mostra os valores consolidados correspondentes.
2. **Given** o quadro flutuante está aberto, **When** a pessoa move o ponteiro para fora do ponto, **Then** o quadro é encerrado sem alterar a seleção ou o gráfico.
3. **Given** o ponto pertence a uma combinação de carreira e regime, **When** o quadro é exibido, **Then** ele identifica a carreira, o regime e o tempo da faixa consultada.
4. **Given** os parâmetros do cenário são alterados, **When** o quadro continua associado ao ponto consultado, **Then** todos os valores consolidados são atualizados para os parâmetros vigentes.

---

### User Story 2 - Consultar resumo por teclado e toque (Priority: P2)

Como pessoa que usa teclado ou dispositivo móvel, quero consultar o resumo do ponto selecionado para receber a mesma informação disponibilizada ao passar o mouse.

**Why this priority**: O gráfico já oferece consulta por foco e toque, e o novo resumo deve manter essa acessibilidade.

**Independent Test**: Focar ou tocar um ponto em computador ou celular e conferir que o quadro apresenta os mesmos cinco valores consolidados.

**Acceptance Scenarios**:

1. **Given** o usuário navega pelo gráfico com teclado, **When** um ponto recebe foco, **Then** o resumo do ponto aparece e permanece associado a ele.
2. **Given** o usuário está em celular ou usa toque, **When** toca em um ponto, **Then** o resumo aparece no ponto ou em posição segura próxima a ele.
3. **Given** o resumo está aberto por teclado ou toque, **When** o usuário consulta outro ponto ou muda o tempo ou parâmetro, **Then** o resumo do ponto anterior é fechado ou atualizado.

---

### Edge Cases

- Pontos sobrepostos devem continuar distinguíveis por carreira e regime e abrir o resumo da combinação consultada.
- Valores iguais a zero, negativos ou fora do intervalo padrão devem aparecer com formatação monetária brasileira e sem invalidar o quadro.
- O quadro não deve sair da área visível em telas estreitas ou próximas às bordas do gráfico.
- Alterar a seleção dos regimes deve fechar ou recalcular o resumo somente para pontos que permanecem no gráfico.
- Ao clicar ou mover o foco para fora da região do gráfico, o resumo deve fechar.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Ao consultar um ponto no modo Todos, o sistema MUST exibir um quadro flutuante associado ao ponto.
- **FR-002**: O quadro MUST identificar carreira, regime previdenciário e tempo da carreira correspondente ao ponto.
- **FR-003**: O quadro MUST mostrar separadamente os valores consolidados: base da remuneração, rendimentos indenizatórios, descontos, bruto e líquido.
- **FR-004**: A base da remuneração MUST corresponder à base de remuneração da memória de cálculo do mesmo ponto, carreira, regime e parâmetros.
- **FR-005**: Os rendimentos indenizatórios MUST corresponder ao total consolidado da memória para o mesmo ponto.
- **FR-006**: Os descontos MUST corresponder ao total consolidado da memória para o mesmo ponto.
- **FR-007**: O valor bruto MUST representar o total da base de remuneração somada aos rendimentos indenizatórios.
- **FR-008**: O valor líquido MUST ser igual ao líquido mensal utilizado pelo ponto no gráfico.
- **FR-009**: Todos os valores MUST ser exibidos em reais com duas casas decimais e separadores brasileiros.
- **FR-010**: O quadro MUST ser apresentado por ponteiro, foco de teclado e toque.
- **FR-011**: O quadro MUST permanecer dentro da área visível do gráfico em telas de computador e celular.
- **FR-012**: O quadro MUST fechar ao sair do ponto no uso por ponteiro e quando o ponto ou a região do gráfico deixa de ser consultada.
- **FR-013**: Alterações de parâmetros MUST atualizar o quadro aberto com os valores recalculados do ponto.
- **FR-014**: Pontos sobrepostos MUST manter identificação textual individual e associar o resumo à combinação correta.

### Key Entities *(include if feature involves data)*

- **Ponto consultado**: combinação de carreira, regime previdenciário e tempo representada no gráfico.
- **Resumo da memória**: conjunto consolidado de base de remuneração, rendimentos indenizatórios, descontos, bruto e líquido.
- **Tooltip flutuante**: quadro visual associado ao ponto consultado que apresenta seu contexto e resumo.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 100% das combinações verificadas, os cinco valores do quadro coincidem com a memória individual em centavos.
- **SC-002**: Em desktop, ao passar o mouse sobre qualquer ponto, o quadro aparece em até o tempo percebido como imediato pela pessoa e acompanha a posição sem sair da área visível.
- **SC-003**: Em celular e com teclado, o quadro é exibido para pelo menos 100% dos pontos consultados por toque ou foco.
- **SC-004**: Em pontos sobrepostos, a pessoa identifica corretamente carreira e regime em pelo menos 95% das verificações.
- **SC-005**: Após alterar parâmetros com o quadro aberto, 100% dos valores exibidos refletem o cenário recalculado.
- **SC-006**: Ao sair do ponto ou da região consultada, o quadro deixa de ser exibido sem alterar o gráfico ou os controles.

## Assumptions

- A funcionalidade se aplica ao modo Todos e aos pontos já existentes no gráfico.
- O resumo usa os cálculos existentes da memória e não cria novos descontos ou rubricas.
- Cada ponto continua representando exatamente um regime; no gráfico não é criada uma combinação simultânea dos dois regimes em um único cálculo.
- O quadro é temporário e não precisa ser persistido entre atualizações ou recargas.
- A tabela comparativa abaixo do gráfico continua disponível como alternativa textual completa.

