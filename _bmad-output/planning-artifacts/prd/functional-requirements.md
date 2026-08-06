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
