---
description: 'Pipeline secuencial de sub-agentes por épica: crea, desarrolla y revisa TODAS las historias de una o varias épicas usando sub-agentes aislados. Acepta una épica individual (ej: 3) o un rango (ej: 1-4).'
---

## PASO 0 — Identificar las épicas a procesar

### 0.1 — Parsear $ARGUMENTS y construir la lista de épicas

Lee `$ARGUMENTS` y determina el modo:

- **Sin argumentos**: pregunta al usuario:
  ```
  ¿Qué épica(s) deseas procesar? Puedes ingresar una épica (ej: 3) o un rango (ej: 1-4)
  ```
  **ESPERA** la respuesta antes de continuar.

- **Número simple** (ej: `3`): lista de épicas = `[3]`

- **Rango** (ej: `1-4`): expande el rango inclusive. Ejemplo: `1-4` → `[1, 2, 3, 4]`

Guarda esta lista como `EPIC_LIST`. Todas las épicas se procesarán secuencialmente en orden ascendente.

Informa al usuario:
```
Épicas a procesar: {EPIC_LIST}
Se procesarán en orden. El estado se lee de sprint-status.yaml — las épicas y stories ya en estado "done" se omiten automáticamente.
```

---

A partir de aquí, para **cada épica N en EPIC_LIST**, ejecuta los pasos 0.2 al PASO 2 completos antes de pasar a la siguiente épica.

---

### 0.2 — Leer sprint-status.yaml

Lee el archivo `_bmad-output/implementation-artifacts/sprint-status.yaml`. Este es la fuente de verdad para el estado del proyecto.

Extrae de la sección `development_status`:
- El status de la épica actual (`epic-N: {status}`)
- El status de cada story de esa épica (entradas `{N}-{M}-{slug}: {status}`)

Si el status de la épica N es `done`, **omítela completamente** e informa:
```
Épica N: ya completada (done) — omitida.
```
Continúa con la siguiente épica de EPIC_LIST.

### 0.3 — Resolver la fuente de la épica

Con la épica N seleccionada, determina dónde están los detalles:

1. Busca en `sprint-status.yaml` si existe el marcador `epic-N-source` (ej: `epic-3-source: _bmad-output/planning-artifacts/epics/epic-02-metodos.md`)
2. **Si existe `epic-N-source`**: la fuente es el archivo shardeado indicado en ese marcador. Léelo para obtener las historias de la épica.
3. **Si NO existe `epic-N-source`**: la fuente es el archivo consolidado `_bmad-output/planning-artifacts/epics.md`. Léelo y extrae la sección de la épica N.

### 0.4 — Identificar historias pendientes

Con la fuente de la épica resuelta y el `sprint-status.yaml`:
- Cruza las historias definidas en la fuente de la épica con los estados del `sprint-status.yaml`
- Las historias pendientes son aquellas cuyo status NO es `done`
- Ordénalas por su número de historia (N-M)

Informa al usuario cuántas historias se van a procesar y cuáles son, con su status actual.

---

## Reglas generales del pipeline

### Regla 1 — Observabilidad obligatoria en cada sub-agente

Cada sub-agente que ejecuta un workflow BMAD (`sa-create-story`, `sa-dev-story`, `sa-code-review`) **DEBE honrar las instrucciones de observabilidad** definidas en su respectivo `workflow_ext.md`. Estas instrucciones emiten eventos de telemetría (`sa-emit.js`) a GCP en momentos específicos del flujo y son la fuente de todos los reportes de métricas del equipo.

**Workflows instrumentados y eventos que se deben emitir:**

| Sub-agente | `workflow_ext.md` | Eventos emitidos |
|---|---|---|
| `sa-create-story` | `_siesa-agents/bmm/workflows/4-implementation/create-story/workflow_ext.md` | `workflow.started`, `status.changed` (backlog → ready-for-dev), `workflow.finished` |
| `sa-dev-story` | `_siesa-agents/bmm/workflows/4-implementation/dev-story/workflow_ext.md` | `workflow.started`, `status.changed` (in-progress → review), `workflow.finished` |
| `sa-code-review` | `_siesa-agents/bmm/workflows/4-implementation/code-review/workflow_ext.md` | `workflow.started`, `fix.started`/`fix.finished` (cuando el usuario acepta auto_fix / action_items / show_details), `status.changed` (review → done o → in-progress), `workflow.finished` |

**Prohibido a cualquier sub-agente bajo este orquestador:**

- ❌ Saltarse, comentar, condicionar u omitir cualquier comando `node ... sa-emit.js ...` del `workflow_ext.md` correspondiente.
- ❌ Diferir la emisión al "final del pipeline" o agruparla en batch. Los eventos son **lifecycle markers** y solo tienen sentido en el instante exacto que el `workflow_ext.md` indica (`workflow.finished` mide `duration_ms` desde el `workflow.started` correspondiente; si lo retrasas, la métrica queda corrompida).

**Manejo de errores de `sa-emit.js`:**

Si la llamada a `sa-emit.js` falla (gateway caído, credenciales mal configuradas, etc.), el sub-agente debe:

1. Registrar el fallo como advertencia **no-bloqueante**.
2. **Continuar el workflow normalmente** (regla universal documentada en cada `workflow_ext.md`: *"observability must never block the workflow"*).
3. NUNCA reemplazar la llamada por su omisión deliberada — el evento queda buffereado localmente en `~/.claude/observability/buffer/events.jsonl` y se reenvía automáticamente cuando el transporte se recupera.

---

## PASO 1 — Loop de procesamiento por historia

Para CADA historia pendiente de la épica seleccionada, ejecuta secuencialmente los 3 sub-agentes dedicados. Cada historia completa su ciclo completo (create → dev → code-review) antes de pasar a la siguiente.

Los sub-agentes están definidos en `.claude/agents/` y DEBES invocarlos por nombre usando la herramienta Agent con `subagent_type`.

---

### SUB-AGENTE A — Create Story

Usa la herramienta Agent con `subagent_type: "sa-create-story"` y pasa como prompt:

```
Épica: {EPIC_NUMBER} - {EPIC_TITLE}
Fuente de la épica: {EPIC_SOURCE_FILE_PATH}
Historia a crear: Story {N}.{M}: {STORY_TITLE}
Descripción: {STORY_DESCRIPTION_FROM_EPICS_FILE}
```

**ESPERA** a que complete. Si falla, registra el fallo y pasa a la siguiente historia.

---

### SUB-AGENTE B — Dev Story

Solo si el SUB-AGENTE A fue exitoso, usa la herramienta Agent con `subagent_type: "sa-dev-story"` y pasa como prompt:

```
Historia a implementar: {STORY_FILE_PATH}
Épica: {EPIC_NUMBER} - {EPIC_TITLE}
Fuente de la épica: {EPIC_SOURCE_FILE_PATH}
```

**ESPERA** a que complete. Si falla, registra el fallo y pasa a la siguiente historia.

---

### SUB-AGENTE C — Code Review

Solo si el SUB-AGENTE B fue exitoso, usa la herramienta Agent con `subagent_type: "sa-code-review"` y pasa como prompt:

```
Historia a revisar: {STORY_FILE_PATH}
Épica: {EPIC_NUMBER} - {EPIC_TITLE}
Fuente de la épica: {EPIC_SOURCE_FILE_PATH}
```

**ESPERA** a que complete.

---

### Feedback intermedio por historia

Después de completar los 3 sub-agentes para una historia, muestra al usuario un resumen breve de UNA línea.

```
✅ Story {N}.{M} [{título}]: create ✅ → dev ✅ → review ✅ (PASS)
```

En caso de fallo:
```
❌ Story {N}.{M} [{título}]: create ✅ → dev ✅ → review ❌ (FAIL: motivo breve)
```

Luego continúa con la siguiente historia.

---

## PASO 2 — Reporte Final

Al completar TODAS las historias de la épica, genera el archivo de reporte en:

```
_bmad-output/implementation-artifacts/epic-{N}-report.md
```

El contenido del archivo debe seguir esta estructura:

```markdown
# Pipeline sa-quick-dev — Epic {N}: {título}

> Generado: {FECHA_ISO} | Rama: {GIT_BRANCH}

## Resumen
- Historias procesadas: X/Y
- Exitosas (full pipeline): X
- Con fallos: X

## Detalle por Historia

| Historia | Create | Dev | Code Review | Estado |
|----------|--------|-----|-------------|--------|
| {N}.1    | ✅     | ✅  | ✅ PASS      | Completada |
| {N}.2    | ✅     | ✅  | ⚠️ PASS c/obs | Completada |
| {N}.3    | ✅     | ❌  | ⏭️          | Fallo en dev |

## Historias que requieren atención manual
- [lista de historias con fallos y razón, o "Ninguna" si todas pasaron]
```

Una vez escrito el archivo, informa al usuario:

```
Reporte guardado en: _bmad-output/implementation-artifacts/epic-{N}-report.md
```

Si TODAS las historias pasaron, confirma al usuario que la épica está completa.
Si alguna falló, indica cuáles requieren intervención manual y por qué.

Luego **continúa con la siguiente épica de EPIC_LIST** repitiendo desde el PASO 0.2.

---

## PASO 3 — Resumen global del rango (solo si EPIC_LIST tiene más de una épica)

Al completar el procesamiento de TODAS las épicas de EPIC_LIST, muestra un resumen consolidado:

```
## Resumen del pipeline — Épicas {EPIC_LIST_START}-{EPIC_LIST_END}

| Épica | Historias | Exitosas | Con fallos | Reporte |
|-------|-----------|----------|------------|---------|
| N     | X/Y       | X        | X          | epic-N-report.md |
| ...   | ...       | ...      | ...        | ...     |

Total: X épicas procesadas. X completadas, X con atención manual requerida.
```

Si hay épicas con fallos, lista los archivos de reporte para revisión manual.
