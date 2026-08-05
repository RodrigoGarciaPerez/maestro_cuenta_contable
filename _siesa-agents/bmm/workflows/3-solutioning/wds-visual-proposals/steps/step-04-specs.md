---
name: 'step-04-specs'
description: 'Puebla cada page-spec con objetos mapeados a componentes siesa-ui-kit y spacing, en español, y valida estructuralmente'

workflow_path: '{project-root}/_siesa-agents/bmm/workflows/3-solutioning/wds-visual-proposals'
thisStepFile: '{workflow_path}/steps/step-04-specs.md'
nextStepFile: '{workflow_path}/steps/step-05-prototype.md'

wds_scripts: '{project-root}/_siesa-agents/wds/scripts'
add_object: '{wds_scripts}/wds-add-object.js'
add_spacing: '{wds_scripts}/wds-add-spacing.js'
validate: '{wds_scripts}/wds-validate.js'

componentMappingData: '{workflow_path}/data/component-mapping.csv'
siesa_uikit_catalog_url: 'https://siesa-ui-kit.pages.dev/llms.txt'
kit_grounding: '{design_artifacts}/_kit-playground/kit-grounding.md'
freya_spec_quality: '{project-root}/_siesa-agents/wds/data/agent-guides/freya/specification-quality.md'
freya_design_system: '{project-root}/_siesa-agents/wds/data/agent-guides/freya/design-system.md'
---

# Step 4: Page Specs con siesa-ui-kit (Phase 4 WDS)

## STEP GOAL

Rellenar cada página con sus objetos UI (mapeados a componentes **siesa-ui-kit**), spacing y tipografía, con todo el texto en **español**, y dejar las specs validando sin errores.

## MANDATORY EXECUTION RULES

- 🧩 NEVER edit the page markdown by hand — use `wds-add-object.js` / `wds-add-spacing.js`
- 🧪 **GROUNDING FIRST**: load `{kit_grounding}` (de step-02b) and treat it as the **authoritative source** for component names and props. If `{kit_grounding}` and the catalog (`llms.txt`) disagree, **el grounding gana** (usa el nombre/contrato real, p. ej. `ContentLayout` no `LayoutContent`; no inventes `Dashboard`/`StatCard`). If `{kit_grounding}` is missing, go back and run step-02b.
- 🔴 siesa-ui-kit FIRST: cada objeto se mapea a un componente del catálogo antes de considerar algo custom
- 🇪🇸 Texto de UI en español → va en `--se`; referencia en inglés → `--en`
- 📖 Read this entire file first; load `{freya_spec_quality}` and `{freya_design_system}`
- ✅ Speak in `{communication_language}`

## EXECUTION SEQUENCE

### 1. Load Grounding + Catalog (grounding wins)

1. **FIRST** load `{kit_grounding}` (real package truth from step-02b): exact export names, prop signatures, and the "hallucinations caught" table. This is authoritative.
2. Then load the catalog (`{siesa_uikit_catalog_url}`) and `{componentMappingData}` as a secondary reference. When they conflict with the grounding, **use the grounding** (real names/props).
3. Prefer **view-level** components when a whole page matches — but use the **real export names from the grounding** (e.g. `ContentLayout`, `MasterCrud`, `MasterPatternView`, `ListView`, `LoginView`; note there is no `Dashboard`/`StatCard` export — compose with `Card`).

### 2. For Each Page — Define Objects

Walk the page's originating story + acceptance criteria. For each UI element, decide the section (e.g. "Encabezado", "Formulario", "Acciones") and the siesa-ui-kit component, then append:

```bash
node {add_object} \
  --page "{design_artifacts}/C-UX-Scenarios/<scenario-slug>/<page-slug>/<page-slug>.md" \
  --section "<Sección>" \
  --object "<Nombre del objeto>" \
  --component "<Componente siesa-ui-kit>" \
  --se "<Texto en ESPAÑOL>" \
  --en "<English reference>" \
  --behavior "<comportamiento, ej. onClick: enviar formulario>"
```

**Component Decision Protocol** (per workflow_ext.md §3) — **automático, sin preguntar**: si la necesidad NO está en siesa-ui-kit, **busca el componente en shadcn** (registro MCP de shadcn). Si existe en shadcn, úsalo. Si tampoco está en shadcn, **el agente crea el componente** (componiendo primitivos + tokens de marca). Registra la decisión (`kit` / `shadcn` / `custom`) en el design log.

For `MasterCrud`-shaped pages (listados con CRUD), consult the `MasterCrud` skill for the contract and capture its key props as object behaviors.

### 3. For Each Page — Define Spacing

Add the spacing decisions that shape the layout rhythm:

```bash
node {add_spacing} \
  --page "{design_artifacts}/C-UX-Scenarios/<scenario-slug>/<page-slug>/<page-slug>.md" \
  --direction <v|h> --type <space|separator|line> --size <zero|sm|md|lg|xl|2xl|3xl|flex> \
  --reason "<por qué, en español>"
```

### 4. Add Source Traceability

In each page's "Reference Materials" / "Overview", add the `[Source: <Épica>/<Historia>/FR-x]` line recorded in step-03, and set Success Criteria from the story's acceptance criteria.

### 5. Validate

Run validation and fix every error before proceeding:

```bash
node {validate} --all --output {design_artifacts}
```

Common fixes: missing SE/EN content, Object IDs not kebab-case or wrong page prefix, missing sketches folder, wrong nav row count. Re-run until 0 errors.

### 6. Update Log & Proceed

Update the design log "Current" to "Phase 4 — render de prototipos". Load and execute `{nextStepFile}`.

---

## 🚨 SUCCESS / FAILURE

✅ Todos los objetos mapeados a siesa-ui-kit, texto en español, `wds-validate.js --all` con 0 errores, trazabilidad presente.
❌ Componentes custom sin pasar por el protocolo; UI en inglés; specs que no validan; objetos sin componente asignado.
