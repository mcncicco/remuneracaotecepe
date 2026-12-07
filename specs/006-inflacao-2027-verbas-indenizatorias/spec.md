# Feature Specification: Preservar verbas indenizatórias no reajuste de 2027

**Feature Branch**: `main`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User description: "Na simulação Reajuste inflação 2027, ele está aujustando o Auxílio-saúde, não é para reajusar as verbas indenizatórias."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Aplicar inflação sem reajustar verbas indenizatórias (Priority: P1)

Como pessoa que compara cenários de remuneração, quero que o reajuste pela inflação de 2027 altere apenas os componentes remuneratórios previstos, para que os valores indenizatórios, especialmente o auxílio-saúde, não sejam reajustados indevidamente.

**Why this priority**: O simulador deve distinguir reajuste remuneratório de verbas indenizatórias e apresentar corretamente o efeito da opção de inflação.

**Independent Test**: Com carreira e demais parâmetros iguais, comparar a memória de cálculo com o reajuste pela inflação desligado e ligado; confirmar que os componentes remuneratórios mudam conforme a opção e que cada verba indenizatória mantém o mesmo valor.

**Acceptance Scenarios**:

1. **Given** uma carreira e os mesmos parâmetros do simulador, **When** a pessoa ativa o reajuste pela inflação de 2027, **Then** o vencimento básico e a gratificação de incentivo recebem o reajuste previsto e as verbas indenizatórias não mudam.
2. **Given** o auxílio-saúde calculado sem o reajuste pela inflação, **When** a pessoa ativa ou desativa somente essa opção, **Then** o auxílio-saúde permanece no mesmo valor.
3. **Given** valores de auxílio-alimentação, verba indenizatória de campo e auxílio por local de exercício, **When** a pessoa alterna somente o reajuste pela inflação, **Then** esses valores permanecem iguais aos do cenário sem reajuste.
4. **Given** o reajuste pela inflação está ativo, **When** a pessoa altera um parâmetro que afeta independentemente uma verba indenizatória, **Then** essa verba continua respondendo ao parâmetro correspondente, sem receber o reajuste de inflação.
5. **Given** o reajuste pela inflação está ativo, **When** a pessoa o desativa, **Then** os componentes remuneratórios retornam aos valores sem reajuste e as verbas indenizatórias continuam sem alteração decorrente dessa opção.

### Edge Cases

- O auxílio-saúde não deve mudar apenas porque o reajuste inflacionário altera os componentes remuneratórios usados na simulação.
- Verbas indenizatórias com valor zero permanecem em zero ao alternar a opção de inflação.
- Alterar outros controles que afetam uma verba indenizatória deve continuar produzindo seus efeitos próprios, mesmo com a inflação ativada.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A opção de reajuste pela inflação de 2027 MUST aplicar o percentual vigente na simulação somente aos componentes remuneratórios previstos: vencimento básico e gratificação de incentivo.
- **FR-002**: Ativar ou desativar somente o reajuste pela inflação MUST NOT alterar os valores de verbas indenizatórias.
- **FR-003**: O auxílio-saúde MUST permanecer igual entre cenários idênticos com a opção de inflação ligada ou desligada.
- **FR-004**: O auxílio-alimentação, a verba indenizatória de campo e o auxílio por local de exercício MUST permanecer iguais entre esses mesmos cenários.
- **FR-005**: As verbas indenizatórias MUST continuar respondendo aos demais parâmetros que já afetam seus valores, sem que esses parâmetros sejam confundidos com o reajuste inflacionário.
- **FR-006**: Desativar a opção MUST restaurar os componentes remuneratórios aos valores do cenário sem inflação, preservando as regras existentes de cálculo dos descontos e do total líquido.

### Key Entities

- **Cenário de simulação**: conjunto da carreira e dos parâmetros selecionados, incluindo a opção de reajuste pela inflação.
- **Componente remuneratório**: vencimento básico e gratificação de incentivo sujeitos ao reajuste inflacionário previsto.
- **Verba indenizatória**: auxílio-saúde, auxílio-alimentação, verba indenizatória de campo ou auxílio por local de exercício, com valor próprio e parâmetros que não incluem o reajuste inflacionário.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em todos os cenários comparados com os mesmos parâmetros, os valores das verbas indenizatórias são idênticos com o reajuste pela inflação ligado ou desligado.
- **SC-002**: O auxílio-saúde mantém exatamente o mesmo valor quando somente a opção de inflação é alternada.
- **SC-003**: O vencimento básico e a gratificação de incentivo refletem o percentual de inflação previsto, e desativar a opção restaura seus valores-base.
- **SC-004**: Os controles independentes que afetam verbas indenizatórias continuam atualizando essas verbas, sem aplicar o reajuste inflacionário a elas.

## Assumptions

- A opção mencionada como “Reajuste inflação 2027” corresponde ao controle existente “Reajuste pela inflação”.
- O percentual e os componentes remuneratórios sujeitos ao reajuste permanecem os atualmente definidos pelo simulador; a mudança não atualiza a fonte do percentual.
- “Verbas indenizatórias” inclui auxílio-saúde, auxílio-alimentação, verba indenizatória de campo e auxílio por local de exercício.
- A mudança corrige apenas a interação do reajuste inflacionário com as verbas indenizatórias; as regras próprias desses benefícios e os demais cálculos permanecem vigentes.
