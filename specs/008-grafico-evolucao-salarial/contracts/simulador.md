# Contract: Evolução da remuneração no simulador

## Seleção e estados

| Ação | Resultado esperado |
|------|--------------------|
| Selecionar “Todos” | Exibir gráfico e alternativa de valores; ocultar memória detalhada e cartões individuais |
| Selecionar faixa individual | Exibir memória e cartões da faixa; ocultar gráfico; preservar demais parâmetros |
| Restaurar parâmetros | Restaurar seleções padrão, memória e cartões existentes |
| Alterar parâmetro em “Todos” | Recalcular todas as séries com os parâmetros atuais |

O valor especial de “Todos” não é um índice válido para `SalaryCalculator.calculate`; cada cálculo usa uma faixa individual existente.

## Gráfico e consulta

- Três séries identificadas: Auditor de Controle Externo, Analista de Controle Externo e Analista de Gestão.
- O eixo horizontal representa os anos das oito faixas existentes em escala proporcional; o último rótulo permanece “12 anos ou mais”.
- O eixo vertical identifica remuneração líquida mensal estimada em reais; a escala comporta valores positivos, negativos, iguais ou zero.
- Cada ponto representa o líquido da carreira e faixa com os parâmetros atuais, formatado em reais com duas casas decimais, igual ao cenário individual.
- Gráfico e alternativa estruturada permitem consultar carreira, faixa e valor de todos os pontos por teclado e em telas sensíveis ao toque, sem depender somente de cor ou hover; uma descrição associa a alternativa ao gráfico.
- A alternativa apresenta os valores líquidos, sem reproduzir a memória de cálculo detalhada.
