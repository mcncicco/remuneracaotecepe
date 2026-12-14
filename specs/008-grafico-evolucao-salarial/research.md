# Research: Gráfico de evolução da remuneração líquida

## Cálculo e estados

**Decision**: Tratar “Todos” como estado de interface distinto de cada índice de tempo. Para cada faixa, chamar o cálculo existente com os mesmos parâmetros e o índice individual correspondente; organizar os resultados por carreira e faixa.

**Rationale**: O seletor e o cálculo atuais usam índices numéricos; enviar o valor especial diretamente ao cálculo causaria acesso inválido. A reutilização mantém regras de descontos, benefícios e arredondamento consistentes com a memória.

**Alternatives considered**: Criar uma fórmula paralela ou usar “Todos” como um índice de salário. Ambas colocam em risco a consistência dos resultados.

## Gráfico e acessibilidade

**Decision**: Usar gráfico de linhas em SVG no navegador, com legenda textual e diferenciação visual além da cor. Oferecer alternativa textual estruturada, associada ao gráfico e acessível por teclado e toque, que permita consultar todos os 24 valores com carreira e tempo; a alternativa mostra apenas remuneração líquida, não a memória detalhada.

**Rationale**: O site já é estático e não possui biblioteca de gráficos. Uma descrição e dados estruturados permitem compreender e consultar gráficos complexos sem depender da imagem, de cor ou de hover. O tutorial do W3C sobre [imagens complexas](https://www.w3.org/WAI/tutorials/images/complex/) recomenda descrição breve e alternativa detalhada estruturada.

**Alternatives considered**: Biblioteca externa ou gráfico exclusivamente em canvas com hover. A primeira adiciona dependência para uma visualização pequena; a segunda não fornece, por si só, a consulta acessível exigida.

## Escalas e dados extremos

**Decision**: Posicionar os pontos conforme os anos numéricos das faixas existentes: 0, 3, 4,5, 6, 7,5, 9, 10,5 e 12; identificar o último como “12 anos ou mais”. Ajustar o eixo vertical aos valores calculados, suportando valores negativos, zero e intervalo nulo sem divisão por zero.

**Rationale**: O intervalo entre 0 e 3 anos é diferente dos seguintes; usar espaços iguais distorceria o eixo temporal. A faixa final representa a categoria existente, não valores adicionais.

**Alternatives considered**: Espaçar todas as faixas uniformemente ou supor valores sempre positivos e distintos. Essas opções podem deturpar a escala ou falhar em cenários válidos.

## Interação e restauração

**Decision**: No modo “Todos”, ocultar os cartões individuais e a memória, exibindo gráfico e alternativa de dados; ao selecionar uma faixa, restaurar a memória e os cartões daquela faixa. O reset retorna aos padrões existentes.

**Rationale**: Não há uma única faixa a representar nos cartões e a pessoa solicitante confirmou que eles devem ficar ocultos.

**Alternatives considered**: Manter cartões de uma faixa anterior ou escolher uma faixa arbitrária, o que poderia confundir a pessoa sobre o cenário apresentado.
