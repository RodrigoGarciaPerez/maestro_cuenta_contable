## Discovery & Navigation
<!-- FEATURE_CODE_JIRA=PENDING:discovery-and-navigation -->

### Epic 5-1: Account Discovery & Navigation

Let users find and situate accounts quickly within potentially large catalogs, with paginated listing, filtering, parent lookup, and a company-resolved view.

#### Acceptance Criteria (QA Validation)
- [ ] **AC-E5-1.1:** A user can retrieve a paginated list of accounts.
- [ ] **AC-E5-1.2:** A user can filter the list by code, name, nature, type/classification, status, and parent.
- [ ] **AC-E5-1.3:** A user can look up candidate parent accounts while creating or editing an account.
- [ ] **AC-E5-1.4:** A user can view the company-resolved list distinguishing inherited from overridden accounts.

#### Story 5-1.01: Paginated account list

As an accounting user,
I want a paginated list of accounts,
So that I can browse large catalogs efficiently.

**Acceptance Criteria:**

**Given** the account list (siesa-ui-kit `MasterCrud`)
**When** I open it
**Then** accounts are returned page by page, with pagination state kept in TanStack Router URL search params, and skeleton loading states shown while fetching.

**Given** an empty catalog
**When** the list loads
**Then** a Spanish empty state is displayed.

#### Story 5-1.02: Filter the account list

As an accounting user,
I want to filter the account list,
So that I can quickly narrow to the accounts I need.

**Acceptance Criteria:**

**Given** the list
**When** I filter by code, name, nature, type/classification, status, or parent
**Then** the results update accordingly, with filter state in URL search params, and interactive filtering returns within ~2 seconds (NFR1).

**Given** filter input
**When** it reaches the backend (DynamicLinq)
**Then** the input is sanitized before query composition.

#### Story 5-1.03: Parent-account lookup during create/edit

As an accounting user,
I want to look up candidate parent accounts while creating or editing,
So that I only pick valid parents without memorizing the tree.

**Acceptance Criteria:**

**Given** the create/edit form
**When** I search for a parent (siesa-ui-kit `LookupField` → `POST /api/v1/accounting/accounts/search`)
**Then** only valid candidate parents (title accounts) are offered, results are returned using `AsNoTracking()`, and validation errors return 400.

**Given** dependent selection (e.g., company context)
**When** applicable
**Then** the LookupField uses `dependencies={[...]}` + `disabled` until prerequisites are set.

#### Story 5-1.04: Company-resolved view (inherited vs overridden)

As an accounting user,
I want a company-resolved view that distinguishes inherited from overridden accounts,
So that I understand what my company has customized.

**Acceptance Criteria:**

**Given** a selected company
**When** I view the resolved list
**Then** each account shows its effective status and a clear indicator (badge) distinguishing inherited (GLOBAL) from overridden (company) accounts.
