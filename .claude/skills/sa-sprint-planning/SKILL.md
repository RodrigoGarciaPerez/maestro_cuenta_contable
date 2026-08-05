---
name: sa-sprint-planning
description: 'Custom Siesa extension of bmad-sprint-planning. Injects mandatory Siesa-specific context via workflow_ext.md before delegating to the base bmad-sprint-planning skill. Use when the user says "run sprint planning" or "generate sprint plan".'
---

IT IS CRITICAL THAT YOU FOLLOW THESE STEPS 

1. FIRST: LOAD and READ the FULL `@_siesa-agents/bmm/workflows/4-implementation/sprint-planning/workflow_ext.md` — This contains mandatory context injection rules. Apply them throughout the workflow execution.

2. Always LOAD the FULL `@.claude/skills/bmad-sprint-planning/SKILL.md`.Follow all instructions in the task file exactly as written.