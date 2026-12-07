# Implementation Plan: Reordenar memória de cálculo

**Branch**: `main` | **Date**: 2026-12-07 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/005-ordem-memoria-calculo/spec.md`

## Summary

Reorganize the calculation-memory rows in the existing remuneration simulator into the specified order: Base de remuneração, Rendimentos indenizatórios, Descontos, Total Bruto, and Total líquido. Keep all existing line values and calculations unchanged; display Total Bruto as the sum of the existing remuneration base and indemnity income values.

## Technical Context

**Language/Version**: Browser JavaScript; Node.js for the existing test suite.

**Primary Dependencies**: Existing static HTML/JavaScript site; Playwright for browser tests.

**Storage**: N/A. No data persistence changes.

**Testing**: `npm run test:e2e -- tests/simulador.spec.js`; run the complete `npm run test:e2e` suite for final UI validation.

**Target Platform**: Static site published through GitHub Pages; desktop and mobile browser viewports covered by Playwright.

**Project Type**: Static web application.

**Performance Goals**: No measurable performance change; the existing calculation-memory update remains immediate when simulator inputs change.

**Constraints**: Preserve all calculations and controls. Reuse the current calculation-memory rendering and Playwright test patterns. If JavaScript changes, update the corresponding version parameter in `index.html`.

**Scale/Scope**: One calculation-memory table and its browser tests; no data migration, server, or external interface.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Preserve behavior**: Pass. Only the presentation order changes; existing values, formulas, and reactive updates remain intact.
- **Keep the architecture simple**: Pass. Reuse the static site and current browser rendering; no new service, storage, or framework.
- **Protect data and privacy**: Pass. The feature adds no personal or confidential data.
- **Verify changes**: Pass. Add focused Playwright assertions and run the relevant browser tests. Verify the changed interface in browser automation.
- **Maintain transparency**: Pass. Keep all calculation components and totals visible and make the Total Bruto definition explicit.
- **Project constraints**: Pass. Keep GitHub Pages compatibility and update the JavaScript cache version reference if its source changes.

No constitution violations require an exception.

## Project Structure

### Documentation (this feature)

```text
specs/005-ordem-memoria-calculo/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── tasks.md
```

### Source Code (repository root)

```text
index.html
js/
├── controlador-site.js
└── calculadora-remuneracao.js
tests/
└── simulador.spec.js
```

**Structure Decision**: Use the existing single-project static-site structure. The calculation-memory rows are assembled in `js/controlador-site.js`; the calculator output is provided by `js/calculadora-remuneracao.js`. Browser coverage belongs in `tests/simulador.spec.js`. No contracts directory is needed because this feature exposes no external API or system interface.

## Complexity Tracking

No constitution violations or added architectural complexity.
