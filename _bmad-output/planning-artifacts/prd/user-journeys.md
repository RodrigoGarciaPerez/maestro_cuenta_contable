## User Journeys

### Journey 1 — Carolina, Accounting Analyst (Primary · Success Path)
**Opening scene.** Carolina just onboarded a new company into the suite and needs its Chart of Accounts usable today. In the old world she'd copy a spreadsheet PUC, hand-key it, and pray no one fat-fingered a nature or a level.
**Rising action.** She opens the admin UI, sees the GLOBAL catalog already there, and instead of recreating it she simply enables the accounts her company uses. For a couple of company-specific detail accounts she creates them under the right parent; the form only offers valid choices — the parent is a title account, the nature is pre-constrained to the classification.
**Climax.** She saves a new detail account in seconds; the tree redraws with it in the right place. No rule memorized, nothing broken.
**Resolution.** In minutes she has a correct, company-tailored PUC. Her new reality: setup that took a nervous afternoon now takes minutes, and she trusts every node in the tree.
*Reveals:* GLOBAL catalog browse, per-company enable/disable, guided create (title/detail), tree navigation, parent lookup, sub-1-minute create.

### Journey 2 — Carolina Hits a Wall the System Won't Let Her Break (Primary · Edge Case)
**Opening scene.** Under time pressure, Carolina tries to make a summary (title) account postable and later tries to change the nature of an account that already has movements.
**Rising action.** The system refuses the first action — title accounts can't be postable — and explains why. On the second, it tells her the nature is locked because transactions exist.
**Climax.** What would once have been a silent corruption discovered at close is now a clear, immediate stop with a reason.
**Resolution.** She adjusts course (creates a proper detail child; leaves the locked field alone). Her trust deepens: the system protects the books from her worst rushed moment.
*Reveals:* server-side invariant enforcement, actionable rejection messages, post-use immutability of critical fields, title/detail + nature/parent coherence, deactivation-impact warnings.

### Journey 3 — Andrés, Corporate Financial Administrator (Secondary · Governance)
**Opening scene.** Andrés owns the standard chart for all companies. A regulatory change means a new global detail account must exist everywhere.
**Rising action.** He creates it once in the GLOBAL catalog, under the correct class/group, with nature and posting-requirement flags set. It propagates as inheritable to every company.
**Climax.** No forked copies, no per-company re-entry — one governed change, consistently available to all.
**Resolution.** The standard chart stays centrally governed while each company still controls only its own active/inactive view.
*Reveals:* GLOBAL account create/edit, classification + posting-requirement flags, inheritance to companies, tri-state resolution (inherit vs. override).

### Journey 4 — The Posting Service Asks the Master (Secondary · API Consumer)
**Opening scene.** A transactional service is about to record a journal entry and must know if the target account is legitimate.
**Rising action.** It calls the master: does this account exist? is it active for this company? is it postable (a detail account)? what does it require (third party, cost center, budget, exchange-difference)?
**Climax.** One authoritative answer comes back — the service neither guesses nor re-implements accounting rules.
**Resolution.** Posting proceeds only against a valid, active, postable account with its requirements known. Account truth lives in exactly one place.
*Reveals:* query contract for existence/active/postability/posting-requirements, per-company active resolution, stable authoritative API.

### Journey Requirements Summary
The journeys collectively require:
- **Catalog management UI & API:** browse GLOBAL tree, guided create/edit of title & detail accounts, soft-deactivate, paginated/filtered listing, parent lookup.
- **Rule enforcement engine (server-side):** uniqueness per plan, title/detail coherence, cycle prevention, nature/type-vs-classification coherence, parent consistency, post-use immutability of plan & nature, actionable rejection feedback.
- **GLOBAL + per-company override:** global create/edit, per-company enable/disable, tri-state (inherit vs. override) resolution, deactivation-impact warnings, history preservation.
- **Consumer query contract:** existence, active status, postability, and posting requirements, resolved per company from a single authoritative source.
