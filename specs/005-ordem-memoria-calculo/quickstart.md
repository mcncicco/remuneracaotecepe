# Quickstart: Reordenar memória de cálculo

## Prerequisites

- Node.js LTS and the repository's npm dependencies installed.
- Playwright Chromium installed if it is not already available.

Install dependencies and the browser when needed:

```powershell
npm ci
npx playwright install chromium
```

## Automated validation

Run the simulator browser tests:

```powershell
npm run test:e2e -- tests/simulador.spec.js
```

Expected outcomes:

1. The memory of calculation shows, in order, Base de remuneração, Rendimentos indenizatórios, Descontos, Total Bruto, and Total líquido.
2. Total Bruto equals the remuneration base plus indemnity income.
3. Total líquido remains the final item and matches the existing calculated result.
4. The order and values remain correct after changing simulator options and restoring defaults.

Run the complete browser suite for final validation:

```powershell
npm run test:e2e
```

## Manual browser check

Open `index.html`, inspect the calculation memory for each displayed career, and change a simulator option. Confirm the five groups retain their requested order, the detailed rows remain under the appropriate groups, and the displayed totals update without changing the existing calculation behavior.
