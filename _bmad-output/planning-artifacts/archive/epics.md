---
stepsCompleted: [1, 2, 3, 4]
inputDocuments:
  - _bmad-output/planning-artifacts/prd/index.md
  - _bmad-output/planning-artifacts/prd/functional-requirements.md
  - _bmad-output/planning-artifacts/prd/non-functional-requirements.md
  - _bmad-output/planning-artifacts/prd/product-scope.md
  - _bmad-output/planning-artifacts/prd/feat-001-catalog-management.md
  - _bmad-output/planning-artifacts/prd/feat-002-hierarchy-management.md
  - _bmad-output/planning-artifacts/prd/feat-003-accounting-rule-enforcement.md
  - _bmad-output/planning-artifacts/prd/feat-004-global-catalog-per-company-override.md
  - _bmad-output/planning-artifacts/prd/feat-005-discovery-navigation.md
  - _bmad-output/planning-artifacts/prd/feat-006-consumer-query-contract.md
  - _bmad-output/planning-artifacts/prd/feat-007-account-lifecycle-audit.md
  - _bmad-output/planning-artifacts/architecture.md
  - _bmad-output/planning-artifacts/ux-design-specification.md
---

# Accounting Account Master (Chart of Accounts / PUC) - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for the **Accounting Account Master (PUC)**, decomposing the requirements from the PRD, the UX Design Specification, and the Architecture decisions into implementable stories. Epics are grouped **by feature** (feat-001 … feat-007) following the SIESA convention. IDs follow `@_siesa-agents/resources/conventions/epic-story-naming-convention.md`: epics `{NNN}-{E}`, stories `{NNN}-{E}.{HH}`, where `NNN` is the feature number.

## Requirements Inventory

### Functional Requirements

**Catalog Management (feat-001)**
- FR1: An accounting user can create a title (summary) account in the chart of accounts.
- FR2: An accounting user can create a detail (postable) account in the chart of accounts.
- FR3: An accounting user can edit an existing account's editable attributes.
- FR4: An accounting user can query and view a single account with all its attributes.
- FR5: An accounting user can soft-deactivate an account while preserving its history.
- FR6: An accounting user can reactivate a previously deactivated account.
- FR7: An accounting user can associate each account with an account plan (a single principal plan in the PoC, with plan identity reserved for future alternate plans).

**Hierarchy Management (feat-002)**
- FR8: An accounting user can assign a parent account to position an account within the hierarchy (Class → Group → Account → Subaccount → Auxiliary).
- FR9: An accounting user can navigate the account tree, expanding parents to view their children.
- FR10: The system enforces that only title accounts can be parents and that detail accounts cannot have children.
- FR11: The system prevents the formation of hierarchy cycles when a parent is assigned or changed.
- FR12: The system enforces coherence between a child account and its parent (classification and nature consistency).

**Accounting Rule Enforcement (feat-003)**
- FR13: The system validates each account's debit/credit nature against its PUC classification and rejects incoherent combinations.
- FR14: The system enforces account-code uniqueness per account plan.
- FR15: The system rejects any attempt to make a title (summary) account postable.
- FR16: The system locks critical fields (plan, nature) against modification once an account is in use.
- FR17: The system detects and exposes whether an account is "in use" (referenced by transactions) to drive immutability rules.
- FR18: The system returns a structured, actionable error (violated invariant plus a human-readable reason) whenever an accounting rule is violated.
- FR19: An accounting user can set an account's posting-requirement flags (third party, cost center, budget control, exchange-difference).

**Global Catalog & Per-Company Override (feat-004)**
- FR20: A corporate financial administrator can create and edit accounts in the GLOBAL catalog inherited by all companies.
- FR21: An accounting user can enable or disable a GLOBAL account for their own company without altering the shared catalog.
- FR22: The system resolves an account's effective active status per company using tri-state resolution (company override if present, otherwise inherit from GLOBAL).
- FR23: The system isolates each company's active/inactive view so one company's changes never affect another company or the GLOBAL catalog.
- FR24: The system warns of impact before applying a deactivation (global or per-company).

**Discovery & Navigation (feat-005)**
- FR25: An accounting user can retrieve a paginated list of accounts.
- FR26: An accounting user can filter the account list by code, name, nature, type/classification, status, and parent.
- FR27: An accounting user can look up candidate parent accounts while creating or editing an account.
- FR28: An accounting user can view a company-resolved account view distinguishing inherited from overridden accounts.

**Consumer Query Contract (feat-006)**
- FR29: A consumer service can query whether an account exists.
- FR30: A consumer service can query whether an account is active for a given company.
- FR31: A consumer service can query whether an account is postable (a detail account).
- FR32: A consumer service can query an account's posting requirements (third party, cost center, budget control, exchange-difference).
- FR33: A consumer service can resolve existence, active status, postability, and posting requirements for a company-and-account pair from a single authoritative query.

**Account Lifecycle & Audit (feat-007)**
- FR34: The system preserves a traceable history for every account across creation, edits, and deactivation.
- FR35: The system prevents hard deletion of accounts that are in use, permitting only soft-deactivation.
- FR36: An accounting user can perform all catalog, hierarchy, and per-company override operations through a guided administrative UI that pre-constrains inputs to valid choices (valid parents, constrained nature).

### NonFunctional Requirements

**Performance**
- NFR1: Interactive administrative operations (create, edit, query, list, tree navigation) return within ~2 seconds under PoC data volumes, keeping account creation under 1 minute.
- NFR2: The consumer resolve query returns within ~2 seconds in the PoC; an aggressive sub-200ms target is explicitly deferred to the Growth phase.

**Reliability & Data Integrity**
- NFR3: All accounting invariants are enforced server-side; the system never persists an account in a state that violates an invariant, regardless of the client used.
- NFR4: Structural operations (parent assignment/move, create, deactivate) remain consistent under concurrent access — the tree never lands in an invalid intermediate state (no cycles, no orphaned or partially applied moves).
- NFR5: Soft-deactivation preserves full account history; accounts in use are never hard-deleted.
- NFR6: Every rejected operation returns a structured error carrying the violated invariant and a human-readable reason.

**Security & Access (PoC posture)**
- NFR7: The PoC runs as an open service (no authentication or authorization) as a conscious constraint; authentication, authorization, and company-from-token resolution are deferred to suite integration.
- NFR8: Multi-company isolation holds: one company's overrides never mutate the GLOBAL catalog or another company's resolution.
- NFR9: A full, traceable audit trail is retained for every account for accounting traceability.

**Usability**
- NFR10: Guided forms pre-constrain inputs to valid choices (valid parents, constrained nature) so a user creates a correct account in under 1 minute without memorizing accounting rules.
- NFR11: Rejection and validation messages are human-readable and actionable, stating which rule was violated and why.
- NFR12: The administrative UI is visually and behaviorally consistent with the Siesa suite via siesa-ui-kit and the MasterCrud component.

**Integration & Interoperability**
- NFR13: The authoritative consumer query contract is stable and versioned from the start (under `/api/v1`) so consumers never re-implement accounting rules.
- NFR14: The contract is documented for consumer integration (OpenAPI spec surfaced via Scalar per corporate standard — NO Swagger UI).
- NFR15: The API is REST/JSON, and rule violations expose machine-readable invariant codes (e.g., TITLE_ACCOUNT_NOT_POSTABLE, NATURE_INCOHERENT_WITH_CLASS, LOCKED_FIELD_IN_USE, HIERARCHY_CYCLE, PARENT_MUST_BE_TITLE).

**Maintainability**
- NFR16: Accounting rules are centralized in a single backend domain layer (single source of truth); they are not duplicated across consumers or re-implemented in the UI.
- NFR17: The model reserves extensibility hooks (plan identity, richer override surface, denormalized tree, alternate plans) without implementing them in the PoC.

### Additional Requirements

_Technical requirements extracted from `architecture.md` (Siesa corporate base) that shape implementation. Treated as reference — no dedicated "implement the corporate design system" epic; these constraints are woven into feature stories and the foundation epic._

- **AR-STARTER: Starter/base already cloned.** `apps/Backend` (`BaseBackend.sln`, .NET 10 Clean Architecture: API/Application/Domain/Infrastructure/Test) and `apps/Frontend` (Vite 7 + TanStack Router/Query + Zustand + Tailwind v4 + siesa-ui-kit) exist in the monorepo. The foundation epic wires the Account/PUC domain onto these bases rather than scaffolding from zero.
- **AR1: Clean Architecture + DDD**, dependencies inward (`Domain ← Application ← Infrastructure ← API`); business logic only in Domain/Application. Central package management (`Directory.Packages.props`).
- **AR2: PostgreSQL 18+** dedicated DB, schema `accounting`, snake_case via `ApplySnakeCaseNaming()` LAST in `OnModelCreating`.
- **AR3: MasterPattern GLOBAL master** — extend `BaseMasterService<T>`, implement `IMasterEntity`, static `MasterDefinition`, `accounts_overrides` table, `POST /{id}/override` and `POST /{id}/assign` endpoints. Immutable fields (Code, Name) not in overrides; overridable fields nullable.
- **AR4: UUID v7 PKs** (`Guid.CreateVersion7()`), **`DateTimeOffset`** timestamps (never `DateTime`), **xmin optimistic concurrency** (`rowVersion` in GET; PUT/DELETE require it; mismatch → 409).
- **AR5: Result Pattern** for all domain/application operations — never throw for expected business validations.
- **AR6: Minimal API** endpoints grouped `app.MapGroup("/api/v1/accounting")` (URL versioning mandatory); errors via Problem Details RFC 7807 (400/404/409).
- **AR7: LookupField** — `POST /api/v1/accounts/search` with `AsNoTracking()`, `AddLookupFieldQueryBuilder()`, handle `LookupFieldValidationException` → 400.
- **AR8: API docs via Scalar** (NO Swagger UI).
- **AR9: DI registration order** in `Program.cs`: Localization → FluentValidation → DbContext → Repositories → ApplicationServices → MasterPattern → AccessManager → LookupField → HealthChecks.
- **AR10: Frontend** — TanStack Router file-based routes, TanStack Query for server state, Zustand feature stores, React Hook Form + Zod, Single-SPA entry (`src/spa.tsx`), `routeTree.gen.ts` never edited.
- **AR11: TDD mandatory** — backend xUnit (unit: EF Core InMemory; integration: `Testcontainers.PostgreSql`); frontend Vitest + RTL + MSW; target >80% coverage.
- **AR12: RBAC posture (PoC).** Corporate standard is `RequirePermission` on every endpoint; per **NFR7** the PoC runs open (no auth). Endpoints are structured so authorization/`Company-ID`-from-token can be enabled later without redesign; company is supplied explicitly (header/param) in the PoC.
- **AR13: Audit identity.** Entities carry `CreatedByUserID`/`UpdatedByUserID` (FK toward `amgr_users_prj` projection). In the open PoC, user identity is stubbed/supplied; the projection + Dapr sync remain an extensibility hook.

### UX Design Requirements

_Extracted from `ux-design-specification.md` (Siesa corporate base) as first-class inputs, scoped to this PUC master. Used as reference — folded into feature stories rather than a standalone design-system epic._

- **UX-DR1:** All account-master admin screens built with **siesa-ui-kit `MasterCrud`** (title, entityName, fields, service, `activeByCompany` for per-company), Spanish `title`/`entityName`, appropriate `navigationType` for form size.
- **UX-DR2:** Account hierarchy rendered with siesa-ui-kit **`Tree`** (Class → Group → Account → Subaccount → Auxiliary), expand/collapse of parents to reveal children.
- **UX-DR3:** Parent-account and company selection via **`LookupField`** (`type: 'lookup'`, R-LF-001) — never a plain `<select>`; dependent lookups use `dependencies={[...]}` + `disabled`.
- **UX-DR4:** Account lifecycle history surfaced with siesa-ui-kit **Audit** components (`AuditHistoryPanel`, `AuditTimeline`, `AuditEntryDetail`, `AuditTimestamp`).
- **UX-DR5:** All user-facing text in **Spanish** (labels, buttons, toasts, validation, API messages shown to user), using a `MESSAGES` constants file; code/logs/commits in English.
- **UX-DR6:** **Guided forms** (React Hook Form + Zod) that pre-constrain inputs to valid choices (valid parents only, constrained/coherent nature) so a correct account is created in under a minute.
- **UX-DR7:** **Actionable error display** — map machine-readable invariant codes (TITLE_ACCOUNT_NOT_POSTABLE, NATURE_INCOHERENT_WITH_CLASS, LOCKED_FIELD_IN_USE, HIERARCHY_CYCLE, PARENT_MUST_BE_TITLE) to human-readable Spanish messages via inline field errors + `sonner` toasts.
- **UX-DR8:** **Deactivation-impact confirmation dialog** (`AlertDialog`) before global or per-company deactivation, stating the consequence explicitly (Cancel left / Confirm right; destructive styling).
- **UX-DR9:** **Company-resolved view** visually distinguishing inherited vs overridden accounts (badges/indicators) and per-company active/inactive state.
- **UX-DR10:** **Paginated, filterable list** (code, name, nature, type/classification, status, parent) with filters/pagination persisted in TanStack Router **URL search params**; skeleton loading states for async lists.
- **UX-DR11:** **Accessibility WCAG 2.1 AA** — contrast (4.5:1 / 3:1), visible focus rings (`ring-2 ring-primary-600`), 44px touch targets, semantic HTML/landmarks, `<label>` association, `data-testid` (kebab-case), axe assertions in component tests.
- **UX-DR12:** **Dark mode** (Tailwind class strategy on `html`) applied consistently across all PUC screens.

### FR Coverage Map

- FR1: Epic 1-1 — Create title account
- FR2: Epic 1-1 — Create detail account
- FR3: Epic 1-1 — Edit editable attributes
- FR4: Epic 1-1 — Query/view single account
- FR5: Epic 1-1 — Soft-deactivate account (history preserved)
- FR6: Epic 1-1 — Reactivate account
- FR7: Epic 1-1 — Associate account with principal plan
- FR8: Epic 2-1 — Assign parent (positioning in hierarchy)
- FR9: Epic 2-1 — Navigate/expand account tree
- FR10: Epic 2-1 — Only title accounts can be parents; detail accounts are leaves
- FR11: Epic 2-1 — Prevent hierarchy cycles
- FR12: Epic 2-1 — Child–parent classification/nature coherence
- FR13: Epic 3-1 — Validate nature vs PUC classification
- FR14: Epic 3-1 — Code uniqueness per plan
- FR15: Epic 3-1 — Reject making title account postable
- FR16: Epic 3-1 — Lock critical fields (plan, nature) once in use
- FR17: Epic 3-1 — Detect/expose "in use" status
- FR18: Epic 3-1 — Structured actionable error on rule violation
- FR19: Epic 3-1 — Set posting-requirement flags
- FR20: Epic 4-1 — Governed GLOBAL create/edit (corporate admin)
- FR21: Epic 4-1 — Per-company enable/disable without altering shared catalog
- FR22: Epic 4-1 — Tri-state per-company active resolution
- FR23: Epic 4-1 — Company isolation
- FR24: Epic 4-1 — Deactivation-impact warning
- FR25: Epic 5-1 — Paginated account list
- FR26: Epic 5-1 — Filter list (code, name, nature, type, status, parent)
- FR27: Epic 5-1 — Parent-account lookup during create/edit
- FR28: Epic 5-1 — Company-resolved view (inherited vs overridden)
- FR29: Epic 6-1 — Consumer: account exists
- FR30: Epic 6-1 — Consumer: active for company
- FR31: Epic 6-1 — Consumer: postable (is detail)
- FR32: Epic 6-1 — Consumer: posting requirements
- FR33: Epic 6-1 — Consumer: combined resolve (single authoritative query)
- FR34: Epic 7-1 — Traceable history across lifecycle
- FR35: Epic 7-1 — Prevent hard deletion of in-use accounts (soft only)
- FR36: Epic 7-1 — Guided admin UI pre-constraining inputs

## Epic List

### Catalog Management
<!-- feat-001 -->
- Epic 1-1: Account Catalog Management (includes domain foundation) — FRs: FR1, FR2, FR3, FR4, FR5, FR6, FR7

### Hierarchy Management
<!-- feat-002 -->
- Epic 2-1: Account Hierarchy Management — FRs: FR8, FR9, FR10, FR11, FR12

### Accounting Rule Enforcement
<!-- feat-003 -->
- Epic 3-1: Accounting Invariant Engine — FRs: FR13, FR14, FR15, FR16, FR17, FR18, FR19

### Global Catalog & Per-Company Override
<!-- feat-004 -->
- Epic 4-1: Global Catalog & Per-Company Override — FRs: FR20, FR21, FR22, FR23, FR24

### Discovery & Navigation
<!-- feat-005 -->
- Epic 5-1: Account Discovery & Navigation — FRs: FR25, FR26, FR27, FR28

### Consumer Query Contract
<!-- feat-006 -->
- Epic 6-1: Consumer Query Contract — FRs: FR29, FR30, FR31, FR32, FR33

### Account Lifecycle & Audit
<!-- feat-007 -->
- Epic 7-1: Account Lifecycle & Audit — FRs: FR34, FR35, FR36

---

## Catalog Management
<!-- FEATURE_CODE_JIRA=PENDING:catalog-management -->

### Epic 1-1: Account Catalog Management

Give accounting users full lifecycle control of individual accounts (title and detail) within the GLOBAL Chart of Accounts, associated with the principal account plan. The first story wires the Account/PUC domain onto the already-cloned base (`apps/Backend`, `apps/Frontend`); subsequent stories deliver create, view, edit, activate/deactivate, and plan association.

#### Acceptance Criteria (QA Validation)
- [ ] **AC-E1-1.1:** An accounting user can create a title account and a detail account and see them listed in the catalog.
- [ ] **AC-E1-1.2:** An accounting user can open an account and view all its attributes (code, name, nature, type, plan, status).
- [ ] **AC-E1-1.3:** An accounting user can edit an account's editable attributes and the changes persist.
- [ ] **AC-E1-1.4:** An accounting user can soft-deactivate and reactivate an account without losing its data/history.
- [ ] **AC-E1-1.5:** Every account is associated with the principal account plan upon creation.

#### Story 1-1.01: Account master domain & persistence foundation

As a developer,
I want the Account/PUC master persisted and exposed through the corporate MasterPattern on the existing base solution,
So that every later catalog, hierarchy, override, and consumer capability has an authoritative account model to build on.

**Acceptance Criteria:**

**Given** the base `BaseBackend.sln` in `apps/Backend`
**When** the Account domain is added
**Then** an `AccountEntity` implements `IMasterEntity` with a private ctor, static `Create(...)` factory, UUID v7 PK (`Guid.CreateVersion7()`), `DateTimeOffset` timestamps, immutable `Code`, and `uint Version` mapped to PostgreSQL `xmin`
**And** the entity carries `Nature`, `Classification`/`Type` (title vs detail), `PlanId`, `ParentAccountId?`, posting-requirement flags, `IsActive`, and audit FKs (`CreatedByUserID`/`UpdatedByUserID`).

**Given** the Infrastructure layer
**When** the EF Core configuration and migration are created
**Then** the `accounts` table is created in the `accounting` schema with `ApplySnakeCaseNaming()` applied LAST, a `uk_accounts_code_plan` unique constraint reserved, `DEFAULT uuidv7()` on the PK, and `builder.Ignore(e => e.DomainEvents)`.

**Given** `Program.cs`
**When** services are registered
**Then** the DI order is Localization → FluentValidation → DbContext → Repositories → ApplicationServices → MasterPattern → AccessManager → LookupField → HealthChecks
**And** the Account master extends `BaseMasterService<T>`, declares a static `MasterDefinition` of type GLOBAL, exposes the `/api/v1/accounting/accounts` MapGroup skeleton and `POST /api/v1/accounting/accounts/search` (LookupField, `AsNoTracking()`, handles `LookupFieldValidationException` → 400)
**And** `/health` returns healthy with the PostgreSQL check, and API docs are served via Scalar (no Swagger UI).

**Given** the corporate PoC posture (NFR7)
**When** endpoints are defined
**Then** they are structured so authorization can be enabled later without redesign, and company/user identity is supplied explicitly (header/param/stub) in the PoC.

#### Story 1-1.02: Create a detail (postable) account

As an accounting user,
I want to create a detail (postable) account,
So that transactions can eventually be posted to a valid leaf account.

**Acceptance Criteria:**

**Given** the account creation form (siesa-ui-kit `MasterCrud`, Spanish labels)
**When** I submit a valid detail account (code, name, nature, classification, plan)
**Then** the account is persisted as type "detail/postable" via `POST /api/v1/accounting/accounts`, returns 201 with the created representation, and appears in the catalog list
**And** a success toast in Spanish ("Datos guardados correctamente") is shown.

**Given** an invalid or incomplete submission
**When** I submit
**Then** the domain returns a `Result` failure (no exception), the API responds 400 Problem Details, and the form shows human-readable Spanish inline errors.

#### Story 1-1.03: Create a title (summary) account

As an accounting user,
I want to create a title (summary) account,
So that I can group detail accounts under summarizing nodes of the chart.

**Acceptance Criteria:**

**Given** the account creation form
**When** I create an account of type "title/summary"
**Then** the account is persisted as non-postable and eligible to be a parent, and appears in the catalog list.

**Given** a title account
**When** it is viewed
**Then** it is clearly distinguished from detail accounts (type indicator) in both the form and the list.

#### Story 1-1.04: View a single account with all attributes

As an accounting user,
I want to open an account and see all its attributes,
So that I can verify its configuration.

**Acceptance Criteria:**

**Given** an existing account
**When** I request `GET /api/v1/accounting/accounts/{id}`
**Then** the response includes id, code, name, nature, type/classification, plan, parent, posting-requirement flags, status, and `rowVersion`.

**Given** a non-existent id
**When** I request it
**Then** the API returns 404 Problem Details.

#### Story 1-1.05: Edit an account's editable attributes

As an accounting user,
I want to edit an account's editable attributes,
So that I can correct or update its configuration safely.

**Acceptance Criteria:**

**Given** an existing account and its current `rowVersion`
**When** I submit `PUT /api/v1/accounting/accounts/{id}` with valid changes and the matching `rowVersion`
**Then** the changes persist and the response returns the updated representation with a new `rowVersion`.

**Given** a stale `rowVersion` (another user changed the account)
**When** I submit
**Then** the API returns 409 Problem Details (concurrency conflict) and the UI shows an actionable Spanish message.

**Given** an attempt to change an immutable field (e.g., `Code`)
**When** I submit
**Then** the change is rejected as a `Result` failure with a clear reason.

#### Story 1-1.06: Soft-deactivate and reactivate an account

As an accounting user,
I want to deactivate and later reactivate an account,
So that I can retire accounts from use without losing their history.

**Acceptance Criteria:**

**Given** an active account
**When** I deactivate it
**Then** its status becomes inactive (soft), the record and its history are preserved (never hard-deleted), and the list reflects the inactive state.

**Given** a previously deactivated account
**When** I reactivate it
**Then** its status returns to active and no historical data is lost.

#### Story 1-1.07: Associate an account with the principal account plan

As an accounting user,
I want each account associated with the principal account plan,
So that accounts belong to a coherent chart and the model is ready for future alternate plans.

**Acceptance Criteria:**

**Given** account creation
**When** an account is created
**Then** it is associated with the single principal account plan by default, and code uniqueness is scoped to that plan.

**Given** the data model
**When** plan identity is stored
**Then** plan identity is represented as an extensibility hook (reserved for future alternate plans) without exposing alternate-plan management in the PoC.

---

## Hierarchy Management
<!-- FEATURE_CODE_JIRA=PENDING:hierarchy-management -->

### Epic 2-1: Account Hierarchy Management

Maintain a correct, navigable account tree (Class → Group → Account → Subaccount → Auxiliary) resolved via parent reference, enforcing structural integrity at the domain level.

#### Acceptance Criteria (QA Validation)
- [ ] **AC-E2-1.1:** A user can assign or change an account's parent and position it in the tree.
- [ ] **AC-E2-1.2:** A user can navigate the tree, expanding parents to reveal their children.
- [ ] **AC-E2-1.3:** The system prevents a detail account from having children and a non-title account from being a parent.
- [ ] **AC-E2-1.4:** The system rejects a parent assignment that would create a cycle.
- [ ] **AC-E2-1.5:** The system rejects child–parent combinations that are incoherent in classification/nature.

#### Story 2-1.01: Assign or change an account's parent

As an accounting user,
I want to assign or change an account's parent using a guided lookup,
So that I can position the account correctly within the hierarchy.

**Acceptance Criteria:**

**Given** an account and the parent selector (siesa-ui-kit `LookupField`, `type: 'lookup'`, consuming the account `/search` endpoint)
**When** I select a valid title account as the parent and save
**Then** the account's `parent_account_id` is updated and it appears under that parent in the tree.

**Given** a parent change
**When** it is applied
**Then** the operation is consistent under concurrency (no orphaned or partially applied moves) and returns a `Result`.

#### Story 2-1.02: Enforce title-parent / detail-leaf rules

As an accounting user,
I want the system to enforce that only title accounts can be parents and detail accounts cannot have children,
So that the hierarchy stays structurally valid.

**Acceptance Criteria:**

**Given** an attempt to assign a detail (postable) account as a parent
**When** I save
**Then** the operation is rejected with invariant code `PARENT_MUST_BE_TITLE` and a human-readable Spanish reason.

**Given** a title account that has children
**When** I attempt to convert it to detail
**Then** the operation is rejected until the children are removed/reassigned.

#### Story 2-1.03: Prevent hierarchy cycles

As an accounting user,
I want the system to block parent assignments that would create a cycle,
So that the tree never becomes invalid.

**Acceptance Criteria:**

**Given** an account
**When** I attempt to set its parent to itself or to any of its descendants
**Then** the operation is rejected with invariant code `HIERARCHY_CYCLE` and an actionable reason.

**Given** concurrent reparent operations
**When** they are applied
**Then** the tree never lands in an invalid intermediate state (NFR4).

#### Story 2-1.04: Enforce child–parent classification/nature coherence

As an accounting user,
I want a child account's classification and nature validated against its parent,
So that the chart stays internally coherent.

**Acceptance Criteria:**

**Given** a parent with a defined classification and nature
**When** I assign a child whose classification/nature is incoherent with the parent
**Then** the operation is rejected with a clear invariant reason.

**Given** a coherent child
**When** I assign it
**Then** the assignment succeeds.

#### Story 2-1.05: Navigate the account tree

As an accounting user,
I want to navigate the account tree and expand parents,
So that I can explore the hierarchy and locate accounts in context.

**Acceptance Criteria:**

**Given** the hierarchy view (siesa-ui-kit `Tree`)
**When** I expand a title account
**Then** its direct children are displayed, and interactive tree operations return within ~2 seconds under PoC volumes (NFR1).

**Given** the tree
**When** it renders
**Then** it meets accessibility requirements (keyboard navigation, visible focus, WCAG 2.1 AA) and supports dark mode.

---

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

---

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

---

## Discovery & Navigation
<!-- FEATURE_CODE_JIRA=PENDING:discovery-and-navigation -->

### Epic 5-1: Account Discovery & Navigation

Let users find and situate accounts quickly within potentially large catalogs, with paginated listing, filtering, parent lookup, and a company-resolved view.

#### Acceptance Criteria (QA Validation)
- [ ] **AC-E5-1.1:** A user can retrieve a paginated list of accounts.
- [ ] **AC-E5-1.2:** A user can filter the list by code, name, nature, type/classification, status, and parent.
- [ ] **AC-E5-1.3:** A user can look up candidate parent accounts while creating or editing an account.
- [ ] **AC-E5-1.4:** A user can view the company-resolved list distinguishing inherited from overridden accounts.

#### Story 5-1.01: Paginated account list

As an accounting user,
I want a paginated list of accounts,
So that I can browse large catalogs efficiently.

**Acceptance Criteria:**

**Given** the account list (siesa-ui-kit `MasterCrud`)
**When** I open it
**Then** accounts are returned page by page, with pagination state kept in TanStack Router URL search params, and skeleton loading states shown while fetching.

**Given** an empty catalog
**When** the list loads
**Then** a Spanish empty state is displayed.

#### Story 5-1.02: Filter the account list

As an accounting user,
I want to filter the account list,
So that I can quickly narrow to the accounts I need.

**Acceptance Criteria:**

**Given** the list
**When** I filter by code, name, nature, type/classification, status, or parent
**Then** the results update accordingly, with filter state in URL search params, and interactive filtering returns within ~2 seconds (NFR1).

**Given** filter input
**When** it reaches the backend (DynamicLinq)
**Then** the input is sanitized before query composition.

#### Story 5-1.03: Parent-account lookup during create/edit

As an accounting user,
I want to look up candidate parent accounts while creating or editing,
So that I only pick valid parents without memorizing the tree.

**Acceptance Criteria:**

**Given** the create/edit form
**When** I search for a parent (siesa-ui-kit `LookupField` → `POST /api/v1/accounting/accounts/search`)
**Then** only valid candidate parents (title accounts) are offered, results are returned using `AsNoTracking()`, and validation errors return 400.

**Given** dependent selection (e.g., company context)
**When** applicable
**Then** the LookupField uses `dependencies={[...]}` + `disabled` until prerequisites are set.

#### Story 5-1.04: Company-resolved view (inherited vs overridden)

As an accounting user,
I want a company-resolved view that distinguishes inherited from overridden accounts,
So that I understand what my company has customized.

**Acceptance Criteria:**

**Given** a selected company
**When** I view the resolved list
**Then** each account shows its effective status and a clear indicator (badge) distinguishing inherited (GLOBAL) from overridden (company) accounts.

---

## Consumer Query Contract
<!-- FEATURE_CODE_JIRA=PENDING:consumer-query-contract -->

### Epic 6-1: Consumer Query Contract

Be the single authoritative source consumers query for account truth, so no downstream service re-implements accounting rules. Stable, versioned REST/JSON contract under `/api/v1`.

#### Acceptance Criteria (QA Validation)
- [ ] **AC-E6-1.1:** A consumer service can query whether an account exists.
- [ ] **AC-E6-1.2:** A consumer service can query whether an account is active for a given company.
- [ ] **AC-E6-1.3:** A consumer service can query whether an account is postable (detail) and its posting requirements.
- [ ] **AC-E6-1.4:** A consumer service can resolve existence, active status, postability, and posting requirements from a single authoritative query.

#### Story 6-1.01: Query whether an account exists

As a consumer service,
I want to query whether an account exists,
So that I can validate references before using them.

**Acceptance Criteria:**

**Given** an account code/id
**When** I call the existence query under `/api/v1`
**Then** the response indicates whether the account exists, in REST/JSON, within ~2 seconds (NFR2).

#### Story 6-1.02: Query whether an account is active for a company

As a consumer service,
I want to query whether an account is active for a given company,
So that I respect per-company activation.

**Acceptance Criteria:**

**Given** a company-and-account pair
**When** I call the active-status query
**Then** the response reflects tri-state resolution (override else inherit from GLOBAL).

#### Story 6-1.03: Query postability and posting requirements

As a consumer service,
I want to query whether an account is postable and what its posting requirements are,
So that I can enforce correct posting without re-implementing rules.

**Acceptance Criteria:**

**Given** an account
**When** I query postability
**Then** the response indicates whether it is a detail (postable) account.

**Given** an account
**When** I query posting requirements
**Then** the response returns the third party, cost center, budget control, and exchange-difference flags.

#### Story 6-1.04: Single authoritative resolve query

As a consumer service,
I want a single query that resolves existence, active status, postability, and posting requirements for a company-and-account pair,
So that I get all account truth in one authoritative, versioned call.

**Acceptance Criteria:**

**Given** a company-and-account pair
**When** I call the combined resolve endpoint under `/api/v1`
**Then** the response returns existence + per-company active + postability + posting requirements together, within ~2 seconds (NFR2).

**Given** the contract
**When** it is published
**Then** it is documented for consumers (OpenAPI spec surfaced via Scalar — no Swagger UI), versioned from the start (NFR13, NFR14), and stable so consumers never re-implement accounting rules.

---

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
