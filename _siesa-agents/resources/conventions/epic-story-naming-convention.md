# Convención de Nomenclatura para Épicas e Historias

> **Fuente centralizada.** Todo workflow, task o skill que genere, shardee o referencie épicas e historias DEBE seguir esta convención. Referenciar este archivo como:
> `@_siesa-agents/resources/conventions/epic-story-naming-convention.md`

## Objetivo

Definir un estándar de numeración que vincule cada épica e historia con su feature de origen, garantizando trazabilidad y unicidad global en todo el proyecto. Cada ID es auto-descriptivo: al leer `16-3.02` se sabe inmediatamente que pertenece al Feature 016, Épica 3, Historia 02.

---

## 1. Formato de IDs

### Épicas

```
{NNN}-{E}
```

| Componente | Descripción | Ejemplo |
|------------|-------------|---------|
| `NNN` | Número del feature (sin ceros a la izquierda) | `16` |
| `E` | Número secuencial de la épica dentro del feature | `1`, `48`, `56` |

**Ejemplos:** `16-1`, `16-48`, `83-1`

### Historias

```
{NNN}-{E}.{HH}
```

| Componente | Descripción | Ejemplo |
|------------|-------------|---------|
| `NNN` | Número del feature (sin ceros a la izquierda) | `16` |
| `E` | Número de la épica dentro del feature | `1`, `48` |
| `HH` | Número secuencial de la historia (con cero a la izquierda si < 10) | `01`, `12` |

**Ejemplos:** `16-1.01`, `16-48.02`, `83-3.05`

### Acceptance Criteria de épica

```
AC-E{NNN}-{E}.{X}
```

**Ejemplos:** `AC-E16-49.1`, `AC-E16-56.5`

---

## 2. Ejemplo Visual Completo

```
feat-016 — Proyecciones Financieros Segmentos

    Epic 16-1: Company Retrieval Feature
        Historia 16-1.01: Establish Company Domain & Schema
        Historia 16-1.02: List Companies Endpoint
        Historia 16-1.03: Get & Search Endpoints

    Epic 16-2: Operation Center Core Availability
        Historia 16-2.01: Domain Entity & DB Schema
        Historia 16-2.02: Read-Only Repository
```

---

## 3. Nombres de Archivo por Artefacto

| Artefacto | Ubicación | Patrón |
|-----------|-----------|--------|
| Épicas consolidadas (shard por feature) | `planning-artifacts/epics/` | `epic-feat-{NNN}-{slug}.md` |
| Stories | `implementation-artifacts/stories/` | `story-{NNN}-{E}.{HH}-{slug}.md` |
| Reviews | `implementation-artifacts/reviews/` | `review-{NNN}-{E}.{HH}-{slug}.md` |

**Ejemplos:**
- `epic-feat-16-measurement-units.md`
- `story-16-1.01-establish-company-domain-schema.md`
- `review-16-1.01-company-domain-schema.md`

---

## 4. Uso del ID en el Contenido

### Encabezados en el documento de épicas

```markdown
### Epic 16-1: Company Retrieval Feature
#### Story 16-1.01: Establish Company Domain & Schema
```

### Rangos de épicas (frontmatter, secciones, tablas)

```markdown
activeEpics: "16-49 to 16-56"
## §4.2 Accounting Infrastructure (Epics 16-1 – 16-4)
```

### Título de una story individual

```markdown
# Story 16-1.01: Establish Company Domain & Schema
```

### IDs en YAML (`sprint-status.yaml`)

```yaml
- id: "16-1"          # épica — SIEMPRE entre comillas (contiene guión)
  stories:
    - id: "16-1.01"
      file: "story-16-1.01-establish-company-domain-schema.md"
```

### Labels de Acceptance Criteria dentro de una story

```markdown
1. **Entity Definition:** ... [AC: 16-1.01.1]
```

---

## 5. Reglas

1. **El número del feature (`NNN`) se toma del PRD** correspondiente (ej: `feat-016` → `16`, `feat-083` → `83`). Se escribe sin ceros a la izquierda en los IDs.
2. **La numeración de épicas (`E`) es secuencial dentro de cada feature**, comenzando en `1`. NO es un consecutivo global del documento: el prefijo `{NNN}-` garantiza la unicidad global.
3. **La numeración de historias (`HH`) es secuencial dentro de cada épica**, comenzando en `01` (con cero a la izquierda para valores < 10).
4. **No se reutilizan números** de épicas o historias eliminadas.
5. **Los IDs en YAML deben ir entre comillas** (`"16-1"`) ya que contienen guión.
6. **Las referencias posicionales internas** (`AC: 1, 2, 3` dentro de subtasks de la misma story) **no se modifican** — solo usan el formato completo las referencias con ID de épica/historia (`{NNN}-{E}` o `{NNN}-{E}.{HH}`).
7. **Consistencia total:** la convención aplica a todos los artefactos (épicas, stories, reviews, sprint-status, referencias cruzadas), no solo a archivos individuales.
