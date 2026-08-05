---
name: sa-user-guide-builder
description: Build and maintain a project's consolidated end-user guide in ONE process, driven by the sprint status. It validates in _bmad-output/implementation-artifacts/sprint-status.yaml which features already have their epics and stories developed (each epic's -source entry points to the epic file that identifies the feature) — no RAG indexing step needed. Produces a folder of linked Spanish markdown chapters with a central index.md, Mermaid diagrams and screenshot placeholders. On the first run it lists the developed features and lets the engineer document all or a selection; on later runs it offers to document new features (integrated coherently into the existing guide) or re-document existing ones by inspecting the commits made since they were last documented. All decisions go through the AskUserQuestion tool. Use this skill whenever someone wants to create, extend, update or regenerate the user guide / guía de usuario of a project — trigger on /sa-user-guide-builder, "documentar features", "generar guía de usuario", "actualizar la guía de usuario", "documentar un nuevo feature", "re-documentar un feature", or any request to turn finished features into end-user documentation, even if the skill is not named. Replaces the old two-step sa-create-user-guide + sa-delivery-guides process.
---

# SA User Guide Builder

One process, one deliverable: a **folder** with the set of linked Spanish markdown files that form the project's end-user guide. The developer who finished the features runs this skill and the guide comes out already consolidated — there is no separate "dev documents, delivery consolidates" hand-off, and no RAG/MCP indexing in between.

**Sources (local project artifacts, never the MCP):**
- `{implementation_artifacts}/sprint-status.yaml` — the single source of truth for which epics and stories are actually developed, and for which epic file belongs to which feature (via each epic's `-source` path)
- The epic files referenced by `epic-*-source` — stories, acceptance criteria, GWT scenarios (these become the step-by-step workflows)
- `{planning_artifacts}/prd/feature-{slug}.md` — feature descriptions, FRs, key behaviors (read it when it exists for the feature)
- General context if present: `prd/goals.md`, `prd/background-context.md`, `prd/user-interface-design-goals.md`, `architecture.md`

**Deliverable:**

```
{output_folder}/documentation-artifacts/user-guide/
├── _guide-manifest.yaml          ← state: which features are documented, where, at which commit
├── index.md                      ← cover + linked table of contents
├── 01-introduccion.md
├── 02-primeros-pasos.md
├── 03-{tema-1}.md ... NN-{tema-n}.md   ← thematic chapters (related features grouped)
├── NN-solucion-de-problemas.md   ← merged across all features
├── NN-preguntas-frecuentes.md    ← merged across all features
└── NN-glosario.md                ← merged across all features
```

Never produce a single monolithic file — the guide would be too large to read and maintain. Never produce one file per feature either — group related features into thematic chapters so the folder stays navigable. The chapter architecture is the point of the consolidation.

File templates (manifest, index, chapters, shared files) live in `{project-root}/_siesa-agents/sa/sa-user-guide-builder/references/templates.md`. Writing rules and the technical→plain-language transformation table live in `{project-root}/_siesa-agents/sa/sa-user-guide-builder/references/writing-style.md`. Read both before generating any content.

---

## Setup

1. Load `{project-root}/_bmad/bmm/config.yaml` and resolve: `project_name`, `communication_language`, `planning_artifacts`, `implementation_artifacts`, `output_folder`. Talk to the user in `{communication_language}` (typically Spanish); all generated guide content is Spanish for a non-technical end user.
2. Set `{guide_folder}` = `{output_folder}/documentation-artifacts/user-guide/` — the guide files always land directly here, with no per-project subfolder.
3. Greet with one warm, non-technical sentence. Don't narrate tool calls or file scans — the user cares about their guide, not the plumbing.
4. Check whether `{guide_folder}/_guide-manifest.yaml` exists:
   - **Missing → First run** (the guide doesn't exist yet)
   - **Present → Maintenance run** (the guide exists; offer to grow or refresh it)

## Interaction rules (both modes)

Every decision the user makes goes through **AskUserQuestion** — never free-text prompts like "type the IDs separated by commas". Practical constraints of that tool and how to work within them:

- Max 4 questions per call and max 4 options per question; an "Other" free-text option is always added automatically.
- To let the user pick features when there are more than 4: use `multiSelect: true` and split the feature list into groups of 4 options across up to 4 questions in one call ("Features (1/3)", "Features (2/3)", …). If there are more than 16, make additional AskUserQuestion calls. Selecting nothing in a group is fine.
- Option `label` = the feature title (short); `description` = one business-friendly line. Never surface technical noise (chunk counts, file paths, SHAs) in labels.

---

## First run

### 1. Discover developed features from the sprint status

Read `{implementation_artifacts}/sprint-status.yaml`. If it doesn't exist, stop and tell the user it's required (it is produced by sprint-planning). This file is the only trustworthy signal of what is actually developed — never infer completion from feature-status.yaml, commit messages or file existence.

How to read `development_status`:
- Epic entries: `epic-{F}-{E}: backlog | in-progress | done` — `done` means all of the epic's stories were developed.
- Every epic has an `epic-{F}-{E}-source:` entry with the path of its epic file. That path is how you identify the feature: all epics sharing the feature number `{F}` point to the same `epic-feat-{F}-{name}.md`, and the `{name}` slug is the feature's name (the `# ===== Feature N — ... =====` header comments confirm the mapping).
- Story entries: `{F}-{E}.{HH}-{slug}: status` — collect the story IDs of `done` epics; they go into the manifest and later drive the re-documentation git filter.

Group the epics by feature number and classify each feature:
- **Documentable** — all its epics are `done`.
- **Partial** — some epics `done`, others still `backlog`/`in-progress`. Offer it labeled "parcial"; only the `done` epics feed the guide (never document behavior from unfinished stories).
- **Pending** — no `done` epics. Mention it as not yet documentable, don't offer it.

If nothing is documentable, say so clearly and stop.

Show the documentable (and partial) features as a short table (feature, epics done/total, last update), then ask with AskUserQuestion:

- **Question:** "¿Qué quieres documentar?" — options: **"Documentar todo (N features)"** / **"Elegir cuáles documentar"**.
- If the user chooses to pick: follow the multiSelect batching pattern above to collect the exact set.

### 2. Analyze sources

For each selected feature, read the epic file(s) referenced by its `epic-*-source` entries (only the `done` epics), plus the PRD feature file if one exists for that slug, plus the general context docs once. Extract per feature: what it does for the user, key behaviors, step-by-step workflows (from GWT scenarios of the done stories), warnings/limitations, and the source paths + story IDs (you'll record them in frontmatter and the manifest). Give one short progress line per feature — this step is autonomous.

### 3. Design the chapter plan

Group related features into thematic chapters (e.g. "Suscripciones y planes", "Facturación y pagos") — a user-need-oriented structure, not one chapter per feature. Two small related features share a chapter; a large feature can own one. Keep the file count manageable.

Present the plan as one line per file (filename → chapters/features it covers) and confirm with AskUserQuestion: **"¿Aprobar este plan de capítulos?"** — options "Aprobar" / "Ajustar" (the user describes adjustments via Other or a follow-up question). Iterate until approved.

### 4. Generate the guide

Read `_siesa-agents/sa/sa-user-guide-builder/references/templates.md` and `_siesa-agents/sa/sa-user-guide-builder/references/writing-style.md`, then write every file. The consolidation rules that make this ONE coherent manual instead of stitched-together feature docs:

- Shared concepts are explained **once** — access/login/navigation in `02-primeros-pasos.md`, terminology in the glossary — and chapters link to them instead of repeating.
- Troubleshooting, FAQ and glossary entries from all features are **merged** into their single files, deduplicated.
- Every file links back to `index.md` and to its previous/next sibling.
- Each feature section includes: plain description, numbered steps, ⚠️ inline warnings, a Mermaid diagram with Spanish labels for non-trivial flows, and 📸 screenshot placeholders (`UPPER_SNAKE_CASE` unique IDs) with a screenshot index section per file.

### 5. Record state

Write `_guide-manifest.yaml` (template in `references/templates.md`): one entry per documented feature with its chapter file, the epics and story IDs it covered (as they appear in `sprint-status.yaml`), sources, date, and `documented_at_commit` = current `git rev-parse HEAD`. The SHA and the story IDs are what make future re-documentation diffs possible — don't skip them.

### 6. Validate, then confirm

Self-check before presenting (fix silently, don't ask the user to review defects):
- Every planned file exists, is non-empty, and is reachable from `index.md`; the prev/next chain is unbroken.
- Every selected feature appears in exactly one chapter.
- Mermaid blocks are syntactically valid with Spanish labels; screenshot IDs are unique, `UPPER_SNAKE_CASE`, and all listed in their file's screenshot index.
- No TODO/TBD markers or empty sections; manifest matches what's on disk.

Close with a summary: folder path, file list, chapter→features mapping, totals (diagrams, screenshots), and the reminder that re-running the skill adds new features or refreshes existing ones.

---

## Maintenance run

### 1. Show guide state

Read `_guide-manifest.yaml` and summarize briefly: N features documented across M chapters, last update date.

### 2. Ask what to do

AskUserQuestion — **"Ya existe una guía para {project}. ¿Qué deseas hacer?"**:
- **"Documentar nuevos features"** — add features completed since the guide was built
- **"Re-documentar un feature existente"** — refresh features whose behavior may have changed
- **"Salir"** — nothing to do

### 3a. Document new features

Re-read `sprint-status.yaml` and find what became documentable since the guide was built: features with `done` epics that are **not** in the manifest, and also new `done` epics of features already documented (offer those as "ampliar {feature}" — their content folds into the feature's existing chapter, and their story IDs are appended to the manifest entry). If there are no candidates, say so and offer re-documentation instead. Otherwise reuse the first-run selection UX (all / pick).

Integrate **coherently with the existing guide** — this is the difference from a first run:
- Read the existing `index.md` and chapter files first to match tone, terminology and structure.
- Decide per feature: does it belong in an existing chapter (append a section there) or does it justify a new chapter file? If new, insert it before the troubleshooting file and renumber the trailing files — then fix every affected link (index, prev/next chain). Broken links are the most common failure of incremental updates; verify the chain explicitly.
- Merge the feature's FAQ/troubleshooting/glossary entries into the shared files without duplicating existing entries.
- Add the feature to the manifest with today's date and the current HEAD SHA.

### 3b. Re-document existing features

Let the user pick which documented feature(s) to refresh (multiSelect batches from the manifest list).

For each one, inspect what changed since it was documented:
1. Take `documented_at_commit` from the manifest.
2. Look for related commits: `git log --oneline {sha}..HEAD` filtered by the feature's slug, its story IDs from the manifest (sprint-status format, e.g. `1-4.02`), or its epic IDs (e.g. `epic-1-4`); plus direct diffs of its source docs: `git diff {sha}..HEAD -- {epic file} {prd file}`; plus a comparison of the feature's story list in `sprint-status.yaml` against the manifest (new `done` stories = new behavior to document). (If the feature's code lives in another repo, the doc-file diff and the sprint-status comparison are still the reliable signals — say so rather than guessing.)
3. **No relevant changes found:** tell the user, and ask via AskUserQuestion whether to regenerate anyway ("Regenerar de todas formas" / "Omitir").
4. **Changes found:** summarize them in business terms (what behavior changed, not which files), then update only the affected sections of the feature's chapter and the shared files. Don't rewrite untouched chapters.
5. Update the manifest entry (new date, new SHA).

### 4. Validate and confirm

Run the same self-check as the first run (link chain, uniqueness, no markers, manifest consistency) and close with a summary of what was added/updated.

---

## Guardrails

- The manifest (`_guide-manifest.yaml`) is internal state — never link it from `index.md` or mention it in guide content.
- Generated content is always Spanish, always for a non-technical end user; the transformation table in `_siesa-agents/sa/sa-user-guide-builder/references/writing-style.md` governs how technical concepts are rewritten. Component names, `[Source:]` tags and other implementation details never appear in the body — traceability lives in frontmatter `sources:` and in the manifest.
- Don't invent features or behaviors not present in the sources. If a source is ambiguous, prefer omitting a claim over guessing.
- Never modify the source artifacts (sprint-status.yaml, PRDs, epics) — this skill only reads them.
