---
project_name: 'Siesa-Agents — Accounting Account Master (PUC)'
user_name: 'Siesa-Team'
date: '2026-08-28'
sections_completed:
  ['technology_stack', 'language_rules', 'framework_rules', 'testing_rules', 'code_quality', 'workflow_rules', 'dont_miss_rules', 'domain_rules']
existing_patterns_found: 8
status: 'complete'
rule_count: 45
optimized_for_llm: true
---

# Project Context for AI Agents

_Critical rules and patterns AI agents MUST follow when implementing code in this project. Focus is on unobvious details agents otherwise miss. Corporate Siesa standards take PRECEDENCE over any discovered pattern._

**Project:** `Accounting Account Master` — a proof-of-concept full-stack microservice owning the **Chart of Accounts (PUC)**. Centrally-governed **GLOBAL** catalog with a minimal **per-company override** (enable/disable), hierarchical (title/detail), and the single authoritative contract downstream transactional services query. Admin web UI in Spanish for accounting analysts and financial administrators.

---

## 🔴 P0 Rules (never violate)

1. **siesa-ui-kit FIRST** — Before creating ANY UI component, check the siesa-ui-kit catalog (below). Only fall back to shadcn/ui if the user explicitly approves. ~90% fewer bugs vs. manual creation.
2. **Spanish UI text** — ALL user-facing text (labels, buttons, messages, toasts, API validation messages, emails) MUST be in Spanish. Code/vars/logs/commits/comments stay in English. Never mix languages in visible text.
3. **`DateTimeOffset`, NEVER `DateTime`** — for every timestamp field (entities, DTOs, EF configs). `DateTime` breaks PostgreSQL `TIMESTAMP WITH TIME ZONE`. Use `DateOnly`/`TimeOnly` for date/time-only.
4. **UUID v7 PKs** — `Guid.CreateVersion7()` in C#, `DEFAULT uuidv7()` in migrations. NEVER `Guid.NewGuid()` (v4).
5. **xmin optimistic concurrency** — all masters expose `rowVersion`; PUT/DELETE require it; mismatch → HTTP 409 Problem Details.
6. **Result Pattern** — domain/application ops return `Result<T>`. NEVER throw exceptions for expected business validations.
7. **Scalar, NOT Swagger** — for API docs. Never add Swagger/OpenAPI UI.

---

## Technology Stack & Versions

### Backend (`apps/Backend` — `BaseBackend.sln`)

| Layer | Tech | Version / Notes |
|-------|------|-----------------|
| Language / Framework | C# / .NET | **.NET 10**, Minimal API — **NO MVC controllers** |
| Primary ORM | Entity Framework Core | **10.x** — code-first + migrations |
| Advanced ORM | linq2db | complex/high-perf queries, no tracking |
| Dynamic queries | DynamicLinq | runtime filters from user input (sanitize!) |
| Composable LINQ | LinqKit | type-safe composable predicates in repos |
| Validation | FluentValidation | `11.*`, `LocalizedValidator<T>` |
| DB | PostgreSQL | **18+**, one per microservice, UUID v7, xmin |
| PDF | QuestPDF | document generation |
| API Docs | **Scalar** | NO Swagger |
| Orchestration | Dapr | Pub/Sub + Service Invocation |
| Testing | xUnit | + EF Core InMemory (unit) + Testcontainers.PostgreSql (integration) |
| Structure | Clean Architecture | `BaseBackend.{API,Application,Domain,Infrastructure,Test}` |
| Packages | Central mgmt | `Directory.Packages.props` / `Directory.Build.props` — pin versions there, not per-project |

**Mandatory Siesa NuGet libs:** `Siesa.MasterPattern 0.1.*` (Master CRUD/overrides), `Siesa.AccessManager 0.1.0-*` (RBAC), `Siesa.BusinessUtilities.LookupFieldQueryBuilder 0.0.*` (master search), `Humanizer.Core 3.*` (pluralization). `Microsoft.EntityFrameworkCore.Design 10.*` MUST be in BOTH the API (startup) project AND Infrastructure, or `dotnet ef migrations add` fails.

### Frontend (`apps/Frontend`)

| Category | Tech | Version (from `package.json`) |
|----------|------|-------------------------------|
| UI framework | **React** | **19.0.0** ⚠️ (React 19, not 18 — mind the corporate docs which mention 18) |
| Bundler | Vite | 7 + `@vitejs/plugin-react`, `@tailwindcss/vite` |
| Router | TanStack Router | `1.120.x` — file-based, type-safe, auto code-split |
| Server state | TanStack Query | `5.90.x` |
| Client state | Zustand | `5.x` — feature-based stores (DDD) |
| UI components | **siesa-ui-kit** | `^1.0.109` (proprietary; primary component source) |
| Styling | TailwindCSS | **v4** |
| Forms | React Hook Form + Zod | `7.x` / **Zod 4.x** |
| HTTP | Axios | `1.13.x` with interceptors |
| MFE | single-spa-react | `6.x` — Single-SPA is DEFAULT |
| Feedback / motion | sonner, framer-motion | toasts / animation |
| Icons | @heroicons/react, lucide-react | |
| Utils | clsx, tailwind-merge | `cn()` helper |
| Testing | Vitest + React Testing Library | + MSW for API mocking |

**Package manager:** respect the existing lockfile — repo has `package-lock.json` → use **`npm`**. Never mix managers.

### siesa-ui-kit Component Catalog (docs: `https://siesa-ui-kit.pages.dev/llms/`)

- **Inputs & Forms:** Input, InputNumber, Checkbox, Radio, Switch, Select, Textarea, FileUploader, FileUploaderGallery
- **Display & Layout:** Button, ButtonGroup, Badge, Avatar, Card (Header/Title/Description/Action/Content/Footer), DescriptionList, Divider, Table, Tabs, Tree, Notification
- **Dialogs & Overlays:** AlertDialog, Dropdown (DropdownItemCollapsible, DropdownItemHeading), Info
- **Navigation:** Navbar, NavigationBar, NavigationRail (+Group/Item/Panel/Types), Pagination
- **Entity Management:** **MasterCrud**, MasterDocument, MasterPatternView
- **Audit:** AuditEntryDetail, AuditHistoryPanel, AuditTimeline, AuditTimestamp
- **Advanced Panels:** AdvanceApplicationsPanel, InstallmentsPanel, WithholdingsPanel, SerialPanel, FinancialInstrumentPanel, CrossDocuments, Crossing
- **Line Management:** LineFormModal, LineActionFormModal, LinesSection
- **Business Tools:** ContactManager, ChatWidget, FormCacheSelector, **LookupField**, MatchModal, ParameterEditor, PanelCompany
- **POS:** Convention, LocationButton, NumberButton, ProductButton, ProductCard, ProductSidebarItems, Table
- **Views/Layouts:** LayoutContent, LayoutBase, LoginView, SignUpView, RecoverPasswordView, ListView, ProductsView, TableLayoutView, Dashboard
- **Dynamic Systems:** Dynamic Entities, Generic Entities, Server-Driven UI support

For this PUC master: use **`MasterCrud`** for the account catalog, **`Tree`** for the title/detail hierarchy, **`LookupField`** for parent-account/company selection, and the **Audit** components for lifecycle history.

---

## Critical Implementation Rules

### Language-Specific Rules (C#)

- **Records** for Commands/Queries/DTOs; pattern matching where it clarifies.
- Entities: **private parameterless ctor** (EF materialization) + private ctor + **static `Create(...)` factory**; **private setters**; immutable `Code`.
- Never use manual `[Column]`/`[Table]` attributes — `ApplySnakeCaseNaming()` handles mapping (see DB rules). `[Column]` only for documented legacy exceptions.
- `AsNoTracking()` for all read-only queries.

### Framework-Specific Rules — Backend

- **Clean Architecture + DDD**, dependencies point inward: `Domain ← Application ← Infrastructure ← API`. Business logic ONLY in Domain/Application. Domain references no external framework.
- **MasterPattern:** this service is a **GLOBAL** master → has an Overrides table `{entities}_overrides`, `POST /{id}/override` and `POST /{id}/assign` endpoints. All masters extend `BaseMasterService<T>`, implement `IMasterEntity`, and have a static `MasterDefinition`. Override resolution: `Override.Field == NULL` → inherit global base; `!= NULL` → use override. Immutable fields (Code, Name) do NOT go in Overrides; overridable fields MUST be nullable there.
- **Minimal API endpoints:** grouped `app.MapGroup("/api/v1/{feature}").WithTags(...).RequireAuthorization()`. **URL versioning `/api/v1/` mandatory.**
- **RBAC on EVERY endpoint:** `.RequirePermission("{service}.{entity}.{action}")` — server-side enforcement only, never trust UI. Namespace `{service}.{resource}.{action}`.
- **LookupField `/search`:** every master exposes `POST /api/v1/{masters}/search`, uses `AsNoTracking()`, handles `LookupFieldValidationException` → 400. Register `AddLookupFieldQueryBuilder()`.
- **DI registration order (Program.cs):** Localization → FluentValidation → DbContext → Repositories → ApplicationServices → MasterPattern → AccessManager → LookupField → HealthChecks.
- **Errors:** Problem Details RFC 7807. 400 validation, 401, 403, 404, 409 (dependency OR xmin concurrency).
- **Dapr Pub/Sub topics:** `{service}.{entity}.{action}` (e.g. `accounting.account.updated`); idempotent handlers, validate tenantId.
- **Multi-tenancy:** JWT `TenantId` → Connection Resolver → tenant DB. `Company-ID` header/payload for multi-company ops within tenant.

### Framework-Specific Rules — Frontend

- **siesa-ui-kit first** (P0). **`MasterCrud`** for all master modules; **`LookupField`** (`type: 'lookup'`, rule R-LF-001) for all master-record selection — never a plain select.
- **TanStack Router file prefixes:** `_` pathless layout (no URL segment), `.` flat routing, `-` ignored by router (colocation), `$` dynamic param, `__root.tsx` root. `routeTree.gen.ts` is auto-generated — **NEVER edit**; add to `.prettierignore`/`.eslintignore`.
- **Clean Architecture per feature:** `modules/{module}/{domain}/{feature}/{domain,application,infrastructure,presentation}`. Zustand stores delegate to use-cases.
- **State choice:** server data → TanStack Query; global client (auth/theme) → Zustand; local UI → useState; filters/pagination → Router search params.
- **MFE = Single-SPA by default** (`vite-plugin-single-spa`, `src/spa.tsx` with bootstrap/mount/unmount, `errorBoundary`, `domElementGetter → #single-spa-application`). Module Federation ONLY for explicitly-marked cross-cutting modules.
- **React 19** — functional components, hooks, `memo` + `displayName` for expensive components. Dependent LookupFields use `dependencies={[...]}` + `disabled`.
- Components PascalCase, files kebab-case, add `data-testid` (kebab-case), always accept `className`.

### Testing Rules

- **TDD mandatory** — tests before production code.
- Backend: xUnit; unit → EF Core InMemory; integration → `Testcontainers.PostgreSql` (real DB). AAA structure. Target >80% coverage.
- Frontend: Vitest + RTL; unit for use-cases/entities/utils; component tests with user interactions + `axe` accessibility assertions; MSW for API mocking.
- Test files: `*.test.ts(x)` / `*.spec.ts(x)`; colocated in `__tests__/`.

### Code Quality & Style Rules — Database (PostgreSQL)

- **snake_case everywhere**; tables plural (`accounts`, `account_overrides`); PK column `id`, business identifier `code`.
- FK columns `{entity}_id`; multiple FKs to same entity use context prefix (`parent_account_id`); audit FKs `{action}_by_user_id`.
- Indexes `ix_{table}_{cols}`, unique `uk_{table}_{cols}`, constraints `{type}_{table}_{cols}`; schema = service name (`accounting`).
- EF Core: `modelBuilder.ApplySnakeCaseNaming()` **LAST** in `OnModelCreating`, after `HasDefaultSchema` + `ApplyConfigurationsFromAssembly`. Map `Version` → column `xmin` (`xid`, `ValueGeneratedOnAddOrUpdate`, `IsConcurrencyToken`). `builder.Ignore(e => e.DomainEvents)`.
- **Cross-service projections:** C# `{PREFIX}_{Entity}Prj` (4-char uppercase prefix), DB `{prefix}_{origin_table}_prj` keeping origin plurality (e.g. `amgr_users_prj`). Read-only at all 3 layers; NO physical FKs; IDs come from origin service (never generated locally); synced via Dapr Pub/Sub.

### Development Workflow Rules

- **SIESA phase branches** (do NOT commit directly to `main`): Phase 1 discovery, Phase 2 planning, Phase 3 **solutioning** — managed via `node _siesa-agents/scripts/phases/phase{N}.js` (create branch) and `--commit "<msg>"` (commit). Current work is on `solutioning`.
- **Commit format:** `[Phase N - <Name>] <description>`, message in the conversation language.
- Never commit secrets; `nuget.config` uses GitHub Packages source (PAT `read:packages`) — keep tokens in env.

### Domain-Specific Rules — Account Master / PUC (correctness by design)

Make invalid accounting states **unrepresentable**, not merely discouraged:

- **Hierarchy integrity:** title (summary) vs. detail (postable) accounts. Only **detail/postable** accounts can be posted to — reject posting to a title/summary account. A title account with children cannot become detail while it has children (and vice versa).
- **Cycle prevention:** an account's parent chain must never form a cycle; validate on create/reparent.
- **Nature (débito/crédito):** strictly validated against PUC classification and **coherent with the parent** account's nature.
- **Immutability once used:** critical fields (plan/`Code`, nature) become immutable once transactions reference the account. Enforce at domain level (Result failure), not just UI.
- **GLOBAL + per-company override:** the standard chart is centrally governed; a company customizes only via the minimal override (enable/disable), never by forking copies. Downstream services query this master as the single authoritative contract: *exists / active / postable / posting requirements*.

### Critical Don't-Miss (anti-patterns)

- ❌ `DateTime`, `Guid.NewGuid()`, throwing for business validation, Swagger, MVC controllers, editing `routeTree.gen.ts`, plain `<select>` for master records, English user-facing text, manual `[Column]` attributes, trusting UI for authorization, per-project NuGet version pinning (use `Directory.Packages.props`).
- ⚠️ React **19** (not 18) — verify hook/library compatibility. Sanitize any DynamicLinq input. Apply `ApplySnakeCaseNaming()` last. Projection tables never generate their own IDs.

---

## Usage Guidelines

**For AI Agents:**

- Read this file before implementing ANY code in this project.
- Follow ALL rules exactly; the P0 section is non-negotiable. When in doubt, prefer the more restrictive option.
- Corporate Siesa standards (`_siesa-agents/.../company-standards`) take precedence over any pattern discovered in code.
- Update this file when new durable patterns emerge.

**For Humans:**

- Keep this file lean and focused on what agents need. Update when the stack or patterns change.
- Review quarterly; remove rules that become obvious over time.
- Source references: `_bmad-output/planning-artifacts/architecture.md`, the PRD under `planning-artifacts/prd/`, and the company-standards folder.

Last Updated: 2026-08-28
