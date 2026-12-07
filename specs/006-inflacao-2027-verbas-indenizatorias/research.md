# Research: Preservar verbas indenizatórias no reajuste de 2027

## Decisions

### Keep indemnity benefits independent from the inflation toggle

- **Decision**: The inflation option continues to adjust the existing remuneration components, but its adjusted salary values do not become inputs to indemnity-benefit formulas. Health allowance and location allowance use their pre-inflation remuneration inputs; food and field allowance retain their existing independent values and controls.
- **Rationale**: The current calculator derives health allowance from base pay and incentive after the inflation factor and derives location allowance from adjusted base pay. This causes those indemnities to change when only inflation is toggled. Using the equivalent values before that adjustment removes the unwanted dependency while preserving the benefit formulas and other user-controlled inputs.
- **Alternatives considered**: Freeze every indemnity value unconditionally; rejected because controls such as health eligibility, field allowance, and location must continue affecting their corresponding benefits.

### Compare otherwise identical scenarios

- **Decision**: Add calculator tests comparing inflation-off and inflation-on results with all other options held constant, and verify in the browser that the option updates the expected visible values.
- **Rationale**: The requirement is that inflation alone not change benefits; paired scenarios directly test that invariant while checking the remuneration adjustment still works.
- **Alternatives considered**: Test only that the inflation-adjusted benefits remain non-zero; rejected because that would not detect an unintended change in their amounts.

## Research Summary

The relevant calculations and existing unit tests are local to the project. No external service, new dependency, or unresolved technical question is involved.
