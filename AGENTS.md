# AGENTS.md — operating rules for any AI agent in this repo

This repo is **content-as-code for SitecoreAI**. Humans (or agents) write YAML
*specs* in `specs/`. Agents turn those specs into real Sitecore objects through two
official Sitecore MCP servers:

| Server | Endpoint | Use it for |
|---|---|---|
| `sc-developer` (Developer MCP, beta) | `https://edge-platform.sitecorecloud.io/mcp/developer` | Sites, **components**, **content types** (templates), validation rules, content items |
| `sc-marketer` (Marketer MCP) | `https://marketer.sitecorecloud.io/mcp/marketer-mcp-prod` | **Pages**, placing components in placeholders, datasources, brand kits, assets, screenshots, personalization |

Both use MCP OAuth. Nobody stores keys in this repo.

## Golden rules

1. **Non-production only** unless the spec has `environment: production` *and* the
   human confirms in chat. The agent acts with the signed-in user's permissions.
2. **Read before write.** Before you create anything, list what already exists
   (sites, components, content types, pages). Reuse it when the name and fields match.
3. **Specs are the source of truth.** Never create a Sitecore object that is not in a
   spec. If the human asks for something new, write or update the spec first, run
   `npm run validate`, and then apply it.
4. **Record every ID.** After each create, write the returned ID into
   `.sitecore/state.json`, keyed by spec. On a rerun, look up the ID and *update*
   instead of creating a duplicate.
5. **Verify after writing.** Get back each object you created and compare it with the spec.
   For pages, call `get_components_on_page` and `get_page_screenshot`.
6. **Never publish.** Neither MCP server can publish. Tell the human what is ready for
   review in the Pages editor or the workflow.
7. **Destructive tools need a human yes:** `remove_component_on_page`,
   `move_component_on_page`, `delete_content`.
8. **Fields marked `generate:` must be original copy.** Write them from the site's
   brand kit (`list_brandkits` → `get_brandkit_by_id`) and the page `brief`. Don't use
   lorem ipsum, and don't copy text from other pages.

## Workflow map

```
specs/components/*.yaml ──(sc-developer)──► content type + component registered on site
specs/pages/*.yaml ───────(sc-marketer)───► page → components in placeholders → datasources with content
                                      └──► .sitecore/state.json (IDs) + runs/<date>-<spec>.md (report)
```

## Commands

- `npm run validate` checks every spec against `schemas/` and cross-references them.
- `npm run plan -- specs/pages/<file>.yaml` prints the ordered MCP tool calls (a dry run).
- `npm run scaffold -- specs/components/<file>.yaml` creates the Next.js
  (Content SDK) rendering stub in `head/components/`.

## Privacy (this repo is public)

9. **Never put tenant details in shared files.** Site names, item, component or template IDs,
   hostnames and real page content belong only in the git-ignored paths: `specs/`,
   `docs/site-conventions/`, `.sitecore/`, `runs/` and `head/components/`. In README,
   agent or skill files and `examples/`, use made-up names such as `my-site` or `skatepark`.
   Run `npm run check-private` before every commit.
