# Product Requirements Document - Accounting Account Master (Chart of Accounts)

**Author:** Siesa-Team
**Date:** 2026-08-05

## Table of Contents

### General Sections

- [Executive Summary](./executive-summary.md)
- [Project Classification](./project-classification.md)
- [Success Criteria](./success-criteria.md)
- [Product Scope](./product-scope.md)
- [User Journeys](./user-journeys.md)
- [Domain-Specific Requirements](./domain-specific-requirements.md)
- [Full-Stack Microservice Specific Requirements](./full-stack-microservice-specific-requirements.md)
- [Project Scoping & Phased Development](./project-scoping-phased-development.md)
- [Functional Requirements](./functional-requirements.md)
- [Non-Functional Requirements](./non-functional-requirements.md)

### Features

> This section decomposes the product into shardable features. Each feature is a self-contained slice of the Chart-of-Accounts master, defined at master level (scope, objective, and traceability to the Functional and Non-Functional Requirements). Deeper implementation detail is developed per feature. Every feature carries a `FEATURE_CODE_JIRA` marker; `PENDING:{slug}` values are created in Jira automatically on the next `jira_sync`.

- [Catalog Management](./feat-001-catalog-management.md)
- [Hierarchy Management](./feat-002-hierarchy-management.md)
- [Accounting Rule Enforcement](./feat-003-accounting-rule-enforcement.md)
- [Global Catalog & Per-Company Override](./feat-004-global-catalog-per-company-override.md)
- [Discovery & Navigation](./feat-005-discovery-navigation.md)
- [Consumer Query Contract](./feat-006-consumer-query-contract.md)
- [Account Lifecycle & Audit](./feat-007-account-lifecycle-audit.md)
