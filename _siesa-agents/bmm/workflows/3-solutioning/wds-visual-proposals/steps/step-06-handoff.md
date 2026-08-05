---
name: 'step-06-handoff'
description: 'Empaqueta las propuestas visuales para los diseñadores (índice + app autocontenida en UN HTML + trazabilidad) y commitea la fase'

workflow_path: '{project-root}/_siesa-agents/bmm/workflows/3-solutioning/wds-visual-proposals'
thisStepFile: '{workflow_path}/steps/step-06-handoff.md'

proposalIndexTemplate: '{workflow_path}/templates/proposal-index.md'
# Entregable consolidado = la app real en UN HTML autocontenido (propuesta-app.html),
# generada en step-05 §3 (vite-plugin-singlefile + hash routing). NO una galería de screenshots.
wds_validate: '{project-root}/_siesa-agents/wds/scripts/wds-validate.js'
phase2: '{project-root}/_siesa-agents/scripts/phases/phase2.js'
---

# Step 6: Empaquetado, Handoff y Commit

## STEP GOAL

Dejar las propuestas visuales listas para el equipo de diseño: un índice navegable con trazabilidad (`proposal-index.md`), la **app real compilada en UN HTML autocontenido** (`propuesta-app.html`, generada en step-05 §3), validación final, y el commit de fase. 🔴 El visor consolidado es la app funcional, NO una galería de screenshots.

## MANDATORY EXECUTION RULES

- 📖 Read this entire file first
- ✅ Speak in `{communication_language}`

## EXECUTION SEQUENCE

### 1. Final Validation

```bash
node {wds_validate} --all --output {design_artifacts}
```

Must be 0 errors. Fix any remaining before continuing.

### 2. Build the Proposal Index

Using `{proposalIndexTemplate}`, create `{design_artifacts}/proposal-index.md` with:
- Instrucción destacada para abrir la **app clonada de BaseFrontend** interactiva: `cd {design_artifacts}/_kit-playground && npm run dev` (puerto 3010), y enlace a la **app autocontenida** `propuesta-app.html` (un solo HTML, doble clic, sin servidor) para revisión rápida.
- Por escenario/página: ruta del **módulo/página** correspondiente en la app (`/clientes`, `/contactos`, …) y su screenshot, no un HTML por épica.
- Nombre de la página + enlace a su page-spec
- Miniatura/enlace al screenshot real (`sketches/<page>-real.png`)
- Componentes siesa-ui-kit usados
- Trazabilidad `[Source: <Épica>/<Historia>/FR-x]`
- Preguntas de diseño abiertas (del design log)

This index is the single entry point a designer opens.

### 2b. Consolidated viewers

Dos formas de ver las propuestas (ambas son **la app real**, no screenshots):

1. **App interactiva** = el clon de BaseFrontend en `{design_artifacts}/_kit-playground` → `npm run dev` (puerto 3010). Navegable de punta a punta por el rail (`LayoutBase`), con estado compartido y flujos conectados. Es la fuente viva.
2. **`{design_artifacts}/propuesta-app.html`** — **la app compilada en UN HTML autocontenido** (JS+CSS inline + hash routing), generada en step-05 §3. Abre por doble clic, sin servidor: es la MISMA app funcional (navegación, CRUD, asociación en memoria) empaquetada para compartir/revisar sin instalar nada. 🔴 NO es una galería de imágenes.

Ambos complementan al `proposal-index.md` (el índice con specs/trazabilidad).

### 3. Present to Designer (HALT)

```
🎨 Propuestas visuales listas.
- Escenarios: {n}   - Páginas: {n}
- App interactiva (clon BaseFrontend): cd {design_artifacts}/_kit-playground && npm run dev  (:3010)
- Índice: {design_artifacts}/proposal-index.md
- App autocontenida (un HTML, doble clic): {design_artifacts}/propuesta-app.html

¿Cómo seguimos?
[D] Entregar al diseño (solo commitear) — recomendado
[I] Iterar sobre alguna página antes de cerrar
```

HALT and wait.

### 4. Update State

Mark phases 3–4 complete in `{design_artifacts}/_progress/wds-project-outline.yaml` and update `_progress/00-design-log.md`.

### 5. Phase Commit (per workflow_ext.md §5)

```bash
git status --short
git diff --stat
node {phase2} --commit "[Phase 2 - Planning] add WDS visual proposals for {project_name}"
```

Confirm:
> `✅ Propuestas visuales WDS committeadas en la rama Phase 2 (planning).`

**This is the LAST action. Do not continue after the commit.**

---

## 🚨 SUCCESS / FAILURE

✅ Validación 0 errores; proposal-index.md con trazabilidad; **`propuesta-app.html` generada (la app real en un solo HTML autocontenido)**; estado WDS actualizado; commit de fase hecho.
❌ Entregar sin índice; índice sin trazabilidad; **entregar una galería de screenshots en vez de la app autocontenida `propuesta-app.html`**; olvidar el commit de fase.
