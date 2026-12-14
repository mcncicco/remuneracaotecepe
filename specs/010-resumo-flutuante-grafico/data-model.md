# Data Model: Resumo flutuante no gráfico

## Ponto consultado

- **Identidade**: carreira, regime previdenciário e faixa de tempo.
- **Dados de apresentação**: nome da carreira, nome do regime, rótulo da faixa e coordenadas.
- **Relacionamento**: referência ao resultado de cálculo de uma única carreira em uma única combinação.

## Resultado consolidado

| Campo do resumo | Fonte existente |
|---|---|
| Base da remuneração | `gross` |
| Rendimentos indenizatórios | `benefits` |
| Descontos | `deductions` |
| Bruto | `gross + benefits` |
| Líquido | `net` |

## Regras de consistência

- O resumo deve usar a mesma combinação de carreira, tempo e regime que identifica o ponto.
- O bruto deve ser obtido da base mais os rendimentos indenizatórios.
- O líquido deve ser exatamente o valor usado na posição vertical do ponto.
- Todos os valores devem ser formatados em reais com duas casas decimais.
- Alterar parâmetros deve recalcular o resultado e atualizar ou ocultar o quadro.
- Selecionar outro ponto deve substituir integralmente o contexto e os valores apresentados.

## Estado temporário do tooltip

| Estado | Significado |
|---|---|
| Fechado | Nenhum ponto está consultado ou a consulta terminou. |
| Ativo por ponteiro | Um ponto está sob o ponteiro. |
| Ativo por foco | Um ponto recebeu foco pelo teclado. |
| Ativo por toque | Um ponto foi consultado por toque. |

Não há persistência entre recargas ou alterações de modo.
