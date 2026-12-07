---

description: "Task list for feature implementation"
---

# Tasks: Preservar verbas indenizatórias no reajuste de 2027

**Input**: Design documents from `specs/006-inflacao-2027-verbas-indenizatorias/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`

**Tests**: Add focused calculator and browser tests as required by the plan and project constitution; verify the new tests fail before the calculation change.

**Organization**: Tasks are grouped by user story so the behavior can be implemented and validated independently.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Use only for tasks that can run in parallel in different files with no dependencies.
- **[Story]**: User-story reference for story-specific tasks.
- Include exact file paths in every task.

## Phase 1: Setup

**Purpose**: Project initialization and shared infrastructure.

No setup changes are required; the existing calculator and Playwright setup support this feature.

---

## Phase 2: Foundational

**Purpose**: Blocking prerequisites shared by user stories.

No foundational changes are required for this feature.

---

## Phase 3: User Story 1 - Aplicar inflação sem reajustar verbas indenizatórias (Priority: P1) MVP

**Goal**: Preserve all existing indemnity benefit values when only the 2027 inflation option changes, while continuing to update remuneration components and retain each benefit's independent controls.

**Independent Test**: Compare inflation-off and inflation-on calculations for the same career and other settings; verify health, food, field, and location amounts remain equal, remuneration values reflect the existing adjustment, and separate benefit controls still work.

### Tests for User Story 1

- [X] T001 [P] [US1] Add calculator cases comparing inflation-off and inflation-on values for health, food, field, and location benefits while checking remuneration changes and independent benefit controls in `js/calculadora-remuneracao.test.js`; run the focused test and confirm it fails before implementation.
- [X] T002 [P] [US1] Add a browser test comparing calculation-memory benefit rows before and after toggling inflation, and verify remuneration rows still change, in `tests/simulador.spec.js`; run the focused test and confirm it fails before implementation.

### Implementation for User Story 1

- [X] T003 [US1] Keep indemnity-benefit formulas independent from inflation-adjusted pay inputs in `js/calculadora-remuneracao.js`, preserving existing formulas and separate benefit controls.
- [X] T004 [US1] Update the cache-busting version for the changed calculator script reference in `index.html`.

**Checkpoint**: User Story 1 is independently functional when the calculator and simulator browser tests verify unchanged indemnity values for otherwise identical inflation-off/on scenarios.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Validate the complete behavior and relevant interface scenarios.

- [X] T005 Run all validation commands and expected outcomes documented in `specs/006-inflacao-2027-verbas-indenizatorias/quickstart.md`, including the full browser suite.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No tasks; existing project setup is sufficient.
- **Foundational (Phase 2)**: No tasks; no shared prerequisites are needed.
- **User Story 1 (Phase 3)**: Test tasks first, then calculator implementation and cache-version update.
- **Polish (Phase 4)**: Depends on completion of User Story 1.

### User Story Dependencies

- **User Story 1 (P1)**: Independent; no dependency on another user story.

### Within User Story 1

- T001 and T002 can run in parallel because they add tests in separate files.
- T003 follows both test tasks and must make the paired scenarios pass.
- T004 follows T003 because it versions the changed calculator asset.
- T005 runs after the story implementation is complete.

### Parallel Opportunities

- T001 and T002 are the only parallel tasks.
- The calculator implementation and asset version update must follow the test-first sequence.

## Parallel Example: User Story 1

```text
Task: Add inflation comparison unit tests in js/calculadora-remuneracao.test.js
Task: Add inflation comparison browser tests in tests/simulador.spec.js
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001 and T002 in parallel and confirm the new tests fail for the current behavior.
2. Complete T003 and T004.
3. **STOP and VALIDATE**: Run the calculator and simulator tests independently.

### Incremental Delivery

This feature has one user story. Deliver it as a single increment after the focused tests and full browser suite pass.
