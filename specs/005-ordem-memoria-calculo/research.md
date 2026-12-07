# Research: Reordenar memória de cálculo

## Decisions

### Reuse the existing calculation values and rendering

- **Decision**: Reorder the current calculation-memory groups in the existing site renderer and present Total Bruto using the existing remuneration base plus the existing indemnity-income total.
- **Rationale**: The current renderer already exposes the required component values, and the calculator returns the base (`gross`), indemnity total (`benefits`), and net (`net`). This is a presentation change, so introducing new calculation logic or storage would increase risk without adding user value.
- **Alternatives considered**: Recalculate or restructure the remuneration formula; rejected because the specification requires preserving existing results and changing only their presentation.

### Validate the visible order with browser tests

- **Decision**: Extend the existing simulator browser tests to verify the requested group order, the Total Bruto relationship, and the final Total líquido across scenario updates.
- **Rationale**: The requirement concerns rendered UI order and preservation of displayed values. The repository already uses Playwright for simulator behavior.
- **Alternatives considered**: Unit tests alone; rejected because they would not verify the rendered order or visibility of the memory-of-calculation rows.

## Research Summary

No unresolved technical questions or external dependencies were identified. The project is a static site, and the relevant rendering, calculator output, and browser-test files already exist.
