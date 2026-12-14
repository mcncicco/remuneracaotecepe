# Research: Reajustar auxílio-alimentação

## Valor e origem

**Decision**: Usar R$ 2.470,60 como valor fixo; a diferença em relação a R$ 2.246,00 é R$ 224,60.

**Rationale**: O pedido original continha R$ 2.471,60 e 10%; a pessoa solicitante confirmou R$ 2.470,60, que corresponde a 10% sobre R$ 2.246,00. A confirmação é a fonte disponível, não uma comprovação normativa. Documentar essa limitação e não inventar data de vigência.

**Alternatives considered**: Usar R$ 2.471,60 ou acrescentar opção de valor editável; a primeira contraria a confirmação e a segunda amplia o escopo.

## Local da alteração

**Decision**: Substituir o valor fixo de `food` no cálculo atual, preservando a agregação de `benefits` e `net`.

**Rationale**: `js/calculadora-remuneracao.js` calcula o mesmo auxílio para cada carreira e já o incorpora aos benefícios e ao líquido. A inflação altera vencimento e gratificação, não o auxílio.

**Alternatives considered**: Aplicar 10% por meio da opção de inflação ou adicionar uma nova configuração; ambas alterariam a semântica atual e poderiam aplicar reajuste indevido.

## Arredondamento

**Decision**: Preservar o arredondamento existente e aceitar diferença de até R$ 0,01 entre o acréscimo calculado e a diferença dos totais exibidos.

**Rationale**: A pessoa solicitante escolheu preservar as fórmulas atuais após a identificação dessa diferença em um cenário de localização.

**Alternatives considered**: Alterar o arredondamento dos totais, com possíveis impactos em outros cenários já existentes.

## Verificação e publicação

**Decision**: Reutilizar os testes Node e Playwright, atualizar expectativas de resultados afetados e a versão do recurso JavaScript em `index.html`.

**Rationale**: Os testes de cálculo e interface já fixam resultados líquidos antigos. O README exige atualização da versão da referência JavaScript para evitar cache antigo. Os testes devem conferir o valor efetivo em todas as carreiras e faixas, e não apenas igualdade entre cenários.

**Alternatives considered**: Testar apenas a constante ou somente o resultado padrão; não demonstraria a preservação dos totais, das opções e da apresentação.
