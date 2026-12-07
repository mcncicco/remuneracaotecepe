# Quickstart: Preservar verbas indenizatórias no reajuste de 2027

## Prerequisites

- Node.js LTS and the repository's npm dependencies installed.
- Playwright Chromium installed if running browser tests.

## Automated validation

Run calculator unit tests:

```powershell
node --test js/calculadora-remuneracao.test.js
```

Run simulator browser tests:

```powershell
npm run test:e2e -- tests/simulador.spec.js
```

Expected outcomes for paired scenarios with all other options held constant:

1. Turning inflation on changes the remuneration components subject to the existing adjustment.
2. Health, food, field, and location indemnity values remain the same as in the scenario with inflation off.
3. Changing a separate option that affects an indemnity continues to update that indemnity.
4. Turning inflation off restores remuneration components to their unadjusted values.

Run the complete browser suite for final validation:

```powershell
npm run test:e2e
```

## Manual browser check

Open `index.html`, record the calculation-memory amounts, and toggle “Simulação Reajuste inflação 2027” without changing other options. Confirm that the remuneration components respond to the option while all indemnity amounts, including Auxílio-saúde, remain the same. Then change an independent benefit control, such as location or field selection, and confirm its corresponding benefit still responds.
