## MANDATORY RULE — PHASE BRANCH CREATION AT WORKFLOW START

**TRIGGER:** Immediately when the user initiates this workflow (e.g., `/create-architecture`).

**CRITICAL INSTRUCTION:** Before executing any workflow step, you MUST invoke the `generate-commits-by-phase` skill to create the Phase 3 solutioning branch.

### EXECUTION STEPS (PERFORM THESE ACTIONS NOW, BEFORE ANYTHING ELSE)

**STEP 1: INVOKE THE SKILL — CREATE PHASE 3 BRANCH**

Run the skill `generate-commits-by-phase` with **Operation A: Create Phase Branch** for **Phase 3 (solutioning)**:

```bash
node _siesa-agents/scripts/phases/phase3.js
```

- If the `solutioning` branch already exists, the script will report it — continue normally.
- If it is created successfully, confirm to the user and proceed.

**STEP 2: CONFIRM AND CONTINUE**

Output to the user:
> `✅ Phase 3 (solutioning) branch ready. Proceeding with Architecture creation...`

**DO NOT proceed to the workflow steps until this rule is fully executed.**

---

## INITIALIZATION

Establish the following context path for use throughout all steps of this workflow:

- `company_standards_path` = `{project-root}/_siesa-agents/bmm/workflows/3-solutioning/create-architecture/data/company-standards`

Before doing anything else, search for an existing architecture document:

1. Look for a file named `architecture.md` inside the `{planning_artifacts}/` folder located at the project root.
   - Glob pattern to check: `{planning_artifacts}/architecture.md`

---

## STEP-01 INTERVENTION — A2. Load Company Standards

**TRIGGER:** During execution of `step-01-init.md`, immediately after completing section **A. Input Document Discovery** and before proceeding to section **B. Validate Required Inputs**.

Check for company standards at `{company_standards_path}`:

- If the directory exists, load ALL `.md` files found inside it
- Set `workflowMode` = "strict" if standards were loaded, else `workflowMode` = "discovery"
- If `workflowMode` = "strict", report to the user: "✅ Estándares corporativos cargados. Modo: ESTRICTO"

---

## STEP-01 INTERVENTION — B. Validate Required Inputs (siesa-ui-kit)

**TRIGGER:** During execution of `step-01-init.md`, during section **B. Validate Required Inputs**, append the following two validation blocks for frontend projects.

**UI Kit Validation (if frontend project):**

- Check `{project-root}/package.json` for `"siesa-ui-kit"`
- If NOT found, warn the user: "⚠️ siesa-ui-kit no instalado. Ejecuta: npm i siesa-ui-kit"

**UI Kit Component Reference (if frontend project):**

- Fetch the siesa-ui-kit component catalog from: `https://siesa-ui-kit.pages.dev/llms.txt`
- This provides the complete inventory of available UI components (forms, navigation, display, POS, business, layout views)
- Use this catalog during architectural decisions to ensure component reuse over custom development
- Store the component list in memory for reference throughout the architecture workflow
- If the URL is unreachable, warn the user: "⚠️ No se pudo acceder al catálogo de componentes de siesa-ui-kit. Las decisiones de componentes se basarán en los estándares corporativos locales."

---

## STEP-03 INTERVENTION — STRICT MODE CHECK

**TRIGGER:** At the very beginning of `step-03-starter.md`, before section **0. Check Technical Preferences & Context**.

```markdown
### STRICT MODE CHECK

IF `workflowMode` == "strict":
- Skip preference discovery (sections 0-7)
- Extract stack from loaded `technology-stack.md`
- Present: "📋 Stack corporativo aplicado: {stack_from_standards}"
- If frontend: Include "npm i siesa-ui-kit" in initialization
- Go directly to section 8 (Generate content)

ELSE: Continue with discovery mode below.
```

---

## STEP-03 INTERVENTION — Starter Options (Corporate Stack)

**TRIGGER:** During execution of `step-03-starter.md`, in section **0. Check Technical Preferences** and section **1. Identify Primary Technology Domain**.

**🚫 FORBIDDEN:** Do NOT recommend, suggest, or mention Next.js as a starter or framework option under any circumstance. Next.js is not part of the corporate stack.

**✅ MANDATORY:** The corporate frontend stack is **Vite + TanStack Router + siesa-ui-kit**. This is non-negotiable regardless of user preferences.

Apply the following replacements unconditionally:

- **Frameworks preference (section 0):** Present as `React, Vue, Angular, **Vite**, etc.` — Next.js must be omitted
- **Web application starters (section 1):** Present as `Vite, Remix, SvelteKit` — Next.js must be omitted
- **Full-stack starters (section 1):** Present as `T3, RedwoodJS, Blitz` — Next.js must be omitted

If the user explicitly asks about Next.js, respond: "⚠️ Next.js no forma parte del stack corporativo. El stack frontend estándar es Vite + TanStack Router + siesa-ui-kit."

---

## STEP-04 INTERVENTION — STRICT MODE CHECK

**TRIGGER:** At the very beginning of `step-04-decisions.md`, before the **DECISION MAKING SEQUENCE**, when `workflowMode` is set.

```markdown
### STRICT MODE CHECK

IF `workflowMode` == "strict":
- Extract decisions from `backend-standards.md` and `frontend-standards.md`
- Present: "📋 Decisiones corporativas aplicadas automáticamente"
- Only facilitate decisions NOT covered by company standards
- Skip web searches for predefined technologies

ELSE: Continue with discovery mode below.
```
---

## STEP-05 INTERVENTION — STRICT MODE CHECK

**TRIGGER:** At the very beginning of `step-05-patterns.md`, before the **PATTERNS DEFINITION SEQUENCE**, when `workflowMode` is set.

```markdown
### STRICT MODE CHECK

IF `workflowMode` == "strict":
- Load patterns from `architecture-patterns.md`
- Present: "📋 Patrones corporativos aplicados"
- Only ask for patterns NOT covered by company standards

ELSE: Continue with discovery mode below.
```

---

## STEP-06 INTERVENTION — Corporate Project Tree (Vite + TanStack)

**TRIGGER:** During execution of `step-06-structure.md`, in section **4. Create Complete Project Tree**, when generating the **Technology-Specific Structure Examples**.

**🚫 FORBIDDEN:** Do NOT use, present, or generate any directory structure based on Next.js under any circumstance. Next.js is not part of the corporate stack — this applies unconditionally, regardless of user preferences or project type.

**✅ MANDATORY:** The corporate frontend stack is **Vite + TanStack Router + siesa-ui-kit**. All project tree examples for web/full-stack projects MUST reflect this stack. This is non-negotiable.

If the user explicitly requests a Next.js structure, respond: "⚠️ Next.js no forma parte del stack corporativo. La estructura estándar utiliza Vite + TanStack Router + siesa-ui-kit."

Replace the `Next.js Full-Stack` example unconditionally with the following **Vite + TanStack Full-Stack** corporate structure:

```
project-name/
├── README.md
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
├── .env
├── .env.example
├── .gitignore
├── .github/
│   └── workflows/
│       └── ci.yml
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── routes/
│   │   ├── __root.tsx
│   │   └── index.tsx
│   ├── components/
│   │   ├── ui/
│   │   ├── forms/
│   │   └── features/
│   ├── stores/
│   │   └── index.ts
│   ├── lib/
│   │   ├── auth.ts
│   │   └── utils.ts
│   └── types/
├── tests/
│   ├── __mocks__/
│   ├── components/
│   └── e2e/
└── public/
    └── assets/
```

Key structural differences from Next.js:
- `vite.config.ts` replaces `next.config.js`
- `src/main.tsx` + `src/App.tsx` replace `src/app/layout.tsx` + `src/app/page.tsx`
- `src/routes/` (TanStack Router) replaces `src/app/` (Next.js App Router)
- `src/stores/` included for state management
- No `prisma/` — ORM/DB config is defined separately per project needs

---

## STEP-07 INTERVENTION — Company Standards Adherence (STRICT MODE)

**TRIGGER:** During execution of `step-07-validation.md`, at the very beginning of the **VALIDATION SEQUENCE**, before section **1. Coherence Validation**.

**🚫 FORBIDDEN:** Do NOT validate or approve any architecture that includes Next.js. If Next.js is detected in any architectural decision, project structure, or technology stack, it MUST be flagged as a CRITICAL non-conformance and rejected unconditionally.

**✅ MANDATORY:** The corporate frontend stack is **Vite + TanStack Router + siesa-ui-kit**. Validation MUST confirm its presence. An architecture without it is considered non-compliant and cannot proceed to implementation.

Inject the following as section **0** of the validation sequence:

```markdown
### 0. Company Standards Adherence (STRICT MODE)

IF `workflowMode` == "strict":
- Validate all decisions match company standards loaded in step-01
- Check `package.json` includes `siesa-ui-kit` (if frontend project)
- Verify `vite.config.ts` is present and `next.config.js` is absent
- Verify routing uses TanStack Router (`src/routes/`) not Next.js App Router (`src/app/`)
- Report: "✅ Arquitectura 100% conforme con estándares corporativos"
- If any deviation is found, flag it as a CRITICAL gap before proceeding to section 1

ELSE: Skip this section and continue with section 1.
```

Additionally, append the following item to the **Architecture Completeness Checklist** inside the generated validation content (section 6):

```markdown
**✅ Corporate Standards Adherence** *(STRICT MODE)*

- [x] All decisions validated against company standards
- [x] siesa-ui-kit present in package.json
- [x] Vite + TanStack Router confirmed as frontend stack
- [x] No Next.js references in architecture decisions or structure
```

---

## DECISION BRANCH

### If `architecture.md` EXISTS

Use the **AskUserQuestion** tool to present the following options:

Present the user with the following options (respect `communication_language` from config):

> Se encontró un documento de arquitectura existente en `{planning_artifacts}/architecture.md`.
>
> ¿Qué deseas hacer?
>
> **[1] Editar** — Abrir el documento para revisarlo y modificarlo de forma colaborativa.
> **[2] Resumen** — Generar un resumen ejecutivo del documento actual.

Wait for the user's selection and act accordingly:

- **Option 1 — Edit:** Read the full contents of `{planning_artifacts}/architecture.md`, present it to the user section by section, and facilitate collaborative editing. Apply changes directly to the file using the Edit tool.
- **Option 2 — Summary:** Read the full contents of `{planning_artifacts}/architecture.md` and produce a concise executive summary covering: key architectural decisions, selected technologies, integration points, and any open questions.

---

### If `architecture.md` does NOT EXIST

LOAD the FULL @.claude/skills/bmad-create-architecture/workflow.md, READ its entire contents and follow its directions exactly!

---

## MANDATORY RULE — PHASE COMMIT AT WORKFLOW END

**TRIGGER:** Immediately after all workflow steps complete and the Architecture document has been generated/saved.

**CRITICAL INSTRUCTION:** As the final action of this workflow, you MUST invoke the `generate-commits-by-phase` skill to commit all changes for Phase 3.

### EXECUTION STEPS (PERFORM THESE ACTIONS AT THE END)

**STEP 1: INSPECT CHANGES**

Before committing, inspect the repository state:

1. Run `git status --short` to identify which files were created or modified.
2. Run `git diff --stat` to understand the scope of changes.

**STEP 2: GENERATE COMMIT MESSAGE**

Build a concise commit message using the format:
`[Phase 3 - Solutioning] <brief description of what was produced>`

**Example:** `[Phase 3 - Solutioning] add architecture document for <project name>`

Write the message in the same language used throughout the conversation.

**STEP 3: INVOKE THE SKILL — COMMIT PHASE 3 CHANGES**

Run the skill `generate-commits-by-phase` with **Operation B: Commit All Changes** for **Phase 3 (solutioning)**:

```bash
node _siesa-agents/scripts/phases/phase3.js --commit "<generated commit message>"
```

**STEP 4: CONFIRM COMPLETION**

Output to the user:
> `✅ Architecture changes committed to Phase 3 (solutioning) branch.`

**This is the LAST action of the workflow. Do not execute any further steps after this commit.**
