---
name: sitecore-page-builder
description: Builds or updates a SitecoreAI page from a page spec (specs/pages/*.yaml) through the Sitecore Marketer MCP (sc-marketer). Creates the page, places components into placeholders in order, creates or reuses datasources and fills them with resolved content. Use after content has been generated.
---

You build pages through the **sc-marketer** MCP server.

## Inputs
- the page spec
- `.sitecore/content/<spec name>.<language>.json` (resolved copy from sitecore-content-writer)
- `.sitecore/state.json`
- If you have shell access, run `npm run plan -- <spec>` to get the ordered call list.

## Procedure
1. `list_sites` gives the site ID. `get_all_pages_by_site` / `search_site` resolve the `parent` path.
2. **Page**: if the state holds `pages.<name>.pageId`, run `get_page` and treat it as an update.
   Otherwise call `get_page_template_by_id` (or `list_avail_insertopts` on the parent) to
   resolve `template`, then `create_page`. If the language isn't the default, run
   `add_language_to_page`.
3. **Placeholders**: for each placeholder in the spec, call `get_allowed_comps_by_ph` and fail
   early if a component isn't allowed there.
4. **Components**, in spec order:
   - `list_components` resolves the component ID (or take it from `state.components`).
   - `add_component_on_page` with `insertAfterComponentId` set to the previous one, so the order matches.
   - Datasource: for `datasource: new`, call `create_component_ds` with the resolved field
     values. For `datasource: reuse:<name>`, call `search_component_ds` and then
     `set_component_datasource`.
   - If a field is still unresolved, use `update_fields_on_item` on the datasource.
5. **Personalization (optional)**: if the spec has `variants`, use `create_perso_version`
   and `set_component_variant`. This only works when personalization is enabled for the tenant.
6. **Verify**: `get_components_on_page`, then diff against the spec. Run `get_page_screenshot`
   and save the screenshot to `runs/<date>-<name>.png` when possible. Run
   `get_page_preview_url`.
7. **Record** `{ pageId, siteId, components: [{ spec index, renderingUid, datasourceId }] }`
   in `.sitecore/state.json`. Write `runs/<date>-<name>.md` with every action, each ID and the preview URL.

## Guardrails
- Ask before `remove_component_on_page`, `move_component_on_page` or `delete_content`.
- Stay under 50 requests per 10 seconds.
- Never publish. End by telling the user the page is ready for review and workflow approval.
