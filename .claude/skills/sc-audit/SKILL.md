---
name: sc-audit
description: Read-only conventions audit of a SitecoreAI site. Writes docs/site-conventions/<site>.md so that later agents create components and pages that match the site. Usage /sc-audit <site-name>
---

This audit is read-only. Don't create or update anything in Sitecore.

1. **sc-developer**: list the components with their summaries, the component categories, the
   content types and the validation rules for the site `$ARGUMENTS`.
2. **sc-marketer**: `get_all_pages_by_site`. Pick 3 representative pages and call
   `get_components_on_page` on each. Note the placeholder names (for example
   `headless-main`) and the typical component order. Also call `list_brandkits`.
3. Write `docs/site-conventions/$ARGUMENTS.md` with these sections:
   - Naming: component, content type and field casing; prefixes
   - Field types in use and the validation rules applied
   - Categories and which one to use for new components
   - Placeholders and common page compositions
   - Page templates and where pages live (parent paths)
   - Brand kit name and ID
   - "Existing components you should reuse instead of creating new ones"
4. Also write `specs/components/_existing/$ARGUMENTS/<component>.yaml` (git-ignored), one file for each existing
   component, in the component-spec format with `managed: false`. Page specs can then
   reference these components and validation passes.
