# Templates — sa-user-guide-builder

All generated content is Spanish. Placeholders in `{curly braces}` are resolved at generation time.

## Table of contents

1. [`_guide-manifest.yaml`](#_guide-manifestyaml)
2. [`index.md`](#indexmd)
3. [`01-introduccion.md`](#01-introduccionmd)
4. [`02-primeros-pasos.md`](#02-primeros-pasosmd)
5. [Thematic chapter file](#thematic-chapter-file)
6. [Shared tail files (troubleshooting / FAQ / glossary)](#shared-tail-files)

---

## `_guide-manifest.yaml`

Internal state file. Never linked from the guide, never shown to the end user.

```yaml
project_name: "{Project Name}"
created: "{YYYY-MM-DD}"
last_updated: "{YYYY-MM-DD}"
files:
  - index.md
  - 01-introduccion.md
  - 02-primeros-pasos.md
  - 03-{tema-1}.md
  # ... every file of the guide, in order
features:
  - feature: 1
    slug: "calendar"                    # from the epic source filename: epic-feat-{F}-{slug}.md
    title: "Calendario"
    chapter_file: "03-calendario.md"
    documented_date: "{YYYY-MM-DD}"
    documented_at_commit: "{full git SHA of HEAD when documented}"
    epics_documented: ["epic-1-1", "epic-1-2", "epic-1-3", "epic-1-4"]   # only the epics that were `done` in sprint-status.yaml
    sources:
      - "_bmad-output/planning-artifacts/epics/epic-feat-1-calendar.md"  # from epic-{F}-{E}-source
      - "_bmad-output/planning-artifacts/prd/feature-calendar.md"        # only if it exists
    story_ids: ["1-1.01", "1-1.02", "1-2.01"]   # sprint-status format {F}-{E}.{HH} — used to filter git log on re-documentation
```

`documented_at_commit`, `epics_documented` and `story_ids` are what make the re-documentation diff and the "new done epics" detection possible; fill them for every feature, every time.

---

## `index.md`

```markdown
---
project: {project_name}
generated_date: {YYYY-MM-DD}
last_updated: {YYYY-MM-DD}
audience: Usuario final no técnico
type: indice-guia-usuario
---

# Guía de Usuario de {Proyecto}

Manual de usuario final. Esta guía reúne, de forma coherente, toda la documentación de uso del sistema.

## ¿Qué es {Proyecto}?

{2-3 frases. Qué hace y para quién es. Sin términos técnicos.}

## Contenido

1. [Introducción](01-introduccion.md)
2. [Primeros Pasos](02-primeros-pasos.md)
3. [{Capítulo temático 1}](03-{tema-1}.md)
4. [{Capítulo temático 2}](04-{tema-2}.md)
{...}
N. [Solución de Problemas](NN-solucion-de-problemas.md)
N. [Preguntas Frecuentes](NN-preguntas-frecuentes.md)
N. [Glosario](NN-glosario.md)
```

---

## `01-introduccion.md`

```markdown
---
project: {project_name}
chapter: Introducción
generated_date: {YYYY-MM-DD}
audience: Usuario final no técnico
sources:
  - {source-path-1}
---

[⬅️ Índice](index.md)

# Introducción

## ¿Qué es {Proyecto}?

{2-3 párrafos: qué hace, qué problema resuelve, valor para el usuario.}

## ¿Para quién es esta guía?

{1 párrafo. Perfil del lector: profesional de negocio cómodo con aplicaciones, sin perfil técnico.}

## Cómo usar esta guía

{Estructura de la guía y cómo navegar entre capítulos.}

**Convenciones:**
- 📸 **[Screenshot: ID — Descripción]**: lugar donde irá una captura de pantalla
- ⚠️ **Advertencia**: información importante antes de realizar una acción
- 💡 **Tip**: consejo útil

---
[Índice](index.md) · [Siguiente ➡️](02-primeros-pasos.md)
```

---

## `02-primeros-pasos.md`

Access, login and navigation live here **once** — chapters link here instead of repeating it.

```markdown
---
project: {project_name}
chapter: Primeros Pasos
generated_date: {YYYY-MM-DD}
audience: Usuario final no técnico
sources:
  - {source-path-1}
---

[⬅️ Índice](index.md)

# Primeros Pasos

## Acceso al sistema

{Pasos numerados: URL/aplicación, inicio de sesión.}

📸 [Screenshot: UI_LOGIN — Pantalla de inicio de sesión]

## Navegación general

{Cómo está organizada la pantalla principal, en lenguaje visual simple.}

📸 [Screenshot: UI_DASHBOARD — Vista general]

```mermaid
flowchart LR
    A[Iniciar sesión] --> B[Pantalla principal]
    B --> C[{Módulo 1}]
    B --> D[{Módulo 2}]
```

## Índice de capturas de este capítulo

| ID | Descripción | Estado |
|----|-------------|--------|
| UI_LOGIN | Pantalla de inicio de sesión | Pendiente |
| UI_DASHBOARD | Vista general | Pendiente |

---
[⬅️ Anterior](01-introduccion.md) · [Índice](index.md) · [Siguiente ➡️](03-{tema-1}.md)
```

---

## Thematic chapter file

One file per thematic chapter (`03-{tema}.md`, `04-{tema}.md`, …). Groups one or more related features.

```markdown
---
project: {project_name}
chapter: {Nombre del capítulo}
generated_date: {YYYY-MM-DD}
last_updated: {YYYY-MM-DD}
audience: Usuario final no técnico
features: [{F1}, {F4}]
sources:
  - {source-path-1}
  - {source-path-2}
---

[⬅️ Índice](index.md)

# {Nombre del Capítulo}

{1-2 frases: qué cubre este capítulo y cuándo lo necesitas.}

## {Funcionalidad 1}

### ¿Qué es?
{Un párrafo. Descripción simple.}

### ¿Para qué sirve?
{El beneficio práctico para el usuario.}

### ¿Cómo se usa?
1. {Acción clara por paso.}
2. ⚠️ {Advertencia en línea justo antes del paso riesgoso, si aplica.}
3. {...}

📸 [Screenshot: {FEATURE_ID}_{PASO} — Descripción]

{Si el flujo tiene decisiones o ramas, incluye un diagrama con labels en español:}

```mermaid
flowchart TD
    Inicio --> Paso1[{Acción 1}]
    Paso1 --> Decision{{"¿Condición?"}}
    Decision -->|Sí| Paso2[{Acción 2}]
    Decision -->|No| Fin
    Paso2 --> Fin
```

## {Funcionalidad 2}
{misma estructura}

## Índice de capturas de este capítulo

| ID | Descripción | Estado |
|----|-------------|--------|
| {ID} | {Descripción} | Pendiente |

---
[⬅️ Anterior]({archivo-anterior}.md) · [Índice](index.md) · [Siguiente ➡️]({archivo-siguiente}.md)
```

---

## Shared tail files

### `NN-solucion-de-problemas.md`

Merged from ALL features, deduplicated, grouped by symptom the user experiences (not by feature).

```markdown
[⬅️ Índice](index.md)

# Solución de Problemas

## {Problema en palabras del usuario}

**Qué ves:** {síntoma}
**Qué hacer:**
1. {paso}
2. {paso}

## Mensajes comunes

| Mensaje que aparece | Qué significa | Qué hacer |
|---|---|---|
| {mensaje} | {significado simple} | {acción} |
```

### `NN-preguntas-frecuentes.md`

Merged FAQ, no repeated questions, grouped by topic. Format: `**P:** … / **R:** …`. When an answer needs detail, link to the relevant chapter instead of repeating it.

### `NN-glosario.md`

Alphabetical, one plain-Spanish definition per term. Every term that appears in more than one chapter belongs here; chapters use the term and rely on the glossary rather than redefining it.

All three tail files carry the same frontmatter shape as chapters (with merged `sources:`) and end with the prev/next/index navigation footer.
