# MANDATORY RULES: CREATE-UX-DESIGN WORKFLOW

---

## 1. MANDATORY RULE — PHASE BRANCH CREATION AT WORKFLOW START

**TRIGGER:** Immediately when the user initiates this workflow (e.g., `/create-ux-design`).

**CRITICAL INSTRUCTION:** Before executing any workflow step, you MUST invoke the `generate-commits-by-phase` skill to create the Phase 2 planning branch.

### EXECUTION STEPS (PERFORM THESE ACTIONS NOW, BEFORE ANYTHING ELSE)

**STEP 1: INVOKE THE SKILL — CREATE PHASE 2 BRANCH**

Run the skill `generate-commits-by-phase` with **Operation A: Create Phase Branch** for **Phase 2 (planning)**:

```bash
node _siesa-agents/scripts/phases/phase2.js
```

- If the `planning` branch already exists, the script will report it — continue normally.
- If it is created successfully, confirm to the user and proceed.

**STEP 2: CONFIRM AND CONTINUE**

Output to the user:
> `✅ Phase 2 (planning) branch ready. Proceeding with UX Design creation...`

**DO NOT proceed to the workflow steps until this rule is fully executed.**

---

## 2. CONTEXT AND STANDARDS SETUP

Establish the following context path for use throughout all steps of this workflow:

- `company_standards_path` = `{project-root}/_siesa-agents/bmm/workflows/3-solutioning/create-architecture/data/company-standards`

### Company Standards Integration

🔴 **CRITICAL**: Load company standards for UX specifications:

If `{company_standards_path}` exists, load these files:
- `frontend-standards.md` - Contains **siesa-ui-kit** rules and component strategy
- `technical-preferences-ux.md` - UX/UI preferences and patterns

**Priority Rules from Company Standards:**
| Priority | Rule | Why Critical |
|----------|------|--------------|
| 🔴 P0 | **siesa-ui-kit obligatorio** | Must check siesa-ui-kit before creating ANY component |
| 🔴 P0 | **UI text in Spanish** | All user-facing text MUST be in Spanish |
| 🟡 P1 | Design system tokens | Use company-defined colors, spacing, typography |

---

## 3. STEP-11 INTERVENTION — Component Strategy (siesa-ui-kit First)

**TRIGGER:** At the very beginning of `step-11-component-strategy.md`, before section `## YOUR TASK`.

Inject the following section immediately before `## YOUR TASK`:

```markdown
## 🔴 CRITICAL: SIESA-UI-KIT MANDATORY CHECK

**BEFORE defining ANY component strategy, you MUST:**

1. **Load Company Standards** from `{company_standards_path}/frontend-standards.md`
2. **Check siesa-ui-kit FIRST** for every component need identified
3. **Follow the Component Decision Protocol** below

### Component Decision Protocol

For EVERY component needed in the UX specification:

┌─────────────────────────────────────────┐
│  Component Needed: [Component Name]      │
└─────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│  Is it in siesa-ui-kit?                 │
└─────────────────────────────────────────┘
          │                    │
         YES                   NO
          │                    │
          ▼                    ▼
┌─────────────────┐  ┌─────────────────────────┐
│ USE siesa-ui-kit │  │ ASK USER:               │
│ component AS-IS  │  │ [1] Use shadcn directly │
└─────────────────┘  │ [2] Create custom for   │
                     │     siesa-ui-kit (MR)   │
                     └─────────────────────────┘

### Why This Matters

| Rule | Impact |
|------|--------|
| **siesa-ui-kit first** | 90% fewer bugs vs manual creation |
| **Consistency** | Unified experience across all Siesa products |
| **Maintenance** | Platform team maintains shared components |
| **Compliance** | Meets company visual and accessibility standards |

### UI Text Language Rule

🔴 **MANDATORY**: All user-facing text in UX specifications MUST be in Spanish.

**✅ CORRECT:**
- Buttons: "Guardar", "Cancelar", "Enviar"
- Labels: "Nombre de usuario", "Contraseña"
- Messages: "Datos guardados correctamente"

**❌ INCORRECT:**
- Mixed: "Save cambios", "Failed al guardar"
- English: "Save", "Cancel", "Submit"
```

---

Replace `### 1. Analyze Design System Coverage` with:

```markdown
### 1. Load siesa-ui-kit and Company Standards

🔴 **FIRST**: Before any analysis, load:
- `{company_standards_path}/frontend-standards.md`
- Check if siesa-ui-kit documentation exists in project

🔴 **MANDATORY - Load siesa-ui-kit Component Inventory:**
- Fetch the component catalog from: `https://siesa-ui-kit.pages.dev/llms.txt`
- This file contains the complete, up-to-date list of all available siesa-ui-kit components
- Parse and use this inventory as the **authoritative source**
- If the URL is unreachable, warn the user: "⚠️ No se pudo acceder al catálogo de siesa-ui-kit..."

"Before we analyze components, let me load the company standards and the **siesa-ui-kit component catalog**..."
```

---

Replace `### 2. Design Custom Components` with:

```markdown
### 2. Analyze Component Coverage (siesa-ui-kit FIRST)

Review components in this priority order:
1. **siesa-ui-kit** (company shared components) - USE FIRST
2. **Design System** from step 6 (shadcn/Radix) - fallback
3. **Custom components** - only if not in above

...
**Gap Analysis (Components NOT in siesa-ui-kit or Design System):**
For each gap, we need to ask:
- [Gap 1] → [1] Use shadcn directly OR [2] Create for siesa-ui-kit?
```

*(What was `### 2.` becomes `### 3.`, and subsequent steps renumber accordingly.)*

---

Replace the output document structure inside `### 6. Generate Component Strategy Content` with:

```markdown
## Component Strategy

### siesa-ui-kit Components (Priority 1)
[List all components from siesa-ui-kit that will be used - THESE ARE MANDATORY]

### Design System Components (Priority 2)
[Components from shadcn/Radix not covered by siesa-ui-kit]

### Custom Components (Priority 3)
[Custom component specifications - only for gaps not covered above]
[Include decision: shadcn direct OR create for siesa-ui-kit MR]

### Component Implementation Strategy
[Component implementation strategy based on conversation]
[Include UI text language: Spanish for all user-facing text]

### Implementation Roadmap
[Implementation roadmap based on conversation]
```

---

Append to `## SUCCESS METRICS:`:

```
✅ **siesa-ui-kit checked FIRST** before any component decisions
✅ Company standards loaded from `{company_standards_path}`
✅ **All UI text in Spanish** for user-facing elements
```

---

Append to `## FAILURE MODES:`:

```
❌ **CRITICAL**: NOT checking siesa-ui-kit FIRST - creates components that already exist
❌ **CRITICAL**: Creating custom components without asking user (shadcn vs siesa-ui-kit MR)
❌ **CRITICAL**: UI text in English instead of Spanish
❌ Not loading company standards from `{company_standards_path}`
```

---

## 4. INITIALIZATION — CHECK FOR EXISTING UX DESIGN DOCUMENT

Before executing any workflow step, search for an existing UX design document:

1. Look for a file matching `*ux-design-specification*.md` inside the `{planning_artifacts}/` folder.
   - Glob pattern to check: `{planning_artifacts}/*ux-design-specification*.md`

---

## 5. DECISION BRANCH

### If `ux-design-specification.md` EXISTS

Use the **AskUserQuestion** tool to present the following options (respect `communication_language` from config):

> Se encontró un documento de especificación UX/UI existente en `{planning_artifacts}/ux-design-specification.md`.
>
> ¿Qué deseas hacer?
>
> **[1] Editar** — Abrir el documento para revisarlo y modificarlo de forma colaborativa.
> **[2] Resumen** — Generar un resumen ejecutivo del documento actual.

Wait for the user's selection and act accordingly:

- **Option 1 — Edit:** Read the full contents of `{planning_artifacts}/ux-design-specification.md`, present it to the user section by section, and facilitate collaborative editing. Apply changes directly to the file using the Edit tool.
- **Option 2 — Summary:** Read the full contents of `{planning_artifacts}/ux-design-specification.md` and produce a concise executive summary covering: design vision, target users, design system decisions, visual foundations, component strategy, and any open design questions.

---

### If `ux-design-specification.md` does NOT EXIST

LOAD the FULL `@.claude/skills/bmad-create-ux-design/workflow.md`, READ its entire contents and follow its directions exactly!

---

## 6. MANDATORY RULE — PHASE COMMIT AT WORKFLOW END

**TRIGGER:** Immediately after all workflow steps complete and the UX Design document has been generated/saved.

**CRITICAL INSTRUCTION:** As the final action of this workflow, you MUST invoke the `generate-commits-by-phase` skill to commit all changes for Phase 2.


### EXECUTION STEPS (PERFORM THESE ACTIONS AT THE END)

**STEP 1: INSPECT CHANGES**

Before committing, inspect the repository state:

1. Run `git status --short` to identify which files were created or modified.
2. Run `git diff --stat` to understand the scope of changes.

**STEP 2: GENERATE COMMIT MESSAGE**

Build a concise commit message using the format:
`[Phase 2 - Planning] <brief description of what was produced>`

**Example:** `[Phase 2 - Planning] add UX design document for <project name>`

Write the message in the same language used throughout the conversation.

**STEP 3: INVOKE THE SKILL — COMMIT PHASE 2 CHANGES**

Run the skill `generate-commits-by-phase` with **Operation B: Commit All Changes** for **Phase 2 (planning)**:

```bash
node _siesa-agents/scripts/phases/phase2.js --commit "<generated commit message>"
```

**STEP 4: CONFIRM COMPLETION**

Output to the user:
> `✅ UX Design changes committed to Phase 2 (planning) branch.`

**This is the LAST action of the workflow. Do not execute any further steps after this commit.**
