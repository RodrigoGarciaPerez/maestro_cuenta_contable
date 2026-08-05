# MANDATORY RULE: TESTARCH FRAMEWORK — SIESA TECHNOLOGY EXTENSION

**TRIGGER:** Every time the user initiates the `testarch-framework` workflow.

---

## 1. TECHNOLOGY STACK OVERRIDE

When identifying the **project type** or **frontend framework** during test architecture initialization, apply the following Siesa-specific rule:

### Vite instead of Next.js

Siesa projects use **Vite** as the frontend build tool and dev server — NOT Next.js.

When the base workflow mentions Next.js as an identifiable project type or example:
- Treat **Vite** (with React, Vue, or plain TypeScript) as the primary frontend framework to identify and configure for.
- Configuration files to look for: `vite.config.ts`, `vite.config.js`.
- Do NOT generate test scaffolding targeting Next.js-specific APIs (e.g., `next/router`, App Router, Server Components).

**Rationale:** Siesa's corporate technology stack mandates Vite 7+ for all new frontend projects. See `_siesa-agents/bmm/workflows/3-solutioning/create-architecture/data/company-standards/technology-stack.md` for full stack definition.
