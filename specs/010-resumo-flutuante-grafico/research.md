# Research: Resumo flutuante no gráfico

## Fonte dos valores consolidados

**Decision**: Usar o objeto `result` já produzido pela calculadora para o ponto consultado.

- Base da remuneração: `result.gross`.
- Rendimentos indenizatórios: `result.benefits`.
- Descontos: `result.deductions`.
- Bruto: `result.gross + result.benefits`, usando o mesmo arredondamento da memória.
- Líquido: `result.net`.

**Rationale**: Esses campos já alimentam a memória de cálculo e o gráfico, garantindo consistência em centavos sem duplicar fórmulas.

**Alternatives considered**:
- Recalcular a memória no evento do ponto: rejeitado por aumentar trabalho e risco de divergência.
- Somar rubricas detalhadas no tooltip: rejeitado porque o pedido exige valores consolidados.

## Interação e apresentação

**Decision**: Reutilizar os eventos existentes de foco, ponteiro e toque sobre os pontos do SVG.

**Rationale**: Os pontos já são consultáveis por teclado e toque, e o novo quadro pode usar a mesma identidade de carreira, regime e tempo sem criar outro modelo de interação.

**Alternatives considered**:
- Criar um tooltip nativo apenas com texto: insuficiente para cinco valores organizados.
- Abrir sempre a tabela abaixo do gráfico: não atende ao quadro próximo ao ponto.

## Posicionamento e fechamento

**Decision**: Exibir o quadro próximo ao ponto consultado, ajustar sua posição dentro dos limites disponíveis e fechar ao sair do ponto por ponteiro, consultar outro ponto ou atualizar/renderizar o gráfico.

**Rationale**: Evita sobreposição excessiva e impede que valores antigos permaneçam após mudanças de parâmetros.

**Alternatives considered**:
- Posicionamento fixo em um canto: mais previsível, mas não acompanha a referência visual do ponto.
- Manter o quadro após cada alteração: poderia apresentar valores antigos ou não recalculados.

## Dados, privacidade e dependências

**Decision**: Não adicionar dados, servidor, persistência ou serviços externos.

**Rationale**: Todos os valores já existem localmente no navegador a partir dos parâmetros simulados. Isso preserva privacidade e a arquitetura estática.
