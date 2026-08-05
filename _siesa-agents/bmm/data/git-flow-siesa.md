# Protocolo de Git: Creación de Ramas y Commits - SiesaTeams

Este documento establece el flujo obligatorio para la creación de ramas y el estándar de mensajes de commit para asegurar el cumplimiento de la gobernanza.

---

## 1. Validación de Rama Padre (Feature)
Para cualquier desarrollo de funcionalidad (**feature**), la rama de origen debe ser estrictamente `develop`.

**Procedimiento del Agente:**
1. Validar que se encuentra en: `develop`.
2. Ejecutar: `git checkout develop && git pull origin develop`.
3. Confirmar que no hay cambios pendientes antes de ramificar.

---

## 2. Nomenclatura de la Rama y worktree
La estructura del nombre debe seguir el formato:
`rama-padre-team-owner-rq-descripcion`.

Identificar el folder actual para usarlo en la generacion del worktree de la siguiente manera:
`git worktree add ../wt-{folder-name}/{folder-name}-{branch-name} -b {branch-name}`

**Parámetros Sugeridos:**
* **Rama Padre:** `develop`.
* **Team:** (Debe coincidir con un prefijo válido, ej: `legacy-erp-nomina`).
* **Owner:** `gaduranb` (Basado en el correo corporativo gaduranb@siesa.com).
* **RQ:** Número de requerimiento asignado.
* **Descripción:** Breve, en minúsculas y con guiones.

**Ejemplo de comando:**
`git worktree ../wt-erp-nomina/erp-nomina-develop-legacy-erp-nomina-gaduranb-rq1234-nueva-interfaz -b develop-legacy-erp-nomina-gaduranb-rq1234-nueva-interfaz`.

---

## 3. Estándar de Mensajes de Commit
Se adopta **Conventional Commits** enriquecido con trazabilidad obligatoria a **feature** y **épica**. Todo commit generado por un agente debe seguir EXACTAMENTE esta plantilla. Ningún campo se inventa: todos se derivan del `story_key` (ver Sección 6).

### 3.1. Plantilla obligatoria

```
<tipo>(<feature_scope>): <descripción>

Epic: <NNN>-<E> — <título de la épica>
Story: <NNN>-<E>.<HH> — <título de la historia>
```

| Parte | Valor |
| :--- | :--- |
| `<tipo>` | `feat` (nueva funcionalidad) o `fix` (corrección de bug). Ante la duda → `feat`. |
| `<feature_scope>` | **Feature** de origen. **Prioridad:** el código de sincronización con Jira `FEATURE_CODE_JIRA` (issue key real, ej: `PROY-123`) **si ya fue sincronizado**; si no, el fallback `feat-<NNN3>`. Ver Sección 6. |
| `Epic:` | **Épica** (trailer obligatorio): `<NNN>-<E>` + título literal de la épica. |
| `Story:` | Historia (trailer obligatorio): `<NNN>-<E>.<HH>` + título literal de la historia. |

- La **descripción** va en minúsculas, en imperativo y ≤ 72 caracteres.
- Los trailers `Epic:` y `Story:` son máquina-parseables (`git log --format=%(trailers)`); NO se omiten ni se reordenan.
- El `—` es un guión largo (em dash). Si no se conoce el título literal de la épica, usar solo `Epic: <NNN>-<E>` sin `— título` (NUNCA inventar un título).

### 3.2. Ejemplo — feature YA sincronizado con Jira (`FEATURE_CODE_JIRA=PROY-123`)

story_key `16-1.01`, épica `16-1: Company Retrieval Feature`. El scope usa el issue key de Jira:

```
feat(PROY-123): establecer dominio y esquema de company

Epic: 16-1 — Company Retrieval Feature
Story: 16-1.01 — Establish Company Domain & Schema
```

Comando:
```bash
git commit -m "feat(PROY-123): establecer dominio y esquema de company" \
           -m "Epic: 16-1 — Company Retrieval Feature" \
           -m "Story: 16-1.01 — Establish Company Domain & Schema"
```

### 3.3. Ejemplo — feature NO sincronizado (`FEATURE_CODE_JIRA=PENDING:...` o ausente → fallback)

story_key `83-3.05`. Al no haber issue key de Jira, el scope cae al fallback `feat-<NNN3>`:

```
fix(feat-083): corregir cálculo de nómina en rama legacy

Epic: 83-3 — Payroll Corrections
Story: 83-3.05 — Fix Overtime Rounding
```

---
## 4. Cambio de ramas
Para cambiar de rama se debe rastrear primero la ruta de la misma usando el listado del worktree `git worktree list`, una vez obtenida la ruta se cambia a la carpeta especifica de la rama que se necesita.

**Ejemplo de comando:**
comando:
`git worktree list`

resultado:
`C:/labs/siesaAgentsAlpha/siesaAgentsAlpha   7136248 [develop]`
`C:/labs/siesaAgentsAlpha/wt-erp-nomina/erp-nomina-develop-legacy-erp-nomina-gaduranb-rq1234-nueva-interfaz  86ed4a7 [develop-legacy-erp-nomina-gaduranb-rq1234-nueva-interfaz]`
`C:/labs/siesaAgentsAlpha/wt-erp-nomina/erp-nomina-develop-legacy-gaduranb-rq1235-metodos   d0ddac7 [develop-legacy-gaduranb-rq1235-metodos]`

cambio de rama:
`cd ../wt-erp-nomina/erp-nomina-develop-legacy-gaduranb-rq1235-metodos`

---
## 5. Reglas de Oro de Gobernanza
* **Todo en Minúsculas:** Los nombres de ramas y repositorios no deben contener mayúsculas.
* **Protección de Ramas:** `main` y `develop` están protegidas; el push directo está prohibido.
* **Cuando realizar commit** Los commits deberan hacerce por historia en el code review, especificamente cuando este en status done la historia.
* **Generacion de ramas** Las ramas se deben generar por epicas o por features nunca por historia.
* **Nota:** Esta automatización solo podrá crear las ramas como se indica y realizar push a las mismas en caso de ser necesario.

---
## 6. Derivación Determinista del Mensaje de Commit (Anti-Alucinación)

> El agente **NO inventa** feature ni épica: los **parsea** del `story_key`, que sigue la convención `@_siesa-agents/resources/conventions/epic-story-naming-convention.md` (`{NNN}-{E}.{HH}`).

**Regla de parseo del `story_key`** (ej: `16-1.01`):
- `NNN` = texto antes del **primer** `-` → `16` (el feature)
- `E` = texto entre el `-` y el `.` → `1` (la épica)
- `HH` = texto después del `.` → `01` (la historia)

### 6.1. Resolución de `<feature_scope>` (código Jira primero, doc como fallback)

El agente **DEBE** verificar primero si el feature ya fue sincronizado con Jira. Orden de prioridad:

1. **Buscar `FEATURE_CODE_JIRA`** con este orden de búsqueda (igual que el sync de épicas):
   1. En el **shard de la épica** (`planning-artifacts/epics/epic-feat-<NNN>-*.md`): primera línea `<!-- FEATURE_CODE_JIRA=... -->` o frontmatter YAML `FEATURE_CODE_JIRA:` / `FEATURE_ID:`.
   2. Si no está ahí → en el **shard del PRD** correspondiente (`prd/f<N>-*.md`).
2. **Evaluar el valor encontrado:**
   - Si existe y **NO** empieza con `PENDING:` (es un issue key real, ej: `PROY-123`) → **`<feature_scope>` = ese issue key.** (Feature YA sincronizado.)
   - Si vale `PENDING:...`, o no se encontró ningún `FEATURE_CODE_JIRA` → **`<feature_scope>` = `feat-<NNN3>`** (fallback documental).

> ⚠️ NUNCA usar el literal `PENDING:...` como scope. `PENDING` ⇒ fallback `feat-<NNN3>`.

**Tabla de fuentes** — cada campo tiene UNA fuente; si la fuente no existe, aplica la regla de "si falta":

| Campo | Fuente única | Si falta |
| :--- | :--- | :--- |
| `<tipo>` | `## Change Log` / naturaleza de la historia | usar `feat` |
| `<feature_scope>` | `FEATURE_CODE_JIRA` sincronizado (§6.1) → issue key real | fallback `feat-<NNN3>` |
| `NNN` | `story_key`, segmento antes del 1er `-` | ABORTAR: `story_key` inválido |
| `NNN3` | `NNN` con padding a 3 dígitos (`16`→`016`, `3`→`003`, `123`→`123`) | — |
| `E` | `story_key`, entre `-` y `.` | ABORTAR: `story_key` inválido |
| `HH` | `story_key`, después del `.` | ABORTAR: `story_key` inválido |
| título épica | H2/H3 del epic file (`### Epic <NNN>-<E>: <título>`) | omitir `— título`, dejar solo `Epic: <NNN>-<E>` |
| título historia | H1 del story file (`# Story <NNN>-<E>.<HH>: <título>`) | omitir `— título`, dejar solo `Story: <NNN>-<E>.<HH>` |
| descripción | resumen de la historia | derivar del título de la historia, minúsculas, imperativo, ≤72 chars |

**Checklist de validación antes de ejecutar `git commit`** (todos deben ser ✅):
1. El asunto casa con `^(feat|fix)\(.+\): .{1,72}$` y el scope es **o** un issue key de Jira sincronizado **o** `feat-<NNN3>` — **nunca** `PENDING:...`.
2. Si el feature estaba sincronizado, el scope es exactamente el `FEATURE_CODE_JIRA` (no el fallback).
3. Existe una línea `Epic: <NNN>-<E>` y su `<NNN>-<E>` coincide con el prefijo del `story_key`.
4. Existe una línea `Story: <NNN>-<E>.<HH>` idéntica al `story_key`.
5. Ningún título fue inventado: si no había fuente, el `— título` se omitió.

Si algún punto falla → NO commitear, reportar el campo faltante.