## Account Lifecycle & Audit
<!-- FEATURE_CODE_JIRA=PENDING:account-lifecycle-and-audit -->

### Epic 7-1: Account Lifecycle & Audit

Guarantee traceability and safe lifecycle transitions, and deliver all operations through a guided administrative UI that keeps users on valid paths.

#### Acceptance Criteria (QA Validation)
- [ ] **AC-E7-1.1:** The system preserves a traceable history for every account across creation, edits, and deactivation.
- [ ] **AC-E7-1.2:** The system prevents hard deletion of in-use accounts, permitting only soft-deactivation.
- [ ] **AC-E7-1.3:** A user can perform all catalog, hierarchy, and per-company override operations from a guided admin UI that pre-constrains inputs to valid choices.
- [ ] **AC-E7-1.4:** A user can view an account's audit timeline.

#### Story 7-1.01: Preserve a traceable account history

As an accounting user,
I want a traceable history preserved for every account,
So that all lifecycle changes are auditable.

**Acceptance Criteria:**

**Given** an account
**When** it is created, edited, or deactivated
**Then** the change is recorded with actor (`CreatedByUserID`/`UpdatedByUserID`), `DateTimeOffset` timestamps, and enough detail to reconstruct the lifecycle (NFR9).

**Given** the audit trail
**When** retained
**Then** history is never lost on deactivation (NFR5).

#### Story 7-1.02: Prevent hard deletion of in-use accounts

As an accounting user,
I want the system to prevent hard deletion of in-use accounts,
So that referenced accounting data is never orphaned.

**Acceptance Criteria:**

**Given** an in-use account
**When** a hard-delete is attempted
**Then** it is rejected (409/blocked) with a human-readable reason, and only soft-deactivation is permitted.

**Given** an account not in use
**When** removal is requested
**Then** soft-deactivation is still the applied outcome (no hard delete of masters in the PoC).

#### Story 7-1.03: Guided administrative UI for all operations

As an accounting user,
I want a guided admin UI that pre-constrains inputs to valid choices,
So that I can perform catalog, hierarchy, and override operations correctly in under a minute.

**Acceptance Criteria:**

**Given** the admin console (siesa-ui-kit `MasterCrud` + `LookupField` + `Tree`)
**When** I perform catalog, hierarchy, or per-company override operations
**Then** inputs are pre-constrained (valid parents only, constrained/coherent nature), all text is in Spanish, and the UI is consistent with the Siesa suite (NFR10, NFR12).

**Given** the UI
**When** rendered
**Then** it satisfies WCAG 2.1 AA (contrast, focus rings, 44px targets, semantic HTML, `data-testid`) and supports dark mode.

#### Story 7-1.04: View an account's audit timeline

As an accounting user,
I want to view an account's audit timeline,
So that I can review its full lifecycle history in context.

**Acceptance Criteria:**

**Given** an account with history
**When** I open its audit view (siesa-ui-kit `AuditTimeline` / `AuditHistoryPanel` / `AuditEntryDetail` / `AuditTimestamp`)
**Then** I see a chronological, human-readable timeline of creation, edits, and deactivation events in Spanish.
