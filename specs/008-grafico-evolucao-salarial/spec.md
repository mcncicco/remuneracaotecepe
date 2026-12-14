# Feature Specification: Gráfico de evolução da remuneração líquida

**Feature Branch**: `main`

**Created**: 2026-12-13

**Status**: Draft

**Input**: User description: "Eu gostaria de colocar um quadro somente com a remuneração liquida. Para aparecer esse quadrado no lugar da memoria de calculo, o usuário deve escolher a opção no tempo de carreira ('Todos'). Daí, o quadro da memoria seria substituido para mostrar os valores de Auditor, Analista de CE e Analista de Gestão em um grafico de linhas, somente com a remuneração líquida, durante toda a carreira, de modo que o usuário consiga enxergar em um só lugar a evolução. no eixo horizontal ficaria os anos, e no eixo vertical os valores."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Comparar a evolução das três carreiras (Priority: P1)

Como pessoa que compara carreiras, quero selecionar todos os tempos de carreira e ver em um único gráfico a evolução da remuneração líquida das três carreiras, para comparar suas trajetórias.

**Why this priority**: A visualização conjunta é o objetivo principal da funcionalidade.

**Independent Test**: Selecionar “Todos” em tempo de carreira e conferir as três linhas, os eixos, os tempos e os valores líquidos apresentados para cada carreira.

**Acceptance Scenarios**:

1. **Given** a memória de cálculo para um tempo específico, **When** a pessoa seleciona “Todos” em tempo de carreira, **Then** a memória é substituída por um gráfico de linhas com Auditor de Controle Externo, Analista de Controle Externo e Analista de Gestão.
2. **Given** o gráfico de evolução, **When** a pessoa examina seus eixos e sua identificação, **Then** o eixo horizontal mostra os tempos de carreira em anos, o vertical mostra remuneração líquida em reais e cada linha é identificada pela carreira.
3. **Given** uma carreira e um tempo disponíveis, **When** a pessoa consulta o ponto correspondente, **Then** consegue identificar a carreira, o tempo e o valor líquido mensal estimado em reais.
4. **Given** qualquer ponto do gráfico, **When** a pessoa o compara com o líquido da mesma carreira e tempo no cenário individual, mantendo os demais parâmetros, **Then** os valores apresentados coincidem em centavos.
5. **Given** a opção “Todos” selecionada, **When** o gráfico é apresentado, **Then** os cartões individuais de resultado acima dele ficam ocultos.

---

### User Story 2 - Ajustar parâmetros e voltar à memória (Priority: P2)

Como pessoa que simula diferentes condições, quero atualizar o gráfico ao modificar os parâmetros e retornar à memória detalhada ao escolher um tempo específico, para comparar cenários sem perder o funcionamento atual.

**Why this priority**: A evolução deve refletir as escolhas da pessoa e coexistir com a consulta detalhada existente.

**Independent Test**: Selecionar “Todos”, alterar um parâmetro, comparar pontos com os respectivos resultados individuais e retornar a um tempo específico.

**Acceptance Scenarios**:

1. **Given** o gráfico visível, **When** a pessoa altera um parâmetro do cenário, **Then** os pontos das três carreiras são recalculados com os parâmetros selecionados.
2. **Given** o gráfico visível, **When** a pessoa seleciona um tempo específico, **Then** o gráfico é substituído pela memória de cálculo daquele tempo e os cartões individuais voltam a ser apresentados conforme o comportamento existente.
3. **Given** o gráfico visível e parâmetros alterados, **When** a pessoa restaura os parâmetros, **Then** o tempo e os demais controles retornam aos padrões existentes e a memória de cálculo volta a ser exibida.

### Edge Cases

- Os pontos correspondem aos tempos disponíveis no simulador, incluindo tempos fracionários e “12 anos ou mais”; o último ponto não representa uma projeção adicional além da faixa final existente.
- As três carreiras permanecem identificáveis quando linhas ou valores coincidirem.
- As informações de cada ponto devem poder ser consultadas em telas pequenas e sem depender exclusivamente de cor ou de um dispositivo apontador.
- Valores iguais, zero ou negativos resultantes de parâmetros aceitos não devem impedir a apresentação correta das três séries.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O seletor de tempo de carreira MUST oferecer a opção “Todos” além de todas as opções individuais existentes.
- **FR-002**: Ao selecionar “Todos”, o simulador MUST substituir a memória de cálculo por um gráfico de linhas da remuneração líquida mensal estimada das três carreiras.
- **FR-003**: O gráfico MUST mostrar no eixo horizontal todos os tempos de carreira disponíveis, na ordem cronológica, preservando a indicação da faixa “12 anos ou mais”, e no eixo vertical os valores em reais.
- **FR-004**: O gráfico MUST apresentar uma série identificável para cada carreira, com um ponto para cada tempo disponível.
- **FR-005**: Para cada ponto, a pessoa MUST conseguir consultar carreira, tempo e valor líquido formatado em reais com duas casas decimais, inclusive sem depender exclusivamente de cor ou apontador.
- **FR-006**: O valor de cada ponto MUST coincidir em centavos com a remuneração líquida apresentada para a mesma carreira e tempo individual, com os demais parâmetros idênticos.
- **FR-007**: Ao alterar qualquer parâmetro que afeta a remuneração, o gráfico MUST refletir os resultados do cenário atualizado para todas as carreiras e tempos.
- **FR-008**: Selecionar um tempo individual MUST restaurar a memória de cálculo e os resultados correspondentes, sem alterar os demais parâmetros; restaurar os parâmetros MUST manter o comportamento padrão existente.
- **FR-009**: No modo “Todos”, os cartões individuais de resultado MUST ficar ocultos; ao selecionar um tempo individual, MUST voltar a ser exibidos.
- **FR-010**: O gráfico e as informações de seus pontos MUST ser utilizáveis em telas de computador e celular, mantendo a indicação de que os valores são estimativas.
- **FR-011**: O eixo vertical MUST usar como limites padrão R$ 14.000 e R$ 50.000, ampliando apenas os limites necessários quando algum valor calculado estiver fora desse intervalo.

### Key Entities

- **Cenário de simulação**: conjunto dos parâmetros selecionados que influencia o cálculo das três carreiras.
- **Ponto de evolução**: carreira, tempo de carreira e remuneração líquida mensal estimada para o cenário.
- **Série de carreira**: conjunto ordenado de pontos de uma das três carreiras.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Ao selecionar “Todos”, a pessoa encontra no mesmo gráfico três séries, cada uma com um ponto para cada uma das oito faixas de tempo disponíveis.
- **SC-002**: Em 100% das combinações de carreira e tempo verificadas com os mesmos parâmetros, o valor do ponto coincide em centavos com o líquido da visualização individual.
- **SC-003**: Em 100% das verificações de troca entre “Todos” e um tempo individual, a área apresenta respectivamente o gráfico ou a memória correspondente, sem perder os demais parâmetros.
- **SC-004**: Em computador e celular, é possível identificar as três carreiras e consultar os valores dos 24 pontos sem depender exclusivamente de cor ou apontador.
- **SC-005**: Com todos os pontos entre R$ 14.000 e R$ 50.000, o eixo vertical apresenta exatamente esses limites; fora do intervalo, todos os pontos permanecem no eixo ampliado.

## Assumptions

- O gráfico usa os tempos e as regras de remuneração já disponíveis no simulador; não cria faixas, projeta novos valores nem altera fórmulas.
- Os demais parâmetros selecionados são aplicados de forma uniforme aos pontos de todos os tempos e carreiras, respeitando as regras específicas já existentes para cada carreira.
- Os valores são estimativas mensais e são apresentados com a mesma precisão monetária usada na memória de cálculo.
- O estado inicial continua sendo o tempo padrão existente; “Todos” é uma opção adicional e não substitui a seleção inicial.
- A pessoa solicitante escolheu ocultar os cartões individuais enquanto “Todos” estiver selecionado.
- A opção de gráficos históricos, exportação e projeções além dos tempos disponíveis está fora do escopo.
