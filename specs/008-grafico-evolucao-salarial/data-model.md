# Data Model: Gráfico de evolução da remuneração líquida

## Cenário

- **Atributos**: tempo individual ou modo “Todos” e os demais parâmetros existentes de qualificação, local, função, previdência, benefícios, inflação e valores de referência.
- **Validação**: preservar as regras atuais dos controles; o estado “Todos” não é uma faixa numérica e não deve ser enviado ao cálculo de uma faixa.
- **Transições**: padrão → “Todos” exibe o gráfico e oculta memória e cartões; “Todos” → faixa exibe memória e cartões sem alterar os demais parâmetros; reset restaura todos os padrões existentes.

## Faixa de tempo

- **Atributos**: índice existente, identificação exibida e posição numérica em anos.
- **Valores atuais**: início (0), 3, 4,5, 6, 7,5, 9, 10,5 e 12 anos ou mais; o último ponto representa a faixa final existente.
- **Validação**: cada faixa disponível aparece uma vez por carreira, em ordem cronológica; não criar faixas ou interpolar valores de remuneração.

## Ponto e série

- **Ponto**: carreira, faixa e líquido calculado com o mesmo cenário, antes da formatação.
- **Série**: pontos ordenados de uma carreira; atualmente são três séries de oito pontos.
- **Invariantes**: valor exibido em reais com duas casas decimais coincide com o resultado individual formatado; alterações em qualquer parâmetro aplicável são refletidas em todos os pontos.
- **Casos-limite**: linhas coincidentes, valores iguais, negativos ou zero e intervalo vertical nulo devem continuar visíveis e consultáveis.

Não há persistência, migração ou armazenamento histórico.
