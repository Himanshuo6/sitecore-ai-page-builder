---
name: sc-page
description: Build or update a full SitecoreAI page from a page spec. Ensures the components exist, generates unique on-brand content, builds the page through the Marketer MCP and verifies it. Usage /sc-page specs/pages/<file>.yaml
---

Spec: $ARGUMENTS

1. Run `npm run validate` and `npm run plan -- $ARGUMENTS`. Show the plan.
2. **Components**: for every managed component the page uses that has no entry in
   `.sitecore/state.json`, run the **sitecore-component-architect** subagent first.
3. **Content**: run the **sitecore-content-writer** subagent and show the user the resolved
   copy. **Wait for approval or edits.**
4. **Build**: run the **sitecore-page-builder** subagent.
5. **Review**: run the **sitecore-reviewer** subagent and show its checklist.
6. Finish with the preview URL, the path of the run report and what still needs human
   approval or publishing.
