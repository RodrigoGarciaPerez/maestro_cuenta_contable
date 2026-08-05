# Siesa-Agents Extension Module

## Purpose

`_siesa-agents/` is the **Siesa extension layer** for [BMAD v5](https://github.com/bmad-ai/bmad-method). It adds Siesa-specific customizations on top of the pristine BMAD core without modifying BMAD source files.

`bmad/` (and its installed twin `_bmad/` in consumer projects) remains **100% unmodified** — always upgradeable to new BMAD releases.

---

## How the Extension Mechanism Works

### 1. Launcher wiring (`.claude/commands/bmad/bmm/workflows/<name>.md`)

Each workflow has a launcher slash-command. The launcher:
1. **Loads `_siesa-agents/.../workflow_ext.md` FIRST** — Siesa-specific rules are injected into memory.
2. Then loads `_bmad/core/tasks/workflow.xml` (BMAD core OS).
3. Then passes the base workflow config (`_bmad/.../workflow.md` or `workflow.yaml`) to the core OS.
4. The AI agent executes the workflow with Siesa rules active throughout.

### 2. Extension file convention (`workflow_ext.md`)

Every overridden workflow has a `workflow_ext.md` at a **path-mirror** of the BMAD workflow:

```
_siesa-agents/bmm/workflows/<same-path-as-bmad>/workflow_ext.md
```

The `workflow_ext.md` contains:
- **Pre-step rules** — mandatory actions before workflow starts (branch creation, standard loading)
- **Step amendments** — "During step-XX: use the following definition for point N..."
- **Step replacements** — "REPLACE entirely with..." for sections with Siesa logic
- **Post-step rules** — actions after workflow completes (phase commits)

### 3. Companion step-files

For workflows that use a step-file architecture (code-review, create-story, dev-story), the Siesa step-files live at:

```
_siesa-agents/bmm/workflows/4-implementation/<workflow>/steps/step-NN-<name>.md
```

The `workflow_ext.md` lists these step-files explicitly so the AI knows to load them instead of the base `instructions.xml`.

### 4. New workflows (no BMAD equivalent)

Wholly new Siesa workflows go under `_siesa-agents/bmm/workflows/<phase>/` with a full `workflow.md` (not `_ext`). The launcher loads this file directly.

### 5. Company-standards data

Siesa-specific reference data (8 standards documents, ~160 KB) lives at:

```
_siesa-agents/bmm/workflows/3-solutioning/create-architecture/data/company-standards/
```

### 6. Mirror (`siesa-agents/`)

`siesa-agents/` (without underscore) is the **distribution copy** published by the npx installer. It must always be a byte-for-byte copy of `_siesa-agents/`. Source of truth is `_siesa-agents/`. Sync after every change.

### 7. Scripts and shared resources

- `_siesa-agents/scripts/jira/` — OAuth-aware Jira CLI scripts
- `_siesa-agents/scripts/phases/phase{1,2,3}.js` — Git branch/commit automation
- `_siesa-agents/resources/architecture/` — Consolidated architecture docs
- `_siesa-agents/resources/ux-ui/` — UX/UI shared templates
- `_siesa-agents/sa/` — Wholly new Siesa workflows (not overrides)

---

## Extension Map

### Overrides (`workflow_ext.md`)

| Workflow | BMAD path | Extension | Key customizations |
|---|---|---|---|
| create-product-brief | `1-analysis/create-product-brief/` | `workflow_ext.md` | Phase branch |
| create-ux-design | `2-plan-workflows/create-ux-design/` | `workflow_ext.md` | Phase branch, siesa-ui-kit P0, llms.txt, Spanish UI |
| create-prd | `2-plan-workflows/prd/` | `workflow_ext.md` | Phase branch, feature sharding |
| check-implementation-readiness | `3-solutioning/check-implementation-readiness/` | `workflow_ext.md` | Phase branch |
| create-architecture | `3-solutioning/create-architecture/` | `workflow_ext.md` | Phase branch, company-standards Strict Mode, Vite-over-Next |
| create-epics-and-stories | `3-solutioning/create-epics-and-stories/` | `workflow_ext.md` | Phase branch, sharding, FEATURE_CODE_JIRA, Epic AC QA |
| quality-process | `3-solutioning/quality-process/` | `workflow.md` (full) | AgileTest integration (full replacement, not ext) |
| code-review | `4-implementation/code-review/` | `workflow_ext.md` + `steps/` | Step-file arch, Git worktree discovery, Jira sync, commit/push |
| correct-course | `4-implementation/correct-course/` | `workflow_ext.md` | Phase branch |
| create-story | `4-implementation/create-story/` | `workflow_ext.md` + `steps/` | Step-file arch, feature context injection, mastercrud |
| dev-story | `4-implementation/dev-story/` | `workflow_ext.md` + `steps/` + `checklist_ext.md` | Step-file arch, gitflow branch naming, worktree, UI-kit checklist |
| sprint-planning | `4-implementation/sprint-planning/` | `workflow_ext.md` | Epic source traceability, incremental re-run, date idempotency |
| sprint-status | `4-implementation/sprint-status/` | `workflow_ext.md` | Phase branch |
| generate-project-context | `generate-project-context/` | `workflow_ext.md` | Feature-specific mode, company-standards, siesa-ui-kit catalog |
| workflow-status | `workflow-status/init/` | `workflow_ext.md` | Initialization |
| testarch-framework | `testarch/framework/` | `workflow_ext.md` | Vite over Next.js |

### New phases (no BMAD equivalent)

| Workflow | Path | Description |
|---|---|---|
| create-user-guide | `5-documentation/create-user-guide/` | Generates user guides in Spanish from epics/PRDs |

### Companion step-file sets

| Workflow | Step files |
|---|---|
| code-review | `4-implementation/code-review/steps/` — 7 files (step-01 to step-07) |
| create-story | `4-implementation/create-story/steps/` — 6 files (step-01 to step-06) |
| dev-story | `4-implementation/dev-story/steps/` — 12 files (step-01 to step-12) |

### Company-standards data

| File | Content |
|---|---|
| `3-solutioning/create-architecture/data/company-standards/architecture-patterns.md` | Siesa architectural patterns (443 lines) |
| `3-solutioning/create-architecture/data/company-standards/backend-standards.md` | .NET backend standards (811 lines) |
| `3-solutioning/create-architecture/data/company-standards/database-conventions.md` | PostgreSQL conventions (667 lines) |
| `3-solutioning/create-architecture/data/company-standards/frontend-standards.md` | Frontend + siesa-ui-kit (1200 lines) |
| `3-solutioning/create-architecture/data/company-standards/mastercrud-use-reference.md` | MasterCRUD component API (276 lines) |
| `3-solutioning/create-architecture/data/company-standards/technical-preferences-ux.md` | UX technical preferences (423 lines) |
| `3-solutioning/create-architecture/data/company-standards/technology-stack.md` | Corporate stack: .NET 10, Vite 7+ (293 lines) |
| `3-solutioning/create-architecture/data/company-standards/vite-config-standard.md` | Standard Vite configuration (535 lines) |

---

## Cross-cutting Siesa Patterns

| Pattern | Files affected |
|---|---|
| **siesa-ui-kit P0 mandatory** | create-ux-design, create-architecture, generate-project-context, dev-story checklist |
| **llms.txt component catalog fetch** | create-ux-design, create-architecture, generate-project-context |
| **Vite over Next.js** | create-architecture, testarch/framework, generate-project-context |
| **Company Standards Strict Mode** | create-architecture (steps 01, 03, 04, 05, 07) |
| **UI text in Spanish** | create-ux-design |
| **Epic QA Acceptance Criteria** | create-epics-and-stories (steps 02 + 04), epics-template.md |
| **Date idempotency** | sprint-planning (step 3.5) |
| **Step-file architecture** | code-review (7), create-story (6), dev-story (12) |
| **Jira OAuth sync** | code-review (step-06), scripts/jira/ |
| **Automated commit/push** | code-review (step-07), scripts/phases/ |
| **Feature-specific context** | generate-project-context, create-story, dev-story |
| **FEATURE_CODE_JIRA marker** | create-epics-and-stories |

---

## Keeping the Mirror in Sync

After any change to `_siesa-agents/`, run:

```bash
# From Siesa-Agents/ root
rsync -av --delete _siesa-agents/ siesa-agents/
```

The only intentional difference: `_siesa-agents/scripts/bmad_to_agiletest.py` may not be in `siesa-agents/` (internal tooling not distributed via npx).
