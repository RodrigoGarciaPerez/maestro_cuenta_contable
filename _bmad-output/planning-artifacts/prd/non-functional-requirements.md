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
