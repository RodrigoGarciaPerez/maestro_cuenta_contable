---
type: wds-proposal-index
project: "{{project_name}}"
generated_date: ""
siesa_uikit_package: ""
---

# Propuestas Visuales — {{project_name}}

> Punto de entrada para el equipo de diseño. Cada página enlaza su especificación WDS, su ruta en la app y su screenshot, con trazabilidad al planning de origen.

**App interactiva (clon BaseFrontend):** `cd _kit-playground && npm run dev` (:3010)  ·  **App autocontenida (un HTML, doble clic):** [`propuesta-app.html`](propuesta-app.html)  ·  **Paquete siesa-ui-kit:** {{siesa_uikit_package}}

---

## Resumen

| Escenario | Páginas | Origen (Épica) |
|---|---|---|
| {{scenario_1}} | {{scenario_1_pages}} | {{scenario_1_epic}} |

---

## Detalle por escenario

### {{scenario_1}}

[Source: {{scenario_1_epic}}]

| # | Página | Spec | Prototipo | Screenshot | Componentes siesa-ui-kit | Origen |
|---|---|---|---|---|---|---|
| 01 | {{page_name}} | [spec]({{page_spec_path}}) | [ver]({{page_prototype_path}}) | ![]({{page_screenshot_path}}) | {{page_components}} | [Source: {{page_source}}] |

---

## Preguntas de diseño abiertas

{{open_questions}}

---

## Cómo revisar

1. Corre `cd _kit-playground && npm run dev` (:3010) y navega por el rail entre módulos, o abre `propuesta-app.html` (doble clic) — la app real en un solo HTML autocontenido.
2. Compara contra la page-spec (texto en español, componentes siesa-ui-kit).
3. Deja feedback cualitativo; el workflow puede iterar página por página (`/wds-visual-proposals` → reanudar → iterar).
