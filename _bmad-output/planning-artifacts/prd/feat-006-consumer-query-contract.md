## feature — Consumer Query Contract

<!-- FEATURE_CODE_JIRA=PENDING:consumer-query-contract -->

**Objective:** Be the single authoritative source consumers query for account truth, so no downstream service re-implements accounting rules.

**Scope (MVP):** Answer existence, per-company active status, postability (is detail), and posting requirements (third party, cost center, budget control, exchange-difference) — individually and via a single combined resolve query.

**Traceability:** FR29–FR33 · supported by NFR2 (resolve latency, aggressive target deferred), NFR13–NFR15 (stable versioned REST/JSON contract, OpenAPI, machine-readable codes).
