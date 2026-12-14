# Quickstart: Validar gráfico de evolução

## Pré-requisitos

- Node.js LTS, dependências do projeto e Chromium do Playwright instalados.
- Executar os comandos na raiz do repositório, após a implementação. Se faltar uma dependência ou navegador, seguir as instruções de instalação de `README.md`.

## Testes automatizados

```powershell
node --test js/calculadora-remuneracao.test.js
npm run test:e2e -- tests/simulador.spec.js tests/responsivo.spec.js
```

Esperado: os testes passam nos projetos desktop e móvel. Com “Todos”, aparecem três séries de oito pontos; os 24 valores coincidem em centavos com os respectivos resultados individuais. Alterar parâmetros atualiza os valores; escolher uma faixa restaura memória e cartões, e reset restaura os padrões. Incluir cenários com linhas coincidentes, valores iguais, zero e negativos e verificar consulta acessível por teclado e toque.

Conferir os detalhes em [contrato](./contracts/simulador.md) e [modelo](./data-model.md). Executar também os testes relacionados documentados no projeto:

```powershell
npm run test:node
```

Antes de publicar resultados, executar a validação de consistência com os CSVs locais indicada no README e na constituição. Os arquivos contêm dados pessoais; não compartilhar os dados nem saídas brutas de falhas.

## Verificação no navegador

Abrir `index.html`, selecionar “Todos” em **Tempo na carreira** e verificar que o gráfico ocupa a área da memória, os cartões ficam ocultos e as três carreiras são identificadas sem depender apenas de cor. Conferir os eixos, incluindo os intervalos proporcionais e “12 anos ou mais”, consultar valores por teclado e toque e comparar pontos com a memória ao escolher a mesma faixa individual. Alterar inflação e outro parâmetro, confirmar a atualização e testar o reset. Repetir em computador e celular.
