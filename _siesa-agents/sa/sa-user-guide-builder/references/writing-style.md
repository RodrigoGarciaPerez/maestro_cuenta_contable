# Writing Style — sa-user-guide-builder

The reader is comfortable with a smartphone but has no software background. Everything below exists to protect that reader.

## Voice and language

- Spanish, active voice, direct instructions: "Haz clic en…", "Escribe…", "Selecciona…".
- Short sentences. If a sentence needs a comma to explain a technical concept, rewrite it.
- One clear action per numbered step.
- If a concept gives the end user no practical value, drop it.
- ⚠️ warnings go inline, immediately **before** the step that can cause the problem — a warning after the mistake is decoration.
- Explain a term the first time it appears (or link to the glossary); after that, just use it.

## What to keep, transform, and omit from the sources

**Keep (rewritten in plain language):** feature purpose, step-by-step flows, key concepts, troubleshooting, FAQ, and the practical implication of every warning.

**Transform:**

| Source element | Treatment in the guide |
|---|---|
| `deep linking` / unique URL per record | "Cada registro tiene su propia dirección web que puedes guardar o compartir" |
| Component names (`ContactManager`, `EmptyState`, `ErrorPanel`, …) | Remove the name; describe what the user sees |
| `NIT/RUC` | Keep it — explain once: "número de identificación tributaria (NIT/RUC)" |
| `Toast` notification | "mensaje de confirmación que aparece brevemente en pantalla" |
| Retry button on error | "si aparece un error, haz clic en Reintentar" |
| Two-column panel | "La pantalla se divide en dos partes: a la izquierda la lista, a la derecha el detalle" |
| Inline validation | "mensajes de error junto al campo que necesita corrección" |
| GWT scenarios (Given/When/Then) | Rewrite as numbered user steps — never show the GWT wording |

**Omit from the body (traceability lives in frontmatter `sources:` and the manifest):**
- `[Source: FX Story Y.Z]` tags
- Implementation details, API names, architecture references
- `*Generado: ...*` footers from source docs

## Mermaid diagrams

- Include a diagram only when the flow has decisions, branches, or 4+ steps — a linear 2-step action doesn't need one.
- All node labels in Spanish, phrased as user actions or screens ("Iniciar sesión", "¿Guardar cambios?"), never component or endpoint names.
- Keep diagrams small: if a flow needs more than ~10 nodes, split the section instead.

## Screenshot placeholders

- Format: `📸 [Screenshot: ID — Descripción en español]`
- IDs in `UPPER_SNAKE_CASE`, unique across the whole guide, prefixed by context: `UI_` (general screens), `{FEATURE_ID}_` (feature steps, e.g. `F3_CREAR_CLIENTE`), `ERROR_` (error states).
- Place one at each visually meaningful step — the screen the user must recognize before acting.
- Every file that contains placeholders ends its content with an "Índice de capturas de este capítulo" table (ID, Descripción, Estado: Pendiente) so the delivery team can capture them without hunting through the text.

## Coherence across files (the point of consolidation)

- Access, login and navigation are explained once in `02-primeros-pasos.md`; chapters link there.
- Shared concepts are defined once (introduction or glossary) and referenced with relative links.
- FAQ, troubleshooting and glossary are single merged files — before adding an entry during maintenance, check it isn't already there under different wording.
- Consistent terminology: if one chapter says "cliente", no other chapter says "tercero" for the same thing. When re-documenting, match the vocabulary already used in the guide.
