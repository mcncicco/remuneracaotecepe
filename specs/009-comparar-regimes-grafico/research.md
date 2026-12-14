# Research: Comparação de regimes no gráfico

> Atualização posterior: o abate-teto passou a integrar os descontos dos dois regimes; a decisão de transparência abaixo registra o comportamento anterior.

## Estado e transições

**Decision**: Reutilizar os dois controles existentes com regras conforme o modo. Na memória, manter a alternância exclusiva atual. Em “Todos”, permitir um ou ambos, rejeitando a desmarcação do último com indicação acessível. Guardar o regime que estava sozinho imediatamente antes da seleção conjunta mais recente; ao sair com ambos ativos, restaurá-lo. Se houver apenas um, mantê-lo.

**Rationale**: O usuário solicitou seleção conjunta apenas no gráfico e escolheu manter o regime anterior ao retornar. O controlador atual inverte o outro checkbox em qualquer modo, e o evento de mudança de tempo já encontra o novo valor do seletor; a implementação precisa distinguir a transição anterior e normalizar os controles antes de calcular a memória. Ao sair de ambos para um e voltar a ambos, atualizar a referência para o regime que ficou sozinho.

**Alternatives considered**: Criar controles paralelos para o gráfico aumentaria duplicação e risco de estados contraditórios. Escolher sempre um regime fixo ao voltar contrariaria a escolha registrada.

## Cálculos independentes

**Decision**: Para cada regime selecionado e faixa, chamar o cálculo existente com os mesmos parâmetros não previdenciários e um par explícito: RPPS antigo `(oldRegime: true, prevcom: false)` ou PREVCOM `(oldRegime: false, prevcom: true)`. Nunca usar simultaneamente `true, true` nem passar “Todos” como índice.

**Rationale**: Em `js/calculadora-remuneracao.js`, os dois booleanos alteram previdência, imposto e deduções. Passar os dois como verdadeiros produziria um terceiro cenário incorreto. Cada chamada retorna os valores das três carreiras, com o mesmo arredondamento da memória.

**Alternatives considered**: Duplicar fórmulas no gráfico ou tratar as duas marcações como uma adesão conjunta aumentaria risco de divergência. Modificar a calculadora não é necessário para esse requisito.

## Identificação e consulta acessível

**Decision**: Manter um único gráfico com escala comum para todos os pontos ativos, de R$ 14.000 a R$ 50.000 por padrão, ampliada apenas quando necessário para incluir valores fora desse intervalo; ampliar legenda, descrição dos pontos e tabela para identificar carreira e regime. Diferenciar visualmente carreiras e regimes também por padrões e/ou marcadores, com identificação textual explícita e tabela navegável para pontos sobrepostos.

**Rationale**: A visualização atual já usa SVG, legenda, foco nos pontos e tabela. A tabela deve apresentar cabeçalhos de carreira e regime associados a cada valor, mantendo consulta por teclado e toque mesmo com linhas coincidentes. A escala vertical deve considerar ambas as séries para não ocultar valores.

**Alternatives considered**: Duas visualizações isoladas dificultariam a comparação direta. Apenas seis cores ou somente hover não satisfazem acessibilidade e uso em celular.

## Transparência e limites

**Decision**: Exibir junto ao gráfico um aviso legível de que os valores são estimados e de que, no cálculo existente, o abate-teto é exibido mas não incluído nos descontos do regime antigo, enquanto é incluído no cenário PREVCOM. Informar que a regra precisa de conferência, sem validar legalmente sua correção.

**Rationale**: A diferença foi identificada na fórmula e pode inverter a comparação, especialmente a partir do teto. O usuário pediu comparação, não correção das fórmulas ou análise normativa.

**Alternatives considered**: Omitir o aviso poderia induzir a uma conclusão financeira incorreta; corrigir a fórmula sem fonte validada extrapolaria o pedido.

Não permanecem dúvidas técnicas impeditivas para o planejamento.
