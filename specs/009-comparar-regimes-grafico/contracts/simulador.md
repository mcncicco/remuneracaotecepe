# Contrato de interface: comparação de regimes

## Seleção e transições

| Estado | Ação | Resultado |
|--------|------|-----------|
| Memória individual | Selecionar outro regime ou desmarcar o ativo | Apenas o outro fica marcado, como hoje; memória e cartões refletem esse cenário. |
| Um regime no gráfico | Marcar o outro | Ambos ficam marcados; seis séries e 48 pontos são mostrados. |
| Um regime no gráfico | Desmarcar o último | A seleção é mantida e há indicação acessível de que um regime é obrigatório. |
| Dois regimes no gráfico | Desmarcar um | Apenas o restante fica marcado; três séries e 24 pontos são mostrados. |
| Dois regimes no gráfico | Selecionar faixa individual | Voltam memória e cartões; permanece o regime que estava sozinho imediatamente antes da seleção conjunta mais recente. |
| Um regime no gráfico | Selecionar faixa individual | Voltam memória e cartões com esse regime. |
| Qualquer modo | Restaurar parâmetros | Tempo, regimes e demais controles retornam aos padrões existentes; memória e cartões reaparecem. |

Outros parâmetros permanecem inalterados nas transições de tempo e seleção de regimes. Alterá-los no gráfico recalcula todos os cenários selecionados.

## Gráfico e alternativa textual

- O eixo horizontal continua mostrando as oito faixas, proporcionalmente, até “12 anos ou mais”; o vertical representa a remuneração líquida mensal em reais.
- Cada série e cada ponto têm identificação de carreira e regime; cada ponto também identifica tempo e valor monetário com duas casas.
- A legenda diferencia combinações sem depender exclusivamente de cor. A consulta textual é estruturada com cabeçalhos de carreira, regime e tempo e permite consultar todos os valores, inclusive pontos sobrepostos, por teclado ou toque.
- Os valores em todos os pontos e na tabela coincidem em centavos com a memória individual equivalente, inclusive após atualização de parâmetros.
- A escala vertical usa R$ 14.000 a R$ 50.000 por padrão e amplia somente os limites necessários para incluir todos os valores ativos; valores iguais, negativos ou zero não geram posições inválidas.
- O gráfico apresenta a indicação de estimativa e um aviso sobre a diferença existente de tratamento do abate-teto, sem alegar sua correção legal.
- A região da memória preserva seu alvo de navegação; no modo “Todos”, os cartões permanecem ocultos.

## Segurança de cálculo

Cada chamada usa uma faixa numérica e exatamente um dos pares de booleanos do [modelo](../data-model.md). Selecionar ambos os controles no gráfico não combina os dois regimes em um único cálculo. Não há alteração nas fórmulas nem envio de dados pessoais.
