## Accounting Rule Enforcement
<!-- FEATURE_CODE_JIRA=PENDING:accounting-rule-enforcement -->

### Epic 3-1: Accounting Invariant Engine

Make invalid accounting states unrepresentable — the server-side invariant engine and single source of truth for accounting rules.

#### Acceptance Criteria (QA Validation)
- [ ] **AC-E3-1.1:** The system rejects an account whose debit/credit nature is incoherent with its PUC classification, returning an actionable reason.
- [ ] **AC-E3-1.2:** The system prevents two accounts with the same code within the same plan.
- [ ] **AC-E3-1.3:** The system prevents making or creating a title account as postable.
- [ ] **AC-E3-1.4:** Once an account is in use, the system locks editing of critical fields (plan, nature).
- [ ] **AC-E3-1.5:** A user can set posting-requirement flags (third party, cost center, budget control, exchange-difference).

#### Story 3-1.01: Structured invariant-error contract

As a developer/consumer,
I want every accounting rule violation returned as a structured, machine-readable error,
So that clients and consumers can react consistently without re-implementing rules.

**Acceptance Criteria:**

**Given** any rejected accounting operation
**When** the domain returns a `Result` failure
**Then** the API responds with Problem Details RFC 7807 carrying a machine-readable invariant code (e.g., `TITLE_ACCOUNT_NOT_POSTABLE`, `NATURE_INCOHERENT_WITH_CLASS`, `LOCKED_FIELD_IN_USE`, `HIERARCHY_CYCLE`, `PARENT_MUST_BE_TITLE`) plus a human-readable Spanish reason (NFR6, NFR11, NFR15).

**Given** the rules
**When** they are implemented
**Then** they live in the Domain/Application layer only (single source of truth), never duplicated in the UI or consumers (NFR16).

#### Story 3-1.02: Validate nature against PUC classification

As an accounting user,
I want the system to validate an account's debit/credit nature against its PUC classification,
So that incoherent accounts can never be saved.

**Acceptance Criteria:**

**Given** an account with a nature incoherent with its classification
**When** I save
**Then** the operation is rejected with invariant code `NATURE_INCOHERENT_WITH_CLASS` and an actionable reason (server-side, regardless of client — NFR3).

**Given** a coherent nature/classification pair
**When** I save
**Then** the account is accepted.

#### Story 3-1.03: Enforce account-code uniqueness per plan

As an accounting user,
I want the system to prevent duplicate account codes within the same plan,
So that each account is unambiguously identifiable.

**Acceptance Criteria:**

**Given** an existing account code within a plan
**When** I attempt to create another account with the same code in that plan
**Then** the operation is rejected (domain check + `uk_accounts_code_plan` unique constraint) with a clear reason.

**Given** the same code under a different plan (future alternate plans)
**When** evaluated
**Then** uniqueness is scoped per plan.

#### Story 3-1.04: Reject making a title account postable

As an accounting user,
I want the system to reject any attempt to make a title account postable,
So that only leaf/detail accounts can receive postings.

**Acceptance Criteria:**

**Given** a title (summary) account
**When** I attempt to mark it postable/detail while it summarizes children
**Then** the operation is rejected with invariant code `TITLE_ACCOUNT_NOT_POSTABLE`.

#### Story 3-1.05: Detect and expose "in use" status

As a developer/consumer,
I want the system to detect and expose whether an account is in use,
So that immutability rules can be driven by real usage.

**Acceptance Criteria:**

**Given** an account referenced by transactions (or a PoC-simulated usage flag)
**When** I query the account
**Then** the response exposes an `inUse` indicator.

**Given** an account not referenced
**When** queried
**Then** `inUse` is false.

#### Story 3-1.06: Lock critical fields once an account is in use

As an accounting user,
I want critical fields (plan, nature) locked once an account is in use,
So that historical accounting integrity is preserved.

**Acceptance Criteria:**

**Given** an in-use account
**When** I attempt to modify plan or nature
**Then** the operation is rejected with invariant code `LOCKED_FIELD_IN_USE` and an actionable reason.

**Given** an account not in use
**When** I modify those fields
**Then** the change is allowed (subject to other invariants).

#### Story 3-1.07: Set posting-requirement flags

As an accounting user,
I want to set an account's posting-requirement flags,
So that downstream posting enforces the correct data capture.

**Acceptance Criteria:**

**Given** the account form
**When** I set flags for third party, cost center, budget control, and exchange-difference
**Then** the flags persist and are returned in the account representation.

**Given** posting-requirement flags on a title account
**When** evaluated
**Then** they are only meaningful for detail/postable accounts (consistent with type rules).
