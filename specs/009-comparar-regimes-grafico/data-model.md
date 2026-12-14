# Data Model: Comparação de regimes no gráfico

## Cenário compartilhado

- **Campos**: tempo selecionado, qualificação, local, função, benefícios, inflação e valores de referência existentes.
- **Invariantes**: parâmetros não previdenciários são idênticos nos regimes comparados; nenhum novo tempo ou parâmetro de remuneração é criado.

## Seleção de regimes

- **Campos**: conjunto de regimes ativos e regime que estava sozinho imediatamente antes da seleção conjunta mais recente.
- **Domínio**: RPPS antigo e PREVCOM; um ou dois ativos em “Todos”, exatamente um na memória.
- **Transições**:
  - Entrar em “Todos”: manter o único regime atual.
  - Um → dois: registrar o regime previamente sozinho.
  - Dois → um: manter o regime que continua marcado.
  - Um → zero: impedir a operação e comunicar que pelo menos um regime deve permanecer selecionado.
  - Dois → faixa individual: restaurar o regime registrado antes da seleção conjunta mais recente.
  - Um → faixa individual: manter o regime ativo.
  - Reset: restaurar todos os padrões existentes e descartar o estado transitório da comparação.
- O estado deve refletir alterações sucessivas: após dois → um → dois, a nova seleção conjunta substitui a referência anterior.

## Cenário de cálculo por regime

| Cenário | `oldRegime` | `prevcom` |
|---------|-------------|-----------|
| Regime antigo RPPS | `true` | `false` |
| Adesão à PREVCOM-PE | `false` | `true` |

Para cada faixa numérica e cenário ativo, uma chamada à calculadora retorna as três carreiras. O par `true, true` nunca representa a comparação e não é enviado como um cenário.

## Ponto comparativo

- **Identidade**: regime, carreira e faixa de tempo.
- **Valor**: remuneração líquida mensal estimada, formatada em reais com duas casas.
- **Relacionamentos**: pertence a uma série definida por carreira e regime; uma série tem oito pontos cronológicos.
- **Validação**: os valores exibidos coincidem em centavos com a memória do mesmo cenário; valores iguais, zero e negativos devem continuar consultáveis e ter coordenadas finitas.

## Apresentação

- **Um regime**: três séries e 24 pontos; **dois regimes**: seis séries e 48 pontos.
- A escala vertical usa por padrão R$ 14.000 a R$ 50.000 e amplia apenas os limites necessários para incluir todos os valores ativos; o eixo horizontal preserva os tempos e intervalos existentes.
- A tabela alternativa associa cada valor ao tempo, à carreira e ao regime. Valores e detalhes não podem permanecer desatualizados após mudança de parâmetros ou seleção.
