## Consumer Query Contract
<!-- FEATURE_CODE_JIRA=PENDING:consumer-query-contract -->

### Epic 6-1: Consumer Query Contract

Be the single authoritative source consumers query for account truth, so no downstream service re-implements accounting rules. Stable, versioned REST/JSON contract under `/api/v1`.

#### Acceptance Criteria (QA Validation)
- [ ] **AC-E6-1.1:** A consumer service can query whether an account exists.
- [ ] **AC-E6-1.2:** A consumer service can query whether an account is active for a given company.
- [ ] **AC-E6-1.3:** A consumer service can query whether an account is postable (detail) and its posting requirements.
- [ ] **AC-E6-1.4:** A consumer service can resolve existence, active status, postability, and posting requirements from a single authoritative query.

#### Story 6-1.01: Query whether an account exists

As a consumer service,
I want to query whether an account exists,
So that I can validate references before using them.

**Acceptance Criteria:**

**Given** an account code/id
**When** I call the existence query under `/api/v1`
**Then** the response indicates whether the account exists, in REST/JSON, within ~2 seconds (NFR2).

#### Story 6-1.02: Query whether an account is active for a company

As a consumer service,
I want to query whether an account is active for a given company,
So that I respect per-company activation.

**Acceptance Criteria:**

**Given** a company-and-account pair
**When** I call the active-status query
**Then** the response reflects tri-state resolution (override else inherit from GLOBAL).

#### Story 6-1.03: Query postability and posting requirements

As a consumer service,
I want to query whether an account is postable and what its posting requirements are,
So that I can enforce correct posting without re-implementing rules.

**Acceptance Criteria:**

**Given** an account
**When** I query postability
**Then** the response indicates whether it is a detail (postable) account.

**Given** an account
**When** I query posting requirements
**Then** the response returns the third party, cost center, budget control, and exchange-difference flags.

#### Story 6-1.04: Single authoritative resolve query

As a consumer service,
I want a single query that resolves existence, active status, postability, and posting requirements for a company-and-account pair,
So that I get all account truth in one authoritative, versioned call.

**Acceptance Criteria:**

**Given** a company-and-account pair
**When** I call the combined resolve endpoint under `/api/v1`
**Then** the response returns existence + per-company active + postability + posting requirements together, within ~2 seconds (NFR2).

**Given** the contract
**When** it is published
**Then** it is documented for consumers (OpenAPI spec surfaced via Scalar — no Swagger UI), versioned from the start (NFR13, NFR14), and stable so consumers never re-implement accounting rules.
