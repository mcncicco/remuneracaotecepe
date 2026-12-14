# Feature Specification: Comparação de regimes no gráfico

**Feature Branch**: `main`

**Created**: 2026-12-13

**Status**: Draft

**Input**: User description: "Na memória de cálculo, Adesão à PREVCOM-PE e Regime antigo RPPS não podem ser selecionados simultaneamente. Na visão do gráfico, ao selecionar Todos no tempo de carreira, gostaria de poder selecionar os dois regimes para comparar os valores líquidos."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Comparar os dois regimes durante a carreira (Priority: P1)

Como pessoa que compara regimes previdenciários, quero selecionar ambos no gráfico para visualizar, no mesmo lugar, a evolução líquida estimada das três carreiras em cada cenário.

**Why this priority**: A comparação simultânea é o objetivo principal da funcionalidade.

**Independent Test**: Selecionar “Todos”, marcar ambos os regimes e conferir os valores das três carreiras em todos os tempos, distinguindo carreira e regime.

**Acceptance Scenarios**:

1. **Given** o gráfico para um regime, **When** a pessoa também seleciona o outro regime, **Then** o gráfico apresenta os dois cenários para cada uma das três carreiras e oito faixas.
2. **Given** os dois regimes selecionados, **When** a pessoa consulta um ponto ou a alternativa textual, **Then** identifica carreira, regime, tempo e líquido mensal estimado em reais com duas casas decimais.
3. **Given** um ponto de qualquer cenário, **When** comparado à memória individual da mesma carreira, faixa, regime e parâmetros, **Then** o valor líquido coincide em centavos.
4. **Given** os dois regimes selecionados, **When** a pessoa desmarca um deles, **Then** apenas as três séries do regime restante permanecem.
5. **Given** um único regime selecionado no gráfico, **When** a pessoa tenta desmarcá-lo, **Then** ele permanece selecionado e o gráfico continua apresentando um cenário.
6. **Given** o gráfico de comparação, **When** a pessoa consulta as informações sobre os resultados, **Then** encontra a indicação de estimativa e a diferença de tratamento do abate-teto, sem afirmação de correção jurídica.
7. **Given** os valores dos regimes selecionados, **When** todos estão entre R$ 14.000 e R$ 50.000, **Then** esses são os limites do eixo vertical; quando algum valor estiver fora, o eixo se amplia para incluí-lo.

---

### User Story 2 - Ajustar parâmetros e retornar à memória (Priority: P2)

Como pessoa que explora cenários, quero que ambos os regimes reflitam minhas escolhas e que a memória individual continue usando apenas um regime.

**Why this priority**: A comparação precisa manter a coerência com o simulador existente ao mudar os parâmetros e o tempo.

**Independent Test**: Selecionar ambos os regimes, alterar parâmetros, comparar os valores recalculados com memórias individuais e retornar a uma faixa específica.

**Acceptance Scenarios**:

1. **Given** os dois regimes no gráfico, **When** a pessoa altera um parâmetro de remuneração, **Then** os dois cenários são atualizados com o mesmo parâmetro.
2. **Given** ambos os regimes selecionados, **When** a pessoa escolhe uma faixa individual, **Then** a memória e os cartões são restaurados com o regime que estava selecionado sozinho imediatamente antes da seleção conjunta e os demais parâmetros preservados.
3. **Given** a memória individual, **When** a pessoa seleciona um regime, **Then** o outro deixa de estar selecionado, como no comportamento atual.
4. **Given** a comparação de regimes, **When** a pessoa restaura os parâmetros, **Then** o tempo, os regimes e os demais controles retornam aos padrões existentes e a memória volta a ser exibida.
5. **Given** somente um regime selecionado no gráfico, **When** a pessoa escolhe uma faixa individual, **Then** esse regime permanece selecionado na memória.

### Edge Cases

- Linhas e pontos podem coincidir: carreira, regime, tempo e valor continuam consultáveis sem depender apenas de cor ou de apontador.
- Valores iguais, zero ou negativos devem continuar apresentados e consultáveis.
- As faixas fracionárias e “12 anos ou mais” permanecem disponíveis; não há projeção além da última faixa.
- A diferença de tratamento do abate-teto já existente entre os cenários pode influenciar a comparação e não deve ser apresentada como conclusão jurídica.
- O gráfico e a alternativa textual devem funcionar em computador e celular.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Ao selecionar “Todos”, a pessoa MUST poder selecionar, no gráfico, o regime antigo RPPS, a adesão à PREVCOM-PE ou ambos, mantendo pelo menos um selecionado.
- **FR-002**: Com ambos selecionados, o gráfico MUST apresentar as três carreiras em cada cenário, com um ponto por faixa de tempo e por combinação de carreira e regime.
- **FR-003**: Com um único regime selecionado, o gráfico MUST apresentar somente as três séries correspondentes; a seleção do segundo regime não MUST alterar os demais parâmetros.
- **FR-004**: Cada ponto MUST permitir consultar carreira, regime, tempo e valor líquido mensal estimado em reais com duas casas decimais, inclusive por alternativa textual, teclado e toque, sem depender exclusivamente de cor.
- **FR-005**: Para cada carreira, tempo e regime, o valor do gráfico MUST coincidir em centavos com a memória individual sob os mesmos parâmetros.
- **FR-006**: Alterações nos parâmetros aplicáveis MUST atualizar todos os cenários exibidos sem afetar a seleção de regimes.
- **FR-007**: Ao escolher um tempo individual, o simulador MUST restaurar memória e cartões, preservar os demais parâmetros e manter o regime selecionado sozinho no gráfico; se ambos estiverem selecionados, MUST manter aquele que estava selecionado sozinho imediatamente antes da seleção conjunta mais recente.
- **FR-008**: Na memória individual, a seleção de um regime MUST continuar desmarcando o outro; restaurar parâmetros MUST manter os padrões existentes.
- **FR-009**: A comparação MUST manter os cálculos existentes de cada cenário separados, sem interpretar a seleção simultânea como adesão aos dois regimes em um único cálculo.
- **FR-010**: O gráfico MUST indicar que os valores são estimados e informar que o simulador trata o abate-teto de forma diferente nos dois cenários, sem afirmar que essa diferença está correta juridicamente.
- **FR-011**: A comparação MUST manter os tempos e carreiras existentes, a ordem cronológica, os eixos de anos e reais e a utilização em computador e celular.
- **FR-012**: O eixo vertical MUST manter os limites padrão de R$ 14.000 e R$ 50.000 e ampliar apenas os limites necessários para incluir os valores de todos os regimes selecionados.

### Key Entities *(include if feature involves data)*

- **Cenário de regime**: uma configuração individual de regime antigo RPPS ou de adesão à PREVCOM-PE, avaliada com os demais parâmetros escolhidos.
- **Ponto comparativo**: carreira, regime, tempo e remuneração líquida mensal estimada.
- **Comparação**: conjunto dos pontos dos regimes selecionados para as três carreiras e faixas existentes.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Com ambos os regimes selecionados, a pessoa consegue distinguir seis séries e consultar seus 48 pontos: três carreiras, dois regimes e oito faixas.
- **SC-002**: Em 100% das 48 combinações verificadas, os valores coincidem em centavos com a memória individual correspondente, usando os mesmos parâmetros.
- **SC-003**: Em computador e celular, a pessoa consegue identificar carreira e regime e consultar os 48 valores por teclado ou toque, inclusive quando houver pontos coincidentes.
- **SC-004**: Em 100% das verificações de retorno à memória e restauração dos padrões, há somente um regime selecionado e a memória corresponde ao cenário exibido.
- **SC-005**: Em 100% das verificações com alteração de parâmetros, ambos os cenários apresentados refletem os valores atualizados.
- **SC-006**: Em 100% das verificações, o eixo vertical usa os limites padrão quando todos os pontos cabem no intervalo e inclui todos os pontos quando precisa ser ampliado.

## Assumptions

- Esta funcionalidade depende do gráfico de evolução das três carreiras especificado em `specs/008-grafico-evolucao-salarial`.
- Os dois regimes são cenários alternativos para comparação; não representam uma adesão simultânea real.
- As fórmulas existentes, inclusive a particularidade do abate-teto, não serão alteradas nesta funcionalidade. A diferença deverá ser informada de forma clara, sem validar sua correção legal.
- Ao entrar no gráfico, inicialmente permanece selecionado apenas o regime escolhido na memória; a pessoa pode acrescentar o outro.
- Não há nova faixa, projeção, exportação nem análise da legislação no escopo.
