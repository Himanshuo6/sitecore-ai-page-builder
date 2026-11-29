---
name: sc-component
description: Apply one component spec to SitecoreAI through the Developer MCP. Creates or reuses the content type, registers the component and scaffolds the Next.js rendering. Usage /sc-component specs/components/<file>.yaml
---

1. Run `npm run validate`. If it fails, stop.
2. Delegate to the **sitecore-component-architect** subagent with the spec path `$ARGUMENTS`.
3. After it succeeds, run `npm run scaffold -- $ARGUMENTS` to generate the rendering stub in
   `head/components/`.
4. Summarize: the IDs created or reused, the file created, and the next step (copy the
   component into your Content SDK app and register it in the component map).
