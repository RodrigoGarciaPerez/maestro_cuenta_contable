## feature — Global Catalog & Per-Company Override

<!-- FEATURE_CODE_JIRA=PENDING:global-catalog-per-company-override -->

**Objective:** Demonstrate the GLOBAL + per-company override pattern end-to-end — one centrally-governed catalog, locally tailored without duplication.

**Scope (MVP):** Governed global create/edit (corporate administrator), per-company enable/disable (`IsActive`) without altering the shared catalog, tri-state resolution (override else inherit), company isolation, and deactivation-impact warnings.

**Traceability:** FR20–FR24 · supported by NFR8 (multi-company isolation).
