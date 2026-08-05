---
name: sa-generate-project-context
description: 'Custom version of bmad-generate-project-context. Extends the base skill by injecting additional context rules from _siesa-agents before delegating execution to the standard workflow. Use when the user says "generate project context" or "create project context"'
---

IT IS CRITICAL THAT YOU FOLLOW THESE STEPS:

1. FIRST: LOAD and READ the FULL @_siesa-agents/bmm/workflows/generate-project-context/workflow_ext.md — This contains mandatory context injection rules and an interactive menu. Apply them BEFORE proceeding.

2. Follow the instructions in @.claude/skills/bmad-generate-project-context/Skill.md