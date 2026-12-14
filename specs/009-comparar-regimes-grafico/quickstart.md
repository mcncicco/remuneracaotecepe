# Quickstart: Validar comparação de regimes

## Pré-requisitos

- Node.js LTS, dependências do projeto e Chromium do Playwright instalados.
- A funcionalidade de gráfico `specs/008-grafico-evolucao-salarial` deve estar presente no código a validar.
- Executar na raiz do repositório após a implementação. Se faltar uma ferramenta ou navegador, seguir as instruções de instalação do README.

## Testes automatizados

```powershell
node --test js/calculadora-remuneracao.test.js
npm.cmd run test:e2e -- tests/simulador.spec.js tests/responsivo.spec.js
npm.cmd run test:node
```

Esperado: testes Node aprovados e testes Playwright aplicáveis aprovados em desktop e móvel; testes exclusivos de celular podem ser ignorados no projeto desktop. Os testes devem comparar os 48 pontos com as respectivas memórias individuais, inclusive com parâmetros alterados, e verificar que cada chamada recebe apenas um regime e uma faixa numérica. Conferir os pares e transições em [modelo](./data-model.md) e [contrato](./contracts/simulador.md).

Cobrir também: um e dois regimes; tentativa de desmarcar o último; retorno após cada ordem de seleção e após dois → um → dois; preservação de parâmetros; reset; escala comum de R$ 14.000 a R$ 50.000 e ampliação apenas quando necessário; pontos coincidentes, zero e negativos; identificação de todos os valores por teclado e toque; e o aviso sobre o abate-teto. Adaptar testes anteriores que desmarcam o único regime em “Todos”: nesse modo, agora é necessário marcar o outro antes.

## Verificação no navegador

1. Abrir o site com fixtures de teste e serviços externos interceptados. Na memória, confirmar que os regimes continuam mutuamente exclusivos.
2. Selecionar “Todos”, marcar ambos e conferir seis séries, legenda, 48 valores e aviso de estimativa e abate-teto.
3. Alterar inflação e outro parâmetro; comparar valores dos dois regimes com as respectivas memórias individuais. Testar retornar à memória conforme as duas ordens de seleção e restaurar os padrões.
4. Repetir em desktop e celular; testar navegação por teclado, toque, pontos coincidentes e tabela. Confirmar que valores de parâmetros anteriores não permanecem no detalhe ou na tabela.

Antes de publicar resultados, executar a validação de consistência dos CSVs locais indicada no README e na constituição. Não divulgar dados pessoais nem saídas brutas de falhas. Este planejamento não publica o site.
