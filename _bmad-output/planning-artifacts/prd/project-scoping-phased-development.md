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
