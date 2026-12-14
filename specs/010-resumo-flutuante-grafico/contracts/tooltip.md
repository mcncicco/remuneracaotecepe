# Contrato de interface: resumo flutuante

## Conteúdo do quadro

Ao consultar um ponto em “Todos”, o quadro deve apresentar:

1. Nome da carreira.
2. Nome do regime previdenciário.
3. Faixa de tempo.
4. Base da remuneração.
5. Rendimentos indenizatórios.
6. Descontos.
7. Total bruto.
8. Total líquido.

## Formatação

- Todos os valores monetários devem usar real brasileiro com duas casas decimais.
- O líquido deve corresponder ao valor mostrado na projeção vertical do ponto.
- O bruto deve ser a soma da base da remuneração e dos rendimentos indenizatórios.

## Interação

| Ação | Resultado |
|---|---|
| Passar o ponteiro sobre um ponto | Abre ou atualiza o quadro. |
| Tirar o ponteiro do ponto | Fecha o quadro no modo ponteiro. |
| Focar um ponto pelo teclado | Abre ou atualiza o quadro. |
| Tocar em um ponto | Abre ou atualiza o quadro. |
| Consultar outro ponto | Substitui carreira, regime, tempo e valores. |
| Alterar parâmetros | Recalcula e atualiza o quadro ou fecha-o. |
| Alterar o modo ou seleção de regime | Fecha o quadro e renderiza o novo conjunto de pontos. |

## Posicionamento e acessibilidade

- O quadro deve permanecer próximo ao ponto sem extrapolar a área visível do gráfico.
- Pontos próximos às bordas devem ajustar o lado ou a posição do quadro.
- Pontos sobrepostos devem continuar individualmente identificados por carreira e regime.
- O texto deve permanecer disponível para leitores de tela por meio da identificação já associada ao ponto.

## Consistência

Em uma combinação específica de carreira, regime, tempo e parâmetros, os cinco valores monetários devem coincidir em centavos com a memória individual equivalente.
