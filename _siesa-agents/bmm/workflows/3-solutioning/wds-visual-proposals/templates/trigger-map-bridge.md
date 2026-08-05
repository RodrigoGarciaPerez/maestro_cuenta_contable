---
type: wds-trigger-map
status: bridged-from-planning
source: siesa-planning-bridge
generated_date: ""
source_files: []
stepsCompleted: []
---

# Trigger Map — {{project_name}}

> Prerequisito de Fase 2 (WDS) generado desde el PRD + épicas. Mapea la psicología del usuario a los objetivos de negocio. Es lo que Freya usa para crear escenarios.

## Personas

> Una persona por archivo: `B-Trigger-Map/NN-persona-<nombre>-<arquetipo>.md`. Nombres aliterados (ej. "Carla la Cajera"). Aquí va el resumen.

| Persona | Arquetipo | Awareness stage | Archivo |
|---|---|---|---|
| {{persona_1_name}} | {{persona_1_archetype}} | {{persona_1_awareness}} | {{persona_1_file}} |

## Driving Forces (por persona)

### {{persona_1_name}}

**Fuerzas positivas** (deseos, aspiraciones):
- {{positive_1}}

**Fuerzas negativas** (miedos, frustraciones):
- {{negative_1}}

[Source: {{prd_pains_gains_source}}]

## Business Goals ↔ Triggers

| Objetivo de negocio | Trigger del usuario | Persona |
|---|---|---|
| {{biz_goal_1}} | {{trigger_1}} | {{persona_ref_1}} |

[Source: {{prd_goals_source}}]

## Feature Impact

> Detalle completo en `B-Trigger-Map/feature-impact.md` (épica/feature × persona × driving force).

| Épica / Feature | Persona | Driving force | Impacto |
|---|---|---|---|
| {{feature_1}} | {{persona_ref}} | {{force}} | {{impact}} |

[Source: {{epics_source}}]

---

_Provenance: derivado de los archivos en `source_files`. Marcar `⚠️ [Asunción — confirmar]` donde el planning no lo especifica._
