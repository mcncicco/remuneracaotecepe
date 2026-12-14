# Implementation Plan: Resumo flutuante no gráfico

**Branch**: `010-resumo-flutuante-grafico` | **Date**: 2026-12-14 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/010-resumo-flutuante-grafico/spec.md`

## Summary

Adicionar ao quadro flutuante exibido ao consultar um ponto do gráfico a memória consolidada correspondente ao cenário: base da remuneração, rendimentos indenizatórios, descontos, bruto e líquido. Reutilizar o objeto já calculado por carreira, tempo e regime, mantendo mouse, teclado e toque na mesma interação existente.

## Technical Context

**Language/Version**: JavaScript e HTML/CSS existentes; Node.js LTS para testes.

**Primary Dependencies**: Recursos nativos do navegador e `@playwright/test` já declarado.

**Storage**: Estado transitório no navegador; nenhum armazenamento ou persistência.

**Testing**: Testes Playwright desktop e celular em `tests/simulador.spec.js` e `tests/responsivo.spec.js`, com o teste unitário da calculadora já existente.

**Target Platform**: Site estático no GitHub Pages e navegadores desktop/mobile.

**Project Type**: Aplicação web estática.

**Performance Goals**: Atualizar o quadro imediatamente na consulta do ponto, sem requisição externa ou recalculação adicional.

**Constraints**: Não alterar fórmulas de remuneração; manter dois regimes como cálculos separados; manter os limites e a projeção vertical atuais; manter área visível em telas estreitas.

**Scale/Scope**: Até seis séries, 48 pontos e um quadro ativo por consulta.

## Constitution Check

*GATE: Avaliado antes da fase 0 e novamente após a fase 1.*

- **Preservação**: aprovado; o resumo será derivado do resultado já calculado e não modificará a memória principal ou as fórmulas.
- **Arquitetura**: aprovado; reutiliza HTML, CSS, SVG e JavaScript existentes.
- **Privacidade**: aprovado; não envolve dados pessoais nem novos serviços.
- **Verificação**: aprovado; Playwright cobrirá ponteiro, teclado, toque, recálculo e coerência com a memória.
- **Transparência**: aprovado; mantém os valores estimados e usa apenas rubricas já existentes.
- **Publicação**: aprovado; atualizar a versão dos recursos alterados no `index.html` e validar localmente antes de publicar.

**Resultado antes da fase 0**: aprovado.

**Resultado após a fase 1**: aprovado.

## Project Structure

### Documentation (this feature)

```text
specs/010-resumo-flutuante-grafico/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── tooltip.md
```

### Source Code (repository root)

```text
index.html
README.md
js/
├── calculadora-remuneracao.js
└── controlador-site.js
tests/
├── simulador.spec.js
└── responsivo.spec.js
```

**Structure Decision**: Estender `renderCareerGraph` e os eventos já associados aos pontos no controlador. Adicionar o quadro ao CSS embutido no `index.html`, sem novas dependências ou camadas.

## Complexity Tracking

Nenhuma violação da constituição ou camada adicional identificada.
