# Design Memory Protocol

Full protocol for building, refreshing and consuming the design memory. Read
this file whenever the SKILL.md sends you here: at memory sync (setup) and
before any memory-driven refactor.

## Purpose and hard boundary

The memory lets the skill refactor a screen **whose mockup does not exist**,
by generalizing the distribution and composition patterns learned from the
approved mockup corpus. It never replaces the other sources of truth:

- Colors, typography, spacing tokens → **UX spec §1 + `rules/style-rules.md`
  (R1–R5)**. The memory NEVER stores hex values, px, or the mockup's private
  Tailwind theme classes (`surface-container-low`, `on-surface-variant`, …).
  If an observation involves a measure or color, record it already converted
  exactly as the rules mandate for code: color → the design-system utility
  class derived from its `@theme` CSS variable (`bg-primary`,
  `text-muted-foreground`) per R1; measure → rem at `1rem = 16px`, Tailwind
  scale first, arbitrary rem second, per R2. If a mockup color has **no**
  existing variable, the memory records the nearest semantic variable and the
  finding `⚠️ design-system gap: <observed color>` (R1's gap rule) — it never
  invents or approximates a hex.
- Which components exist and their props → **installed typings**
  (`dist/index.d.ts`, `.types.d.ts`). The memory records that a pattern *maps
  to* `Table` + `Checkbox`; it never records prop signatures — those are
  re-read from typings at use time, because the kit grows.
- Behavior → the existing screen. Memory-driven mode changes distribution and
  rendering vocabulary only; the integrity boundary of the skill is unchanged.

A memory entry is valid only if it is written in **design-system vocabulary**:
kit component names, compositions of them, UX-spec section references, token
classes, rem. Mockup markup pasted into a memory file is a protocol violation.

## Directory layout

Default root (overridable by the user; if they give another path, use it and
record it in the manifest):

```
_bmad-output/design-artifacts/design-memory/
├── manifest.yaml          # registry of sources → memories (sync state)
├── design-dna.md          # global principles + shell anatomy
├── component-patterns.md  # recurring widget → kit realizations, with attribution
└── layout-rhythm.md       # grid/spacing/grouping conventions (token classes, rem)
```

## manifest.yaml schema

```yaml
version: 1
skill: sa-screen-layout-refactor
sources_dir: _bmad-output/design-artifacts/html-and-design
memory_dir: _bmad-output/design-artifacts/design-memory
frontend_dir: apps/Frontend   # the app under apps/ whose package.json depends on siesa-ui-kit (setup 0a)
updated_at: "2026-08-06T14:30:00Z"
kit_version: "1.8.3"        # from apps/Frontend/node_modules/siesa-ui-kit/package.json
sources:
  - path: roles_view_edit.html
    sha256: "3f5a…"
    analyzed_at: "2026-08-06T14:30:00Z"
    patterns: [shell, header-actions, permission-matrix, tabs-detail]
  - path: concepts_master.html
    sha256: "9b21…"
    analyzed_at: "2026-08-06T14:30:00Z"
    patterns: [shell, master-crud-list, lookup-filters]
```

Rules:

- `sha256` is of the raw file bytes: `sha256sum <file> | cut -d' ' -f1`.
- `patterns` is the list of pattern ids this source contributed. Every pattern
  section in a memory file carries the same ids, so a changed source can be
  traced to the exact sections it feeds.
- `kit_version` is recorded so a major kit bump can prompt re-verification of
  the component mappings (the mapping names may still be valid; their props
  are always re-read from typings anyway).

## Sync algorithm (setup, every run)

```bash
SRC=_bmad-output/design-artifacts/html-and-design
MEM=_bmad-output/design-artifacts/design-memory
mkdir -p "$MEM"
for f in "$SRC"/*.html; do sha256sum "$f"; done
```

Compare against `manifest.yaml`:

| State | Detection | Action |
|---|---|---|
| No manifest | `manifest.yaml` missing | **Full build**: run the extraction protocol over every `.html`, write the three memory files + manifest |
| New source | hash present on disk, path absent in manifest | Analyze that file only; **merge** its patterns into the memory files (add sections or extend existing ones, with attribution); append to manifest |
| Changed source | path present, hash differs | Re-analyze that file; update every memory section attributed to it; refresh its manifest entry |
| Removed source | path in manifest, file gone | Do NOT silently delete learned patterns. Mark the affected sections `⚠️ source removed: <file>` and flag it in the run report — a human decides whether the pattern is retired |
| All hashes match | — | Memory is current; skip straight to the queue |

Merging discipline: prefer **generalizing** an existing pattern over adding a
near-duplicate ("header with title + 2 actions" and "header with title + 3
actions" are one pattern with a variable action count, not two). When two
sources contradict each other (one groups filters above the table, another in
a side panel), record both variants with their sources and the condition that
selects each, if inferable; otherwise mark `⚠️ ambiguous` — memory-driven mode
must surface the ambiguity to the user instead of picking silently.

Sync is cheap when nothing changed (a hash pass), so it runs unconditionally
at setup. Report the outcome in one line: `🧠 Memory: current (12 sources)` or
`🧠 Memory: rebuilt/updated (+2 new, 1 changed, 0 removed)`.

## Extraction protocol (per source file)

Read the `.html` and extract three layers. You are reverse-engineering the
*decisions*, not the markup — every finding is recorded in design-system
vocabulary, converted on entry exactly as `style-rules.md` mandates for code.

**Layer 1 — Shell & scaffold anatomy.** How the screen is framed: does it
follow UX spec §4.3 (header with title + actions, content in bordered rounded
container)? Where do primary vs secondary actions sit? Where do filters,
breadcrumb-adjacent info, summary bars live? Ignore appshell chrome (sidebar,
top nav) — same exclusion as Step 2 of the main flow.

**Layer 2 — Component patterns.** Inventory the widgets exactly as Step 2
does, and record the *recurring realizations*: "master list screens = kit
`Table` with kebab `Dropdown` per row + `Pagination` below, page header hosts
the create `Button`", "permission matrix = `Table` whose action columns
`render` kit `Checkbox`es", "detail blocks = `DescriptionList`, never label/
value divs". Each pattern gets: an id (slug), the mockup evidence (which
files, which region), the kit realization, and any variant conditions. A
pattern whose realization is a shadcn fallback is recorded with
`**Kit realization:** shadcn <Component> (⚠️ provisional — promote to kit?)`
and re-checked against the installed typings on every sync: the moment the
kit exports a covering molecule, the pattern is updated and the flag dropped.

**Layer 3 — Rhythm & grouping.** Constant structural choices translated to
tokens per R2/R5: column counts and breakpoints of form grids, gap scale
between sections vs between fields (as Tailwind scale steps / rem), grouping
logic (what gets a bordered container vs a plain block, when sections become
`Tabs`), density (labels above vs beside inputs). If the mockup says `24px`,
the memory says `gap-6` (1.5rem); if a value has no exact scale step, record
the arbitrary rem (`gap-[0.8125rem]`), preserving the design's proportions —
R5 forbids eyeballing to a nearby token that changes the visual ratio, and a
non-1:1 conversion is noted in the entry.

Reasoning ("why") is welcome when it is inferable and useful for improvising
new screens — e.g. "destructive actions are always rightmost and ghost-style"
— but never invent rationale; unlabeled observations are fine.

## Memory file templates

`design-dna.md`:

```markdown
# Design DNA — <project>
_Manifest: see manifest.yaml. Vocabulary: siesa-ui-kit + UX spec tokens only._

## Visual principles
- <principle> (evidence: <files>)

## Shell & scaffold
- <observation, referencing UX spec §4.3 where it matches> (evidence: …)

## Screen archetypes
- **master-crud-list** — <one-line anatomy> → details in component-patterns.md
- **detail-edit** — …
```

`component-patterns.md` (one section per pattern id):

```markdown
## pattern: permission-matrix
**Sources:** roles_view_edit.html
**Mockup shows:** module × action grid of checkboxes with sticky first column
**Kit realization:** `Table` — one column per action, `TableColumn.render`
returns `Checkbox` wired to the existing toggle handler; first column plain
text.
**Variants / conditions:** —
**Notes:** re-verify `Table`/`Checkbox` props in `.types.d.ts` at use time.
```

`layout-rhythm.md`:

```markdown
## Form grids
- 2-column `grid-cols-2 gap-x-6 gap-y-4`, collapsing to 1 below `md` (evidence: …)

## Section spacing
- Between page sections: `gap-8`; inside a bordered container: `p-6` (evidence: …)
```

## Memory-driven mode (no mockup for the target)

Entered from Step 1 of the main flow when the user asks to refactor a module
that has no `.html` in the queue, and memories exist.

1. **Coverage check.** Census the current screen (Step 3's inventory, done
   early) and match it against memory patterns. Every widget class on the
   screen must be covered by a pattern, by the Step 2 molecule table, or by
   the shadcn fallback (Step 2 case 3 — flagged as always).
   - Full coverage → proceed.
   - A screen archetype the memory has never seen (e.g. a wizard, when all
     sources are master lists) → `❌ BLOCKED: <screen> — no memory precedent
     for <archetype>; provide a mockup or approve pattern extrapolation`.
     Individual unfamiliar widgets don't block (kit table or shadcn covers
     them); an unfamiliar *whole-screen shape* does, because there is no
     precedent to synthesize the distribution from.
2. **Synthesize the plan.** Build the homologation map (Step 2) from
   `component-patterns.md`, and the target distribution (Step 3) from
   `design-dna.md` + `layout-rhythm.md`, citing pattern ids for every
   decision. This synthesized plan plays the role the mockup normally plays.
   Ambiguous patterns (`⚠️ ambiguous`) are resolved by majority evidence and
   flagged in the report, never silently.
3. **Execute directly — no approval turn.** Do not print the plan to chat or
   wait for a go/no-go; that spends tokens and a round-trip per screen. The
   synthesized plan is written into the screen's report file instead. An
   `⚠️ ambiguous` pattern is resolved by the variant with the most source
   evidence and the choice is flagged in the report — never silently.
4. **Execute** Steps 4–6 exactly as the main flow, same integrity boundary,
   same greps, same tests.
5. **Report** with `Mode: 🧠 memory-driven`, the pattern ids used, and the
   synthesized plan embedded — that is the audit trail replacing the mockup
   link, and it is where a reviewer validates the run after the fact.
   Recommend generating the mockup a posteriori if the team wants the corpus
   to stay canonical.

## Never (memory-specific)

- Store hex, px, or mockup theme classes in a memory file — convert on entry
  (R1: variable/utility class; R2: rem ÷ 16; R5: proportions preserved) and
  flag `⚠️ design-system gap` when no variable covers the observed color
- Store kit prop signatures — typings are read live, memory only names components
- Print a memory-driven plan to chat or wait for approval — execution is
  direct; the plan, pattern ids and ambiguity resolutions live in the report
- Silently drop patterns when a source file disappears — flag, let a human retire
- Let memory override the UX spec, the typings, or the domain — memory is the
  most junior source of truth in the table