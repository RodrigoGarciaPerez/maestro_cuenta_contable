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
