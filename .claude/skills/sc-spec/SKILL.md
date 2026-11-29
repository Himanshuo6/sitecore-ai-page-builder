---
name: sc-spec
description: Turn a plain-language request ("a landing page for our winter sale with hero, 3 features, FAQ and testimonial") into validated component and page spec YAML files. Writes specs only and never touches Sitecore. Usage /sc-spec <request>
---

Request: $ARGUMENTS

1. Read `docs/site-conventions/*.md` and all of `specs/components/**`. If the site has no
   conventions file, suggest running `/sc-audit <site>` first. You may continue with defaults.
2. Map the request to components. **Prefer existing components.** Draft a new
   `specs/components/<site>/<name>.yaml` only when nothing fits, and follow the naming conventions.
3. Write `specs/pages/<site>/<kebab-name>.yaml` (git-ignored, stays local):
   - `brief`: audience, goal, tone, primary CTA, taken from the request (ask if the goal is unclear)
   - for every field the user didn't give literal text for, use `{ generate: "<specific instruction>" }`
     Make the instruction specific to this page, because that is what makes the copy unique.
4. Run `npm run validate` and fix until it passes. Then run `npm run plan -- specs/pages/<site>/<file>`.
5. Show the user the spec and the plan. Ask whether to apply it with `/sc-page specs/pages/<site>/<file>`.
