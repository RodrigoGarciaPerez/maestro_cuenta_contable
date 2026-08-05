---
name: 'step-02-bridge'
description: 'Traduce los artefactos de planning de SIESA a la fundación estratégica que WDS/Freya exige: Product Brief, Trigger Map, personas, tokens y project outline'

workflow_path: '{project-root}/_siesa-agents/bmm/workflows/3-solutioning/wds-visual-proposals'
thisStepFile: '{workflow_path}/steps/step-02-bridge.md'
nextStepFile: '{workflow_path}/steps/step-02b-kit-warmup.md'

productBriefTemplate: '{workflow_path}/templates/product-brief-bridge.md'
triggerMapTemplate: '{workflow_path}/templates/trigger-map-bridge.md'
base_ux_spec: '{project-root}/_siesa-agents/resources/ux-ui/ux-design-specification.md'

# WDS guides to honor while writing the foundation
freya_strategic_guide: '{project-root}/_siesa-agents/wds/data/agent-guides/freya/strategic-design.md'
saga_existing_materials: '{project-root}/_siesa-agents/wds/data/agent-guides/saga/working-with-existing-materials.md'
wds_glossary: '{project-root}/_siesa-agents/wds/data/wds-glossary.md'
---

# Step 2: Puente Estratégico (Planning → WDS)

## STEP GOAL

Producir, a partir de los artefactos de planning ya hechos, los prerequisitos EXACTOS que Freya valida antes de diseñar:

1. `{design_artifacts}/A-Product-Brief/product-brief.md`
2. `{design_artifacts}/B-Trigger-Map/trigger-map.md` (+ personas + feature-impact)
3. Semilla de tokens/decisiones visuales desde la UX spec (para fidelidad de marca)
4. `{design_artifacts}/_progress/wds-project-outline.yaml` y `_progress/00-design-log.md`

## MANDATORY EXECUTION RULES

- 📖 Read this entire file first
- 🧭 Load `{saga_existing_materials}` — usa el patrón "import existing materials": referenciar → validar vigencia → llenar huecos → sintetizar. NO inventes; deriva todo del planning.
- 🧠 Load `{freya_strategic_guide}` — el Product Brief y el Trigger Map deben quedar en términos que Freya pueda usar (golden circle WHY→HOW→WHAT, driving forces, awareness stages).
- 📚 Load `{wds_glossary}` para respetar nombres/estructura de artefactos WDS.
- 🇪🇸 Comunicación en `{communication_language}`; el contenido de documentos sigue `{document_output_language}`, PERO el texto de UI de ejemplo siempre en español.

## EXECUTION SEQUENCE

### 1. Map PRD → Product Brief

Read the PRD artifacts from the step-01 inventory. Using `{productBriefTemplate}`, populate:

| WDS Product Brief field | Source in SIESA planning |
|---|---|
| Vision / WHY | PRD problem statement, goals, value proposition |
| Target users | PRD user segments / personas section |
| Business goals & KPIs | PRD objectives / success metrics |
| Scope & constraints | PRD scope + architecture constraints |
| Content language / tone | UX spec voice (default: español, tono corporativo Siesa) |
| Visual direction | UX spec tokens (color primario `#0e79fd`, tipografía Inter, etc.) |

Write to `{design_artifacts}/A-Product-Brief/product-brief.md`. Add a provenance footer listing the source files. Where the PRD is silent, mark `⚠️ [Asunción — confirmar]` and ask the user before finalizing.

### 2. Map PRD + Epics → Trigger Map & Personas

Using `{triggerMapTemplate}`:

- **Personas:** derive from PRD user segments. Use alliterative names per WDS convention (e.g. "Carla la Cajera"). One file each: `{design_artifacts}/B-Trigger-Map/NN-persona-<nombre>-<arquetipo>.md`.
- **Driving forces:** map each persona's positive forces (wishes, aspirations) and negative forces (fears, frustrations) from the PRD pains/gains and epic goals.
- **Awareness stage** per persona (Unaware → … → Most Aware) inferred from the product context.
- **Feature impact:** build `{design_artifacts}/B-Trigger-Map/feature-impact.md` cross-referencing each in-scope epic/feature × persona × driving force.

Write the main `{design_artifacts}/B-Trigger-Map/trigger-map.md`.

### 3. Seed Visual Foundation from UX Spec

Read `{base_ux_spec}` and the project-specific `ux-design-specification.md` (if found in step-01). Extract into a short note `{design_artifacts}/A-Product-Brief/visual-direction.md`:
- Color tokens (primary/secondary/tertiary scales)
- Typography (Inter), spacing scale, dark mode availability
- Component strategy summary (siesa-ui-kit first)

This note is what step-05 uses to keep prototypes brand-faithful.

### 4. Write the WDS Project Outline & Design Log

Create `{design_artifacts}/_progress/wds-project-outline.yaml` so Freya's activation recognizes the project:

```yaml
project_name: {project_name}
methodology_version: wds-v6
source: siesa-planning-bridge
phases:
  "1-product-brief": complete
  "2-trigger-map": complete
  "3-ux-scenarios": pending
  "4-ux-design": pending
scope: {scope from step-01}
siesa_uikit_package: {resolved package name}
```

Initialize `{design_artifacts}/_progress/00-design-log.md` with a "Current" table pointing to "Phase 3 — generar escenarios".

### 5. Review Gate (HALT)

Present a concise summary of the generated foundation (personas, driving forces, visual direction) and ask:

```
He construido la base estratégica WDS desde tu planning:
- Product Brief ✅   - Trigger Map + {n} personas ✅   - Dirección visual ✅

[C] Continuar al Kit Warm-up (grounding del UI kit real) y luego a escenarios
[E] Editar algo de la base antes de continuar
[X] Detener aquí (la base queda lista para usar /freya manualmente)
```

HALT. On `C`, update the design log and load+execute `{nextStepFile}` (Kit Warm-up — step-02b).

---

## 🚨 SUCCESS / FAILURE

✅ product-brief.md, trigger-map.md, personas, visual-direction.md y wds-project-outline.yaml creados, todos trazables al planning.
❌ Inventar personas/objetivos sin fuente; omitir el outline (Freya no reconocería el proyecto); escribir UI de ejemplo en inglés.
