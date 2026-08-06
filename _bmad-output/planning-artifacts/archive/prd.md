---
stepsCompleted: ['step-01-init', 'step-02-discovery', 'step-02b-vision', 'step-02c-executive-summary', 'step-03-success', 'step-04-journeys', 'step-05-domain', 'step-06-innovation', 'step-07-project-type', 'step-01b-continue', 'step-08-scoping', 'step-09-functional', 'step-10-nonfunctional', 'step-11-polish', 'step-12-complete']
releaseMode: phased
inputDocuments: ['_bmad-output/planning-artifacts/product-brief-account-master.md']
documentCounts:
  briefs: 1
  research: 0
  brainstorming: 0
  projectDocs: 0
classification:
  projectType: fullstack_microservice_api_and_admin_ui
  domain: fintech_accounting
  complexity: high
  projectContext: greenfield
workflowType: 'prd'
---

# Product Requirements Document - Accounting Account Master (Chart of Accounts)

**Author:** Siesa-Team
**Date:** 2026-08-05

## Executive Summary

The Accounting Account Master is a proof-of-concept microservice within Siesa Teams' Financial suite that owns the **Chart of Accounts (PUC)** — the foundational catalog every financial transaction is recorded against. It maintains a centrally-governed **GLOBAL** catalog while letting each company tailor its own view through a minimal **per-company override** (enable/disable accounts) instead of forking copies. Delivered as a self-contained full-stack service (its own backend plus an administrative web UI usable by any user involved in maintaining the PUC — accounting analysts, corporate financial administrators), it is also the single authoritative contract that downstream transactional services query to know whether an account exists, is active, is postable, and what it requires when posting.

Its problem is concrete: today there is no dedicated service enforcing the suite's architectural standard (GLOBAL + per-company override, hierarchical), so accounting errors — posting to a summary account, an account with the wrong nature, editing a locked field after use — are silent and surface only at period close, where they are costly and high-risk to correct. Without a well-structured, rule-enforced account catalog there are no reliable financial statements; this master is what unblocks trustworthy accounting across every service that touches money.

### What Makes This Special

**Correctness by design, not by convention.** The differentiator is enforced accounting logic that makes invalid states *unrepresentable* rather than merely discouraged: title/detail hierarchy integrity, cycle prevention, strict debit/credit nature validated against PUC classification, coherence with the parent account, and immutability of critical fields (plan, nature) once transactions exist. The value lands in two moments — the system **rejects** an error that previously slipped through to close, and a controller **builds a correct account tree in minutes**. A **global catalog without duplication** keeps the standard chart centrally governed yet locally flexible via overrides, and a **single authoritative contract** eliminates inconsistent, re-implemented account rules across the suite. The advantage is execution discipline: consolidating well-known accounting rules into one governed, consumable service.

## Project Classification

- **Project Type:** Full-stack microservice — API backend + administrative web UI.
- **Domain:** Financial / accounting (fintech-adjacent) — high audit and data-integrity rigor.
- **Complexity:** High — driven by the density of accounting rules that must make invalid states unrepresentable, not by technical volume.
- **Project Context:** Greenfield — an isolated proof of concept within the Financial suite, carrying a real business model.

## Success Criteria

### User Success
- A user builds a correct account (title or detail) in **under 1 minute**, without needing to know the accounting rules by heart — the system guides and constrains.
- The system **rejects** an invalid accounting action at entry time (posting to a title account, wrong nature, incoherent parent) instead of letting it surface at period close.
- Any user involved in PUC maintenance (accounting analyst, corporate financial administrator) can navigate the account tree, enable/disable accounts for their company, and consult postability without risk of corrupting the shared catalog.

### Business Success
- **PoC acceptance criterion — functional proof of concept:** through the administrative UI, a user can manage a Chart of Accounts (PUC) end-to-end (create/edit/query/deactivate title and detail accounts, arrange the hierarchy, enable/disable per company), and the system **guarantees the integrity and trustworthiness of an accounting system** — accounting rules are enforced and invalid states are impossible to introduce.
- **Concept proven:** the GLOBAL + per-company override pattern is demonstrated end-to-end (shared catalog, no duplication, minimal `IsActive` override with tri-state resolution).
- The service is accepted as the **authoritative Chart-of-Accounts contract** pattern for the Financial suite; zero accounting-rule logic duplicated across consumers in the demonstrated integration.

### Technical Success
- Every consumer query resolves, from this master alone: account **existence**, **active status**, **postability** (is it a detail account), and **posting requirements** (third party, cost center, budget control, exchange-difference).
- Critical-field **immutability** holds: plan and nature cannot change once transactions exist.
- All accounting invariants are enforced server-side (not only in the UI): uniqueness per plan, title/detail coherence, cycle prevention, nature/type coherence, parent consistency.
- Full audit trail / history preserved on soft-deactivation (no hard deletes of used accounts).

### Measurable Outcomes
- **Zero** transactions accepted against title (summary) accounts.
- **100%** of detail accounts have nature and type mutually coherent and consistent with parent.
- **Account creation time < 1 minute** for a typical user.
- **0** corruptions of locked fields (plan, nature) after an account is in use.
- **100%** of consumer postability/requirement questions answerable from this master.

## Product Scope

### MVP - Minimum Viable Product
- CRUD of the account master: create title/detail, edit, query, soft-deactivate.
- Hierarchy: parent reference, hierarchical tree, title/detail validation, cycle prevention.
- Nature + PUC classification with **strict** coherence validation (invalid combinations rejected).
- Posting-requirement flags (third party, cost center, budget, exchange-difference).
- GLOBAL + per-company override; per-company enable/disable with overridable surface kept minimal (`IsActive`) and tri-state resolution.
- Paginated listing with filters and parent-account lookup.
- Active/inactive states with soft-inactivation rules (deactivation warns on impact; history kept).
- Single **principal** account plan; model reserves plan identity for future alternate plans.
- Administrative web UI for all involved users to perform the above.

### Growth Features (Post-MVP)
- Consumer query performance targets (e.g., sub-200ms postability/requirement responses).
- Richer per-company override surface (beyond `IsActive`) with governed permitted fields.
- Denormalized account tree for high-performance navigation.
- Alternate / specialized account plans.
- Bulk migration/load of a full PUC.

### Vision (Future)
- Event-driven synchronization keeping every consumer instantly consistent.
- Extension across the Financial suite as the trusted account-truth backbone — without ever loosening the correctness guarantees.

## User Journeys

### Journey 1 — Carolina, Accounting Analyst (Primary · Success Path)
**Opening scene.** Carolina just onboarded a new company into the suite and needs its Chart of Accounts usable today. In the old world she'd copy a spreadsheet PUC, hand-key it, and pray no one fat-fingered a nature or a level.
**Rising action.** She opens the admin UI, sees the GLOBAL catalog already there, and instead of recreating it she simply enables the accounts her company uses. For a couple of company-specific detail accounts she creates them under the right parent; the form only offers valid choices — the parent is a title account, the nature is pre-constrained to the classification.
**Climax.** She saves a new detail account in seconds; the tree redraws with it in the right place. No rule memorized, nothing broken.
**Resolution.** In minutes she has a correct, company-tailored PUC. Her new reality: setup that took a nervous afternoon now takes minutes, and she trusts every node in the tree.
*Reveals:* GLOBAL catalog browse, per-company enable/disable, guided create (title/detail), tree navigation, parent lookup, sub-1-minute create.

### Journey 2 — Carolina Hits a Wall the System Won't Let Her Break (Primary · Edge Case)
**Opening scene.** Under time pressure, Carolina tries to make a summary (title) account postable and later tries to change the nature of an account that already has movements.
**Rising action.** The system refuses the first action — title accounts can't be postable — and explains why. On the second, it tells her the nature is locked because transactions exist.
**Climax.** What would once have been a silent corruption discovered at close is now a clear, immediate stop with a reason.
**Resolution.** She adjusts course (creates a proper detail child; leaves the locked field alone). Her trust deepens: the system protects the books from her worst rushed moment.
*Reveals:* server-side invariant enforcement, actionable rejection messages, post-use immutability of critical fields, title/detail + nature/parent coherence, deactivation-impact warnings.

### Journey 3 — Andrés, Corporate Financial Administrator (Secondary · Governance)
**Opening scene.** Andrés owns the standard chart for all companies. A regulatory change means a new global detail account must exist everywhere.
**Rising action.** He creates it once in the GLOBAL catalog, under the correct class/group, with nature and posting-requirement flags set. It propagates as inheritable to every company.
**Climax.** No forked copies, no per-company re-entry — one governed change, consistently available to all.
**Resolution.** The standard chart stays centrally governed while each company still controls only its own active/inactive view.
*Reveals:* GLOBAL account create/edit, classification + posting-requirement flags, inheritance to companies, tri-state resolution (inherit vs. override).

### Journey 4 — The Posting Service Asks the Master (Secondary · API Consumer)
**Opening scene.** A transactional service is about to record a journal entry and must know if the target account is legitimate.
**Rising action.** It calls the master: does this account exist? is it active for this company? is it postable (a detail account)? what does it require (third party, cost center, budget, exchange-difference)?
**Climax.** One authoritative answer comes back — the service neither guesses nor re-implements accounting rules.
**Resolution.** Posting proceeds only against a valid, active, postable account with its requirements known. Account truth lives in exactly one place.
*Reveals:* query contract for existence/active/postability/posting-requirements, per-company active resolution, stable authoritative API.

### Journey Requirements Summary
The journeys collectively require:
- **Catalog management UI & API:** browse GLOBAL tree, guided create/edit of title & detail accounts, soft-deactivate, paginated/filtered listing, parent lookup.
- **Rule enforcement engine (server-side):** uniqueness per plan, title/detail coherence, cycle prevention, nature/type-vs-classification coherence, parent consistency, post-use immutability of plan & nature, actionable rejection feedback.
- **GLOBAL + per-company override:** global create/edit, per-company enable/disable, tri-state (inherit vs. override) resolution, deactivation-impact warnings, history preservation.
- **Consumer query contract:** existence, active status, postability, and posting requirements, resolved per company from a single authoritative source.

## Domain-Specific Requirements

### Compliance & Regulatory
- **PUC classification adherence:** accounts follow the Chart-of-Accounts structural standard (Class → Group → Account → Subaccount → Auxiliary) with debit/credit **nature** consistent with the account's classification. Invalid nature/type combinations are rejected, not warned.
- **Accounting integrity as a first-class guarantee:** the master is the control point that keeps the books trustworthy for downstream financial statements. (No external tax-authority / full IFRS integration in the PoC — explicitly out of scope.)
- **Auditability:** every account carries traceable history; used accounts are never hard-deleted, only soft-deactivated, preserving the record for audit and close.

### Technical Constraints
- **Server-side invariant enforcement:** all accounting rules (uniqueness per plan, title/detail coherence, cycle prevention, nature/type coherence, parent consistency, post-use immutability of plan & nature) are enforced in the backend — the UI assists but is never the source of truth.
- **Multi-company isolation:** the per-company override layer must isolate each company's active/inactive view; one company's changes never mutate the GLOBAL catalog or another company's resolution.
- **Immutability after use:** once transactions reference an account, critical fields (plan, nature) are locked; the system must reliably detect "in use" to enforce this.
- **Referential & structural integrity:** hierarchy is resolved via parent reference; the tree cannot form cycles and a detail account cannot become a parent, nor a used title account become postable.

### Integration Requirements
- **Authoritative query contract for consumers:** a stable interface answering existence, active status (per company), postability, and posting requirements (third party, cost center, budget control, exchange-difference) — the single source consumers rely on instead of re-implementing rules.
- **Single principal plan in PoC:** the model reserves plan identity so alternate plans can be added later without breaking the contract.

### Risk Mitigations
- **Silent corruption → immediate rejection:** the classic close-time errors (posting to a title account, wrong nature, editing a locked field) are blocked at entry with an actionable reason.
- **Accidental deactivation impact:** soft-deactivation warns on impact before applying and preserves history, so deactivating an in-use account is a conscious, reversible-record action.
- **Concurrent tree edits:** structural changes (parent moves, create/deactivate) must remain consistent under concurrent access so the tree never lands in an invalid intermediate state.
- **Rule drift across services:** centralizing enforcement in the master removes the risk of each consumer re-implementing (and diverging on) accounting rules.

## Full-Stack Microservice Specific Requirements

### Project-Type Overview
A self-contained microservice combining a REST/JSON backend (the authoritative Chart-of-Accounts engine) with an administrative React web UI. In the PoC it runs open (no authentication) and operates over the GLOBAL catalog plus a single demo company to demonstrate the per-company override mechanism end-to-end.

### Technical Architecture Considerations
- **Backend:** REST/JSON API versioned from the start under `/api/v1`. All accounting invariants are enforced server-side; the API is the single source of truth, never the UI.
- **Frontend:** React using the **siesa-ui-kit** design system, leveraging the **MasterCrud** component for the account management screens (list, create/edit forms, tree navigation) to stay consistent with the Siesa suite and accelerate delivery.
- **Persistence:** relational store holding the GLOBAL catalog, the per-company override layer, and account history; hierarchy resolved via parent reference (denormalized tree deferred).
- **Multi-company model (PoC):** GLOBAL catalog + one demo company. Effective account state resolves tri-state (company override if present, else inherit from GLOBAL). Company context is fixed to the single demo company in the PoC; the model keeps company identity explicit so it generalizes later.
- **Authentication:** none in the PoC (open service). Auth/authorization and company-from-token resolution are explicitly deferred to post-PoC integration with the suite.

### API Contract (Endpoints & Data)
Representative surface under `/api/v1` (REST/JSON):
- **Catalog management (GLOBAL):**
  - `POST /accounts` — create title or detail account (validated against all invariants).
  - `PUT /accounts/{id}` — edit (rejects changes to locked fields once in use).
  - `GET /accounts/{id}` — fetch a single account.
  - `GET /accounts` — paginated, filtered listing (by code, name, nature, type, status, parent).
  - `GET /accounts/{id}/children` and parent lookup for tree navigation.
  - `DELETE /accounts/{id}` — soft-deactivate (with impact warning; history preserved).
- **Per-company override:**
  - `PUT /companies/{companyId}/accounts/{id}/status` — enable/disable an account for the company.
  - `GET /companies/{companyId}/accounts` — company-resolved view (inherit vs. override).
- **Consumer query contract (authoritative):**
  - `GET /companies/{companyId}/accounts/{code}/resolve` — returns existence, active status, postability (is detail), and posting requirements (third party, cost center, budget control, exchange-difference).
- **Data schemas:** account = { id, code, name, plan, nature (debit/credit), classification/type (class→group→account→subaccount→auxiliary), parentId, isTitle/isDetail, posting-requirement flags, isActive (global), per-company status, inUse indicator, audit/history metadata }.
- **Error model:** rule violations return a structured, actionable error (violated invariant + human-readable reason), e.g. `TITLE_ACCOUNT_NOT_POSTABLE`, `NATURE_INCOHERENT_WITH_CLASS`, `LOCKED_FIELD_IN_USE`, `HIERARCHY_CYCLE`, `PARENT_MUST_BE_TITLE`.
- **API documentation:** OpenAPI/Swagger describing the contract for consumers.

### Implementation Considerations
- **Rate limiting / throttling:** out of scope for the PoC.
- **Enforcement placement:** invariants live in the backend domain layer; the React UI mirrors them only for UX guidance (pre-constraining choices), never as the authority.
- **In-use detection:** the service must reliably flag when an account is referenced by transactions to enforce post-use immutability — in the isolated PoC this is simulated/flagged since actual posting is out of scope.
- **Extensibility hooks reserved:** plan identity, richer override surface, denormalized tree, and alternate plans are modeled-for but not implemented in the PoC.

## Project Scoping & Phased Development

Delivery is phased (MVP / Growth / Vision), with the MVP as the PoC. This section adds the strategic framing, journey-to-phase mapping, and risk posture on top of the scope defined in *Product Scope* and the *Functional Requirements*.

### MVP Strategy & Philosophy

**MVP Approach:** Problem-solving MVP — prove that accounting correctness can be enforced *by design*. The PoC succeeds when a user manages a Chart of Accounts end-to-end through the admin UI and the system makes invalid accounting states impossible to introduce, all resolvable from a single authoritative contract.

**Resource Requirements:** A small full-stack team — one backend engineer (domain + invariant engine + REST API), one frontend engineer (React + siesa-ui-kit / MasterCrud), sharing QA and product oversight. No infra/security specialization required in the PoC (open service, single demo company).

### MVP Feature Set (Phase 1 — the PoC)

Ships the full **MVP** capability set from *Product Scope*, realized by all Functional Requirements (FR1–FR36). Journey coverage:
- Journey 1 — Carolina builds a correct, company-tailored PUC in minutes.
- Journey 2 — The system refuses invalid accounting actions with actionable reasons.
- Journey 3 — Andrés governs the GLOBAL standard chart.
- Journey 4 — A consumer service resolves account truth from the authoritative query contract.

### Post-MVP Features

Phases 2 (Growth) and 3 (Vision) are defined in *Product Scope* (Growth Features and Vision). No MVP requirement is deferred into them.

### Risk Mitigation Strategy

**Technical Risks:** The riskiest aspect is the invariant engine (nature/type coherence, cycle prevention, post-use immutability). Mitigation: enforce all invariants server-side in the domain layer with structured, actionable errors; keep the UI as guidance only; reliably detect "in use" (simulated in the PoC since posting is out of scope).

**Market Risks:** Risk that the GLOBAL + per-company override pattern isn't accepted as the suite standard. Mitigation: demonstrate the pattern end-to-end (shared catalog, no duplication, minimal `IsActive` override, tri-state) and prove zero rule duplication in the demonstrated consumer integration.

**Resource Risks:** With fewer resources, protect the invariant engine and query contract (the differentiators); the UI can lean on MasterCrud to minimize frontend effort, and the single-demo-company scope caps multi-company complexity.

## Functional Requirements

### Catalog Management
- FR1: An accounting user can create a title (summary) account in the chart of accounts.
- FR2: An accounting user can create a detail (postable) account in the chart of accounts.
- FR3: An accounting user can edit an existing account's editable attributes.
- FR4: An accounting user can query and view a single account with all its attributes.
- FR5: An accounting user can soft-deactivate an account while preserving its history.
- FR6: An accounting user can reactivate a previously deactivated account.
- FR7: An accounting user can associate each account with an account plan (a single principal plan in the PoC, with plan identity reserved for future alternate plans).

### Hierarchy Management
- FR8: An accounting user can assign a parent account to position an account within the hierarchy (Class → Group → Account → Subaccount → Auxiliary).
- FR9: An accounting user can navigate the account tree, expanding parents to view their children.
- FR10: The system enforces that only title accounts can be parents and that detail accounts cannot have children.
- FR11: The system prevents the formation of hierarchy cycles when a parent is assigned or changed.
- FR12: The system enforces coherence between a child account and its parent (classification and nature consistency).

### Accounting Rule Enforcement
- FR13: The system validates each account's debit/credit nature against its PUC classification and rejects incoherent combinations.
- FR14: The system enforces account-code uniqueness per account plan.
- FR15: The system rejects any attempt to make a title (summary) account postable.
- FR16: The system locks critical fields (plan, nature) against modification once an account is in use.
- FR17: The system detects and exposes whether an account is "in use" (referenced by transactions) to drive immutability rules.
- FR18: The system returns a structured, actionable error (violated invariant plus a human-readable reason) whenever an accounting rule is violated.
- FR19: An accounting user can set an account's posting-requirement flags (third party, cost center, budget control, exchange-difference).

### Global Catalog & Per-Company Override
- FR20: A corporate financial administrator can create and edit accounts in the GLOBAL catalog inherited by all companies.
- FR21: An accounting user can enable or disable a GLOBAL account for their own company without altering the shared catalog.
- FR22: The system resolves an account's effective active status per company using tri-state resolution (company override if present, otherwise inherit from GLOBAL).
- FR23: The system isolates each company's active/inactive view so one company's changes never affect another company or the GLOBAL catalog.
- FR24: The system warns of impact before applying a deactivation (global or per-company).

### Discovery & Navigation
- FR25: An accounting user can retrieve a paginated list of accounts.
- FR26: An accounting user can filter the account list by code, name, nature, type/classification, status, and parent.
- FR27: An accounting user can look up candidate parent accounts while creating or editing an account.
- FR28: An accounting user can view a company-resolved account view distinguishing inherited from overridden accounts.

### Consumer Query Contract
- FR29: A consumer service can query whether an account exists.
- FR30: A consumer service can query whether an account is active for a given company.
- FR31: A consumer service can query whether an account is postable (a detail account).
- FR32: A consumer service can query an account's posting requirements (third party, cost center, budget control, exchange-difference).
- FR33: A consumer service can resolve existence, active status, postability, and posting requirements for a company-and-account pair from a single authoritative query.

### Account Lifecycle & Audit
- FR34: The system preserves a traceable history for every account across creation, edits, and deactivation.
- FR35: The system prevents hard deletion of accounts that are in use, permitting only soft-deactivation.
- FR36: An accounting user can perform all catalog, hierarchy, and per-company override operations through a guided administrative UI that pre-constrains inputs to valid choices (valid parents, constrained nature).

## Non-Functional Requirements

### Performance
- NFR1: Interactive administrative operations (create, edit, query, list, tree navigation) return within ~2 seconds under PoC data volumes, keeping account creation under 1 minute.
- NFR2: The consumer resolve query returns within ~2 seconds in the PoC; an aggressive sub-200ms target is explicitly deferred to the Growth phase.

### Reliability & Data Integrity
- NFR3: All accounting invariants are enforced server-side; the system never persists an account in a state that violates an invariant, regardless of the client used.
- NFR4: Structural operations (parent assignment/move, create, deactivate) remain consistent under concurrent access — the tree never lands in an invalid intermediate state (no cycles, no orphaned or partially applied moves).
- NFR5: Soft-deactivation preserves full account history; accounts in use are never hard-deleted.
- NFR6: Every rejected operation returns a structured error carrying the violated invariant and a human-readable reason.

### Security & Access (PoC posture)
- NFR7: The PoC runs as an open service (no authentication or authorization) as a conscious constraint; authentication, authorization, and company-from-token resolution are deferred to suite integration.
- NFR8: Multi-company isolation holds: one company's overrides never mutate the GLOBAL catalog or another company's resolution.
- NFR9: A full, traceable audit trail is retained for every account for accounting traceability.

### Usability
- NFR10: Guided forms pre-constrain inputs to valid choices (valid parents, constrained nature) so a user creates a correct account in under 1 minute without memorizing accounting rules.
- NFR11: Rejection and validation messages are human-readable and actionable, stating which rule was violated and why.
- NFR12: The administrative UI is visually and behaviorally consistent with the Siesa suite via siesa-ui-kit and the MasterCrud component.

### Integration & Interoperability
- NFR13: The authoritative consumer query contract is stable and versioned from the start (under `/api/v1`) so consumers never re-implement accounting rules.
- NFR14: The contract is documented via OpenAPI/Swagger for consumer integration.
- NFR15: The API is REST/JSON, and rule violations expose machine-readable invariant codes (e.g., TITLE_ACCOUNT_NOT_POSTABLE, NATURE_INCOHERENT_WITH_CLASS, LOCKED_FIELD_IN_USE, HIERARCHY_CYCLE, PARENT_MUST_BE_TITLE).

### Maintainability
- NFR16: Accounting rules are centralized in a single backend domain layer (single source of truth); they are not duplicated across consumers or re-implemented in the UI.
- NFR17: The model reserves extensibility hooks (plan identity, richer override surface, denormalized tree, alternate plans) without implementing them in the PoC.

## Features

This section decomposes the product into shardable features. Each feature is a self-contained slice of the Chart-of-Accounts master, defined here at master level (scope, objective, and traceability to the Functional and Non-Functional Requirements). Deeper implementation detail is developed per feature after sharding into `prd/f{N}-*.md`. Every feature carries a `FEATURE_CODE_JIRA` marker; `PENDING:{slug}` values are created in Jira automatically on the next `jira_sync`.

### feature — Catalog Management

<!-- FEATURE_CODE_JIRA=PENDING:catalog-management -->

**Objective:** Give accounting users full lifecycle control of individual accounts (title and detail) within the GLOBAL Chart of Accounts, associated with an account plan.

**Scope (MVP):** Create title/detail accounts, edit editable attributes, query a single account, soft-deactivate and reactivate, and associate each account with the single principal plan (plan identity reserved for future alternate plans).

**Traceability:** FR1–FR7 · supported by NFR3 (server-side validity), NFR5 (soft-deactivation preserves history), NFR6 (structured errors).

### feature — Hierarchy Management

<!-- FEATURE_CODE_JIRA=PENDING:hierarchy-management -->

**Objective:** Maintain a correct, navigable account tree (Class → Group → Account → Subaccount → Auxiliary) resolved via parent reference.

**Scope (MVP):** Assign/change a parent, navigate and expand the tree, enforce that only title accounts are parents and detail accounts are leaves, prevent cycles, and enforce child–parent classification/nature coherence.

**Traceability:** FR8–FR12 · supported by NFR4 (structural consistency under concurrency).

### feature — Accounting Rule Enforcement

<!-- FEATURE_CODE_JIRA=PENDING:accounting-rule-enforcement -->

**Objective:** Make invalid accounting states unrepresentable — the differentiator of the product. This is the server-side invariant engine.

**Scope (MVP):** Validate debit/credit nature against PUC classification, enforce code uniqueness per plan, reject making title accounts postable, lock critical fields (plan, nature) once in use, detect/expose "in use", set posting-requirement flags, and return structured actionable errors on every violation.

**Traceability:** FR13–FR19 · supported by NFR3 (server-side enforcement), NFR6 & NFR11 (actionable errors), NFR16 (single source of truth).

### feature — Global Catalog & Per-Company Override

<!-- FEATURE_CODE_JIRA=PENDING:global-catalog-per-company-override -->

**Objective:** Demonstrate the GLOBAL + per-company override pattern end-to-end — one centrally-governed catalog, locally tailored without duplication.

**Scope (MVP):** Governed global create/edit (corporate administrator), per-company enable/disable (`IsActive`) without altering the shared catalog, tri-state resolution (override else inherit), company isolation, and deactivation-impact warnings.

**Traceability:** FR20–FR24 · supported by NFR8 (multi-company isolation).

### feature — Discovery & Navigation

<!-- FEATURE_CODE_JIRA=PENDING:discovery-and-navigation -->

**Objective:** Let users find and situate accounts quickly within potentially large catalogs.

**Scope (MVP):** Paginated listing, filtering (code, name, nature, type/classification, status, parent), parent-account lookup during create/edit, and a company-resolved view distinguishing inherited from overridden accounts.

**Traceability:** FR25–FR28 · supported by NFR1 (interactive operations within ~2s).

### feature — Consumer Query Contract

<!-- FEATURE_CODE_JIRA=PENDING:consumer-query-contract -->

**Objective:** Be the single authoritative source consumers query for account truth, so no downstream service re-implements accounting rules.

**Scope (MVP):** Answer existence, per-company active status, postability (is detail), and posting requirements (third party, cost center, budget control, exchange-difference) — individually and via a single combined resolve query.

**Traceability:** FR29–FR33 · supported by NFR2 (resolve latency, aggressive target deferred), NFR13–NFR15 (stable versioned REST/JSON contract, OpenAPI, machine-readable codes).

### feature — Account Lifecycle & Audit

<!-- FEATURE_CODE_JIRA=PENDING:account-lifecycle-and-audit -->

**Objective:** Guarantee traceability and safe lifecycle transitions, and deliver all operations through a guided administrative UI that keeps users on valid paths.

**Scope (MVP):** Preserve traceable history across creation/edits/deactivation, prevent hard deletion of in-use accounts (soft-deactivate only), and expose all catalog/hierarchy/override operations through a siesa-ui-kit / MasterCrud UI that pre-constrains inputs to valid choices.

**Traceability:** FR34–FR36 · supported by NFR5 (history preserved), NFR9 (audit trail), NFR10 & NFR12 (guided, consistent UI).
