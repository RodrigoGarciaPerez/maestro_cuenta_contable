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
