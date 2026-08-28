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
