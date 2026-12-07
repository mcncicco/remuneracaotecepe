# Data Model: Reordenar memória de cálculo

This feature introduces no persisted entities or changes to the calculator's data model. It changes only the presentation order of existing calculation values.

## Calculation-memory groups

| Display order | Group or total | Existing values represented |
|---|---|---|
| 1 | Base de remuneração | Base pay, incentive, qualification, and position amounts |
| 2 | Rendimentos indenizatórios | Health, food, field, and location amounts |
| 3 | Descontos | Ceiling reduction, pension contribution, PREVCOM, and income tax |
| 4 | Total Bruto | Remuneration base plus indemnity-income total |
| 5 | Total líquido | Existing net amount after deductions |

The groups and their detailed rows must remain associated with the same scenario and update when its options change. This presentation order does not change calculation formulas or persist additional data.
