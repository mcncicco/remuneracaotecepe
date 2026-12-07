# Feature Specification: Reordenar memória de cálculo

**Feature Branch**: `main`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User description: "outro ponto na memoria de calculo, eu gostaria que vc colocasse na seguinte ordem: Base de remuneração, Rendimento Idenizatorios, Descontoros, Total Bruto (Base de remuneração + Redimenos Indenizatorios) e por fim o total líquido."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Consultar a memória de cálculo na ordem desejada (Priority: P1)

Como pessoa que consulta a simulação de remuneração, quero ver os componentes da memória de cálculo em uma sequência clara, para entender a composição do total bruto e do total líquido.

**Why this priority**: A ordem facilita a leitura dos valores que compõem a remuneração, os rendimentos indenizatórios e os descontos sem alterar o cálculo.

**Independent Test**: Consultar a memória de cálculo de uma carreira e verificar que os grupos e totais aparecem na sequência solicitada, com os mesmos valores e fórmulas atuais.

**Acceptance Scenarios**:

1. **Given** a memória de cálculo é exibida, **When** a pessoa percorre seus grupos, **Then** eles aparecem nesta ordem: Base de remuneração, Rendimentos indenizatórios, Descontos, Total Bruto e Total líquido.
2. **Given** os valores de base de remuneração e rendimentos indenizatórios, **When** o Total Bruto é exibido, **Then** ele corresponde à soma da base de remuneração com os rendimentos indenizatórios.
3. **Given** os descontos e o Total Bruto, **When** a pessoa consulta o fim da memória de cálculo, **Then** o Total líquido aparece por último e mantém o valor calculado pelas regras existentes.
4. **Given** diferentes carreiras ou opções do simulador, **When** a memória de cálculo é atualizada, **Then** a nova ordem permanece e os valores continuam correspondendo ao cenário selecionado.

### Edge Cases

- Se uma categoria de rendimentos indenizatórios não tiver valor no cenário, sua posição na memória de cálculo permanece consistente com os demais cenários.
- Reordenar a apresentação não deve alterar os valores individuais, os descontos, a fórmula do Total Bruto nem o Total líquido.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A memória de cálculo MUST apresentar os grupos e totais nesta ordem: Base de remuneração, Rendimentos indenizatórios, Descontos, Total Bruto e Total líquido.
- **FR-002**: O Total Bruto MUST ser apresentado após Descontos e corresponder à soma da Base de remuneração com os Rendimentos indenizatórios.
- **FR-003**: O Total líquido MUST ser o último item da memória de cálculo e manter o resultado das regras atuais de cálculo.
- **FR-004**: A reordenação MUST preservar os valores de cada linha e a atualização da memória conforme a carreira e as opções selecionadas.
- **FR-005**: As linhas detalhadas de cada grupo MUST permanecer associadas ao respectivo grupo na nova ordem.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em todas as carreiras e cenários consultados, os cinco grupos aparecem na sequência exata solicitada.
- **SC-002**: O Total Bruto exibido é igual à Base de remuneração mais os Rendimentos indenizatórios em todos os cenários verificados.
- **SC-003**: O Total líquido é o último item e permanece igual ao resultado calculado pelas regras atuais para os mesmos parâmetros.
- **SC-004**: 100% das linhas detalhadas permanecem visíveis e associadas à categoria correspondente após a reordenação.

## Assumptions

- “Rendimento Idenizatorios” significa “Rendimentos indenizatórios”, e “Descontoros” significa “Descontos”.
- A ordem solicitada se aplica aos grupos e totais da memória de cálculo, mantendo as linhas detalhadas sob seus respectivos grupos.
- “Total Bruto” significa Base de remuneração somada aos Rendimentos indenizatórios, sem alterar os descontos ou a fórmula atual do Total líquido.
- A mudança é de apresentação; cálculos e controles do simulador permanecem inalterados.
