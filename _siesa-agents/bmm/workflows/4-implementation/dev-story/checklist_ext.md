# DEV STORY — SIESA ADDITIONAL CHECKLIST ITEMS

These items extend the base BMAD dev-story checklist. Apply them as additional acceptance gates before marking a story as complete.

---

## Siesa-Specific Completion Criteria

- [ ] **Dependency Management:** Any new npm/NuGet packages installed are documented in the story's Dev Agent Record. Auto-install scripts (if applicable) have run successfully.
- [ ] **Strict AI Instruction for UI Kit usage:** Followed the mandatory rule to check `siesa-ui-kit` FIRST for every UI component need before creating any custom component or using another library directly.
- [ ] **Intelligent Exception Handling for custom components:** For any component NOT found in `siesa-ui-kit`, an exception was logged in the story with justification (shadcn direct use or siesa-ui-kit MR request).
- [ ] **Validation of UI requirements vs UI Kit usage:** All UI components used in implementation match the agreed component strategy from the UX design document.
- [ ] **UI Kit Compliance:** All UI elements use `siesa-ui-kit`. No custom styles or components were introduced without an approved exception logged in the story's Dev Agent Record.
