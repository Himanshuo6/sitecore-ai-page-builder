// Dry run: prints the ordered MCP tool calls an agent will make for a page spec,
// marking create vs update using .sitecore/state.json. Nothing is sent to Sitecore.
// Usage: npm run plan -- specs/pages/<file>.yaml [--json]
import { resolve } from 'node:path';
import { ROOT, loadAll, loadSpec, loadState, isGenerate } from './lib/specs.mjs';

const arg = process.argv[2];
if (!arg) { console.error('Usage: npm run plan -- specs/pages/<file>.yaml [--json]'); process.exit(1); }
const asJson = process.argv.includes('--json');

const { spec } = loadSpec(resolve(ROOT, arg));
const state = loadState();
const comps = new Map(loadAll(process.env.SPECS_DIR || (arg.startsWith('examples/') ? arg.split('/').slice(0, 2).join('/') : 'specs')).components.filter(({ spec: c }) => c.site === spec.site).map(({ spec: c }) => [c.name, c]));
const steps = [];
const step = (server, tool, why, args = {}) => steps.push({ n: steps.length + 1, server, tool, why, args });

step('sc-marketer', 'list_sites', `resolve site "${spec.site}"`);

// Components that must exist first
const used = [...new Set(Object.values(spec.placeholders).flat().map((r) => r.component))];
for (const name of used) {
  const c = comps.get(name);
  if (c?.managed === false) continue;
  if (!c || state.components[name]) continue;
  step('sc-developer', 'list content types / components', `check whether ${name} already exists`);
  step('sc-developer', 'create content type', `${c.contentType.name} (${c.contentType.fields.length} fields)`);
  step('sc-developer', 'create component', `${name} → category ${c.category ?? '?'}, site ${c.site}`);
}

// Content generation
const gen = [];
for (const [ph, refs] of Object.entries(spec.placeholders))
  refs.forEach((r, i) => {
    Object.entries(r.content ?? {}).forEach(([f, v]) => { if (isGenerate(v) || isGenerate(v?.text)) gen.push(`${ph}/${i}/${f}`); });
    (r.items ?? []).forEach((it, j) => Object.entries(it).forEach(([f, v]) => { if (isGenerate(v) || isGenerate(v?.text)) gen.push(`${ph}/${i}/items/${j}/${f}`); }));
  });
Object.entries(spec.pageFields ?? {}).forEach(([f, v]) => isGenerate(v) && gen.push(`page/${f}`));
if (gen.length) {
  step('sc-marketer', 'list_brandkits → get_brandkit_by_id', `brand voice for ${gen.length} generated field(s)`);
  step('sc-marketer', 'search_site / get_components_on_page', 'check sibling pages so the copy is unique');
}

// Page
const existing = state.pages[spec.name];
if (existing?.pageId) step('sc-marketer', 'get_page', `UPDATE existing page ${existing.pageId}`);
else {
  step('sc-marketer', 'get_all_pages_by_site', `resolve parent ${spec.parent}`);
  step('sc-marketer', 'create_page', `CREATE "${spec.name}" from template "${spec.template}"`, { template: spec.template, parent: spec.parent });
}
(spec.languages ?? ['en']).slice(1).forEach((l) => step('sc-marketer', 'add_language_to_page', l));

for (const [ph, refs] of Object.entries(spec.placeholders)) {
  step('sc-marketer', 'get_allowed_comps_by_ph', `placeholder "${ph}" allows ${used.join(', ')}?`);
  refs.forEach((r, i) => {
    for (let k = 0; k < (r.repeat ?? 1); k++) {
      const label = `${r.component}${r.repeat ? ` #${k + 1}` : ''}`;
      step('sc-marketer', 'add_component_on_page', `${label} → ${ph} (after previous)`, { placeholder: ph });
      if ((r.datasource ?? 'new') === 'new') {
        step('sc-marketer', 'create_component_ds', `datasource for ${label}`);
        const ch = comps.get(r.component)?.children;
        if (r.items?.length && ch) {
          step('sc-marketer', 'list_avail_insertopts', `child template for ${ch.contentType ?? ch.listField}`);
          step('sc-marketer', 'create_content_item × ' + r.items.length, `${r.items.length} child item(s) under the datasource`);
          step('sc-marketer', 'update_fields_on_item', `link children in "${ch.listField}"`);
        }
      }
      else {
        step('sc-marketer', 'search_component_ds', r.datasource);
        step('sc-marketer', 'set_component_datasource', label);
      }
    }
  });
}
for (const v of spec.variants ?? []) step('sc-marketer', 'create_perso_version', `variant for "${v.audience}"`);
step('sc-marketer', 'get_components_on_page', 'verify order and datasources');
step('sc-marketer', 'get_page_screenshot + get_page_preview_url', 'evidence for review');

if (asJson) { console.log(JSON.stringify(steps, null, 2)); process.exit(0); }
console.log(`Plan for page "${spec.name}" on site "${spec.site}" [${spec.environment ?? 'dev'}]\n`);
for (const s of steps) console.log(`${String(s.n).padStart(2)}. [${s.server}] ${s.tool}\n     ${s.why}`);
console.log(`\n${steps.length} steps · ${gen.length} AI-generated field(s): ${gen.join(', ') || 'none'}`);
console.log('Nothing is published. The page lands in draft for Pages editor review.');
