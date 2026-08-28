# Story 1-1.01: Account master domain & persistence foundation

Status: ready-for-dev

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a developer,
I want the Account/PUC master persisted and exposed through the corporate MasterPattern on the existing base solution (`apps/Backend/BaseBackend.sln`),
so that every later catalog, hierarchy, override, and consumer capability has an authoritative account model to build on.

## Acceptance Criteria

**AC1 — Account domain entity (MasterPattern-compliant)**
**Given** the base `BaseBackend.sln` in `apps/Backend`
**When** the Account domain is added
**Then** an `AccountEntity` implements `IMasterEntity` (from `Siesa.MasterPattern`) with a **private parameterless ctor** (EF materialization), a **private parameterized ctor**, and a **static `Create(...)` factory** that assigns a **UUID v7 PK** via `Guid.CreateVersion7()`
**And** it uses `DateTimeOffset` timestamps (never `DateTime`), an **immutable `Code`** (private setter, no override path), and a `uint Version` property mapped to PostgreSQL `xmin`
**And** the entity carries `Nature` (débito/crédito), `Classification`/`Type` distinguishing **title (summary)** vs **detail (postable)**, `PlanId`, `ParentAccountId?`, posting-requirement flags (third party, cost center, budget control, exchange difference), `IsActive`, and audit FKs `CreatedByUserID` / `UpdatedByUserID`
**And** all domain operations that can fail for business reasons return `Result` / `Result<T>` — they never throw for expected validation flows.

**AC2 — Infrastructure: EF Core configuration & migration**
**Given** the Infrastructure layer
**When** the EF Core configuration and the initial migration are created
**Then** the `accounts` table is created in the **`accounting`** schema, with `ApplySnakeCaseNaming()` still applied **LAST** in `OnModelCreating`
**And** a `uk_accounts_code_plan` unique constraint (code scoped to plan) is **reserved/declared**, the PK carries `DEFAULT uuidv7()`, `Version` is mapped to column `xmin` (`xid`, `ValueGeneratedOnAddOrUpdate`, `IsConcurrencyToken`), and `builder.Ignore(e => e.DomainEvents)` is configured
**And** `dotnet ef migrations add` succeeds and produces a migration that generates the table under the `accounting` schema.

**AC3 — DI registration & endpoint skeleton**
**Given** `Program.cs`
**When** services are registered
**Then** the DI order is **Localization → FluentValidation → DbContext → Repositories → ApplicationServices → MasterPattern → AccessManager → LookupField → HealthChecks**
**And** the Account master extends `BaseMasterService<T>`, declares a **static `MasterDefinition` of type `GLOBAL`**, exposes the **`/api/v1/accounting/accounts` `MapGroup` skeleton** and **`POST /api/v1/accounting/accounts/search`** (LookupField, `AsNoTracking()`, handling `LookupFieldValidationException` → **400 Problem Details**)
**And** `/health` returns healthy including the PostgreSQL check, and API docs are served via **Scalar** (no Swagger UI).

**AC4 — PoC security posture (NFR7)**
**Given** the corporate PoC posture (NFR7 — open service, no auth)
**When** endpoints are defined
**Then** they are structured so authorization (`RequireAuthorization()` / `RequirePermission(...)`) can be enabled later **without redesign**, and company/user identity is supplied **explicitly** (header / query param / stub) rather than resolved from a token in the PoC
**And** the audit FKs are populated from that explicit/stub identity.

**AC5 — Package & feed prerequisites resolve and build succeeds**
**Given** the proprietary Siesa libraries are required by AC1/AC3
**When** the solution is restored and built
**Then** the GitHub Packages source (+ package-source-mapping for `Siesa.*`) is configured in `nuget.config`, the required package versions are pinned centrally in `Directory.Packages.props`, and `dotnet build` + `dotnet test` complete successfully.

### Epic-level Acceptance Criteria supported by this story
- Partial groundwork for **AC-E1-1.1 … AC-E1-1.5** (persistence + list/search skeleton + plan association model). Full functional satisfaction lands in stories 1-1.02–1-1.07. [Source: _bmad-output/planning-artifacts/epics/epic-feat-1-catalog-management.md#Acceptance-Criteria]

## Tasks / Subtasks

- [ ] **Task 1 — Configure NuGet feed & central package versions (AC: 5)**
  - [ ] Add the GitHub Packages source to `apps/Backend/nuget.config` (`<add key="github" value="https://nuget.pkg.github.com/<org>/index.json" />`) and a `<packageSourceMapping>` entry mapping `Siesa.*` to that source; keep `*` → `nuget.org`. Credentials (PAT `read:packages`) stay in the **user/global** NuGet config or env — never commit tokens.
  - [ ] Add central `PackageVersion` entries to `apps/Backend/Directory.Packages.props`: `Siesa.MasterPattern` `0.1.*`, `Siesa.AccessManager` `0.1.0-*`, `Siesa.BusinessUtilities.LookupFieldQueryBuilder` `0.0.*`, `Humanizer.Core` `3.*` (do not pin versions per-project).
  - [ ] Add `PackageReference`s (no `Version` attribute — CPM) in the right projects: MasterPattern/AccessManager/LookupField in Application + Infrastructure + API as needed; verify `Microsoft.EntityFrameworkCore.Design` is referenced in **both** `BaseBackend.API` and `BaseBackend.Infrastructure`.
  - [ ] `dotnet restore` succeeds resolving all `Siesa.*` packages.

- [ ] **Task 2 — Account domain entity & value semantics (AC: 1)**
  - [ ] Create `BaseBackend.Domain/Accounts/Entities/AccountEntity.cs` implementing `IMasterEntity` (do NOT reuse the v4-based `BaseEntity`; see Dev Notes ⚠️).
  - [ ] Private parameterless ctor + private parameterized ctor + `public static AccountEntity Create(...)` factory using `Guid.CreateVersion7()`.
  - [ ] Properties: `Guid Id` (private set), `string Code` (immutable, private set), `string Name`, `Nature` (enum débito/crédito), `Classification`/`AccountType` (enum title/detail), `Guid PlanId`, `Guid? ParentAccountId`, posting-requirement flags (`RequiresThirdParty`, `RequiresCostCenter`, `RequiresBudgetControl`, `RequiresExchangeDifference` — bool), `bool IsActive`, `DateTimeOffset CreatedAt/UpdatedAt`, `uint Version`, `Guid CreatedByUserID`, `Guid UpdatedByUserID`.
  - [ ] Model enums under `BaseBackend.Domain/Accounts/Enums/` (`AccountNature`, `AccountType`). Keep code/identifiers in English.
  - [ ] Factory validations that can fail return `Result<AccountEntity>` — no thrown exceptions for business rules. (Deeper invariants — nature coherence, title-not-postable, cycles — are delivered in Epics 2–3; this story only establishes the model and the `Result` return shape.)

- [ ] **Task 3 — EF Core configuration & migration (AC: 2)**
  - [ ] Create `BaseBackend.Infrastructure/Persistence/Configurations/AccountConfiguration.cs : IEntityTypeConfiguration<AccountEntity>`.
  - [ ] `builder.ToTable("accounts", "accounting")`, `HasKey(e => e.Id)`, map `Version` → `xmin` (`xid`, `ValueGeneratedOnAddOrUpdate`, `IsConcurrencyToken`), `builder.Ignore(e => e.DomainEvents)`, declare `HasIndex(...).IsUnique()` named `uk_accounts_code_plan` over (`Code`,`PlanId`), and `Id` default `uuidv7()`.
  - [ ] Add `DbSet<AccountEntity> Accounts` to `ApplicationDbContext` (and to `IApplicationDbContext` if reads go through it). Keep `ApplySnakeCaseNaming()` LAST — do NOT add manual `[Table]`/`[Column]` attributes.
  - [ ] Add `HasDefaultSchema("accounting")` OR ensure the config's `ToTable(..,"accounting")` yields the schema; confirm snake_case output (`created_by_user_id`, `parent_account_id`, etc.).
  - [ ] Generate the migration: `dotnet ef migrations add AddAccountMaster -p BaseBackend.Infrastructure -s BaseBackend.API`. Verify the generated SQL declares `DEFAULT uuidv7()` and the unique constraint; adjust the migration if the provider doesn't emit `uuidv7()` automatically.

- [ ] **Task 4 — Application layer: MasterDefinition, service & search contract (AC: 1, 3)**
  - [ ] Create the Account `MasterDefinition` (static, `Type = GLOBAL`) and the Account master service extending `BaseMasterService<AccountEntity>` under `BaseBackend.Application/Accounts/`.
  - [ ] Define the search request/DTO shape consumed by `POST /search` (LookupField request contract).
  - [ ] Register an Account repository if the base generic `Repository<T>` cannot serve `IMasterEntity` (the base `IRepository<T>` is constrained to `BaseEntity` — see Dev Notes ⚠️).

- [ ] **Task 5 — API wiring: DI order, endpoint group, search endpoint (AC: 3, 4)**
  - [ ] Create `BaseBackend.API/Endpoints/Accounting/AccountEndpoints.cs` with `MapAccountEndpoints(this IEndpointRouteBuilder app)` → `app.MapGroup("/api/v1/accounting/accounts").WithTags("Accounts")`.
  - [ ] Add `POST /search` calling `ILookupFieldQueryService.SearchAsync` over `ctx.Accounts.AsNoTracking()`, `try/catch (LookupFieldValidationException)` → `Results.BadRequest`/Problem Details.
  - [ ] Rework `Program.cs` DI to the mandated order (Localization → FluentValidation → DbContext → Repositories → ApplicationServices → MasterPattern → AccessManager → LookupField → HealthChecks). Fold existing `AddApplication`/`AddInfrastructure`/`AddExceptionHandling` calls so the resulting effective order matches; add `AddLocalization()`, `AddMasterPattern()`, `AddAccessManager()`, `AddLookupFieldQueryBuilder()`.
  - [ ] Structure endpoints so `.RequireAuthorization()`/`.RequirePermission("accounting.account.<action>")` can be added later without redesign (NFR7); do NOT enforce auth now. Supply company/user identity explicitly (header/param/stub) and feed audit FKs from it.
  - [ ] Register the group: `app.MapGroup(...)` (or `app.MapAccountEndpoints()`); keep Scalar-only docs; ensure `/health` still includes the PostgreSQL/`DbContext` check.

- [ ] **Task 6 — Tests (TDD, AC: 1, 2, 3)**
  - [ ] **Unit (xUnit + EF Core InMemory):** `AccountEntity.Create` produces a v7 GUID (`Version` byte check), sets timestamps, `IsActive=true`; invalid inputs return `Result` failure (not exception); `Code` has no public setter.
  - [ ] **Integration (xUnit + Testcontainers.PostgreSql):** migration applies against a real PG container; inserting two accounts with same (`Code`,`PlanId`) violates `uk_accounts_code_plan`; `xmin`/`Version` populates and increments on update (concurrency token).
  - [ ] **API smoke:** `/health` → healthy; `POST /api/v1/accounting/accounts/search` returns a LookupField result for a valid request and **400 Problem Details** for a `LookupFieldValidationException`.
  - [ ] AAA structure, target >80% coverage on new code.

## Dev Notes

### Architecture patterns & constraints (authoritative)
- **Clean Architecture + DDD**, dependencies point inward: `Domain ← Application ← Infrastructure ← API`. Business logic only in Domain/Application; Domain references no external framework. [Source: _bmad-output/planning-artifacts/architecture.md#2.1] [Source: _bmad-output/project-context.md#Framework-Specific-Rules-—-Backend]
- **MasterPattern — this service is a GLOBAL master:** extends `BaseMasterService<T>`, implements `IMasterEntity`, has a static `MasterDefinition` (`Type = GLOBAL`). GLOBAL masters get an overrides table `{entities}_overrides` and `POST /{id}/override` + `POST /{id}/assign` endpoints — those are **deferred to Epic 4** (this story only lays the GLOBAL model + skeleton). Immutable fields (`Code`, `Name`) never go in overrides; overridable fields must be nullable there. [Source: _bmad-output/planning-artifacts/architecture.md#2.2] [Source: _bmad-output/project-context.md#Framework-Specific-Rules-—-Backend]
- **UUID v7** PKs: `Guid.CreateVersion7()` in C#, `DEFAULT uuidv7()` in migration. Never `Guid.NewGuid()`. [Source: _bmad-output/planning-artifacts/architecture.md#5.2] [Source: _bmad-output/project-context.md#P0-Rules]
- **`DateTimeOffset` only**, never `DateTime`; `DateOnly`/`TimeOnly` for date/time-only. [Source: _bmad-output/planning-artifacts/architecture.md#5.1]
- **xmin optimistic concurrency:** `Version` (uint) → column `xmin` (`xid`, `ValueGeneratedOnAddOrUpdate`, `IsConcurrencyToken`). PUT/DELETE (later stories) require `rowVersion`; mismatch → 409 Problem Details. [Source: _bmad-output/planning-artifacts/architecture.md#5.3, #6.3]
- **Result Pattern** for all expected business flows; never throw. Base `Result`/`Result<T>` already exist. [Source: _bmad-output/planning-artifacts/architecture.md#2.3] [Source: apps/Backend/BaseBackend.Domain/Common/Result.cs]
- **DI registration order (mandatory):** Localization → FluentValidation → DbContext → Repositories → ApplicationServices → MasterPattern → AccessManager → LookupField → HealthChecks. [Source: _bmad-output/planning-artifacts/architecture.md#2.4]
- **Minimal API**, URL versioning `/api/v1/` mandatory, group per feature. **NO MVC controllers.** [Source: _bmad-output/planning-artifacts/architecture.md#5.6]
- **LookupField `/search`:** `POST /api/v1/{masters}/search`, `AsNoTracking()`, handle `LookupFieldValidationException` → 400, register `AddLookupFieldQueryBuilder()`, version pinned `0.0.*` (R-LF-004). [Source: _bmad-output/planning-artifacts/architecture.md#5.9]
- **Errors:** Problem Details RFC 7807. Base already maps exceptions → Problem Details via `GlobalExceptionHandler` + mappers. [Source: apps/Backend/BaseBackend.API/Infrastructure/GlobalExceptionHandler.cs]
- **DB conventions:** snake_case everywhere; table `accounts` plural in schema `accounting`; unique `uk_accounts_code_plan`; audit FKs `created_by_user_id`/`updated_by_user_id`; `ApplySnakeCaseNaming()` LAST. [Source: _bmad-output/planning-artifacts/architecture.md#6.1, #6.3] [Source: _bmad-output/project-context.md#Code-Quality-&-Style-Rules-—-Database]
- **PoC posture (NFR7):** open service, no auth; company/user identity explicit (header/param/stub); design for later auth without redesign. [Source: _bmad-output/planning-artifacts/prd/non-functional-requirements.md#NFR7] [Source: _bmad-output/planning-artifacts/prd/full-stack-microservice-specific-requirements.md#Technical-Architecture-Considerations]
- **Docs = Scalar, NOT Swagger** (corporate P0 overrides the PRD's NFR14 "OpenAPI/Swagger" wording). [Source: _bmad-output/project-context.md#P0-Rules] [Source: _bmad-output/planning-artifacts/epics/epic-feat-1-catalog-management.md#Story-1-1.01]
- **No UI in this story** — `has_ui_component = FALSE`. siesa-ui-kit / `MasterCrud` (`type: 'lookup'` for parent/company selection) become relevant from story 1-1.02 onward; do not build frontend here. [Source: _bmad-output/planning-artifacts/architecture.md#7.1]

### Source tree components to touch
Base solution (already cloned) — **files that exist today:**
- `apps/Backend/BaseBackend.API/Program.cs` — rework DI order; register account endpoint group. [Source: apps/Backend/BaseBackend.API/Program.cs]
- `apps/Backend/BaseBackend.Infrastructure/Persistence/ApplicationDbContext.cs` — add `DbSet<AccountEntity>`; keeps `ApplySnakeCaseNaming()` LAST and the `SetUpdatedAt()` audit hook. [Source: apps/Backend/BaseBackend.Infrastructure/Persistence/ApplicationDbContext.cs]
- `apps/Backend/BaseBackend.Infrastructure/DependencyInjection.cs` — DbContext + repositories registration. [Source: apps/Backend/BaseBackend.Infrastructure/DependencyInjection.cs]
- `apps/Backend/BaseBackend.Application/DependencyInjection.cs` — FluentValidation registration; add application-service registration. [Source: apps/Backend/BaseBackend.Application/DependencyInjection.cs]
- `apps/Backend/Directory.Packages.props` — add Siesa package versions. [Source: apps/Backend/Directory.Packages.props]
- `apps/Backend/nuget.config` — add GitHub Packages source + mapping. [Source: apps/Backend/nuget.config]

**New files to create (follow architecture §3 structure):**
- `BaseBackend.Domain/Accounts/Entities/AccountEntity.cs`
- `BaseBackend.Domain/Accounts/Enums/AccountNature.cs`, `AccountType.cs`
- `BaseBackend.Application/Accounts/` — `MasterDefinition`, master service, search DTO(s), validators
- `BaseBackend.Infrastructure/Persistence/Configurations/AccountConfiguration.cs`
- `BaseBackend.Infrastructure/Persistence/Migrations/*_AddAccountMaster.*` (generated)
- `BaseBackend.API/Endpoints/Accounting/AccountEndpoints.cs`
- Tests under `BaseBackend.Test/` (unit) and a Testcontainers-backed integration set.

### ⚠️ Conflicts / variances vs. base (must resolve, with rationale)
1. **`BaseEntity` uses `Guid.NewGuid()` (UUID v4)** — corporate mandates UUID v7. `AccountEntity` must implement `IMasterEntity` with `Guid.CreateVersion7()`; do **not** inherit the v4 default. Do not silently "fix" `BaseEntity` for unrelated base samples unless the MasterPattern requires it. [Source: apps/Backend/BaseBackend.Domain/Common/BaseEntity.cs]
2. **`IRepository<T>` is constrained to `where T : BaseEntity`** — `AccountEntity` follows `IMasterEntity`, which may not derive from `BaseEntity`. Either (a) make `IMasterEntity` compatible, or (b) use MasterPattern's own repository/base service instead of the base generic repo. Decide based on the actual `Siesa.MasterPattern` contract once restored. [Source: apps/Backend/BaseBackend.Domain/Interfaces/IRepository.cs]
3. **Siesa `*` packages + GitHub Packages feed are absent** — build will fail to restore `IMasterEntity`/`BaseMasterService`/LookupField until Task 1 is done. This is the first blocker to clear. [Source: apps/Backend/nuget.config] [Source: apps/Backend/Directory.Packages.props]
4. **Existing error strategy is exception-based** (`GlobalExceptionHandler` + mappers → Problem Details), while corporate mandates `Result` for business flows. Use `Result` in domain/application; let the `/search` endpoint catch `LookupFieldValidationException` explicitly → 400. Keep the global handler for truly exceptional cases. [Source: apps/Backend/BaseBackend.API/Infrastructure/GlobalExceptionHandler.cs]
5. **`Program.cs` current order** (`AddApplication`, `AddInfrastructure`, `AddExceptionHandling`, `AddDaprClient`, `AddOpenApi`, `AddHealthChecks`) predates the MasterPattern/AccessManager/LookupField registrations — reorder to the mandated sequence. [Source: apps/Backend/BaseBackend.API/Program.cs]
6. **Endpoint pattern reference** — mirror the existing `DaprExampleEndpoints` static-class + `MapGroup` style for consistency. [Source: apps/Backend/BaseBackend.API/Endpoints/DaprExampleEndpoints.cs]

### Testing standards summary
- **TDD mandatory** — write tests first. Backend: xUnit; unit → EF Core InMemory; integration → `Testcontainers.PostgreSql` (real DB). AAA; >80% coverage. Test packages already centralized (`xunit`, `FluentAssertions`, `Moq`, `coverlet`, `Microsoft.NET.Test.Sdk`). [Source: _bmad-output/project-context.md#Testing-Rules] [Source: apps/Backend/Directory.Packages.props]
- Note: `Testcontainers.PostgreSql` is **not yet** in `Directory.Packages.props` — add it for the integration test project.

### Latest Tech Info (from research, step 4)
- `Siesa.MasterPattern 0.1.*`, `Siesa.AccessManager 0.1.0-*`, `Siesa.BusinessUtilities.LookupFieldQueryBuilder 0.0.*`, `Humanizer.Core 3.*`, `Microsoft.Extensions.Localization` (built-in). Proprietary packages resolve only from the org GitHub Packages feed (PAT `read:packages` via env/global config). [Source: _bmad-output/planning-artifacts/architecture.md#1.2] [Source: _bmad-output/project-context.md#Technology-Stack-&-Versions]
- `Guid.CreateVersion7()` is native (.NET 9+); PostgreSQL **18+** exposes `uuidv7()` natively — confirm the target PG version so `DEFAULT uuidv7()` is valid. [Source: _bmad-output/planning-artifacts/architecture.md#5.2, #1.1]
- `Microsoft.EntityFrameworkCore.Design 10.*` must be in **both** API and Infrastructure or `dotnet ef migrations add` fails. [Source: _bmad-output/planning-artifacts/architecture.md#1.2]
- Scalar `2.13.18` already wired in `Program.cs` (dev-only `MapScalarApiReference`). [Source: apps/Backend/BaseBackend.API/Program.cs]

### Contextual intelligence
- **Previous story learnings:** none — this is the first story of Epic 1 and the foundation for all subsequent PUC work.
- **Git history context:** current branch `solutioning`; recent commits are planning/solutioning artifacts (epics, stories, readiness assessment). No implementation code yet — this story starts implementation on the base clone. Follow SIESA phase-branch workflow for commits (`node _siesa-agents/scripts/phases/phase{N}.js`); do not commit directly to `main`. [Source: _bmad-output/project-context.md#Development-Workflow-Rules]

### References
- [Source: _bmad-output/planning-artifacts/epics/epic-feat-1-catalog-management.md#Story-1-1.01]
- [Source: _bmad-output/planning-artifacts/prd/feat-001-catalog-management.md]
- [Source: _bmad-output/planning-artifacts/prd/non-functional-requirements.md#NFR1,#NFR3,#NFR6,#NFR7,#NFR13]
- [Source: _bmad-output/planning-artifacts/prd/full-stack-microservice-specific-requirements.md#API-Contract]
- [Source: _bmad-output/planning-artifacts/architecture.md#2,#5,#6]
- [Source: _bmad-output/project-context.md#P0-Rules,#Domain-Specific-Rules]
- [Source: _siesa-agents/bmm/workflows/3-solutioning/create-architecture/data/company-standards/mastercrud-use-reference.md] (forward reference for UI stories 1-1.02+)

## Dev Agent Record

### Agent Model Used

{{agent_model_name_version}}

### Debug Log References

### Completion Notes List

### File List
