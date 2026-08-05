# Observability Module

Instrumentación de los workflows BMAD (`create-story`, `dev-story`, `code-review`) para medir **tiempo y tokens** consumidos por historia de usuario. Envía eventos OTLP/HTTP al gateway de GCP.

## Componentes

| Archivo | Rol |
|---|---|
| `sa-emit.js` | Emite eventos OTLP/HTTP. Lo invocan los `workflow_ext.md` desde Bash en pasos puntuales |
| `sa-session.js` | Hook `SessionStart`. Persiste `session_id` y `transcript_path` por PID de `claude.exe` |
| `sa-clean.js` | Script de limpieza manual. Usado por la skill `/clean-observability` |
| `sa-pid.js` | Helper compartido: PID-walk + listado de `claude.exe` vivos |

Cero dependencias externas — solo módulos built-in de Node (`fs`, `path`, `os`, `child_process`).

## Flujo end-to-end

```
[Arranca CC]
   └─ SessionStart hook → sa-session.js
        └─ Guarda ~/.claude/observability/session-<claude_pid>.json
             { session_id, transcript_path, cwd, claude_pid }

[Ingeniero ejecuta /create-story | /dev-story | /code-review]
   └─ workflow_ext.md ejecuta:
        node sa-emit.js --event workflow.started --story X --phase Y
            ├─ PID-walk: encuentra claude.exe ancestro
            ├─ Lee session-<pid>.json para obtener session_id y transcript_path
            └─ Emite OTLP log con session_id

[Modelo trabaja durante N turnos — sin instrumentación adicional]

[Workflow llega a su último step]
   └─ workflow_ext.md ejecuta:
        node sa-emit.js --event workflow.finished --story X --phase Y
            ├─ Lee start_ms del state file
            ├─ Lee transcript_path → suma usage.* de mensajes con ts ≥ start_ms
            └─ Emite OTLP log con duration_ms + tokens_*

[Semanal/cuando se quiera]
   └─ /clean-observability → sa-clean.js --dry-run → confirma → --apply
```

## Eventos por workflow

| Workflow | Eventos emitidos | Cantidad |
|---|---|---|
| `create-story` | `workflow.started` → `status.changed`(backlog→ready-for-dev) → `workflow.finished` | 3 |
| `dev-story` | `workflow.started` → `status.changed`(in-progress→review) → `workflow.finished` | 3 |
| `code-review` (sin fix) | `workflow.started` → `status.changed` → `workflow.finished` | 3 |
| `code-review` (con fix) | `workflow.started` → `fix.started` → `fix.finished` → `status.changed` → `workflow.finished` | 5 |

Para code-review, `fix.*` aísla el slice del fix (tokens del fix solamente). `workflow.finished` incluye TODO (análisis + fix + sync + commit).

---

## Inventario completo de campos enviados a GCP

### 1. Metadata del log record (presente en todos los eventos)

| Campo | Valor | Notas |
|---|---|---|
| `timeUnixNano` | Timestamp del evento (ns) | Puede backdate con `--timestamp-offset-ms` |
| `observedTimeUnixNano` | Mismo que `timeUnixNano` | |
| `severityNumber` | `9` (INFO) | |
| `severityText` | `"INFO"` | |
| `body.stringValue` | Resumen legible (ej: `workflow.finished \| story=1-1-foo phase=create-story project=... engineer=... session=...`) | Para grep rápido |

### 2. Resource attributes (constantes por proceso)

| Campo | Origen | Ejemplo |
|---|---|---|
| `service.name` | Hardcoded | `"bmad"` |
| `project_id` | Cadena de resolución (ver "Resolución de `project_id`" abajo) | `"pos-pdv"` o `"SiesaTeams/Siesa-Agents"` |
| `engineer` | `git config user.name` (o `--engineer`) | `"Guillermo Augusto Duran Boneth"` |

#### Resolución de `project_id`

`sa-emit.js` resuelve el `project_id` en este orden (la primera fuente que devuelve un valor gana):

```
1. --project-id "<x>"                 ← arg CLI explícito (máxima prioridad)
2. .siesa-project en el árbol padre   ← override por proyecto lógico
3. git remote get-url origin          ← fallback automático (comportamiento histórico)
4. "unknown"                          ← si nada resolvió
```

**`.siesa-project` (opcional pero recomendado para proyectos con sub-repos)**

Cuando un proyecto lógico tiene varios sub-repos clonados (típicamente `docs/`, `apps/backend/`, `apps/frontend/`), cada uno tiene un `git remote` distinto. Eso fragmenta el `project_id` en GCP y la misma épica termina contada N veces.

Solución: crear un archivo `.siesa-project` en la **carpeta padre** que contiene los sub-repos. Una sola línea con el nombre del proyecto lógico:

```
comercial/                       ← carpeta padre (no es repo git)
├── .siesa-project               ← una línea: "pos-pdv"
├── docs/                        ← clonado de business-pos-docs-pdv
└── apps/
    ├── backend/                 ← clonado de business-pos-backend-pdv
    └── frontend/                ← clonado de business-pos-frontend-pdv
```

`sa-emit.js` camina hacia arriba desde el `cwd`, encuentra el `.siesa-project`, y reporta `project_id=pos-pdv` sin importar si el workflow se ejecutó desde `docs/`, `apps/backend/` o `apps/frontend/`.

**Convención sugerida del archivo:** una sola línea, slug en minúsculas con guiones (`pos-pdv`, `pos-tomapedido`, `comercial`). Sin JSON, sin YAML.

Proyectos sin sub-repos (un único `git remote` cubre todo) no necesitan `.siesa-project` — el fallback al git remote sigue funcionando.

### 3. Scope

| Campo | Valor |
|---|---|
| `scope.name` | `"bmad.observability"` |

### 4. Atributos siempre presentes en cada evento

| Campo | Valores posibles |
|---|---|
| `event` | `workflow.started`, `workflow.finished`, `status.changed`, `fix.started`, `fix.finished` |
| `story_id` | ej. `"1-1-user-auth"` |
| `epic_id` | ej. `"1"` (derivado del prefijo de story_id) |
| `phase` | `create-story`, `dev-story`, `code-review` |

### 5. Atributos condicionales

| Campo | Cuándo aparece | Valores |
|---|---|---|
| `session_id` | Si PID-walk encontró `claude.exe` padre y resolvió la sesión | UUID de la sesión CC |
| `from` | Solo en `status.changed` | `backlog`, `ready-for-dev`, `in-progress`, `review` |
| `to` | Solo en `status.changed` | `ready-for-dev`, `in-progress`, `review`, `done` |
| `fix_option` | Solo en `fix.started` y `fix.finished` | `auto_fix`, `action_items`, `show_details` |
| `duration_ms` | Solo en `workflow.finished` y `fix.finished` | int — diferencia con el `*.started` correspondiente |

### 6. Atributos de tokens — solo en `workflow.finished` y `fix.finished`

(Y solo si se resolvió `session_id` y se pudo leer el `transcript_path` del JSONL.)

| Campo | Significado |
|---|---|
| `tokens_input` | Tokens de input NUEVOS sumados entre `started_at` y ahora (no cuenta cache) |
| `tokens_output` | Tokens generados por el modelo en ese slice |
| `tokens_cache_read` | Tokens leídos de cache (cuestan ~10% pero se contabilizan) |
| `tokens_cache_creation` | Tokens escritos al cache |
| `tokens_total` | Suma de los 4 anteriores — costo bruto facturable |
| `models_used` | Lista coma-separada de modelos usados (ej. `claude-opus-4-7,claude-sonnet-4-6`) |

### Cardinalidad total

Hasta **23 campos por evento** dependiendo de su tipo. Inventario en formato programático:

```
metadata:    timeUnixNano, observedTimeUnixNano, severityNumber, severityText, body
resource:    service.name, project_id, engineer
scope:       scope.name
always:      event, story_id, epic_id, phase
conditional: session_id, from, to, fix_option, duration_ms
tokens:      tokens_input, tokens_output, tokens_cache_read,
             tokens_cache_creation, tokens_total, models_used
```

---

## CLI de `sa-emit.js`

```bash
# Inicio de workflow
node sa-emit.js --event workflow.started --story "1-1-user-auth" --phase "create-story"

# Transición de estado
node sa-emit.js --event status.changed --story "1-1-user-auth" --phase "create-story" --from "backlog" --to "ready-for-dev"

# Fin de workflow (calcula duration_ms + tokens automáticamente)
node sa-emit.js --event workflow.finished --story "1-1-user-auth" --phase "create-story"

# Fix dentro de code-review
node sa-emit.js --event fix.started  --story "1-1-user-auth" --phase "code-review" --fix-option auto_fix
node sa-emit.js --event fix.finished --story "1-1-user-auth" --phase "code-review" --fix-option auto_fix
```

### Parámetros

| Parámetro | Requerido | Valores |
|---|---|---|
| `--event` | Sí | `workflow.started`, `workflow.finished`, `status.changed`, `fix.started`, `fix.finished` |
| `--story` | Sí | Story key (ej. `1-1-user-auth`) |
| `--phase` | Sí | `create-story`, `dev-story`, `code-review` |
| `--from` | Solo en `status.changed` | Estado origen |
| `--to` | Solo en `status.changed` | Estado destino |
| `--fix-option` | Solo en `fix.*` | `auto_fix`, `action_items`, `show_details` |
| `--engineer` | Opcional | Override del `git config user.name` |
| `--project-id` | Opcional | Override del `project_id` derivado de git remote |
| `--timestamp-offset-ms` | Opcional | Backdate del evento en ms |

---

## Configuración

### Resolución del endpoint OTLP

`sa-emit.js` resuelve el endpoint OTLP siguiendo este orden:

```
1. process.cwd()/.env                          ← override por proyecto (raro)
2. ~/.claude/observability/.env                ← DEFAULT machine-wide (el común)
3. process.env.OTEL_EXPORTER_OTLP_LOGS_ENDPOINT ← red de seguridad gratis
4. process.env.OTEL_EXPORTER_OTLP_ENDPOINT     ← idem
5. ERROR + buffer                              ← fail-fast con mensaje útil
```

Lo mismo aplica para los headers (`SA_OTLP_HEADERS` → `OTEL_EXPORTER_OTLP_HEADERS`).

### Onboarding del equipo (una sola vez por PC)

```powershell
$envDir = "$HOME\.claude\observability"
New-Item -ItemType Directory -Force $envDir | Out-Null
@"
SA_OTLP_ENDPOINT=https://platform-otel-collector-gateway-1bo4ifqc.ue.gateway.dev
SA_OTLP_HEADERS=x-api-key=<api-key>
"@ | Set-Content "$envDir\.env"
```

Después de esto, los workflows funcionan desde cualquier repo donde el paquete esté instalado.

### Hook `SessionStart`

Debe estar configurado en `.claude/settings.local.json` (dev) o `claude/settings.local.json` (npm):

```json
{
  "hooks": {
    "SessionStart": [{
      "hooks": [{
        "type": "command",
        "command": "node \"${CLAUDE_PROJECT_DIR}/_siesa-agents/observability/scripts/sa-session.js\""
      }]
    }]
  }
}
```

Sin este hook, `sa-emit.js` puede emitir eventos pero **no podrá resolver `session_id` ni sumar tokens**. Los `*.finished` solo tendrán `duration_ms`.

### Fallback / buffer

Si el gateway no responde o no hay endpoint configurado, los eventos se guardan en `~/.claude/observability/buffer/events.jsonl`. El workflow nunca se bloquea. La rotación se hace vía `/clean-observability --rotate-buffer` cuando el buffer supera 5 MB.

---

## Queries útiles en GCP (Cloud Logging)

```
# Toda la actividad de una historia (timeline)
logName="projects/<project>/logs/claude-code-telemetry"
AND labels.story_id="1-1-user-auth"

# Workflows terminados con duración y tokens
logName="projects/<project>/logs/claude-code-telemetry"
AND labels.event="workflow.finished"

# Costo por ingeniero (suma de tokens en la última semana)
logName="projects/<project>/logs/claude-code-telemetry"
AND labels.event="workflow.finished"
AND labels.engineer="Guillermo Augusto Duran Boneth"
AND timestamp >= "2026-04-29T00:00:00Z"

# Fix de code-review automatizados (frecuencia de auto_fix vs action_items)
logName="projects/<project>/logs/claude-code-telemetry"
AND labels.event="fix.finished"
AND labels.fix_option="auto_fix"

# Correlación tokens del análisis vs tokens del fix
# tokens_analisis = workflow.finished.tokens_total - fix.finished.tokens_total
# tokens_fix       = fix.finished.tokens_total
```

---

## Cleanup

La skill `/clean-observability` (en `.claude/skills/clean-observability/`) ejecuta `sa-clean.js`:

- Lista los `claude.exe` vivos en la máquina.
- Para cada archivo de estado (`session-*.json`, `session-id-*.json`, `wf-*.json`, `fix-*.json`):
  - Si su `claude_pid` registrado pertenece a un proceso vivo → conserva.
  - Si no → propone borrar.
- Confirma con el usuario antes de aplicar.
- Opcional: rota `buffer/events.jsonl` si supera 5 MB.

Es **paralelo-safe**: nunca borra archivos de sesiones activas, sin importar en qué consola se ejecute.

Frecuencia recomendada: semanal o cuando el directorio se vea cargado.
