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
