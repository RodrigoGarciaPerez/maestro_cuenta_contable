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
