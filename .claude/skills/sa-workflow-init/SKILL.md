---
name: sa-workflow-init
description: Initialize a new BMM project by determining level, type, and creating workflow path
---

IT IS CRITICAL THAT YOU FOLLOW THESE STEPS IN EXACT ORDER. NEVER skip a step. Execute ALL steps in the exact numerical order listed.

## EXECUTION RULES

- Read all referenced files COMPLETELY — never use offset or limit
- After every **template-output** section: save the content to file (Write tool the first time, Edit tool on subsequent saves), show it to the user, then ask: `[a] Advanced Elicitation  [c] Continue  [y] YOLO rest of workflow` — wait for response before proceeding
- **#yolo mode**: if the user activates it, skip all per-step confirmations and produce all remaining output automatically, simulating an expert user
- Communicate with the user in `{communication_language}` throughout the entire workflow

---

## PHASE 0 — PRE-EXECUTION (BEFORE ANY STEP)

### 0.1 Resolve config

Load `{project-root}/_bmad/bmm/config.yaml` and resolve these variables:

| Variable | Source |
|---|---|
| `{output_folder}` | config.yaml → output_folder |
| `{planning_artifacts}` | config.yaml → planning_artifacts |
| `{implementation_artifacts}` | config.yaml → implementation_artifacts |
| `{user_name}` | config.yaml → user_name |
| `{project_name}` | config.yaml → project_name |
| `{communication_language}` | config.yaml → communication_language |
| `{document_output_language}` | config.yaml → document_output_language |
| `{user_skill_level}` | config.yaml → user_skill_level |

### 0.2 Create Phase 1 discovery branch (MANDATORY — DO NOT SKIP)

Before executing any workflow step, run the Phase 1 branch script:

```bash
node _siesa-agents/scripts/phases/phase1.js
```

- If the `discovery` branch already exists, the script will report it — continue normally.
- If created successfully, confirm to the user.

Output to the user:
> `✅ Phase 1 (discovery) branch ready. Proceeding with workflow-init...`

**DO NOT proceed to Step 1 until this is fully executed.**

---

## STEP 1 — Clone Siesa base repositories

Before running any command, resolve `{project-root}` to the **actual absolute path** of the current working directory. Never pass the literal string `{project-root}` to the shell. Each `git clone` must run as an independent Bash tool call using the full absolute path.

Use **AskUserQuestion** to present:

> "To complete the project setup, I can clone the Siesa base repositories into the `apps/` folder. What would you like to clone?"
>
> **[1] Frontend + Backend** — Clone both base repositories.
> **[2] Backend only** — Clone `BaseBackend` only.
> **[3] Skip** — Do not clone any repository.

---

### Option [1] — Frontend + Backend

Ensure `apps/` exists:
```bash
mkdir -p <resolved-project-root>/apps
```

**Copy architecture base file** (as-is, do not modify contents):
```
_siesa-agents/resources/architecture/architecture-both.md
  → {planning_artifacts}/architecture.md
```
Create destination directory if it does not exist. Confirm the file exists at destination.

**Copy UX/UI specification file** (as-is, do not modify contents):
```
_siesa-agents/resources/ux-ui/ux-design-specification.md
  → {planning_artifacts}/ux-design-specification.md
```
Create destination directory if it does not exist. Confirm the file exists at destination.

**Clone repositories** (only if target directory does NOT already exist):
```bash
git clone https://github.com/SiesaTeams/BaseFrontend.git <resolved-project-root>/apps/Frontend
git clone https://github.com/SiesaTeams/BaseBackend.git <resolved-project-root>/apps/Backend
```

---

### Option [2] — Backend only

Ensure `apps/` exists:
```bash
mkdir -p <resolved-project-root>/apps
```

**Copy architecture base file** (as-is, do not modify contents):
```
_siesa-agents/resources/architecture/architecture-single-backend.md
  → {planning_artifacts}/architecture.md
```
Create destination directory if it does not exist. Confirm the file exists at destination.

**Clone repository** (only if target directory does NOT already exist):
```bash
git clone https://github.com/SiesaTeams/BaseBackend.git <resolved-project-root>/apps/Backend
```

---

### Option [3] — Skip

Do not execute any command. Proceed to the Final Phase.

---

### Pre-clone existence check

Before each `git clone`, verify whether the target directory already exists:

- If `apps/Frontend` exists → do NOT clone; inform:
  > `⚠️ apps/Frontend already exists. Skipping Frontend clone.`
- If `apps/Backend` exists → do NOT clone; inform:
  > `⚠️ apps/Backend already exists. Skipping Backend clone.`

Continue with the remaining repo if only one was skipped.

### Error handling

If a `git clone` fails: show the exact error output, then ask:
> `❌ Could not clone {repo-name}. Would you like to retry? (y/n)`

- If "y" → retry once.
- If "n" or second failure → skip that repo and continue.

### Confirmation output

```
✅ Base repositories cloned into: <resolved-project-root>/apps/

  Frontend  →  apps/Frontend   (https://github.com/SiesaTeams/BaseFrontend.git)
  Backend   →  apps/Backend    (https://github.com/SiesaTeams/BaseBackend.git)

Project structure is ready. Happy building! 🚀
```

Adapt the message if only one repo was cloned or if any were skipped.

---

## PHASE FINAL — Commit Phase 1 changes (MANDATORY LAST ACTION)

After all workflow steps complete (including Step 1), inspect changes and commit.

**1. Inspect repository state:**
```bash
git status --short
git diff --stat
```

**2. Build commit message** using format:
`[Phase 1 - Discovery] <brief description of what was produced>`

Example: `[Phase 1 - Discovery] initialize project structure and clone base repositories`

Write the message in the same language used throughout the conversation.

**3. Commit via phase script:**
```bash
node _siesa-agents/scripts/phases/phase1.js --commit "<generated commit message>"
```

**4. Confirm to the user:**
> `✅ Project initialization changes committed to Phase 1 (discovery) branch.`

**This is the LAST action of the workflow. Do not execute any further steps after this commit.**
