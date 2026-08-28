## Hierarchy Management
<!-- FEATURE_CODE_JIRA=PENDING:hierarchy-management -->

### Epic 2-1: Account Hierarchy Management

Maintain a correct, navigable account tree (Class → Group → Account → Subaccount → Auxiliary) resolved via parent reference, enforcing structural integrity at the domain level.

#### Acceptance Criteria (QA Validation)
- [ ] **AC-E2-1.1:** A user can assign or change an account's parent and position it in the tree.
- [ ] **AC-E2-1.2:** A user can navigate the tree, expanding parents to reveal their children.
- [ ] **AC-E2-1.3:** The system prevents a detail account from having children and a non-title account from being a parent.
- [ ] **AC-E2-1.4:** The system rejects a parent assignment that would create a cycle.
- [ ] **AC-E2-1.5:** The system rejects child–parent combinations that are incoherent in classification/nature.

#### Story 2-1.01: Assign or change an account's parent

As an accounting user,
I want to assign or change an account's parent using a guided lookup,
So that I can position the account correctly within the hierarchy.

**Acceptance Criteria:**

**Given** an account and the parent selector (siesa-ui-kit `LookupField`, `type: 'lookup'`, consuming the account `/search` endpoint)
**When** I select a valid title account as the parent and save
**Then** the account's `parent_account_id` is updated and it appears under that parent in the tree.

**Given** a parent change
**When** it is applied
**Then** the operation is consistent under concurrency (no orphaned or partially applied moves) and returns a `Result`.

#### Story 2-1.02: Enforce title-parent / detail-leaf rules

As an accounting user,
I want the system to enforce that only title accounts can be parents and detail accounts cannot have children,
So that the hierarchy stays structurally valid.

**Acceptance Criteria:**

**Given** an attempt to assign a detail (postable) account as a parent
**When** I save
**Then** the operation is rejected with invariant code `PARENT_MUST_BE_TITLE` and a human-readable Spanish reason.

**Given** a title account that has children
**When** I attempt to convert it to detail
**Then** the operation is rejected until the children are removed/reassigned.

#### Story 2-1.03: Prevent hierarchy cycles

As an accounting user,
I want the system to block parent assignments that would create a cycle,
So that the tree never becomes invalid.

**Acceptance Criteria:**

**Given** an account
**When** I attempt to set its parent to itself or to any of its descendants
**Then** the operation is rejected with invariant code `HIERARCHY_CYCLE` and an actionable reason.

**Given** concurrent reparent operations
**When** they are applied
**Then** the tree never lands in an invalid intermediate state (NFR4).

#### Story 2-1.04: Enforce child–parent classification/nature coherence

As an accounting user,
I want a child account's classification and nature validated against its parent,
So that the chart stays internally coherent.

**Acceptance Criteria:**

**Given** a parent with a defined classification and nature
**When** I assign a child whose classification/nature is incoherent with the parent
**Then** the operation is rejected with a clear invariant reason.

**Given** a coherent child
**When** I assign it
**Then** the assignment succeeds.

#### Story 2-1.05: Navigate the account tree

As an accounting user,
I want to navigate the account tree and expand parents,
So that I can explore the hierarchy and locate accounts in context.

**Acceptance Criteria:**

**Given** the hierarchy view (siesa-ui-kit `Tree`)
**When** I expand a title account
**Then** its direct children are displayed, and interactive tree operations return within ~2 seconds under PoC volumes (NFR1).

**Given** the tree
**When** it renders
**Then** it meets accessibility requirements (keyboard navigation, visible focus, WCAG 2.1 AA) and supports dark mode.
