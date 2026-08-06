---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
lastStep: 14
status: complete
inputDocuments:
  - _bmad-output/planning-artifacts/product-brief-account-master.md
  - _bmad-output/planning-artifacts/prd/index.md
  - _bmad-output/planning-artifacts/prd/product-scope.md
  - _bmad-output/planning-artifacts/prd/user-journeys.md
  - _siesa-agents/bmm/workflows/3-solutioning/create-architecture/data/company-standards/technical-preferences-ux.md
---

# UX Design Specification Account Master (Chart of Accounts)

**Author:** Siesa-Team
**Date:** 2026-08-06

---

<!-- UX design content will be appended sequentially through collaborative workflow steps -->

## Executive Summary

### Project Vision

The Account Master admin UI lets financial professionals build and maintain the
Chart of Accounts (PUC) fast — and makes it impossible to break accounting rules.
Its defining UX principle is **correctness by design**: the interface prevents the
error at the moment of action (constraining valid choices, disabling illegal ones)
instead of reporting it at period close. For a controller the experience is:
"assemble a correct account tree in minutes, and the system stops you before you
break anything." The hierarchical account tree is the backbone of the experience —
navigation, context, and action live in one place.

### Target Users

**Primary — Accounting Analyst (e.g. "Carolina"):** Domain expert who administers
her company's account catalog. Enables/disables inherited global accounts and
creates company-specific detail accounts. Success = maintaining a correct chart in
under 1 minute per account, without memorizing rules.

**Secondary — Corporate Financial Administrator (e.g. "Andrés"):** Governs the
GLOBAL catalog (creates/edits accounts inherited by all companies). Success = one
governed change that propagates cleanly to every company.

**Secondary — Consumer systems (API):** Query the master for existence, active
status, postability, and posting requirements. Out of UI scope, but their contract
informs the data model surfaced in the UI.

**User profile & context:** Expert accounting users, comfortable with data-dense
"tree + detail panel" interfaces. Primary context is **desktop** (long focused work
sessions in an ERP-style back office). The design optimizes for information density,
efficiency, and keyboard-friendly workflows over step-by-step hand-holding.

### Key Design Challenges

1. **Deep hierarchy navigation** (Class → Group → Account → Subaccount → Auxiliary)
   without losing the user, while visually distinguishing **title** accounts
   (summary, non-postable) from **detail** accounts (postable).
2. **Guided creation that makes invalid states unrepresentable** — forms offer only
   valid choices (parent must be a title account; nature pre-constrained to the PUC
   classification) rather than allowing an error and rejecting it afterward.
3. **GLOBAL vs per-company override clarity** — a tri-state view (inherit from global
   vs. local override) that clearly shows what is inherited vs. what the company has
   overridden (minimally active/inactive).
4. **Actionable rejections** — when a rule blocks an action (making a title account
   postable, changing nature after movements exist), a clear message explaining why
   and the alternative path forward.
5. **Post-use immutability** — visually communicate locked critical fields (plan,
   nature) once transactions exist, so the constraint feels understood, not arbitrary.

### Design Opportunities

- **Tree as the experiential backbone** — combine navigation, context, and action in
  a single high-density workspace tuned for expert desktop users.
- **Preventive inline feedback** — disabling/pre-constraining invalid options turns
  rule enforcement into something that *feels* like assistance, not a wall.
- **Governance confidence via clear GLOBAL/local differentiation** — badges and state
  indicators that make inheritance and overrides obvious at a glance.

## Core User Experience

### Defining Experience

The core loop is: **navigate the account tree → act in the detail panel → watch the
tree reflect the change**. The single most important interaction is creating or
enabling a *correct* account in seconds. Everything else (edit, deactivate, query)
orbits this loop. The defining experience for an accounting analyst is assembling a
company-tailored, rule-correct Chart of Accounts in minutes — with the interface
pre-constraining every choice so an invalid account cannot be produced in the first
place.

### Platform Strategy

- **Desktop-first web application** — an ERP-style back office used in long, focused
  work sessions. Mouse + keyboard primary; optimized for information density and
  keyboard-friendly workflows.
- **Workspace layout: master-detail.** A persistent **account tree on the left** for
  navigation and context, and a **detail panel on the right** for the selected node.
- **Create/edit in a side drawer** that keeps the tree visible, preserving hierarchy
  context while the user acts (rather than a full-screen modal that hides the tree).
- No offline requirement for the MVP. Responsive behavior is a graceful-degradation
  concern (see responsive section), not a primary target.

### Effortless Interactions

- **Create a detail account under the correct parent** — the user picks the position
  in the tree and the form arrives pre-constrained (parent must be a title account;
  nature limited to the PUC classification). No rules memorized.
- **Enable/disable a global account for the company** — a clear toggle with immediate
  feedback distinguishing inherited state from a local override.
- **Find an account** — fast search/filter across a potentially large catalog, by code
  or name, with the tree scrolling/expanding to the match.

### Critical Success Moments

1. **The first "saved in seconds"** — a detail account is created and the tree redraws
   it in the right place: "this really is fast."
2. **The first well-explained rejection** — an invalid action is attempted and, instead
   of frustration, the user understands the why and the alternative path — trust rises
   rather than falls.
3. **GLOBAL vs. local clarity** — the user never has to wonder whether what they see is
   the governed global catalog or their company's override.

### Experience Principles

1. **Prevention over correction** — disable and pre-constrain invalid options; never
   allow an error just to reject it afterward.
2. **The tree is the place** — navigation, context, and action coexist in one dense
   master-detail workspace; editing happens in a drawer that keeps the tree visible.
3. **Rejections that teach** — every block explains the why and offers the alternative;
   never a bare error.
4. **Visible governance** — GLOBAL vs. per-company override is always distinguishable
   at a glance.
5. **Expert efficiency** — data density, keyboard support, and minimal clicks, tuned
   for long desktop sessions.

## Desired Emotional Response

### Primary Emotional Goals

The primary emotional goal is **calm confidence and control**. For expert accounting
users, the win is not delight or surprise — it is trust: the system has their back,
they cannot corrupt the books, and they never have to be on guard. They work fast
*because* they trust the tool. The feeling that earns a recommendation is: "finally, a
tool that won't let me make a mistake and doesn't waste my time."

### Emotional Journey Mapping

- **First encounter:** immediate orientation — "I understand the tree, I know where I am."
- **Core action (create/enable):** flow and control — "this is fast and I don't have to
  think about the rules."
- **On completion:** quiet accomplishment — "done, and done right."
- **When something is blocked:** understanding, not punishment — "I see why, and I know
  what to do instead."
- **On return:** familiarity and confidence — "my dependable tool, predictable."

### Micro-Emotions

- **Confidence over confusion** — always clear what is global vs. local, title vs. detail,
  active vs. inactive.
- **Trust over skepticism** — preventive validation makes correctness feel guaranteed.
- **Accomplishment over frustration** — sub-minute account creation; the tree confirms
  success instantly.
- **Understanding over anxiety** — a blocked action teaches rather than scolds.

### Design Implications

- **Confidence** → visible preventive validation; clear state indicators (active/inactive,
  title/detail); confirmation before impactful actions (deactivation-impact warnings).
- **Understanding on block** → rejection messages carry *cause + alternative*, never a bare
  error code.
- **Efficiency** → data density, keyboard shortcuts, immediate tree feedback after each action.
- **Governance without anxiety** → consistent, always-visible GLOBAL vs. override badges.

### Emotional Design Principles

1. **Trust is earned by prevention** — the interface guarantees correctness so the user
   can relax and move fast.
2. **Every block is a teaching moment** — explain the why, offer the path forward.
3. **No silent state** — status, inheritance, and postability are always legible.
4. **Predictable and dependable** — consistency over novelty; the expert's tool should
   feel the same every time.

## UX Pattern Analysis & Inspiration

### Inspiring Products Analysis

- **File explorers / VS Code sidebar tree:** dense hierarchical tree with fluid
  expand/collapse, node-type iconography, and search that reveals and highlights matches
  within the tree. Model for our left-hand account tree.
- **Stripe Dashboard:** "elegant density" for expert users; inline form validation;
  actionable error messages (cause + what to do). Model for preventive validation and
  rejection messaging.
- **Linear / Notion side panels:** edit in a side drawer without losing list/tree context;
  speed and keyboard shortcuts create a "it flies" feel. Model for our create/edit drawer.
- **Accounting ERPs (QuickBooks-style chart of accounts):** domain conventions —
  hierarchical codes, title vs. postable distinction, active/inactive states — that feel
  familiar to accountants.

### Transferable UX Patterns

**Navigation**
- Master tree with expand/collapse + search-that-highlights (VS Code) → left column.
- Breadcrumb of the hierarchical path (Class › Group › Account) in the detail panel to
  preserve context.

**Interaction**
- Side drawer for create/edit (Linear/Notion) → act without hiding the tree.
- Inline preventive validation + disabled fields with explanatory tooltips (Stripe) →
  prevention over correction.
- Impact confirmation before deactivation ("this affects X").

**Visual**
- Status and type badges (title/detail, GLOBAL/override, active/inactive) → visible
  governance.
- Expert dashboard density, not marketing spacing.

### Anti-Patterns to Avoid

- **Modals that hide the tree** — break hierarchy context (hence a drawer, not a modal).
- **Raw post-submit errors** ("Error 422: invalid nature") — create anxiety; violate
  "rejections that teach."
- **Multi-step wizards to create one account** — too much friction for experts creating
  many accounts.
- **Hiding the global vs. local distinction** — destroys governance confidence.
- **Infinite scroll with no hierarchical anchoring** — users get lost in large catalogs.

### Design Inspiration Strategy

**Adopt**
- VS Code-style tree navigation with highlight-on-search — supports "the tree is the place."
- Stripe-style inline preventive validation and actionable rejections — supports "prevention
  over correction" and "rejections that teach."

**Adapt**
- Linear/Notion drawer editing — keep the tree visible; tune density for expert accounting
  users rather than general-purpose productivity users.
- ERP chart-of-accounts conventions — keep familiar code/hierarchy/state semantics, modernized
  with clearer global/override governance.

**Avoid**
- Tree-hiding modals, raw errors, multi-step creation wizards, and any ambiguity between global
  and per-company state.

## Design System Foundation

### 1.1 Design System Choice

**Themeable design system — siesa-ui-kit, built on shadcn/ui + Radix UI + TailwindCSS.**
This choice is mandated by Siesa company frontend standards, not an open selection. The
component sourcing hierarchy is strict:

1. **siesa-ui-kit** (company shared components) — ALWAYS check and use first.
2. **shadcn/ui + Radix UI** — fallback when siesa-ui-kit does not cover the need.
3. **Custom component** — only for gaps not covered above, with an explicit decision:
   use shadcn directly OR contribute a new component to siesa-ui-kit via MR.

### Rationale for Selection

- **Company mandate & consistency:** siesa-ui-kit guarantees a unified experience across
  all Siesa products and is maintained by the platform team (fewer bugs, less maintenance).
- **Proven foundation:** shadcn/ui + Radix provide accessible, headless primitives; Tailwind
  provides token-driven styling — ideal for a data-dense expert desktop tool.
- **Balance of speed and brand fit:** themeable tokens (brand colors, Inter typography,
  dark mode) deliver Siesa's identity without building components from scratch.

### Implementation Approach

- **Stack:** Vite 7+ / TanStack Router, TypeScript (strict), TailwindCSS, shadcn/ui + Radix,
  Zustand + TanStack Query, Vitest + React Testing Library.
- **Component workflow:** for every UI need, check siesa-ui-kit first (authoritative catalog
  at https://siesa-ui-kit.pages.dev/llms.txt); fall back to shadcn; escalate gaps as a
  user decision. Detailed per-component strategy is defined in the Component Strategy step.
- **Loading states** via react-loading-skeleton; **icons** via Heroicons (primary) /
  Font Awesome (secondary).

### Customization Strategy

- **Design tokens** from company standards: primary `#0e79fd`, tertiary `#154ca9`, Inter
  font family, Tailwind slate neutrals, semantic colors (green/amber/red/cyan).
- **Class-based dark mode** (next-themes), following the documented light/dark token map.
- **Accessibility baked in:** WCAG 2.1 AA — 4.5:1 contrast, 2px focus rings, 44px touch
  targets, visible labels and landmarks.
- **UI language: Spanish** for all user-facing text (mandatory).

## 2. Core User Experience

### 2.1 Defining Experience

The defining interaction is **guided, tree-anchored account creation/enablement**: the
user selects where an account belongs in the tree and the system only lets them build a
correct one. The sentence an analyst tells a colleague: "I pick where the account goes and
the system only lets me get it right — I create it in seconds." Nailing this one interaction
makes the whole product feel trustworthy and fast; everything else (edit, deactivate, query)
reuses the same tree-anchored, preventive pattern.

### 2.2 User Mental Model

Accountants think of the PUC as a **tree of codes** (Class 1 → Group 11 → Account 1105 →
Subaccount 110505). They carry an Excel/ERP habit of hand-keying codes and natures and hoping
nothing is wrong. Their expectation: "pick the parent and let what goes underneath line up."
Their historical frustration: errors invisible until period close. The design honors this
model — the tree *is* the code hierarchy — while removing the hope-it's-right anxiety.

### 2.3 Success Criteria

- A valid detail account is created in **under 1 minute**, with no rule consulted.
- **Zero invalid states are reachable** from the form — illegal combinations are impossible
  by construction (disabled/pre-constrained), not merely rejected.
- The **tree confirms the result** visually (new node highlighted in place) without a reload
  or loss of scroll position.
- An invalid attempt yields **understanding** (cause + alternative), never a bare error.

### 2.4 Novel UX Patterns

**Established patterns with one twist.** We use proven interactions — master-detail tree,
form-in-a-drawer, inline validation — requiring no user education. The twist is **preventive
constraint propagation**: the create form is born pre-constrained by the selected node
(parent fixed, nature limited to the parent's PUC classification, title/detail by level), so
the user cannot compose an invalid account. Familiar metaphor (tree of accounts) + guardrails
that feel like help, not walls.

### 2.5 Experience Mechanics

**1. Initiation** — From a selected **title** node, a contextual action **"Create child
account"** (or keyboard shortcut) opens the drawer with the **parent pre-set** and the
hierarchical path (Class › Group › Account) visible.

**2. Interaction** — The drawer offers **only valid options**: nature pre-constrained to the
parent's PUC classification; title/detail type by level; posting-requirement flags (third
party, cost center, budget, exchange-difference). Impossible fields render **disabled with an
explanatory tooltip**.

**3. Feedback** — **Inline validation while typing** (code uniqueness per plan, parent
coherence). A live summary ("this will be a **detail · postable · Debit-nature** account")
confirms the resulting state before save.

**4. Completion** — On save, the drawer closes, the **tree redraws with the new account
highlighted** in position, and a toast ("Cuenta 110505 creada") confirms. Focus supports
immediately creating a sibling, matching expert efficiency.

## Visual Design Foundation

### Color System

Brand colors from Siesa company standards drive the palette:
- **Primary `#0e79fd`** — primary actions, focus rings, active tree selection.
- **Tertiary `#154ca9`** — secondary accents and emphasis.
- **Neutrals: Tailwind `slate`** for surfaces, borders, and text (the brand secondary
  `#000000` is reserved for brand elements, never backgrounds).
- **Semantic:** success `green-500`, warning `amber-500` (deactivation impact), error
  `red-500` (rule rejections), info `cyan-500`.

**Domain-specific semantic mapping** (supports "visible governance" and "no silent state"):

| Meaning | Visual treatment |
| --- | --- |
| Active account | full-contrast slate text |
| Inactive account | muted text + "Inactiva" badge |
| Title account (non-postable) | folder icon + semibold; no "postable" badge |
| Detail account (postable) | leaf icon + "Postable" badge |
| GLOBAL (inherited) | neutral "Global" badge |
| Company override (local) | primary/tertiary "Local" badge |
| Locked field (post-use) | disabled + lock icon + explanatory tooltip |

State is **never conveyed by color alone** — always color + icon/badge/text (color-blind safe).

### Typography System

- **Font family: Inter** — Light (300), Regular (400), Bold (700).
- **Scale (from standards):** h1 `text-4xl` bold → h6 `text-base` medium; body `text-base`
  (16px minimum); dense tree/table rows use `text-sm`.
- **Account codes in `font-mono`** (SF Mono/Consolas) so hierarchical digits align.
- Tone: professional, precise, dependable — matching the "calm confidence" goal.

### Spacing & Layout Foundation

- **4px base spacing**, "efficient" density (not airy) — an expert back-office tool.
- **Workspace grid:** left account tree (~320–360px, resizable) + fluid detail panel;
  create/edit **drawer ~420–480px** overlaying the right side while the tree stays visible.
- **Tree rows** are compact with clear hierarchical indentation and per-level guide lines;
  expand/collapse affordances and code + name on each row.
- 8px/12px/16px rhythm between grouped elements; generous hit areas despite density.

### Accessibility Considerations

- **WCAG 2.1 AA:** 4.5:1 text contrast, 3:1 large text; 2px solid `primary-600` focus rings;
  44px minimum touch targets; 16px minimum body size; max line length 75ch.
- Landmarks, headings, visible labels, alt text, and skip links required.
- **Never color-only** for account state/type — color pairs with icon, badge, or text.
- Full **keyboard navigation** of the tree (arrow keys expand/collapse/select) and drawer
  forms, honoring expert efficiency.
- Class-based **dark mode** (next-themes) with the documented light/dark token map.

## Design Direction Decision

### Design Directions Explored

Three workspace directions were explored in an interactive HTML showcase
(`ux-design-directions.html`), all built with Siesa brand tokens and Spanish UI text:

1. **Classic master-detail + edit drawer** — left tree, read-only detail panel on the
   right, create/edit in a side drawer that keeps the tree visible.
2. **Detail with tabs** (General / My company / Audit) — same tree; the detail panel
   splits global data, per-company override, and history across tabs.
3. **Tree + children table** — selecting a title node shows its child accounts as a dense
   table with inline enable/disable, optimized for bulk activation during onboarding.

### Chosen Direction

**Direction 1 (master-detail + drawer) as the skeleton, with an *adaptive detail panel*
that grafts the strongest ideas from Directions 2 and 3.**

- **Skeleton:** persistent left account tree + right detail panel; create/edit always in a
  side drawer that never hides the tree.
- **Graft from Direction 2 (governance clarity):** inside the detail panel, a clearly
  separated **"My company" block** (not heavy tabs) shows the per-company override state vs.
  the inherited global values — keeping "visible governance" without hiding data behind tabs.
- **Graft from Direction 3 (bulk efficiency):** the detail panel is **adaptive by node type**:
  - Selecting a **detail account** → shows its account record (fields, state, posting
    requirements).
  - Selecting a **title account** → shows a **dense table of its child accounts** with inline
    enable/disable, solving Carolina's mass-onboarding case without changing the mental model.

### Design Rationale

- **Direction 1** is the most direct, ERP-familiar pattern and best satisfies the core
  principles "the tree is the place" and "prevention over correction" (drawer preserves tree
  context; read-only detail makes edit an explicit, low-accident action).
- The **adaptive detail** avoids forcing two separate editing paradigms while still giving
  experts a fast bulk path on title nodes.
- The **"My company" block** makes GLOBAL vs. local override legible at all times, directly
  serving the "visible governance" and "no silent state" principles.
- Rejections and deactivation-impact warnings are surfaced **in-context** in the detail/drawer
  (as prototyped in the showcase), reinforcing "rejections that teach."

### Implementation Approach

- Build the shell with siesa-ui-kit components first (tree, drawer/sheet, tabs or sections,
  data table, badges, toasts); fall back to shadcn/Radix only for gaps (see Component Strategy).
- Detail panel renders conditionally on selected node type (detail record vs. title children
  table). Drawer is a single reusable create/edit surface with preventive, pre-constrained fields.
- All state (title/detail, active/inactive, global/local, locked) rendered with color **plus**
  icon/badge/text per the visual foundation.

## User Journey Flows

### Flow A — Create / Enable an Account (Journey 1, happy path)

An analyst either enables existing global accounts for their company (via the title
node's children table, inline) or creates a company-specific detail account (via the
drawer, with the parent fixed and fields pre-constrained). Inline validation catches
duplicate codes before save; on save the tree redraws with the new node highlighted and
focus supports creating a sibling immediately.

```mermaid
flowchart TD
  A[Analista abre el Maestro] --> B[Ve arbol GLOBAL + estado de su compania]
  B --> C{Que necesita?}
  C -->|Activar cuenta existente| D[Selecciona nodo titulo]
  D --> E[Panel muestra tabla de hijos]
  E --> F[Clic Habilitar en la fila]
  F --> G[Toast: cuenta activada, fila pasa a Activa]
  C -->|Crear cuenta propia| H[Selecciona cuenta titulo padre]
  H --> I[Boton Crear cuenta hija abre Drawer]
  I --> J[Drawer con padre fijado + campos pre-restringidos]
  J --> K[Teclea codigo y nombre]
  K --> L{Validacion inline}
  L -->|Codigo duplicado| M[Hint rojo: codigo en uso, sugiere siguiente libre]
  M --> K
  L -->|OK| N[Resumen: detalle, postable, Debito]
  N --> O[Guardar]
  O --> P[Drawer cierra, arbol redibuja con nodo resaltado, toast]
  P --> Q{Crear otra hermana?}
  Q -->|Si| I
  Q -->|No| B
```

### Flow B — The System Prevents the Error (Journey 2, enforcement)

Invalid actions are prevented, not rejected after the fact. Making a title account
postable is disabled with a preventive tooltip and an actionable callout; changing a
locked nature shows a padlock and reason; deactivating an in-use account requires an
impact confirmation. Every path ends with the user redirected, no real error committed.

```mermaid
flowchart TD
  A[Analista intenta una accion] --> B{Tipo de accion}
  B -->|Marcar titulo como postable| C[Opcion deshabilitada + tooltip preventivo]
  C --> D[Callout: los titulos no son postables, crea una cuenta detalle hija]
  D --> E[Ofrece accion: Crear cuenta hija]
  B -->|Cambiar naturaleza con movimientos| F[Campo con candado en el drawer]
  F --> G[Hint: naturaleza bloqueada porque existen transacciones]
  B -->|Desactivar cuenta en uso| H[Confirmacion con advertencia de impacto]
  H --> I{Confirmar?}
  I -->|Si| J[Desactiva, conserva historial, toast]
  I -->|No| K[Sin cambios]
  E --> L[Usuario ajusta el rumbo, sin error real cometido]
  G --> L
  J --> L
```

### Flow C — Corporate Creates a Global Account (Journey 3, governance)

The corporate admin creates an account once in the GLOBAL catalog with classification
and posting-requirement flags. Rule validation rejects invalid combinations with a
teaching message; on save the account becomes inheritable to all companies, each
resolving it via tri-state (inherit vs. override).

```mermaid
flowchart TD
  A[Admin corporativo abre catalogo GLOBAL] --> B[Selecciona clase/grupo padre]
  B --> C[Crear cuenta global, Drawer]
  C --> D[Define codigo, nombre, naturaleza, clasificacion]
  D --> E[Marca flags de posting: tercero/centro/presupuesto/dif cambio]
  E --> F{Validacion de reglas}
  F -->|Invalido| G[Rechazo que ensena: causa + alternativa]
  G --> D
  F -->|OK| H[Guardar en GLOBAL]
  H --> I[Cuenta heredable disponible para todas las companias]
  I --> J[Cada compania la resuelve via tri-estado: heredar vs override]
```

> Journey 4 (consumer/API) has no UI surface; it is served by the query contract and is
> out of scope for these flows.

### Journey Patterns

- **Navigation:** always start from the tree; breadcrumb path in the detail; search that
  highlights and expands to matches.
- **Decision:** invalid options are **disabled with a tooltip** (never hidden); confirmation
  only for impactful actions (deactivation).
- **Feedback:** inline validation while typing → pre-save summary → toast + tree highlight
  after save.
- **Error recovery:** every block gives *cause + actionable alternative*; never a dead end.

### Flow Optimization Principles

- **Minimize steps to value:** parent pre-set, fields pre-constrained, sibling-create loop.
- **Reduce cognitive load:** only valid choices offered; live "this will be…" summary.
- **Graceful enforcement:** prevention over rejection; teaching messages over error codes.
- **Preserve context:** drawer over modal; tree never disappears; scroll position kept.

## Component Strategy

### siesa-ui-kit Components (Priority 1)

The Account Master maps almost entirely to existing siesa-ui-kit components (authoritative
catalog: https://siesa-ui-kit.pages.dev/llms.txt). These are MANDATORY — checked first per
company standards.

| UX need | siesa-ui-kit component |
| --- | --- |
| Master container (list / search / filter / export / CRUD forms) | **MasterCrud** (backbone) |
| Hierarchical account tree (left) | **Tree** (checkbox + cascade) |
| Create/edit side drawer | **MasterPatternView/Sidebar** |
| Key-value detail record | **DescriptionList** |
| Children table for a title node | **Table** (or MasterCrud list) |
| Type/state badges (title/detail, Global/Local, Active/Inactive, Postable) | **Badge** |
| Parent-account lookup | **LookupField** |
| Inline validation / teaching rejection | **Info** |
| Deactivation-impact confirmation | **AlertDialog** |
| Success feedback | **Toast** |
| Posting-requirement flags | **Checkbox** / **Switch** |
| Nature / type / classification selectors | **Select** |
| Code / name entry | **Input** / **InputNumber** |
| Paginated listing | **Pagination** |
| Change history / audit | **Audit/AuditHistoryPanel** |
| "My company" vs global grouping | **Tabs** or **Card** |
| View container with toolbar | **LayoutContent** |

### Design System Components (Priority 2)

**None required.** Every identified need is covered by siesa-ui-kit; no shadcn/Radix
fallback component is needed for the MVP.

### Custom Components (Priority 3)

**No new custom components.** What is unique to the Account Master is **composition and
logic**, not new widgets:

- **Account tree node** — composition of `Tree` rows with `Badge` (title/detail, Global/Local,
  Active/Inactive, Postable) and code in `font-mono`.
- **Adaptive detail panel** — conditional render: title node → `Table` of children with inline
  enable/disable; detail node → `DescriptionList` record.
- **Preventive create/edit form** — `MasterPatternView/Sidebar` + pre-constrained `Select`
  (nature limited by parent classification), disabled fields with tooltips, `Info` for
  teaching rejections.

No shadcn-vs-siesa-ui-kit-MR decision is pending, because there is no genuine gap.

### Component Implementation Strategy

- **Build by composition** on siesa-ui-kit; do not recreate any component that exists in the
  kit. Use the `MasterCrud` skill/reference for its contract.
- **All user-facing text in Spanish** (labels, buttons, messages, toasts, validation):
  e.g. "Guardar", "Cancelar", "Crear cuenta hija", "Cuenta creada correctamente",
  "Los títulos no pueden ser postables".
- Follow company component conventions: PascalCase components, kebab-case files,
  `data-testid`, TypeScript interfaces, `className` overrides, WCAG 2.1 AA, dark mode.
- State always shown as color + icon/badge/text (never color alone).

### Implementation Roadmap

**Phase 1 — Core (critical flows: create/enable + navigate)**
- `LayoutContent` shell + `Tree` (left) + `MasterCrud` wiring.
- `MasterPatternView/Sidebar` create/edit drawer with preventive, pre-constrained fields.
- `Badge` semantics + `DescriptionList` detail + `Toast` feedback.

**Phase 2 — Governance & enforcement**
- Adaptive detail: `Table` of children with inline enable/disable (`Switch`/`Button`).
- `Info` teaching rejections + `AlertDialog` deactivation-impact confirmation.
- `LookupField` parent lookup; global-vs-"My company" grouping (`Tabs`/`Card`).

**Phase 3 — Supporting**
- `Pagination` + filters on large catalogs.
- `Audit/AuditHistoryPanel` for account change history.

## UX Consistency Patterns

### Button Hierarchy

- **Primary** (`primary-600`, at most one per view): the context's core action — "Guardar",
  "Habilitar", "Crear cuenta hija".
- **Secondary / ghost**: supporting actions — "Cancelar", "Editar".
- **Destructive / warning**: "Desactivar" always routes through an `AlertDialog` with impact.
- Never two competing primaries; consistent order in the drawer ("Guardar" then "Cancelar").
- Accessibility: 44px min hit area, visible 2px focus ring, keyboard-activatable.

### Feedback Patterns

| Situation | Pattern |
| --- | --- |
| Success | Brief **Toast** bottom-right: "Cuenta 110505 creada" |
| Rule rejection | Inline **Info** in context: *cause + alternative*, never a raw code — e.g. "Los títulos no pueden ser postables. Crea una cuenta detalle hija." |
| Impactful warning | **AlertDialog** confirmation: "Desactivar afecta X. ¿Continuar?" |
| Locked field | disabled + lock icon + tooltip: "Bloqueado porque existen transacciones" |

All feedback text in Spanish; color always paired with icon/text (never color alone).

### Form Patterns

- **Preventive validation:** invalid options disabled with tooltip; nature pre-constrained by
  the parent's classification.
- **Inline validation while typing** (code uniqueness), not only on submit.
- **Pre-save summary:** "Será una cuenta detalle · postable · Débito."
- Labels always visible (no placeholder-as-label); field errors shown beneath the field.
- Forms live in the `MasterPatternView/Sidebar` drawer; the tree stays visible.

### Navigation Patterns

- The **tree is primary navigation**; breadcrumb of the path in the detail; search highlights
  and expands to the match; selection persists across actions (no lost context).
- **Keyboard:** arrow keys expand/collapse/select; Enter opens the primary action; 2px focus ring.
- Deep-linkable routes per selected account (TanStack Router).

### Additional Patterns

**Empty states**
- No active accounts: "Esta compañía aún no tiene cuentas activas. Habilita cuentas del
  catálogo global o crea una nueva." + primary action.
- No search results: "No se encontraron cuentas para '{término}'."

**Loading states**
- Skeletons (`react-loading-skeleton`) for tree and detail; no full-screen spinners.
- Optimistic tree update on save, reconciled with server response.

**Search & filtering**
- Debounced search by code or name; filters (active/inactive, title/detail, global/local)
  via `MasterCrud`; filter configurations savable via `FormCacheSelector`.

## Responsive Design & Accessibility

### Responsive Strategy

Desktop-first with **graceful degradation** (not mobile-first) — the primary context is an
expert back-office desktop session.

- **Desktop (≥1024px, target):** full workspace — left tree (~320px, resizable) + detail
  panel + side drawer. Maximum density.
- **Tablet (768–1023px):** the tree becomes **collapsible** (toggle) and overlays; the detail
  panel goes full-width; the drawer widens to ~90%. Touch targets ≥44px.
- **Mobile (<768px, minimal support):** **stacked** view — tree and detail as separate pushed
  screens; drawer becomes full-screen. Intended for occasional consultation/edits, not the
  primary use case.

### Breakpoint Strategy

- Standard Tailwind breakpoints: `sm` 640 / `md` 768 / `lg` 1024 / `xl` 1280.
- **Desktop-first**: base styles target desktop; overrides adapt downward.
- Key threshold at `lg` (1024px): tree switches from persistent to collapsible/overlay.

### Accessibility Strategy

**Target: WCAG 2.1 AA** (industry standard and Siesa company mandate).

- **Contrast:** 4.5:1 normal text, 3:1 large text; **focus:** 2px solid `primary-600`;
  **touch targets:** 44px min; **body size:** ≥16px; **line length:** ≤75ch.
- **Full keyboard support:** tree navigable via arrow keys using ARIA `tree`/`treeitem`
  with `aria-expanded`; Enter triggers primary action; Tab order through the drawer;
  skip links; focus is moved into the drawer on open and restored on close.
- **Screen readers:** semantic HTML first, ARIA only where needed; account state/type
  announced as text, not color alone.
- **Color-blind safe:** active/inactive, title/detail, global/local always carry an
  icon/badge/text in addition to color.
- **Dark mode** parity (class-based, next-themes) with equivalent contrast.

### Testing Strategy

- **Responsive:** Chrome, Firefox, Edge, Safari; real tablet devices; verify the `lg`
  tree-collapse threshold and full-screen drawer on small screens.
- **Accessibility:** automated **axe** checks (`vitest-axe`, per company standard);
  keyboard-only navigation of tree + drawer; screen-reader passes (NVDA, VoiceOver);
  color-blindness simulation for state/type legibility.
- **E2E:** Playwright for critical journeys (create/enable, prevented-error, global create).
- Include a keyboard-only and screen-reader pass in the definition of done for each screen.

### Implementation Guidelines

- **Responsive:** relative units (rem/%/vw), Tailwind responsive utilities, resizable tree
  panel, no fixed-pixel layouts that break density on smaller screens.
- **Accessibility:** semantic landmarks (`nav`, `main`), single `h1`, descriptive labels,
  managed focus, visible focus rings; prefer siesa-ui-kit components (accessibility built-in)
  over hand-rolled markup.
- **Language:** all user-facing text in Spanish, including ARIA labels and error messages.
