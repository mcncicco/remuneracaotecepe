# Contract: Simulador de remuneração

## Cálculo

Para cada combinação válida de opções, `SalaryCalculator.calculate(options)` retorna um resultado por carreira. Cada resultado mantém a estrutura existente e contém:

| Campo | Resultado esperado |
|-------|--------------------|
| `food` | `2470.60`, inclusive com inflação e opções previdenciárias diferentes |
| `benefits` | Soma das quatro verbas indenizatórias, incluindo `food` |
| `net` | Remuneração bruta mais benefícios menos descontos |

Com as demais opções iguais, o aumento do auxílio em R$ 224,60 repercute nos benefícios e no líquido sem modificar vencimento, gratificações, descontos ou demais verbas.
Preserva-se o arredondamento existente; a diferença entre totais exibidos antes e depois pode divergir em até R$ 0,01.

## Interface

- A linha **Auxílio-alimentação** da memória de cálculo exibe `2.470,60` para as três carreiras.
- Os totais de rendimentos indenizatórios e líquido refletem o valor atualizado; os cartões de líquido permanecem consistentes com a memória.
- Alternar inflação, previdência ou outros controles não modifica o valor do auxílio.
