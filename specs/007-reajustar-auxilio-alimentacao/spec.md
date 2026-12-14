# Feature Specification: Reajustar auxílio-alimentação

**Feature Branch**: `main`

**Created**: 2026-12-13

**Status**: Draft

**Input**: User description: "O auxílio alimentação teve um reajuste de 10%, vai passar de 2246 para 2471,60. vc poderia fazer essa atualizarção nos calculos dos salarios"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Simular remuneração com auxílio atualizado (Priority: P1)

Como pessoa que consulta a simulação de remuneração, quero que o auxílio-alimentação reflita o reajuste informado, para obter valores de benefícios e remuneração líquida atualizados.

**Why this priority**: O valor do auxílio afeta diretamente o resultado apresentado para todas as carreiras.

**Independent Test**: Consultar os resultados de cada carreira com os mesmos parâmetros antes e depois da atualização e conferir o auxílio, os benefícios e o líquido.

**Acceptance Scenarios**:

1. **Given** qualquer carreira disponível, **When** a pessoa calcula sua remuneração, **Then** o auxílio-alimentação exibido e utilizado no cálculo corresponde ao valor atualizado definido em FR-001.
2. **Given** os mesmos parâmetros antes e depois da atualização, **When** a pessoa compara os resultados, **Then** o acréscimo calculado nos benefícios e no líquido corresponde a R$ 224,60; a diferença entre os valores exibidos pode variar em até R$ 0,01 pelo arredondamento existente.
3. **Given** os mesmos parâmetros antes e depois da atualização, **When** a pessoa compara vencimento, gratificações e descontos, **Then** esses valores permanecem inalterados.

---

### User Story 2 - Comparar cenários sem reajuste adicional do auxílio (Priority: P2)

Como pessoa que compara opções da simulação, quero que o valor atualizado do auxílio seja consistente entre cenários, para não confundir esse reajuste com a simulação de inflação.

**Why this priority**: A opção de inflação não deve aplicar um novo reajuste às verbas indenizatórias.

**Independent Test**: Comparar o auxílio nas mesmas carreiras com a simulação de inflação ligada e desligada e com diferentes opções de previdência.

**Acceptance Scenarios**:

1. **Given** uma carreira e parâmetros idênticos, **When** a pessoa ativa ou desativa somente a simulação de inflação, **Then** o auxílio-alimentação permanece no valor atualizado definido em FR-001.
2. **Given** uma carreira, **When** a pessoa alterna as opções de previdência, **Then** o auxílio-alimentação permanece no valor atualizado definido em FR-001.

### Edge Cases

- O valor atualizado deve valer para todas as carreiras e faixas de tempo disponíveis.
- Os controles de função, localização, atividade de campo e auxílio-saúde não devem modificar o valor do auxílio-alimentação.
- A simulação de inflação não deve aplicar os 10% novamente nem alterar o auxílio atualizado.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O simulador MUST utilizar e apresentar, para todas as carreiras e faixas de tempo, o auxílio-alimentação atualizado de R$ 2.470,60.
- **FR-002**: O total de benefícios e a remuneração líquida MUST refletir a diferença entre o valor atualizado e o valor anterior de R$ 2.246,00.
- **FR-003**: O auxílio atualizado MUST permanecer igual ao alternar a simulação de inflação e as demais opções disponíveis.
- **FR-004**: A atualização MUST NOT alterar os demais componentes da remuneração, as regras de descontos ou as regras próprias dos demais benefícios.
- **FR-005**: A apresentação do auxílio MUST ser consistente com o valor utilizado nos totais.

### Key Entities

- **Auxílio-alimentação**: verba indenizatória de valor fixo, incluída nos benefícios e na remuneração líquida.
- **Cenário de remuneração**: carreira, faixa de tempo e opções selecionadas que determinam os componentes e totais apresentados.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 100% das carreiras e faixas de tempo disponíveis, o auxílio apresentado e utilizado corresponde ao valor confirmado em FR-001.
- **SC-002**: Em cada cenário comparado com parâmetros idênticos, benefícios e líquido calculados variam em R$ 224,60, respeitada a precisão numérica existente; a diferença entre os valores exibidos pode divergir em até R$ 0,01, sem alteração dos demais componentes ou descontos.
- **SC-003**: Em 100% das comparações em que somente a opção de inflação é alternada, o auxílio atualizado permanece idêntico.
- **SC-004**: A pessoa consegue identificar o auxílio atualizado na memória de cálculo e conferir sua inclusão no total de benefícios e no líquido.

## Assumptions

- O novo valor se aplica às simulações atuais, sem distinção por data, pois nenhuma data de vigência foi informada.
- O valor de R$ 2.470,60 foi confirmado pela pessoa solicitante e corresponde ao reajuste de 10% sobre R$ 2.246,00.
- A pessoa solicitante confirmou a preservação do arredondamento existente, aceitando diferença de até R$ 0,01 na comparação dos totais exibidos.
- O reajuste é uma alteração do valor fixo do auxílio, independente da opção existente de inflação de 2027.
- A fonte do novo valor é a informação fornecida pela pessoa solicitante; não foi apresentada uma fonte normativa.
- O cálculo depende das regras existentes de benefícios e descontos, que permanecem fora do escopo de alteração.
