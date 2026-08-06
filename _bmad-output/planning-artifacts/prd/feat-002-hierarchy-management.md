## feature — Hierarchy Management

<!-- FEATURE_CODE_JIRA=PENDING:hierarchy-management -->

**Objective:** Maintain a correct, navigable account tree (Class → Group → Account → Subaccount → Auxiliary) resolved via parent reference.

**Scope (MVP):** Assign/change a parent, navigate and expand the tree, enforce that only title accounts are parents and detail accounts are leaves, prevent cycles, and enforce child–parent classification/nature coherence.

**Traceability:** FR8–FR12 · supported by NFR4 (structural consistency under concurrency).
