## Global Catalog & Per-Company Override
<!-- FEATURE_CODE_JIRA=PENDING:global-catalog-per-company-override -->

### Epic 4-1: Global Catalog & Per-Company Override

Demonstrate the GLOBAL + per-company override pattern end-to-end — one centrally-governed catalog, locally tailored (enable/disable) without duplication, with strict company isolation.

#### Acceptance Criteria (QA Validation)
- [ ] **AC-E4-1.1:** A corporate administrator can create and edit accounts in the GLOBAL catalog inherited by all companies.
- [ ] **AC-E4-1.2:** A user can enable or disable a GLOBAL account for their own company without altering the shared catalog.
- [ ] **AC-E4-1.3:** Effective active status per company resolves via override if present, otherwise inherits from GLOBAL.
- [ ] **AC-E4-1.4:** One company's changes never affect another company or the GLOBAL catalog.
- [ ] **AC-E4-1.5:** The system warns of impact before applying a deactivation (global or per-company).

#### Story 4-1.01: Govern the GLOBAL catalog (corporate administrator)

As a corporate financial administrator,
I want to create and edit accounts in the GLOBAL catalog,
So that all companies inherit a consistent, centrally-governed chart.

**Acceptance Criteria:**

**Given** the GLOBAL catalog
**When** I create or edit an account without a company context
**Then** the account is stored as GLOBAL and is inherited by all companies by default.

**Given** an immutable field (Code, Name)
**When** editing a GLOBAL account
**Then** those fields are not overridable and are governed centrally (R-MP-004).

#### Story 4-1.02: Enable/disable a GLOBAL account per company

As an accounting user,
I want to enable or disable a GLOBAL account for my own company,
So that my company sees only the accounts it uses without changing the shared catalog.

**Acceptance Criteria:**

**Given** a GLOBAL account and a company context
**When** I disable it for my company via `POST /api/v1/accounting/accounts/{id}/override`
**Then** an `accounts_overrides` row is created/updated with the company's `IsActive` value, and the GLOBAL catalog is unchanged.

**Given** the overrides model
**When** it is created
**Then** overridable fields are nullable and immutable fields are excluded (R-MP-005, R-MP-007).

#### Story 4-1.03: Resolve effective active status per company (tri-state)

As a developer/consumer,
I want effective active status resolved per company using tri-state resolution,
So that the correct status is returned whether or not an override exists.

**Acceptance Criteria:**

**Given** a company override with a non-null `IsActive`
**When** the effective status is resolved
**Then** the override value is used.

**Given** no override (or null field)
**When** resolved
**Then** the value is inherited from the GLOBAL base (Override.Field == NULL → inherit).

#### Story 4-1.04: Guarantee multi-company isolation

As a corporate financial administrator,
I want each company's active/inactive view isolated,
So that one company's changes never affect another company or the GLOBAL catalog.

**Acceptance Criteria:**

**Given** company A disables an account
**When** company B resolves the same account
**Then** company B's resolution is unaffected, and the GLOBAL base is unaffected (NFR8).

**Given** the isolation behavior
**When** verified
**Then** integration tests demonstrate no cross-company or GLOBAL mutation.

#### Story 4-1.05: Warn of deactivation impact

As an accounting user,
I want to see the impact before applying a deactivation,
So that I don't disable an account that is still needed.

**Acceptance Criteria:**

**Given** a deactivation request (global or per-company)
**When** I initiate it
**Then** an impact preview is shown (e.g., dependent/children or in-use indication) in a confirmation dialog (siesa-ui-kit `AlertDialog`) with Spanish text, Cancel left / Confirm right, before the change is applied (FR24, NFR11).
