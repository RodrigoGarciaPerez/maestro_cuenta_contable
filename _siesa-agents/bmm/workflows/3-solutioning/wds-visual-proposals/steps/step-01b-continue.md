---
name: 'step-01b-continue'
description: 'Reanuda una ejecución previa del workflow de propuestas visuales a partir del estado WDS guardado'

workflow_path: '{project-root}/_siesa-agents/bmm/workflows/3-solutioning/wds-visual-proposals'
thisStepFile: '{workflow_path}/steps/step-01b-continue.md'
bridgeStep: '{workflow_path}/steps/step-02-bridge.md'
warmupStep: '{workflow_path}/steps/step-02b-kit-warmup.md'
scenariosStep: '{workflow_path}/steps/step-03-scenarios.md'
specsStep: '{workflow_path}/steps/step-04-specs.md'
prototypeStep: '{workflow_path}/steps/step-05-prototype.md'
handoffStep: '{workflow_path}/steps/step-06-handoff.md'
wds_validate: '{project-root}/_siesa-agents/wds/scripts/wds-validate.js'
---

# Step 1b: Reanudación

## STEP GOAL

Detectar dónde quedó la generación previa de propuestas visuales y reanudar en el paso correcto, sin rehacer trabajo ya hecho.

## MANDATORY EXECUTION RULES

- 📖 Read the complete step file before acting
- 🚫 NEVER overwrite existing WDS artifacts — append/continue only
- ✅ Speak in `{communication_language}`

## RESUME SEQUENCE

### 1. Read the WDS State

Read `{design_artifacts}/_progress/wds-project-outline.yaml` and `{design_artifacts}/_progress/00-design-log.md` (if present). Extract phase status and the "Current" task.

### 2. Assess What Exists

Check, under `{design_artifacts}`:

| Evidence | Means stage complete |
|---|---|
| `A-Product-Brief/product-brief.md` + `B-Trigger-Map/trigger-map.md` | Bridge (step-02) done |
| `_kit-playground/` (clon BaseFrontend) + `_kit-playground/kit-grounding.md` | Kit Warm-up (step-02b) done |
| `C-UX-Scenarios/<scenario>/README.md` + page folders | Scenarios (step-03) done |
| Page specs pass `node {wds_validate} --all --output {design_artifacts}` | Specs (step-04) done |
| Módulos del dominio en `_kit-playground/src/modules/` + screenshots `-real.png` | Prototype (step-05) done |
| `proposal-index.md` present | Handoff (step-06) done |

### 3. Present Resume Menu (HALT)

```
🔁 Encontré una ejecución previa de propuestas visuales.
Estado: {resumen del outline}

¿Cómo continúo?
[R] Reanudar donde quedó ({siguiente paso detectado})
[E] Ir a un paso específico (bridge / kit-warmup / scenarios / specs / prototype / handoff)
[N] Empezar de cero (conservará los archivos existentes; pediré confirmación antes de sobrescribir)
[X] Cancelar
```

HALT and wait.

### 4. Route

Load and execute the chosen step file:
- bridge → `{bridgeStep}`
- kit-warmup → `{warmupStep}`
- scenarios → `{scenariosStep}`
- specs → `{specsStep}`
- prototype → `{prototypeStep}`
- handoff → `{handoffStep}`

Read the chosen file fully before executing.

---

## 🚨 SUCCESS / FAILURE

✅ Correct stage detected and resumed without redoing finished work.
❌ Re-running the bridge over existing artifacts, or overwriting specs without confirmation.
