## Success Criteria

### User Success
- A user builds a correct account (title or detail) in **under 1 minute**, without needing to know the accounting rules by heart — the system guides and constrains.
- The system **rejects** an invalid accounting action at entry time (posting to a title account, wrong nature, incoherent parent) instead of letting it surface at period close.
- Any user involved in PUC maintenance (accounting analyst, corporate financial administrator) can navigate the account tree, enable/disable accounts for their company, and consult postability without risk of corrupting the shared catalog.

### Business Success
- **PoC acceptance criterion — functional proof of concept:** through the administrative UI, a user can manage a Chart of Accounts (PUC) end-to-end (create/edit/query/deactivate title and detail accounts, arrange the hierarchy, enable/disable per company), and the system **guarantees the integrity and trustworthiness of an accounting system** — accounting rules are enforced and invalid states are impossible to introduce.
- **Concept proven:** the GLOBAL + per-company override pattern is demonstrated end-to-end (shared catalog, no duplication, minimal `IsActive` override with tri-state resolution).
- The service is accepted as the **authoritative Chart-of-Accounts contract** pattern for the Financial suite; zero accounting-rule logic duplicated across consumers in the demonstrated integration.

### Technical Success
- Every consumer query resolves, from this master alone: account **existence**, **active status**, **postability** (is it a detail account), and **posting requirements** (third party, cost center, budget control, exchange-difference).
- Critical-field **immutability** holds: plan and nature cannot change once transactions exist.
- All accounting invariants are enforced server-side (not only in the UI): uniqueness per plan, title/detail coherence, cycle prevention, nature/type coherence, parent consistency.
- Full audit trail / history preserved on soft-deactivation (no hard deletes of used accounts).

### Measurable Outcomes
- **Zero** transactions accepted against title (summary) accounts.
- **100%** of detail accounts have nature and type mutually coherent and consistent with parent.
- **Account creation time < 1 minute** for a typical user.
- **0** corruptions of locked fields (plan, nature) after an account is in use.
- **100%** of consumer postability/requirement questions answerable from this master.
