# Implementation Plan: Reajustar auxílio-alimentação

**Branch**: `main` | **Date**: 2026-12-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/007-reajustar-auxilio-alimentacao/spec.md`

## Summary

Atualizar o auxílio-alimentação fixo de R$ 2.246,00 para R$ 2.470,60, valor confirmado pela pessoa solicitante, refletindo o acréscimo de R$ 224,60 nos benefícios e no líquido de todas as carreiras. Preservar descontos, demais componentes, arredondamento e independência em relação à simulação de inflação. A diferença entre totais exibidos pode variar em até R$ 0,01. A mudança será localizada no cálculo existente e validada em testes de cálculo e navegador.

## Technical Context

**Language/Version**: JavaScript existente; Node.js LTS para testes.

**Primary Dependencies**: Node.js e `@playwright/test` já declarados; nenhuma dependência nova.

**Storage**: Sem armazenamento novo; valores e resultados são calculados na página.

**Testing**: Teste Node do cálculo e testes Playwright do simulador em Chromium desktop e móvel.

**Target Platform**: Navegadores usados no site estático publicado no GitHub Pages.

**Project Type**: Aplicação web estática.

**Performance Goals**: Manter a atualização interativa atual; nenhum requisito de desempenho novo.

**Constraints**: Preservar fórmulas e interface fora do valor solicitado; atualizar a versão da referência ao JavaScript alterado; manter a distinção entre estimativa e informação oficial.

**Scale/Scope**: Três carreiras, oito faixas de tempo e as opções atuais da simulação.

## Constitution Check

*GATE: Avaliado antes da pesquisa e novamente após o desenho.*

- **Preservação**: A alteração afeta apenas o valor fixo do auxílio e seus totais derivados. Testes cobrirão descontos, demais componentes e opções existentes.
- **Arquitetura**: A lógica permanece no simulador estático, sem serviço, armazenamento ou dependência adicional.
- **Privacidade**: Nenhum dado pessoal ou credencial é necessário nos artefatos ou testes.
- **Verificação**: Planejados testes de cálculo, Playwright para a interface e execução dos testes relacionados. O teste de consistência dos CSVs é obrigatório antes de publicar resultados, conforme a constituição; não expor dados pessoais ou saídas brutas.
- **Transparência**: Registrar no README que o auxílio é exceção ao valor original da planilha, baseado na informação confirmada pela pessoa solicitante, sem afirmar fonte normativa ou vigência não fornecidas.
- **Publicação**: Atualizar o parâmetro de versão da referência ao arquivo JavaScript alterado em `index.html`; preservar GitHub Pages.

**Resultado antes da fase 0**: aprovado, sem exceções. **Resultado após a fase 1**: aprovado com as mesmas condições; nenhuma violação identificada.

## Project Structure

### Documentation (this feature)

```text
specs/007-reajustar-auxilio-alimentacao/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── simulador.md
├── quickstart.md
└── tasks.md             # fase posterior, ainda não criado
```

### Source Code (repository root)

```text
index.html
README.md
js/
├── calculadora-remuneracao.js
├── calculadora-remuneracao.test.js
└── controlador-site.js
tests/
└── simulador.spec.js
```

**Structure Decision**: Reutilizar o cálculo e a apresentação existentes. A implementação altera o valor em `js/calculadora-remuneracao.js`, a referência com versão em `index.html`, a documentação afetada e os testes correspondentes; não há necessidade prevista de mudar `js/controlador-site.js`.

## Complexity Tracking

Nenhuma violação da constituição ou complexidade adicional identificada.
