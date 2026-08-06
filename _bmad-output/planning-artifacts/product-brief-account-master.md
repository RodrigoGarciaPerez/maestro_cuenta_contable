# Product Brief: Accounting Account Master (Chart of Accounts)

## Executive Summary

The Accounting Account Master is a proof-of-concept microservice within Siesa Teams' Financial suite that owns the **Chart of Accounts (PUC)** — the foundational catalog every financial transaction is recorded against. It maintains a centrally-managed global catalog of accounts while letting each company tailor its own view (enable/disable accounts, adjust permitted fields) without duplicating the catalog, following the GLOBAL + per-company Override pattern.

Its defining value is not just storing accounts — it is **enforcing accounting correctness by design**. The service applies strict rules (title/detail hierarchy, cycle prevention, debit/credit nature consistent with account type, mandatory-field flags, immutability after use) so that the classic errors that corrupt a company's books cannot be introduced in the first place. Today those errors — posting to a summary account, an account with the wrong nature, editing a locked field after transactions exist — typically surface only at period close, when they are expensive and painful to correct.

This matters now because the Chart of Accounts is the single most central master in the suite: without a well-structured, rule-enforced account catalog there are no reliable financial statements. Getting this master right unblocks trustworthy accounting across every downstream service that consumes it.

## The Problem

There is no dedicated service to administer the accounting chart of accounts with the suite's architectural standard (GLOBAL catalog + per-company override, hierarchical). As a result:

- Companies cannot maintain a **single global PUC** while still expressing their own local reality (which accounts are active for them).
- Nothing prevents the accounting errors that corrupt the books: a user can post a transaction to a **summary (title) account**, create an account with an **incorrect nature**, or leave accounts without their required posting flags.
- These defects are silent. They are discovered at **period close**, where correcting them is costly, manual, and high-risk.
- Downstream transactional services have **no authoritative source of truth** to ask whether an account exists, is active, is postable (a detail account), and what it requires when posting.

The cost of the status quo is unreliable financials, rework at close, and accounting rules re-implemented inconsistently across services.

## The Solution

A dedicated Account Master microservice that is the **authoritative, rule-enforcing source of truth for the Chart of Accounts**.

- **Manage the catalog:** create title and detail accounts, edit, query, and soft-deactivate them, organized as a multi-level tree (Class → Group → Account → Subaccount → Auxiliary) down to the posting level.
- **Enforce the rules automatically:** code-level uniqueness per plan; title/detail coherence; cycle prevention; strict debit/credit nature validated against PUC classification; consistency with the parent account; and immutability of critical fields (plan, nature) once transactions exist.
- **Global + per-company override:** one shared global PUC; each company overrides only permitted fields (minimally its active/inactive status) with tri-state resolution (inherit from global vs. local override).
- **Serve consumers:** other services query the master to know whether an account exists, is active, is postable, and which posting requirements it carries (third party, cost center, budget control, exchange-difference adjustment).

The experience for a controller is: build and maintain a correct account tree quickly, and be unable to break accounting rules — the system stops the mistake instead of reporting it three months later.

## What Makes This Different

- **Correctness by design, not by convention.** The differentiator is the enforced accounting logic — nature/type coherence, hierarchy integrity, post-use immutability — that makes invalid states unrepresentable rather than merely discouraged.
- **Global catalog without duplication.** Companies get a tailored PUC view through overrides instead of forked copies, so the standard chart stays centrally governed while remaining locally flexible.
- **A single authoritative contract for consumers.** Transactional services rely on one master for existence, status, postability, and posting requirements — eliminating inconsistent, re-implemented account rules across the suite.

The advantage here is execution discipline: consolidating well-known accounting rules into one governed, consumable service.

## Who This Serves

- **Accountant / Accounting analyst (primary):** administers their company's account catalog — enables, disables, and consults the account tree. Success = maintaining a correct chart in minutes without risking accounting rules.
- **Corporate financial administrator:** maintains the global PUC (creates/edits global accounts inherited by all companies). Success = one governed standard chart propagated cleanly to every company.
- **Transactional/consumer systems (secondary):** query the master when posting entries. Success = a reliable answer to "does this account exist, is it active, is it postable, and what does it require?"

## Success Criteria

- **Zero** transactions posted to title accounts (posting to a summary account is impossible).
- **100%** of detail accounts have nature and type mutually coherent and consistent with their parent.
- **Time to create an account < 1 minute** for a controller.
- Every consumer query resolves account existence, active status, postability, and posting requirements from this master (no rule re-implementation downstream).
- No corruption of critical fields after use — locked fields (plan, nature) cannot change once transactions exist.

## Scope

**In (MVP):**
- CRUD of the account master (create title/detail, edit, query, soft-deactivate).
- Hierarchy: parent account, hierarchical tree, title/detail validation, and cycle prevention.
- Nature and PUC classification with **strict** coherence validation (invalid nature/type combinations are rejected).
- Accounting posting-requirement flags (third party, cost center, budget, exchange-difference).
- GLOBAL + per-company Override pattern; per-company enable/disable, with the overridable surface kept **minimal (`IsActive`)** in MVP.
- Paginated listing with filters and parent-account lookup.
- Active/inactive states with soft-inactivation rules (deactivation warns on impact; history is preserved).
- Hierarchy resolved via the parent reference; a denormalized account tree is **deferred**.
- A single **principal** account plan in MVP; the model reserves plan identity to add alternate plans later.

**Out (deliberately):**
- Actual posting of transactions/journal entries (the master exposes requirements; it does not record entries).
- Accounting close / fiscal periods (a separate master).
- Financial reports (balance sheet, income statement).
- Bulk migration/load of the full PUC.
- Integrations with external authorities (e.g., tax authority, full IFRS scope).

## Vision

If this succeeds, the Account Master becomes the trusted backbone of the Financial suite: every service that touches money resolves account truth from one governed, rule-enforced catalog. From there it extends naturally — alternate and specialized plans, a denormalized tree for high-performance navigation, richer per-company override surfaces, and event-driven synchronization that keeps every consumer instantly consistent — without ever loosening the correctness guarantees that make the books trustworthy.
