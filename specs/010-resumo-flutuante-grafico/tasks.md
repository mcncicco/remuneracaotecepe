---
description: "Task list for the floating chart memory summary"
---

# Tasks: Resumo flutuante no gráfico

**Input**: Design documents from `/specs/010-resumo-flutuante-grafico/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/tooltip.md, quickstart.md

**Tests**: The specification requires desktop, mobile, keyboard, touch, recalculation, and memory-consistency coverage.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1 or US2)
- Include exact file paths in descriptions

## Path Conventions

- Single project: repository root `js/`, `tests/`, `specs/`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm the feature context and existing graph implementation

- [x] T001 Read the implementation plan and existing tooltip flow in specs/010-resumo-flutuante-grafico/plan.md and js/controlador-site.js
- [x] T002 [P] Verify the current point data exposes gross, benefits, deductions, and net in js/calculadora-remuneracao.js

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared tooltip and test infrastructure required by both user stories

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T003 Add a reusable tooltip container and consistent hidden/active state to index.html
- [x] T004 [P] Add tooltip positioning and visual styles for desktop and narrow viewports to index.html
- [x] T005 [P] Add a test helper in tests/simulador.spec.js for converting and asserting consolidated money values

**Checkpoint**: The existing point interaction can be extended without changing graph calculations

---

## Phase 3: User Story 1 - Consultar resumo ao passar sobre ponto (Priority: P1) MVP

**Goal**: Display a floating consolidated memory summary for the exact career, regime, and time point under the mouse

**Independent Test**: Select Todos, hover a point, and verify career, regime, time, gross base, benefits, deductions, gross total, and net

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T006 [P] [US1] Add hover tooltip tests for all five consolidated values in tests/simulador.spec.js
- [x] T007 [P] [US1] Add tests that compare tooltip values with the equivalent memory row in tests/simulador.spec.js
- [x] T008 [P] [US1] Add hover closing and recalculation tests for parameter changes in tests/simulador.spec.js

### Implementation for User Story 1

- [x] T009 [US1] Extend the point rendering metadata with the exact career, regime, time, gross, benefits, deductions, gross total, and net in js/controlador-site.js
- [x] T010 [US1] Implement tooltip opening and pointer leave behavior for career-chart points in js/controlador-site.js
- [x] T011 [US1] Format and render career, regime, time, base, benefits, deductions, gross total, and net in the tooltip in js/controlador-site.js
- [x] T012 [US1] Keep the tooltip within the visible graph area and position it near the selected point in js/controlador-site.js
- [x] T013 [US1] Close or refresh stale tooltip content whenever parameters or the set of active regimes are recalculated in js/controlador-site.js

**Checkpoint**: User Story 1 works independently with mouse hover and reconciles with the memory

---

## Phase 4: User Story 2 - Consultar resumo por teclado e toque (Priority: P2)

**Goal**: Provide the same consolidated summary to keyboard and mobile touch users

**Independent Test**: Focus or tap a point and verify the same tooltip content, positioning, closing, and recalculation behavior

### Tests for User Story 2

- [x] T014 [P] [US2] Add keyboard focus and escape or outside-focus tooltip tests in tests/responsivo.spec.js
- [x] T015 [P] [US2] Add touch tooltip tests for one and two regimes in tests/responsivo.spec.js
- [x] T016 [P] [US2] Add overlapping-point and viewport-edge tests in tests/responsivo.spec.js

### Implementation for User Story 2

- [x] T017 [US2] Reuse the same tooltip rendering function for focus and pointer events in js/controlador-site.js
- [x] T018 [US2] Ensure tooltip content is announced with the point identity and accessible text in js/controlador-site.js
- [x] T019 [US2] Add touch activation and outside-tooltip dismissal behavior in js/controlador-site.js
- [x] T020 [US2] Add narrow-viewport positioning and scrolling-safe behavior in js/controlador-site.js and index.html

**Checkpoint**: User Stories 1 and 2 expose the same summary by mouse, keyboard, and touch

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Documentation, final validation, and release consistency

- [x] T021 [P] Update the floating tooltip behavior documentation in README.md
- [x] T022 [P] Bump the controller resource version after implementation in index.html
- [x] T023 [P] Run targeted desktop and mobile Playwright tests in tests/simulador.spec.js and tests/responsivo.spec.js
- [x] T024 Run the complete Node and Playwright test suite with npm.cmd run test:ci
- [x] T025 Review the diff and updated feature artifacts for privacy and unintended formula changes

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational; establishes the desktop tooltip behavior
- **User Story 2 (Phase 4)**: Depends on Foundational and reuses US1 tooltip rendering
- **Polish (Phase 5)**: Depends on both user stories

### User Story Dependencies

- **US1 (P1)**: Independent after Foundational
- **US2 (P2)**: Integrates with US1 rendering but remains independently verifiable by keyboard and touch

### Within Each User Story

- Tests MUST be written and fail before implementation
- Build the tooltip state and content before interaction integration
- Keep recalculation and pointer/focus/touch behavior aligned

### Parallel Opportunities

- T002 can run with T001
- T004 and T005 can run in parallel after T003
- US1 tests T006-T008 can run together
- US2 tests T014-T016 can run together
- README and resource-version updates T021-T022 can run in parallel

---

## Parallel Example: User Story 1

```text
T006 Add hover tooltip tests in tests/simulador.spec.js
T007 Add memory-consistency tests in tests/simulador.spec.js
T008 Add hover closing and recalculation tests in tests/simulador.spec.js
```

## Parallel Example: User Story 2

```text
T014 Add keyboard focus and dismissal tests in tests/responsivo.spec.js
T015 Add touch tooltip tests in tests/responsivo.spec.js
T016 Add overlapping-point and edge tests in tests/responsivo.spec.js
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Setup and Foundational phases
2. Complete US1 tests and implementation
3. STOP and validate desktop mouse behavior and memory consistency
4. Add US2 keyboard/touch support

### Incremental Delivery

1. Foundation ready
2. US1 adds hover summary
3. US2 adds keyboard and touch parity
4. Polish updates documentation and release resource versions

---

## Notes

- [P] tasks = different files or independent test additions
- [Story] label maps implementation and tests to the corresponding user story
- Use exact data fields from the existing result object: gross, benefits, deductions, and net
- Run quickstart.md validation before publication
