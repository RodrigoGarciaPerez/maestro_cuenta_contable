---
name: 'step-03-scenarios'
description: 'Deriva escenarios UX y páginas desde las épicas/historias usando los scripts scaffold de WDS'

workflow_path: '{project-root}/_siesa-agents/bmm/workflows/3-solutioning/wds-visual-proposals'
thisStepFile: '{workflow_path}/steps/step-03-scenarios.md'
nextStepFile: '{workflow_path}/steps/step-04-specs.md'

wds_scripts: '{project-root}/_siesa-agents/wds/scripts'
init_scenario: '{wds_scripts}/wds-init-scenario.js'
init_page: '{wds_scripts}/wds-init-page.js'
nav: '{wds_scripts}/wds-nav.js'
---

# Step 3: Escenarios y Páginas (Phase 3 WDS)

## STEP GOAL

Convertir cada épica/historia del alcance en la estructura de escenarios y páginas de WDS, usando EXCLUSIVAMENTE los scripts scaffold (nunca markdown a mano). Salida bajo `{design_artifacts}/C-UX-Scenarios/`.

## MANDATORY EXECUTION RULES

- 🧩 NEVER write the scenario/page markdown by hand — use the scripts
- 📖 Read this entire file first
- ✅ Speak in `{communication_language}`

## MAPPING MODEL

```
Épica            → Escenario WDS   (un flujo de usuario)
Historia         → Página WDS      (una pantalla del flujo)
Criterio (AC)    → Success Criteria de la página
Orden de historias → numeración de páginas (01, 02, ...)
```

## EXECUTION SEQUENCE

### 1. Plan the Scenarios (HALT for confirmation)

From the in-scope epics, propose the scenario/page breakdown:

```
Propuesta de escenarios:
1. "01 <Épica A>"  → páginas: 01 <Historia> · 02 <Historia> · ...
2. "02 <Épica B>"  → páginas: ...

[C] Confirmar y generar la estructura
[E] Ajustar el desglose
```

HALT. Group stories that clearly belong to the same flow; split very large epics into multiple scenarios if needed. Keep page count realistic for a proposal.

### 2. Create Each Scenario

For each confirmed scenario:

```bash
node {init_scenario} \
  --scenario "NN <Nombre del escenario>" \
  --description "<flujo en una frase, en español>" \
  --output {design_artifacts}
```

### 3. Create Each Page

For each story/screen in the scenario:

```bash
node {init_page} \
  --page "NN <Nombre de la página>" \
  --scenario "NN <Nombre del escenario>" \
  --platform "Web" \
  --visibility "<Public|Authenticated>" \
  --output {design_artifacts}
```

Choose `--platform` from the architecture (default "Web"; "Mobile web" if the PRD targets mobile). Choose `--visibility` from whether the story is pre/post login.

### 4. Wire Navigation

After all pages of a scenario exist:

```bash
node {nav} --scenario "NN <Nombre del escenario>" --output {design_artifacts}
```

Or, once everything is created: `node {nav} --all --output {design_artifacts}`.

### 5. Record Source Traceability

For each created page, note in memory (used in step-04 and step-06) the originating `[Source: <Épica> / <Historia> / FR-x]` so every spec and proposal traces back to planning.

### 6. Update Log & Proceed

Update `{design_artifacts}/_progress/00-design-log.md` "Current" to "Phase 4 — poblar page-specs". Load and execute `{nextStepFile}`.

---

## 🚨 SUCCESS / FAILURE

✅ Cada escenario y página creados vía scripts; navegación cableada; trazabilidad a épicas/historias registrada.
❌ Escribir specs a mano; páginas sin orden numérico; perder el vínculo con las historias de origen.
