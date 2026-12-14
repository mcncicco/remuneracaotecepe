# Quickstart: validar resumo flutuante

## Pré-requisitos

- Node.js LTS e dependências do projeto instalados.
- Chromium do Playwright instalado.
- Executar na raiz do repositório.

## Testes automatizados

```powershell
npm.cmd run test:e2e -- tests/simulador.spec.js tests/responsivo.spec.js
npm.cmd run test:node
```

## Cenários de validação

1. Selecionar “Todos” e consultar um ponto pelo ponteiro.
2. Conferir carreira, regime, tempo, base, rendimentos indenizatórios, descontos, bruto e líquido.
3. Comparar os valores com a memória individual da mesma combinação.
4. Confirmar que o quadro desaparece ao sair do ponto ou consultar outra área.
5. Focar um ponto pelo teclado e tocar em um ponto em viewport móvel.
6. Alterar parâmetros com o quadro aberto e confirmar o recálculo ou fechamento.
7. Consultar pontos sobrepostos e confirmar que o contexto correto permanece associado.
8. Repetir com um ou dois regimes e valores próximos às bordas.

## Inspeção visual

- Verificar desktop e celular.
- Confirmar que o quadro não cobre indevidamente o ponto consultado.
- Confirmar que não sai da área horizontal ou vertical visível.
- Confirmar legibilidade dos cinco valores e da identificação do ponto.
- Não divulgar dados pessoais durante a validação.
