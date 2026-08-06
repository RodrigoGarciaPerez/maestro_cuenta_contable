## feature — Accounting Rule Enforcement

<!-- FEATURE_CODE_JIRA=PENDING:accounting-rule-enforcement -->

**Objective:** Make invalid accounting states unrepresentable — the differentiator of the product. This is the server-side invariant engine.

**Scope (MVP):** Validate debit/credit nature against PUC classification, enforce code uniqueness per plan, reject making title accounts postable, lock critical fields (plan, nature) once in use, detect/expose "in use", set posting-requirement flags, and return structured actionable errors on every violation.

**Traceability:** FR13–FR19 · supported by NFR3 (server-side enforcement), NFR6 & NFR11 (actionable errors), NFR16 (single source of truth).
