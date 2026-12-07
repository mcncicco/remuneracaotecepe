# Implementation Plan: Preservar verbas indenizatórias no reajuste de 2027

**Branch**: `main` | **Date**: 2026-12-07 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/006-inflacao-2027-verbas-indenizatorias/spec.md`

## Summary

Keep the existing inflation adjustment on the configured remuneration components while preventing the inflation option, by itself, from changing any indemnity benefit. In the current calculator, health allowance is derived from the salary values after inflation, and the location allowance uses adjusted base pay. Preserve the existing benefit formulas and their responses to independent controls by basing those formula inputs on the corresponding values before applying the inflation adjustment.

## Technical Context

**Language/Version**: Browser JavaScript; Node.js for the existing test suite.

**Primary Dependencies**: Existing static site and Playwright browser tests; no new dependencies.

**Storage**: N/A. No data persistence changes.

**Testing**: `node --test js/calculadora-remuneracao.test.js`; `npm run test:e2e -- tests/simulador.spec.js`; run `npm run test:e2e` for final UI validation.

**Target Platform**: Static site published through GitHub Pages; desktop and mobile browser viewports covered by Playwright.

**Project Type**: Static web application.

**Performance Goals**: No measurable performance change; scenario calculations remain synchronous and immediate.

**Constraints**: Preserve existing benefit formulas and independent controls. Only the inflation option must stop changing indemnity values. Update the cache-busting version for changed JavaScript references in `index.html`.

**Scale/Scope**: One calculator and its tests; no data migration, server, or external interface.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Preserve behavior**: Pass. Keep all existing formulas and inputs, changing only the effect of the inflation toggle on indemnity benefits.
- **Keep the architecture simple**: Pass. Reuse the current calculator and tests; no service, storage, or framework changes.
- **Protect data and privacy**: Pass. No personal or confidential data is involved.
- **Verify changes**: Pass. Add focused calculator and browser tests and run the relevant existing suites.
- **Maintain transparency**: Pass. The displayed benefits remain based on their existing rules and do not receive the salary inflation adjustment.
- **Project constraints**: Pass. Retain GitHub Pages compatibility and update the JavaScript cache version in `index.html`.

No constitution violations require an exception.

## Project Structure

### Documentation (this feature)

```text
specs/006-inflacao-2027-verbas-indenizatorias/
├── plan.md
├── research.md
├── data-model.md
└── quickstart.md
```

### Source Code (repository root)

```text
index.html
js/
├── calculadora-remuneracao.js
└── calculadora-remuneracao.test.js
tests/
└── simulador.spec.js
```

**Structure Decision**: Use the existing static-site structure. The inflation and benefit calculations are in `js/calculadora-remuneracao.js`; calculation behavior is tested in `js/calculadora-remuneracao.test.js`, and rendered simulator behavior is covered in `tests/simulador.spec.js`. No contracts directory is needed because no external interface is introduced.

## Complexity Tracking

No constitution violations or added architectural complexity.
