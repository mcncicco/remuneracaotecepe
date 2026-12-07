# Data Model: Preservar verbas indenizatórias no reajuste de 2027

This feature adds no persisted data. It preserves the existing simulation model and clarifies which values depend on the inflation option.

## Simulation scenario

The scenario consists of a career, selected simulator options, editable reference values, and the inflation toggle. For paired comparisons, all settings other than the inflation toggle remain the same.

## Components and benefits

| Category | Existing values | Inflation-toggle behavior |
|---|---|---|
| Remuneration components | Base pay and incentive, with other existing salary-dependent calculations preserved | Continue receiving the configured inflation adjustment |
| Health allowance | Health allowance value and its existing age/PCD control | Must not change solely because inflation is toggled |
| Food allowance | Existing fixed food allowance | Must not change solely because inflation is toggled |
| Field indemnity | Existing field amount and its field-selection control | Must not change solely because inflation is toggled |
| Location allowance | Existing location percentage and cap | Must not change solely because inflation is toggled; location selection continues to affect it |

Benefit controls remain independent: changing a setting that already affects a benefit may still change that benefit regardless of the inflation toggle.
