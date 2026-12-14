# Quickstart: Validar reajuste do auxílio-alimentação

## Pré-requisitos

- Node.js LTS e dependências do projeto instaladas.
- Chromium do Playwright instalado para os testes de interface.
- Os comandos abaixo são executados na raiz do repositório, após a implementação.

Se as dependências ou o navegador estiverem ausentes, siga as instruções de instalação em `README.md`.

## Testes automatizados

```powershell
node --test js/calculadora-remuneracao.test.js
npm run test:e2e -- tests/simulador.spec.js
```

Esperado: os testes passam nos projetos desktop e móvel; todas as carreiras e faixas apresentam R$ 2.470,60, e os cenários testados mantêm o auxílio ao alternar inflação e opções previdenciárias. Os benefícios e o líquido refletem R$ 224,60 a mais por carreira, sem alteração dos demais componentes ou descontos; diferenças entre totais exibidos podem variar em até R$ 0,01 pelo arredondamento existente. Conferir os detalhes em [contrato](./contracts/simulador.md) e [modelo](./data-model.md).

Executar também os testes relacionados documentados no projeto:

```powershell
npm run test:node
```

Antes de publicar resultados, executar o teste de consistência com os CSVs locais conforme a constituição e o README; esses arquivos contêm dados pessoais e saídas brutas de falhas não devem ser compartilhadas:

```powershell
node --test js/resultados-concurso.test.js js/resultados-csv.test.js
```

## Verificação no navegador

Abrir `index.html` e conferir a memória de cálculo: **Auxílio-alimentação** deve mostrar `2.470,60` para as três carreiras. Com os controles padrão, os líquidos devem ser `23.837,51`, `21.164,33` e `16.879,90`, consistentes com os cartões. Alternar inflação e previdência e verificar que o auxílio permanece `2.470,60`, enquanto os demais valores respondem às suas regras existentes.
