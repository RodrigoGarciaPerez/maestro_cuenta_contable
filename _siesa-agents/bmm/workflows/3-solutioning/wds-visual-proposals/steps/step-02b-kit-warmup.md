---
name: 'step-02b-kit-warmup'
description: 'Kit Warm-up: instala/usa el paquete REAL de siesa-ui-kit en una mini app, verifica con build+render, y produce kit-grounding.md (fuente de verdad anti-alucinación) ANTES de diseñar'

workflow_path: '{project-root}/_siesa-agents/bmm/workflows/3-solutioning/wds-visual-proposals'
thisStepFile: '{workflow_path}/steps/step-02b-kit-warmup.md'
nextStepFile: '{workflow_path}/steps/step-03-scenarios.md'

# Outputs
kit_playground: '{design_artifacts}/_kit-playground'
kit_grounding: '{design_artifacts}/_kit-playground/kit-grounding.md'

# References
siesa_uikit_catalog_url: 'https://siesa-ui-kit.pages.dev/llms.txt'
componentMappingData: '{workflow_path}/data/component-mapping.csv'
base_ux_spec: '{project-root}/_siesa-agents/resources/ux-ui/ux-design-specification.md'
---

# Step 2b: Kit Warm-up — Grounding del UI kit REAL (anti-alucinación)

## STEP GOAL

Antes de mapear objetos a componentes y renderizar, el agente debe **tocar el kit real**: instalarlo, compilarlo y renderizarlo. El resultado es `kit-grounding.md` — la **fuente de verdad** (nombres, props, contratos reales) que consumen step-04 (specs) y step-05 (prototype). Esto evita alucinaciones como suponer componentes/props que el catálogo `llms.txt` lista pero el paquete no expone (p. ej. `LayoutContent` vs el real `ContentLayout`, o `Dashboard`/`StatCard` inexistentes).

## MANDATORY EXECUTION RULES

- 📖 Read this entire file first.
- 🔴 La verdad la da el **paquete instalado**, NO el catálogo. Si `kit-grounding.md` y `llms.txt` discrepan, **gana el grounding**.
- 🧪 No se considera "verificado" hasta que el playground **compile** (build exit 0) o renderice.
- 🇪🇸 Texto de UI siempre en español.
- ✅ Speak in `{communication_language}`.

## EXECUTION SEQUENCE

### 1. Detect existing grounding (skip if fresh)

If `{kit_grounding}` already exists AND records the same `siesa_uikit_package` version resolved in step-01:
- Inform the user it's current and **skip to section 6** (no reinstall).
Otherwise continue.

### 2. Clone BaseFrontend (the harness) — per workflow_ext §3A

El harness del frontend ES un clon del repo base oficial `{frontend_base_repo}` (Vite 6 + React 19 + TS + Tailwind v4 + `siesa-ui-kit@^1.0.109` con todos los peers ya instalados, TanStack Router, Clean Architecture por módulos, capa mock y shell `LayoutBase`). NO scaffoldees a mano.

```bash
git clone --depth 1 https://github.com/SiesaTeams/BaseFrontend {kit_playground}
rm -rf {kit_playground}/.git    # no anidar .git dentro del repo SIESA
cd {kit_playground} && npm install
```

- Si `{kit_playground}` ya existe con un clon válido (tiene `package.json` con dependencia `siesa-ui-kit`), reutilízalo — no re-clones.
- El `.gitignore` del base solo trae `node_modules/`; añade `dist/` para no versionar el build de verificación.
- Si NO hay red/acceso al repo o al registro npm → ve a la sección 5 (grounding degradado) y avisa al usuario.
- El paquete queda **fijado por el `package.json` del base** (`siesa-ui-kit@^1.0.109`); no hay que resolver el nombre a mano. CSS ya se importa en `src/main.tsx` (`import 'siesa-ui-kit/styles.css'`).

### 3. Verify the real package builds (the grounding act)

1. `npm run build` en `{kit_playground}` debe salir **exit 0** (compila los imports/exports reales del kit contra los módulos de ejemplo `agentes`/`colaboradores`). Un import roto es en sí un hallazgo.
2. Opcional: `npm run dev` (puerto 3010) + screenshot para confirmar el render visual del shell `LayoutBase` + `MasterCrud`.
3. Extrae los **exports y prop types reales** desde el paquete instalado: `{kit_playground}/node_modules/siesa-ui-kit/dist/index.d.ts` y `dist/components/**/*.types.d.ts`.
4. Documenta los contratos que el base **ya usa** como referencia verificada: `LayoutBase` (props del shell + `navigationItems`), `MasterCrud` (array `fields` con `accessorKey`/`header`/`type`/`config` + `service`/`schema`), y el patrón de 4 capas de un módulo (`src/modules/agentes/`).

### 5. Write `kit-grounding.md`

Write `{kit_grounding}` with, at minimum:
- **Install**: package name + version + peer deps + transitive deps + CSS import + order gotchas.
- **Real component inventory** (verified export names).
- **Real prop signatures** for the components in scope (e.g. `Button.type` not `variant`, `Badge.label`, `DescriptionList` = one `term`/`details` per row, `Table` data-driven, server-driven `LookupField`/`ContactManager`).
- **Hallucinations caught**: a table of "assumed name → real name / does-not-exist" (this is the anti-hallucination payload).

**Degraded mode** (no install possible): still write `kit-grounding.md` from `{siesa_uikit_catalog_url}` + `{componentMappingData}`, clearly flagged `⚠️ NO VERIFICADO EN RUNTIME — derivado del catálogo`. Never silently skip the file.

### 6. Spec Sync gate (HALT)

Present a concise summary of the grounding (package/version, components verified, hallucinations caught) and ask:

```
🧪 Kit Warm-up listo. Grounding en _kit-playground/kit-grounding.md
- Paquete: {nombre}@{versión} ({verificado por build/render | degradado})
- Componentes verificados: {n}   - Correcciones detectadas: {n}

[C] Continuar a generar escenarios (step-04/05 usarán el grounding)
[S] Sincronizar el spec ahora (aplicar correcciones a ux-design-specification.md)
[E] Editar el grounding antes de continuar
```

If `[S]`: apply the name/contract corrections to the project `ux-design-specification.md` (add/refresh a "Kit Grounding — Spec Sync" section). Then return to this menu.

On `[C]`: update `_progress/00-design-log.md` ("Phase 3 — generar escenarios; grounding listo") and load + execute `{nextStepFile}`.

---

## 🚨 SUCCESS / FAILURE

✅ Paquete real resuelto; playground compila/renderiza; `kit-grounding.md` escrito con nombres/props reales y alucinaciones detectadas; gate de Spec Sync presentado.
❌ Saltar el grounding y diseñar contra el catálogo; omitir `kit-grounding.md`; declarar "verificado" sin build/render; escribir UI de ejemplo en inglés.
