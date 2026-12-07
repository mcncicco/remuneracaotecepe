---

description: "Task list for feature implementation"
---

# Tasks: Reordenar memória de cálculo

**Input**: Design documents from `specs/005-ordem-memoria-calculo/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`

**Tests**: Include focused Playwright coverage as required by the project constitution and implementation plan. Write the test before the UI change.

**Organization**: Tasks are grouped by user story so the behavior can be implemented and validated independently.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Use only for tasks that can run in parallel in different files with no dependencies.
- **[Story]**: User-story reference for story-specific tasks.
- Include exact file paths in every task.

## Phase 1: Setup

**Purpose**: Project initialization and shared infrastructure.

No setup changes are required; the existing static site and Playwright setup support this feature.

---

## Phase 2: Foundational

**Purpose**: Blocking prerequisites shared by user stories.

No foundational changes are required for this feature.

---

## Phase 3: User Story 1 - Consultar a memória de cálculo na ordem desejada (Priority: P1) MVP

**Goal**: Show the calculation-memory groups in the requested order while preserving current values and calculations.

**Independent Test**: The simulator browser test verifies the five group/total labels in order, Total Bruto equals base plus indemnity income, Total líquido remains last, and the behavior persists after changing scenario options.

### Tests for User Story 1

- [x] T001 [US1] Add Playwright assertions for the requested calculation-memory order, exact section labels, Total Bruto formula, final Total líquido, and scenario updates in `tests/simulador.spec.js`; run the focused test and confirm it fails before implementation.

### Implementation for User Story 1

- [x] T002 [US1] Reorder the calculation-memory rows, use the requested section labels, and add Total Bruto as remuneration base plus indemnity-income total in `js/controlador-site.js`, preserving existing detail rows and scenario updates.
- [x] T003 [US1] Update the cache-busting version for the changed controller script reference in `index.html`.

**Checkpoint**: User Story 1 is independently functional when the focused simulator browser test passes.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Validate the completed behavior and relevant interface scenarios.

- [x] T004 Run the focused Playwright validation described in `specs/005-ordem-memoria-calculo/quickstart.md` and confirm the calculation memory remains correct after changing simulator options.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No tasks; existing project setup is sufficient.
- **Foundational (Phase 2)**: No tasks; no shared prerequisites are needed.
- **User Story 1 (Phase 3)**: Test first, then implementation and cache-version update.
- **Polish (Phase 4)**: Depends on completion of User Story 1.

### User Story Dependencies

- **User Story 1 (P1)**: Independent; no dependency on another user story.

### Within User Story 1

- T001 must be written and confirmed failing before T002.
- T002 changes the presentation and adds the Total Bruto row; T003 then updates the corresponding script cache version in `index.html`.
- T004 runs after the story implementation is complete.

### Parallel Opportunities

- No tasks are marked parallel: the test-first sequence, same-feature implementation, and cache-version update have ordering dependencies.

## Parallel Example: User Story 1

No safe parallel task group exists for this small, sequential UI change. Complete T001, then T002 and T003, followed by T004.

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001 and confirm the new browser test fails for the current presentation.
2. Complete T002 and T003.
3. Run T004 and verify the story independently.

### Incremental Delivery

This feature has one user story. Deliver it as a single increment after the focused browser test passes.
