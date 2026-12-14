# Data Model: Reajustar auxílio-alimentação

## Cenário de remuneração

- **Atributos**: faixa de tempo, qualificação, localização, função, opções previdenciárias, campo, auxílio-saúde, inflação e parâmetros numéricos existentes.
- **Relação**: um cenário produz um resultado por carreira.
- **Validação**: preservar os valores e limites já aceitos pelo simulador; nenhuma entrada adicional.

## Resultado por carreira

- **Atributos pertinentes**: `food`, `health`, `field`, `location`, `benefits`, `gross`, `deductions` e `net`, além dos demais componentes existentes.
- **Regras**: `food` é R$ 2.470,60 em qualquer cenário válido. `benefits` inclui `health`, `food`, `field` e `location`; `net` é `gross + benefits - deductions`.
- **Invariantes**: comparado ao cálculo anterior sob os mesmos parâmetros, benefícios e líquido aumentam R$ 224,60, respeitada a precisão numérica existente, enquanto os demais componentes e descontos permanecem iguais. A comparação dos valores exibidos pode divergir em até R$ 0,01 devido ao arredondamento existente.
- **Transições**: mudar opções recalcula o resultado, mas não altera o valor fixo de `food`; a inflação não aplica reajuste adicional ao auxílio.

Não há persistência, migração ou entidade adicional.
