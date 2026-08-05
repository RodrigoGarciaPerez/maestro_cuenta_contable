# Siesa Extension — Epic Template AC Override

This file extends the BMAD base epics template with a mandatory Acceptance Criteria section for QA validation.

Add the following block inside each Epic section, **after the Epic goal statement and before the FRs covered line**:

---

```markdown
### Acceptance Criteria (QA Validation)

<!--
  High-level criteria for QA team validation.
  Write from end-user perspective, using business language.
  Each criterion should be verifiable without technical knowledge.
  These criteria validate the COMPLETE epic functionality.
-->

- [ ] **AC-E{{NNN}}-{{E}}.1:** {{high_level_criterion_1}}
- [ ] **AC-E{{NNN}}-{{E}}.2:** {{high_level_criterion_2}}
- [ ] **AC-E{{NNN}}-{{E}}.3:** {{high_level_criterion_3}}

**FRs covered:** {{epic_frs}}
```

---

## Writing Guidelines

**✅ DO (Correct examples — business language, user perspective):**
- "A new user can complete registration and receive a confirmation email"
- "Users can search for products and see relevant results"
- "The shopping cart persists across browser sessions"
- "Users receive a notification when their order status changes"

**❌ DON'T (Wrong examples — too technical):**
- "API returns 200 status code with JWT token"
- "Database query executes in less than 100ms"
- "Redis cache invalidates on entity update"
- "WebSocket connection established with heartbeat"

## Numbering Convention

Epic and story IDs follow the centralized convention in `@_siesa-agents/resources/conventions/epic-story-naming-convention.md`.

- Epic `{NNN}-{E}` → criteria are `AC-E{NNN}-{E}.1`, `AC-E{NNN}-{E}.2`, `AC-E{NNN}-{E}.3` (e.g., Epic 16-1 → `AC-E16-1.1`)
- Minimum 3, maximum 5 criteria per epic
- Each criterion must map to at least one story within the epic
