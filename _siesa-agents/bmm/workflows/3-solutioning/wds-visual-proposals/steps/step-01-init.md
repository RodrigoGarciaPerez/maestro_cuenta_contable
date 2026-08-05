---
name: 'step-01-init'
description: 'Inicializa el workflow: carga config, detecta continuación, descubre artefactos de planning y el catálogo siesa-ui-kit, y define el alcance de las propuestas visuales'

# Path Definitions
workflow_path: '{project-root}/_siesa-agents/bmm/workflows/3-solutioning/wds-visual-proposals'

# File References
thisStepFile: '{workflow_path}/steps/step-01-init.md'
continueStepFile: '{workflow_path}/steps/step-01b-continue.md'
nextStepFile: '{workflow_path}/steps/step-02-bridge.md'
workflowFile: '{workflow_path}/workflow.md'

# WDS module
wds_module_path: '{project-root}/_siesa-agents/wds'
wds_config: '{wds_module_path}/config.yaml'
wds_scripts_path: '{wds_module_path}/scripts'

# Catalog / standards
siesa_uikit_catalog_url: 'https://siesa-ui-kit.pages.dev/llms.txt'
company_standards_path: '{project-root}/_siesa-agents/bmm/workflows/3-solutioning/create-architecture/data/company-standards'
base_ux_spec: '{project-root}/_siesa-agents/resources/ux-ui/ux-design-specification.md'

# Data References
componentMappingData: '{workflow_path}/data/component-mapping.csv'

# Config
bmmConfig: '{project-root}/_bmad/bmm/config.yaml'
---

# Step 1: Inicialización y Descubrimiento

## STEP GOAL

Preparar todo el contexto para construir el puente planning → WDS: cargar configuración, detectar si es una re-ejecución, descubrir los artefactos de planning existentes, resolver el catálogo y el paquete de siesa-ui-kit, y acordar con el usuario el **alcance** (qué épicas/features se convierten en propuestas visuales).

## MANDATORY EXECUTION RULES (READ FIRST)

- 🛑 NEVER generate WDS artifacts in this step — solo descubrimiento y alcance
- 📖 CRITICAL: Read the complete step file before taking any action
- 📋 YOU ARE A FACILITATOR, not a content generator
- 🇪🇸 Texto de UI siempre en español; siesa-ui-kit primero
- ✅ YOU MUST ALWAYS SPEAK OUTPUT In your Agent communication style with the config `{communication_language}`

## INITIALIZATION SEQUENCE

### 1. Load Configuration

Load `{bmmConfig}` and resolve: `{project_name}`, `{communication_language}`, `{document_output_language}`, `{planning_artifacts}`, `{implementation_artifacts}`, `{project_knowledge}`, `{output_folder}`.

Load `{wds_config}` and resolve `{design_artifacts}` (WDS base output path) and `{wds_output_folder}`. **WDS config wins for WDS paths** (see workflow_ext.md §4).

### 2. Detect Continuation

Check whether a WDS project already exists for visual proposals:

- `{design_artifacts}/_progress/wds-project-outline.yaml`
- `{design_artifacts}/A-Product-Brief/product-brief.md`
- `{design_artifacts}/C-UX-Scenarios/` (any scenario folders)

**If any exist** → this is a re-run. Load `{continueStepFile}`, read it fully, and execute it. STOP here.

**If none exist** → fresh run. Continue to section 3.

### 3. Discover Planning Artifacts (the BASE)

Search the workspace for the SIESA planning artifacts that will feed the bridge. Look under `{planning_artifacts}/`, `{project_knowledge}/`, `{output_folder}/`, and the repo root:

| Artifact | Typical location / glob | Used for |
|---|---|---|
| PRD | `*PRD*.md`, `prd/*.md`, `prd/feature-*.md` | Vision, goals, target users, scope → Product Brief |
| Épicas/historias | `epics*.md`, `epics/epic-*.md`, `stories/*.md` | Flows + acceptance criteria → Scenarios & pages |
| UX design spec | `*ux-design-specification*.md` | Design tokens, component strategy → render fidelity |
| Arquitectura | `*architecture*.md`, `solution-architecture*.md` | Technical constraints on what can be proposed |

Build an in-memory inventory: `{ prd: [...], epics: [...], ux_spec: path|null, architecture: [...] }`.

**If NO planning artifacts are found**, inform the user and offer:
- `[B]` Buscar en otra ruta (pídela)
- `[X]` Cancelar — este workflow requiere planning previo (usa `/create-prd`, `/create-epics-and-stories`, `/create-ux-design` primero)

HALT and wait. Do not fabricate planning content.

### 3b. Detect & Render the Reference Design (if the user provided one)

🔴 **Aplica workflow_ext §3C.** Busca un **diseño de referencia** aportado por el usuario que la propuesta deba replicar: un mockup/`*.html` (incluidos HTML autocontenidos/bundled), imágenes (`*.png/*.jpg`), un PDF de pantallas, o un enlace de Figma — en el prompt del usuario, en la raíz del repo, o junto a los planning artifacts.

**Si existe un diseño de referencia:**
1. **Renderízalo a screenshots AHORA** (no diseñes contra una descripción textual): imagen → úsala tal cual; HTML autocontenido → Chrome headless (`--screenshot`, con `--virtual-time-budget` amplio); HTML interactivo/multi-pantalla → condúcelo con `puppeteer-core` haciendo clic hacia cada estado (lista/crear/editar/diálogos) y captura uno por pantalla; Figma → exporta frames a PNG. Guárdalos en `{design_artifacts}/_design-ref/`.
2. Si el diseño define tokens CSS (`:root { --… }`), **extrae ese bloque** para copiarlo luego al harness en step-02b/05 (evita que los componentes custom salgan sin estilo).
3. Registra `reference_design: [rutas de los screenshots]` para el outline y anótalo para que step-05 verifique **lado a lado** contra estas imágenes.

**Si NO hay diseño de referencia:** continúa normal (la fidelidad se guía por `{base_ux_spec}` + tokens de marca).

### 4. Resolve siesa-ui-kit Catalog & Package

1. Fetch `{siesa_uikit_catalog_url}` and keep the component catalog in memory (atoms + view-level components like `LoginView`, `Dashboard`, `MasterCrud`, `LayoutBase`).
   - If unreachable, warn: "⚠️ No se pudo acceder al catálogo de siesa-ui-kit; usaré la semilla local `{componentMappingData}` y los tokens de `{base_ux_spec}`."
2. El paquete siesa-ui-kit lo **fija el repo base BaseFrontend** (`siesa-ui-kit@^1.0.109` en su `package.json`) que step-02b clona como harness (workflow_ext §3A) — no hay que resolver el nombre a mano ni requiere una app consumidora previa.
3. Load `{componentMappingData}` (seed mapping) and `{company_standards_path}/frontend-standards.md`.

### 5. Define Scope (AUTO — todas las épicas con frontend, sin preguntar)

🚫 **NO preguntes al usuario.** Selecciona automáticamente **TODAS las épicas que requieren frontend** — es decir, las que contienen al menos una historia con UI de cara al usuario. **Excluye** épicas/historias puramente backend o de infraestructura (p. ej. init de proyecto, configuración de base de datos, endpoints API sin pantalla) porque no tienen UI que proponer.

Reporta la selección (sin HALT) y continúa:

```
📋 Inventario de planning: PRD {n} · épicas {n} · UX spec {sí/no} · arquitectura {n}
🧩 Catálogo siesa-ui-kit: {cargado / fallback local} · paquete: {nombre}
🎯 Alcance (automático): todas las épicas con frontend → {lista de épicas seleccionadas}
   Excluidas por ser backend/infra: {lista o "ninguna"}
```

Store `scope` (todas las épicas con frontend) en memoria y **procede directamente** a la sección 6 — sin menú, sin esperar.

### 6. Confirm and Proceed

Confirm:
```
✅ Configuración lista.
- Alcance: {scope}
- Salida WDS: {design_artifacts}
Continuando a construir el puente estratégico (Product Brief + Trigger Map)...
```

Load, read entire file, then execute `{nextStepFile}` immediately (no further menu).

## CRITICAL STEP COMPLETION NOTE

Two exit paths: continuation (`{continueStepFile}`) OR fresh → `{nextStepFile}`. Never both.

---

## 🚨 SUCCESS / FAILURE METRICS

### ✅ SUCCESS
- Both configs loaded; WDS `design_artifacts` resolved
- Continuation correctly detected
- Planning inventory built from real files (not invented)
- siesa-ui-kit catalog fetched + render mode + package resolved
- Scope = todas las épicas con frontend, auto-seleccionadas (sin preguntar)

### ❌ FAILURE
- Inventing planning content when none found
- Hardcoding output paths instead of reading `{wds_config}`
- Assuming the npm package name instead of reading `package.json`
- Preguntar el alcance al usuario en vez de auto-seleccionar todas las épicas con frontend
